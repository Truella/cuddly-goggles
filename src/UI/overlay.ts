
export class Overlay {
	el: HTMLDivElement;
	constructor() {
		this.el = document.createElement("div");
		this.el.style.position = "fixed";
		this.el.style.top = "0";
		this.el.style.left = "0";
		this.el.style.width = "100%";
		this.el.style.height = "100%";
		this.el.style.pointerEvents = "none";
		this.el.style.zIndex = "2147483000";
		this.el.style.background = "rgba(0,0,0,0.5)";
		this.el.style.transition = "clip-path 280ms ease";
		document.body.appendChild(this.el);
	}
	setHole(rect: DOMRect | null) {
		if (!rect) {
			this.el.style.clipPath = "none";
			return;
		}
		const top = Math.max(0, rect.top);
		const left = Math.max(0, rect.left);
		const right = Math.max(0, window.innerWidth - rect.right);
		const bottom = Math.max(0, window.innerHeight - rect.bottom);
		this.el.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round 8px)`;
	}
	destroy() {
		this.el.remove();
	}
}
