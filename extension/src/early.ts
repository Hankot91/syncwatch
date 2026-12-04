// Se ejecuta al inicio de la carga (document_start), ANTES que los scripts de la página.
// Así nuestros listeners en `window` quedan primero en la fila: los reproductores (YouTube, Prime…)
// registran listeners globales que cancelan mousedown/keydown o roban el foco, y con ellos delante
// no se podía escribir en el chat en pantalla completa. Aquí cortamos esos eventos cuando
// el destino es nuestro panel (el elemento marcado con data-syncwatch).
const isOurs = (t: EventTarget | null): t is Element =>
	t instanceof Element && t.hasAttribute("data-syncwatch");

const BLOCK = [
	"keydown",
	"keyup",
	"keypress",
	"pointerdown",
	"pointerup",
	"mousedown",
	"mouseup",
	"touchstart",
	"touchend",
	"focusin",
	"focusout",
] as const;

for (const type of BLOCK) {
	window.addEventListener(
		type,
		(e) => {
			if (!isOurs(e.target)) return;
			e.stopImmediatePropagation(); // ni la página ni otros scripts ven estos eventos
			if (
				type === "keydown" &&
				(e as KeyboardEvent).key === "Escape" &&
				!(e as KeyboardEvent).isComposing
			) {
				e.target.dispatchEvent(new Event("sw-escape")); // el panel suelta el foco
			}
		},
		true,
	);
}

// El link de invitación trae "#sw-room=…". Algunos sitios (cuevana, por ejemplo) borran el hash o redirigen
// antes de que la tarjeta de invitación alcance a leerlo, así que lo guardamos aquí, en cuanto empieza a cargar.
if (window === window.top && /sw-room=/.test(location.hash)) {
	void chrome.runtime
		.sendMessage({ type: "invite-seen", hash: location.hash })
		.catch(() => {});
}
