'use strict';
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 47832);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = process.env.NOVA_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'nova-friends.json');
const MAX_BODY = 16 * 1024;
const sessions = new Map();
const SESSION_IDLE_MS = 30000; // launcher heartbeat is the authenticated API polling interval
const attempts = new Map();
let db = { users: [], requests: [], friendships: [], messages: [], groups: [], groupMessages: [] };
let writeQueue = Promise.resolve();

const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const cleanNick = value => String(value || '').trim();
const validNick = value => /^[A-Za-z0-9_]{3,16}$/.test(value);
const publicUser = user => ({ id: user.id, nick: user.nick, createdAt: user.createdAt });
function json(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body), 'cache-control': 'no-store', 'access-control-allow-origin': process.env.CORS_ORIGIN || '*' });
  res.end(body);
}
function fail(res, status, message) { json(res, status, { error: message }); }
async function body(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > MAX_BODY) throw Object.assign(new Error('Слишком большой запрос.'), { status: 413 });
  }
  try { return raw ? JSON.parse(raw) : {}; }
  catch { throw Object.assign(new Error('Некорректный JSON.'), { status: 400 }); }
}
function rateLimit(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
  const entry = attempts.get(ip) || { count: 0, reset: Date.now() + 60000 };
  if (Date.now() > entry.reset) { entry.count = 0; entry.reset = Date.now() + 60000; }
  entry.count++; attempts.set(ip, entry);
  if (entry.count > 120) { fail(res, 429, 'Слишком много запросов. Подожди минуту.'); return false; }
  return true;
}
function auth(req) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const session = sessions.get(hash(token));
  if (!session) return null;
  session.lastSeen = Date.now();
  return db.users.find(u => u.id === session.userId) || null;
}
function pairKey(a, b) { return [a, b].sort().join(':'); }
function areFriends(a, b) { return db.friendships.some(f => f.key === pairKey(a, b)); }
function safeEqual(a, b) {
  const aa = Buffer.from(a); const bb = Buffer.from(b);
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function passwordHash(password, salt) {
  return new Promise((resolve, reject) => crypto.scrypt(password, salt, 64, (err, key) => err ? reject(err) : resolve(key.toString('hex'))));
}
async function persist() {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
    await fs.rename(tmp, DB_FILE);
  });
  return writeQueue;
}
async function route(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'access-control-allow-origin': process.env.CORS_ORIGIN || '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type,authorization' }); return res.end();
  }
  if (!rateLimit(req, res)) return;
  const url = new URL(req.url, 'http://localhost');
  const method = req.method;
  if (method === 'GET' && url.pathname === '/health') return json(res, 200, { ok: true, service: 'Nova Friends', version: 1 });
  if (method === 'POST' && url.pathname === '/v1/register') {
    const input = await body(req); const nick = cleanNick(input.nick); const password = String(input.password || '');
    if (!validNick(nick)) return fail(res, 400, 'Ник должен содержать 3–16 символов: латиница, цифры или _.');
    if (password.length < 6 || password.length > 128) return fail(res, 400, 'Пароль должен содержать от 6 до 128 символов.');
    if (db.users.some(u => u.nick.toLowerCase() === nick.toLowerCase())) return fail(res, 409, 'Этот ник уже зарегистрирован в Nova.');
    const salt = crypto.randomBytes(16).toString('hex');
    const user = { id: id(), nick, salt, passwordHash: await passwordHash(password, salt), createdAt: now() };
    db.users.push(user); const token = crypto.randomBytes(32).toString('base64url'); sessions.set(hash(token), { userId: user.id, lastSeen: Date.now() });
    await persist(); return json(res, 201, { token, user: publicUser(user) });
  }
  if (method === 'POST' && url.pathname === '/v1/login') {
    const input = await body(req); const nick = cleanNick(input.nick); const password = String(input.password || '');
    if (password.length < 6 || password.length > 128) return fail(res, 400, 'Пароль должен содержать от 6 до 128 символов.');
    const user = db.users.find(u => u.nick.toLowerCase() === nick.toLowerCase());
    if (!user || !safeEqual(await passwordHash(password, user.salt), user.passwordHash)) return fail(res, 401, 'Неверный ник или пароль.');
    const token = crypto.randomBytes(32).toString('base64url'); sessions.set(hash(token), { userId: user.id, lastSeen: Date.now() });
    return json(res, 200, { token, user: publicUser(user) });
  }
  db.groups ||= []; db.groupMessages ||= []; db.messages ||= []; db.friendships ||= []; db.requests ||= []; db.users ||= [];
  const user = auth(req);
  if (!user) return fail(res, 401, 'Войди в Nova Friends.');
  if (method === 'GET' && url.pathname === '/v1/me') return json(res, 200, { user: publicUser(user) });
  if (method === 'POST' && url.pathname === '/v1/logout') {
    const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''); sessions.delete(hash(token)); return json(res, 200, { ok: true });
  }
  if (method === 'POST' && url.pathname === '/v1/friends/request') {
    const input = await body(req); const nick = cleanNick(input.nick);
    if (!validNick(nick)) return fail(res, 400, 'Проверь Minecraft-ник.');
    const target = db.users.find(u => u.nick.toLowerCase() === nick.toLowerCase());
    if (!target) return fail(res, 404, 'Пользователь с таким ником ещё не зарегистрирован в Nova.');
    if (target.id === user.id) return fail(res, 400, 'Нельзя добавить самого себя.');
    if (areFriends(user.id, target.id)) return fail(res, 409, 'Вы уже друзья.');
    if (db.requests.some(r => r.from === user.id && r.to === target.id && r.status === 'pending')) return fail(res, 409, 'Заявка уже отправлена.');
    const reverse = db.requests.find(r => r.from === target.id && r.to === user.id && r.status === 'pending');
    if (reverse) { reverse.status = 'accepted'; db.friendships.push({ key: pairKey(user.id, target.id), createdAt: now() }); await persist(); return json(res, 200, { accepted: true, friend: publicUser(target) }); }
    db.requests.push({ id: id(), from: user.id, to: target.id, status: 'pending', createdAt: now() });
    await persist(); return json(res, 201, { sent: true });
  }
  if (method === 'GET' && url.pathname === '/v1/friends/requests') {
    const incoming = db.requests.filter(r => r.to === user.id && r.status === 'pending').map(r => ({ id: r.id, user: publicUser(db.users.find(u => u.id === r.from)), createdAt: r.createdAt }));
    const outgoing = db.requests.filter(r => r.from === user.id && r.status === 'pending').map(r => ({ id: r.id, user: publicUser(db.users.find(u => u.id === r.to)), createdAt: r.createdAt }));
    return json(res, 200, { incoming, outgoing });
  }
  if (method === 'POST' && url.pathname.startsWith('/v1/friends/requests/')) {
    const requestId = url.pathname.split('/').pop(); const input = await body(req);
    const request = db.requests.find(r => r.id === requestId && r.to === user.id && r.status === 'pending');
    if (!request) return fail(res, 404, 'Заявка не найдена.');
    if (input.accept === true) { request.status = 'accepted'; db.friendships.push({ key: pairKey(request.from, request.to), createdAt: now() }); }
    else request.status = 'declined';
    await persist(); return json(res, 200, { ok: true });
  }
  if (method === 'GET' && url.pathname === '/v1/friends') {
    const ids = new Set(db.friendships.filter(f => f.key.split(':').includes(user.id)).map(f => f.key.split(':').find(x => x !== user.id)));
    return json(res, 200, { friends: [...ids].map(uid => publicUser(db.users.find(u => u.id === uid))).filter(Boolean) });
  }
  if (method === 'GET' && url.pathname === '/v1/groups') {
    const groups = db.groups.filter(g => g.members.includes(user.id)).map(g => ({
      id:g.id, name:g.name, owner:g.owner, members:g.members.map(uid => publicUser(db.users.find(u => u.id === uid))).filter(Boolean),
      createdAt:g.createdAt
    }));
    return json(res, 200, { groups });
  }
  if (method === 'POST' && url.pathname === '/v1/groups') {
    const input = await body(req), name = String(input.name || '').trim();
    if (!name || name.length > 40) return fail(res, 400, 'Название группы должно содержать от 1 до 40 символов.');
    const memberIds = [...new Set((Array.isArray(input.memberIds) ? input.memberIds : []).map(String))];
    if (!memberIds.length || memberIds.length > 49) return fail(res, 400, 'Добавь от 1 до 49 друзей.');
    if (memberIds.some(uid => uid === user.id || !areFriends(user.id, uid))) return fail(res, 400, 'В группу можно добавлять только своих друзей.');
    const group = { id:id(), name, owner:user.id, members:[user.id, ...memberIds], createdAt:now() };
    db.groups.push(group); await persist();
    return json(res, 201, { group:{ id:group.id, name:group.name, owner:group.owner, members:group.members.map(uid => publicUser(db.users.find(u=>u.id===uid))).filter(Boolean), createdAt:group.createdAt } });
  }
  if (method === 'POST' && url.pathname.startsWith('/v1/groups/') && url.pathname.endsWith('/settings')) {
    const groupId = url.pathname.split('/')[3], group = db.groups.find(g => g.id === groupId && g.members.includes(user.id));
    if (!group) return fail(res, 404, 'Группа не найдена.');
    if (group.owner !== user.id) return fail(res, 403, 'Настраивать группу может только её создатель.');
    const input = await body(req), name = String(input.name || group.name).trim();
    if (!name || name.length > 40) return fail(res, 400, 'Название группы должно содержать от 1 до 40 символов.');
    const memberIds = [...new Set((Array.isArray(input.memberIds) ? input.memberIds : group.members.filter(uid=>uid!==user.id)).map(String))];
    if (memberIds.length > 49 || memberIds.some(uid => uid === user.id || !areFriends(user.id, uid))) return fail(res, 400, 'В группе могут быть только ваши друзья (до 49 человек).');
    group.name=name; group.members=[user.id,...memberIds]; await persist();
    return json(res, 200, { ok:true });
  }
  if (url.pathname.startsWith('/v1/groups/') && url.pathname.endsWith('/messages')) {
    const groupId = url.pathname.split('/')[3], group = db.groups.find(g => g.id === groupId && g.members.includes(user.id));
    if (!group) return fail(res, 403, 'Нет доступа к этой группе.');
    if (method === 'GET') {
      const messages = db.groupMessages.filter(m => m.groupId === groupId).slice(-150);
      return json(res, 200, { messages: messages.map(m=>({...m,fromNick:db.users.find(u=>u.id===m.from)?.nick||'Участник'})) });
    }
    if (method === 'POST') {
      const input = await body(req), content = String(input.text || '').trim();
      if (!content || content.length > 2000) return fail(res, 400, 'Сообщение должно содержать от 1 до 2000 символов.');
      // If the owner has stopped sending authenticated requests (launcher closed/offline),
      // the first member who sends a message becomes the new owner.
      const ownerOnline = [...sessions.values()].some(session => session.userId === group.owner && Date.now() - session.lastSeen <= SESSION_IDLE_MS);
      if (!ownerOnline && group.owner !== user.id) group.owner = user.id;
      const message = { id:id(), groupId, from:user.id, text:content, createdAt:now() };
      db.groupMessages.push(message); if (db.groupMessages.length > 100000) db.groupMessages.splice(0, db.groupMessages.length-100000);
      await persist(); return json(res, 201, { message });
    }
  }
  if (method === 'GET' && url.pathname.startsWith('/v1/messages/')) {
    const friendId = url.pathname.split('/').pop();
    if (!areFriends(user.id, friendId)) return fail(res, 403, 'Можно писать только друзьям.');
    const before = Number(url.searchParams.get('before') || Date.now() + 1);
    const messages = db.messages.filter(m => pairKey(m.from, m.to) === pairKey(user.id, friendId) && Date.parse(m.createdAt) < before).slice(-100);
    return json(res, 200, { messages });
  }
  if (method === 'POST' && url.pathname.startsWith('/v1/messages/')) {
    const friendId = url.pathname.split('/').pop(); const input = await body(req);
    const content = String(input.text || '').trim();
    if (!areFriends(user.id, friendId)) return fail(res, 403, 'Можно писать только друзьям.');
    if (!content || content.length > 2000) return fail(res, 400, 'Сообщение должно содержать от 1 до 2000 символов.');
    const message = { id: id(), from: user.id, to: friendId, text: content, createdAt: now() };
    db.messages.push(message); if (db.messages.length > 100000) db.messages.splice(0, db.messages.length - 100000);
    await persist(); return json(res, 201, { message });
  }
  if (method === 'GET' && url.pathname === '/v1/inbox') {
    const since = Number(url.searchParams.get('since') || 0);
    const messages = db.messages.filter(m => m.to === user.id && Date.parse(m.createdAt) > since).slice(-100);
    const groupMessages = db.groupMessages.filter(m => { const g=db.groups.find(x=>x.id===m.groupId); return g?.members.includes(user.id) && Date.parse(m.createdAt)>since; }).slice(-100);
    const requests = db.requests.filter(r => r.to === user.id && r.status === 'pending').map(r => ({ id:r.id, user:publicUser(db.users.find(u=>u.id===r.from)) }));
    return json(res, 200, { messages, groupMessages, requests });
  }
  return fail(res, 404, 'Маршрут не найден.');
}
const server = http.createServer((req, res) => route(req, res).catch(err => {
  console.error(err); if (!res.headersSent) fail(res, err.status || 500, err.status ? err.message : 'Внутренняя ошибка сервера.');
}));
async function start() {
  try { db = JSON.parse(await fs.readFile(DB_FILE, 'utf8')); }
  catch (err) { if (err.code !== 'ENOENT') throw err; }
  server.listen(PORT, HOST, () => console.log('Nova Friends listening on ' + HOST + ':' + PORT));
}
start().catch(err => { console.error(err); process.exit(1); });
