const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const pngToIco = require("png-to-ico");

(async () => {
  const dir = path.join(__dirname, "..", "build");
  const svg = fs.readFileSync(path.join(dir, "icon.svg"));
  const png = await sharp(svg).resize(256, 256).png().toBuffer();
  const ico = await pngToIco(png);
  fs.writeFileSync(path.join(dir, "icon.ico"), ico);
})().catch(error => { console.error(error); process.exit(1); });
