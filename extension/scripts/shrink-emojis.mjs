// Reduce los emojis de public/emoji/: vienen a 512×512 y el panel los muestra a ~60 px como máximo.
// Uso (en la carpeta extension):  npm install -D sharp   y luego   npm run emojis:shrink
// Es seguro repetirlo: lo que ya está pequeño se salta.
import sharp from "sharp";
import { readdir, readFile, writeFile } from "node:fs/promises";

const SIZE = 128; // px: cubre el emoji más grande del panel (~57 px) también en pantallas 2x
const QUALITY = 50; // calidad del .webp animado
const dir = new URL("../public/emoji/", import.meta.url);

let before = 0;
let after = 0;
for (const f of (await readdir(dir)).sort()) {
	const animated = f.endsWith(".webp");
	if (!animated && !f.endsWith(".png")) continue;
	const buf = await readFile(new URL(f, dir));
	before += buf.length;
	const img = sharp(buf, { animated });
	const { width = 0 } = await img.metadata();
	if (width <= SIZE) {
		after += buf.length;
		continue;
	}
	const resized = img.resize(SIZE, SIZE);
	const out = animated
		? await resized.webp({ quality: QUALITY, effort: 4 }).toBuffer()
		: await resized.png({ compressionLevel: 9, palette: true }).toBuffer();
	if (out.length < buf.length) {
		await writeFile(new URL(f, dir), out);
		after += out.length;
	} else {
		after += buf.length;
	}
}
console.log(
	`Emojis: ${(before / 1e6).toFixed(1)} MB → ${(after / 1e6).toFixed(1)} MB`,
);
console.log("Ahora corre: npm run build");
