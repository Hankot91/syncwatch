// Avatares de la sala en pixel art chibi. Cada uno es una cuadrícula de 16×16 donde se dibuja solo la mitad izquierda
// (8 columnas) y se refleja, así salen siempre simétricos. Cada letra es un color de la paleta del avatar; "." es transparente.
export const AVATAR_IDS = [
	"zorro",
	"gato",
	"rana",
	"pinguino",
	"robot",
	"fantasma",
] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];

type Sprite = { bg: string; pal: Record<string, string>; rows: string[] };

const SPRITES: Record<AvatarId, Sprite> = {
	zorro: {
		bg: "#FFD9B8",
		pal: {
			o: "#5B2A10",
			r: "#F28C38",
			d: "#C2571B",
			w: "#FFF1DD",
			k: "#2B1A12",
			h: "#FFFFFF",
			p: "#FF9AA8",
			n: "#2B1A12",
		},
		rows: [
			"........",
			".oo.....",
			".odo....",
			".oddoooo",
			".odrrrrr",
			".orrrrrr",
			"orrrrrrr",
			"orrrrrrr",
			"orhkrrrr",
			"orkkrrrw",
			"orrrrwwn",
			"orpprwkw",
			".orrrwww",
			".oorrrrr",
			"...ooooo",
			"........",
		],
	},
	gato: {
		bg: "#E0D4FF",
		pal: {
			o: "#3B2A6B",
			r: "#B59CF5",
			d: "#F6A6C8",
			w: "#E9E0FF",
			k: "#241A45",
			h: "#FFFFFF",
			p: "#FF9AC0",
			n: "#F0709C",
		},
		rows: [
			"........",
			".oo.....",
			".odo....",
			".oddoooo",
			".odrrrrr",
			".orrrrrr",
			"orrrrrrr",
			"orrrrrrr",
			"orhkrrrr",
			"orkkrrrr",
			"orrrrrrn",
			"orpprwkw",
			".orrrwww",
			".oorrrrr",
			"...ooooo",
			"........",
		],
	},
	rana: {
		bg: "#CFF3D6",
		pal: {
			o: "#14502A",
			r: "#5ED87E",
			d: "#35B35A",
			w: "#FFFFFF",
			k: "#0F2E1B",
			h: "#FFFFFF",
			p: "#FF9AA8",
		},
		rows: [
			"........",
			"..ooo...",
			".owwwo..",
			".owhkwoo",
			".owkkwrr",
			".oowwoor",
			"orrooorr",
			"orrrrrrr",
			"orrrrrrr",
			"orrrrrrr",
			"orpprrrr",
			"orrrrrrr",
			".okkkkkk",
			".oorrrrr",
			"...ooooo",
			"........",
		],
	},
	pinguino: {
		bg: "#CDE4FF",
		pal: {
			o: "#0D1B33",
			r: "#2B3F63",
			w: "#F5F9FF",
			k: "#0D1B33",
			h: "#FFFFFF",
			p: "#FF9AA8",
			n: "#FFA63D",
			m: "#E07B14",
		},
		rows: [
			"........",
			"........",
			"........",
			"...ooooo",
			"..orrrrr",
			".orrrrrr",
			".orrrwww",
			"orrrwwww",
			"orwhkwww",
			"orwkkwww",
			"orwwwwnn",
			"orpwwwnm",
			".orwwwww",
			".oorwwww",
			"...ooooo",
			"........",
		],
	},
	robot: {
		bg: "#D5DEEA",
		pal: {
			o: "#2A3445",
			r: "#B9C6D8",
			d: "#8396AD",
			k: "#102030",
			c: "#4FE3F2",
			h: "#FFFFFF",
			a: "#FF4D6D",
			p: "#FF9AA8",
		},
		rows: [
			".......o",
			".......a",
			".......a",
			".oooooo.",
			"orrrrrrr",
			"orrrrrrr",
			"orrrrrrr",
			"orkkkkkk",
			"orkchcck",
			"orkcccck",
			"orkkkkkk",
			"orpprrrr",
			"orrkkkkd",
			"orrrrrrr",
			".ooooooo",
			"........",
		],
	},
	fantasma: {
		bg: "#FAD4E8",
		pal: {
			o: "#6B2A55",
			r: "#FFF5FB",
			d: "#EBC9DE",
			k: "#3A1230",
			h: "#FFFFFF",
			p: "#FF8FB5",
		},
		rows: [
			"........",
			"........",
			"....oooo",
			"...orrrr",
			"..orrrrr",
			".orrrrrr",
			".orrrrrr",
			"orrrrrrr",
			"orhkrrrr",
			"orkkrrrr",
			"orrrrrrr",
			"orpprrkk",
			"orrrrrrr",
			"orrrrrrr",
			"orrrrrrr",
			".oo.oo.o",
		],
	},
};

function build(s: Sprite): string {
	const grid = s.rows.map((half) => {
		const h = half.padEnd(8, ".").slice(0, 8);
		return h + [...h].reverse().join("");
	});
	let out = `<rect width="16" height="16" rx="4" fill="${s.bg}"/>`;
	grid.forEach((row, y) => {
		let x = 0;
		while (x < 16) {
			const ch = row[x]!;
			if (ch === "." || !s.pal[ch]) {
				x++;
				continue;
			}
			let end = x;
			while (end + 1 < 16 && row[end + 1] === ch) end++;
			out += `<rect x="${x}" y="${y}" width="${end - x + 1}" height="1" fill="${s.pal[ch]}"/>`;
			x = end + 1;
		}
	});
	return out;
}

const CACHE = new Map<string, string>();
function inner(id: string): string {
	const key = id in SPRITES ? id : "zorro";
	let v = CACHE.get(key);
	if (!v) {
		v = build(SPRITES[key as AvatarId]);
		CACHE.set(key, v);
	}
	return v;
}

export function avatarSvg(id: string, size = 28): string {
	// el pixel art solo se ve nítido con cada pixel de la cuadrícula = un número entero de pixeles de pantalla (16 → ×1, 32 → ×2…)
	size = Math.max(16, Math.round(size / 16) * 16);
	return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="image-rendering:pixelated">${inner(id)}</svg>`;
}
