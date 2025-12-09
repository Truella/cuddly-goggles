export class Tooltip {
	el: HTMLDivElement;

	constructor() {
		this.el = document.createElement("div");
		this.el.className = "tour-tooltip"; // uses your CSS
		document.body.appendChild(this.el);
	}

	show(html: string, rect: DOMRect) {
		this.el.innerHTML = html;

		// Auto-position under or above element
		const top = rect.bottom + 12;
		const left = rect.left + rect.width / 2 - 160; // center 320px tooltip

		this.el.style.top = `${top}px`;
		this.el.style.left = `${left}px`;
	}

	destroy() {
		this.el.remove();
	}
}
