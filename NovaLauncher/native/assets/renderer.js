const $ = (id) => document.getElementById(id);
const notice = $('notice');
const NAME_KEY = 'nova-player-nickname';
const nickname = $('nickname');

function validNickname(name) {
  return /^[A-Za-z0-9_]{3,16}$/.test(name);
}
function showProfile(name) {
  $('profileName').textContent = name || 'Игрок';
}
function saveNickname() {
  const name = nickname.value.trim();
  if (!validNickname(name)) {
    notice.textContent = 'Ник должен содержать 3–16 символов: латинские буквы, цифры или _.';
    nickname.focus();
    return false;
  }
  localStorage.setItem(NAME_KEY, name);
  showProfile(name);
  notice.textContent = `Ник ${name} сохранён на этом компьютере.`;
  return true;
}

const savedName = localStorage.getItem(NAME_KEY) || '';
nickname.value = savedName;
$('nickCount').textContent = `${nickname.value.length}/16`;
showProfile(savedName);

nickname.addEventListener('input', () => {
  $('nickCount').textContent = `${nickname.value.length}/16`;
});
$('profileBtn').addEventListener('click', saveNickname);
nickname.addEventListener('keydown', e => {
  if (e.key === 'Enter') saveNickname();
});

async function refreshJava() {
  $('javaStatus').textContent = 'Проверка...';
  $('javaDetail').textContent = 'Проверяем Java в системном PATH';
  try {
    if (!window.nova || !window.nova.checkJava) {
      $('javaStatus').textContent = 'Не проверена';
      $('javaDetail').textContent = 'Проверка Java появится в следующем обновлении';
      $('javaStatus').style.color = '#e8b86a';
      return;
    }
    const result = await window.nova.checkJava();
    $('javaStatus').textContent = result.installed ? 'Обнаружена' : 'Не найдена';
    $('javaDetail').textContent = result.message;
    $('javaStatus').style.color = result.installed ? '#7bea83' : '#e8b86a';
  } catch {
    $('javaStatus').textContent = 'Ошибка проверки';
    $('javaDetail').textContent = 'Не удалось проверить Java';
  }
}
$('checkJava').addEventListener('click', refreshJava);
$('ram').addEventListener('input', e => $('ramValue').textContent = e.target.value);
$('playBtn').addEventListener('click', () => {
  if (!saveNickname()) return;
  notice.textContent = `Профиль ${nickname.value.trim()} выбран. Подключение загрузчика и фактический запуск игры — следующий этап.`;
});
$('versionsBtn').addEventListener('click', () => $('version').focus());
$('modsNav').addEventListener('click', () => notice.textContent = 'Раздел модов запланирован для следующего этапа разработки.');
$('settingsNav').addEventListener('click', () => $('ram').focus());
refreshJava();
