// Construit le paquet npm : les deux versions, chacune avec son build.js, réunies dans dist/.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const sortie = path.join(__dirname, "dist");
fs.mkdirSync(sortie, { recursive: true });

for (const [dossier, nom] of [["litha-loader", "litha-loader"], ["litha-loader-3d", "litha-loader-3d"]]) {
  const source = path.join(__dirname, dossier);
  execFileSync(process.execPath, ["build.js"], { cwd: source });
  for (const extension of ["js", "mjs"]) {
    fs.copyFileSync(path.join(source, "dist", `litha-loader.${extension}`), path.join(sortie, `${nom}.${extension}`));
  }
}
