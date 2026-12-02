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
const jobs = [];
for (const ch of all)
	for (const [ext, req] of [
		["webp", "animado"],
		["png", "estático"],
	])
		jobs.push({ ch, k: key(ch), ext, req });
for (const { ch, k, ext } of jobs) {
	const file = new URL(`${k}.${ext}`, out);
	try {
		await stat(file);
		ok++;
		continue;
	} catch {}
	try {
		const r = await fetch(
			`https://fonts.gstatic.com/s/e/notoemoji/latest/${k}/512.${ext}`,
		);
		if (!r.ok) throw new Error(`HTTP ${r.status}`);
		await writeFile(file, Buffer.from(await r.arrayBuffer()));
		ok++;
		console.log("✓", ch, k, ext);
	} catch (e) {
		missing.push(`${ch} (${k}.${ext}): ${e.message}`);
	}
}
console.log(`\n${ok}/${jobs.length} archivos listos en public/emoji/`);
if (missing.length) {
	console.log("No se pudieron descargar (se mostrará el emoji normal):");
	for (const m of missing) console.log(" -", m);
}
console.log("\nAhora corre: npm run build");
