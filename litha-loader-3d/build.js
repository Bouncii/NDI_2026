const fs = require("fs"); 

const lire = (fichier) => (fs.existsSync(fichier) ? fs.readFileSync(fichier, "utf8") : "");
const css = lire("loader/popup.css") + lire("loader/machine.css");

const code = `if (typeof window !== "undefined") {
const lithaStyle = document.createElement("style");
lithaStyle.textContent = ${JSON.stringify(css)};
document.head.prepend(lithaStyle);
${lire("loader/machine.js")}
${lire("loader/litha-loader.js")}
}
`;

fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/litha-loader.js", code, "utf8");
fs.writeFileSync("dist/litha-loader.mjs", code + "export default globalThis.LithaLoader;\n");