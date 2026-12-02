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

const EMOJI_RE =
	/\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu;

/** Texto con los emojis conocidos reemplazados por su versión animada. */
export function richText(text: string): DocumentFragment {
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
		frag.append(emojiNode(known));
		last = m.index! + raw.length;
	}
	if (last < text.length) frag.append(text.slice(last));
	return frag;
}

/** Botón con el emoji normal que se anima al pasar el mouse (evita decodificar 30 animaciones a la vez). */
export function animateOnHover(btn: HTMLElement, ch: string): void {
	btn.textContent = ch;
	btn.addEventListener("mouseenter", () =>
		btn.replaceChildren(emojiNode(ch)),
	);
	btn.addEventListener("mouseleave", () => {
		btn.textContent = ch;
	});
}
