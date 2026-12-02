// Descarga los emojis animados de Noto Emoji Animation (Google, CC BY 4.0) a public/emoji/
// Uso (en la carpeta extension):  node scripts/get-emojis.mjs
import { readFile, mkdir, writeFile, stat } from "node:fs/promises";

const list = JSON.parse(
	await readFile(new URL("../src/emojis.json", import.meta.url), "utf8"),
);
const all = [...new Set([...list.picker, ...list.reacts])];
const key = (ch) =>
	Array.from(ch, (c) => c.codePointAt(0).toString(16)).join("_");
const out = new URL("../public/emoji/", import.meta.url);
await mkdir(out, { recursive: true });

let ok = 0;
const missing = [];
for (const ch of all) {
	const k = key(ch);
	const file = new URL(`${k}.webp`, out);
	try {
		await stat(file);
		ok++;
		continue;
	} catch {}
	try {
		const r = await fetch(
			`https://fonts.gstatic.com/s/e/notoemoji/latest/${k}/512.webp`,
		);
		if (!r.ok) throw new Error(`HTTP ${r.status}`);
		await writeFile(file, Buffer.from(await r.arrayBuffer()));
		ok++;
		console.log("✓", ch, k);
	} catch (e) {
		missing.push(`${ch} (${k}): ${e.message}`);
	}
}
console.log(`\n${ok}/${all.length} emojis listos en public/emoji/`);
if (missing.length) {
	console.log("Sin versión animada (se mostrará el emoji normal):");
	for (const m of missing) console.log(" -", m);
}
console.log("\nAhora corre: npm run build");
