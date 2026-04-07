// Concatena todos os JS compilados num único arquivo IIFE
import { readFileSync, writeFileSync, readdirSync } from "fs"
import { join } from "path"

const distDir = "./dist"
const files = ["styles.js", "features.js", "ghl-ids.js", "audio-view.js", "features-view.js", "menu-view.js", "dialog.js", "main.js"]

let bundle = "(function(){\n\"use strict\";\n"

for (const file of files) {
    const path = join(distDir, file)
    let code = readFileSync(path, "utf8")
    // Remove export/import statements (tudo fica no mesmo escopo IIFE)
    code = code.replace(/^export .*$/gm, "")
    code = code.replace(/^import .*$/gm, "")
    bundle += `// --- ${file} ---\n${code}\n`
}

bundle += "})();\n"

writeFileSync(join(distDir, "widget.js"), bundle)
console.log(`✅ Bundle created: dist/widget.js (${(bundle.length / 1024).toFixed(1)} KB)`)
