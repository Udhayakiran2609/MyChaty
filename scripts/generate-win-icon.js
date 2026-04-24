const fs = require("fs");
const path = require("path");
const pngToIcoModule = require("png-to-ico");
const pngToIco = pngToIcoModule.default || pngToIcoModule;

async function main() {
  const assetsDir = path.resolve(__dirname, "..", "build", "assests");
  const sourcePng = path.join(assetsDir, "icon256.png");
  const targetIco = path.join(assetsDir, "icon256.ico");

  if (!fs.existsSync(sourcePng)) {
    throw new Error(`Source icon not found: ${sourcePng}`);
  }

  const icoBuffer = await pngToIco(sourcePng);
  fs.writeFileSync(targetIco, icoBuffer);
  console.log(`Generated ICO: ${targetIco}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
