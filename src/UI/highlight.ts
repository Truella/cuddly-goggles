export class Highlight {
	el: HTMLDivElement;
	constructor() {
		this.el = document.createElement("div");
		this.el.style.position = "fixed";
		this.el.style.pointerEvents = "none";
		this.el.style.zIndex = "2147483001";
		this.el.style.border = "2px solid #fff";
		this.el.style.boxShadow = "0 10px 30px rgba(0,0,0,0.5)";
		this.el.style.borderRadius = "8px";
		this.el.style.transition =
			"transform 260ms cubic-bezier(.2,.9,.28,1), width 260ms, height 260ms, top 260ms, left 260ms";
		document.body.appendChild(this.el);
	}

	moveTo(rect: DOMRect | null) {
		if (!rect) {
			this.el.style.opacity = "0";
			return;
		}
		this.el.style.opacity = "1";
		this.el.style.width = `${rect.width}px`;
		this.el.style.height = `${rect.height}px`;
		this.el.style.left = `${rect.left}px`;
		this.el.style.top = `${rect.top}px`;
	}

	destroy() {
		this.el.remove();
	}
}
