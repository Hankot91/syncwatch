import data from "./emojis.json";

export const PICKER: string[] = data.picker;
export const REACTS: string[] = data.reacts;

// Emojis que tienen versión animada empaquetada (public/emoji/<codepoints>.webp)
const KNOWN = new Set<string>([...PICKER, ...REACTS]);

/** "❤️" → "2764_fe0f": mismo nombre que usa Noto Emoji Animation y scripts/get-emojis.mjs */
export function emojiKey(ch: string): string {
	return Array.from(ch, (c) => c.codePointAt(0)!.toString(16)).join("_");
}

/**
 * Emoji animado. Si el archivo no existe (no corriste el script de descarga o ese emoji
 * no tiene animación) se queda el emoji normal del sistema.
 */
export function emojiNode(ch: string, onFail?: () => void): HTMLElement {
	const s = document.createElement("span");
	s.className = "e";
	const img = document.createElement("img");
	img.alt = ch;
	img.draggable = false;
	img.src = chrome.runtime.getURL(`emoji/${emojiKey(ch)}.webp`);
	img.addEventListener("error", () => {
		s.textContent = ch;
		s.classList.add("fb");
		onFail?.();
	});
	s.append(img);
	return s;
}

const PLAY_MS = 3500; // cuánto se anima un emoji del chat antes de quedarse quieto

/**
 * Emoji dentro del chat: se anima un momento y luego se queda en su versión estática
 * (así un chat largo no mantiene decenas de animaciones corriendo). Al pasar el mouse vuelve a animarse un rato.
 */
function chatEmoji(ch: string, animate: boolean): HTMLElement {
	const base = `emoji/${emojiKey(ch)}`;
	const still = chrome.runtime.getURL(`${base}.png`);
	const anim = chrome.runtime.getURL(`${base}.webp`);
	const s = document.createElement("span");
	s.className = "e";
	const img = document.createElement("img");
	img.alt = ch;
	img.draggable = false;
	let timer = 0;
	let plays = 0;
	const play = (): void => {
		img.src = `${anim}?${++plays}`; // el parámetro fuerza a reiniciar la animación desde el primer cuadro
		clearTimeout(timer);
		timer = window.setTimeout(() => {
			if (img.isConnected) img.src = still;
		}, PLAY_MS);
	};
	img.addEventListener("error", () => {
		// sin archivo: el emoji del sistema (no animar para siempre)
		s.textContent = ch;
		s.classList.add("fb");
	});
	if (animate) play();
	else img.src = still;
	s.addEventListener("mouseenter", () => {
		if (img.isConnected) play();
	});
	s.append(img);
	return s;
}

const EMOJI_RE =
	/\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu;

/** Texto con los emojis conocidos reemplazados por su versión animada. */
export function richText(text: string, animate = true): DocumentFragment {
	const frag = document.createDocumentFragment();
	let last = 0;
	for (const m of text.matchAll(EMOJI_RE)) {
		const raw = m[0];
		const ch = KNOWN.has(raw)
			? raw
			: KNOWN.has(raw.replace(/️/g, ""))
				? raw.replace(/️/g, "")
				: null;
		const known = ch ?? (KNOWN.has(raw + "️") ? raw + "️" : null);
		if (!known) continue;
		if (m.index! > last) frag.append(text.slice(last, m.index));
		frag.append(chatEmoji(known, animate));
		last = m.index! + raw.length;
	}
	if (last < text.length) frag.append(text.slice(last));
	return frag;
}

/**
 * Botón de emoji: muestra la versión estática de Noto (mismo dibujo que el animado, sin salto de estilo)
 * y la anima solo mientras el mouse está encima. Si falta el .png usa el animado; si falta todo, el emoji del sistema.
 */
export function hoverEmoji(btn: HTMLElement, ch: string): void {
	const base = `emoji/${emojiKey(ch)}`;
	const still = chrome.runtime.getURL(`${base}.png`);
	const anim = chrome.runtime.getURL(`${base}.webp`);
	const s = document.createElement("span");
	s.className = "e";
	const img = document.createElement("img");
	img.alt = ch;
	img.draggable = false;
	img.src = still;
	img.addEventListener("error", () => {
		if (img.src === still) {
			img.src = anim;
			return;
		} // sin png: usa el animado
		s.textContent = ch;
		s.classList.add("fb");
	});
	btn.addEventListener("mouseenter", () => {
		if (img.isConnected && img.src !== anim) img.src = anim;
	});
	btn.addEventListener("mouseleave", () => {
		if (img.isConnected && img.src === anim) img.src = still;
	});
	s.append(img);
	btn.append(s);
}
