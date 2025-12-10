/**
 * Enhanced Highlight Component
 * Creates an animated spotlight effect around target elements
 */

export class Highlight {
	private element: HTMLDivElement;
	private isTransitioning: boolean = false;

	constructor() {
		this.element = this.createHighlight();
	}

	private createHighlight(): HTMLDivElement {
		const highlight = document.createElement("div");
		highlight.className = "tour-highlight";

		// Add to DOM but hidden initially
		document.body.appendChild(highlight);
		highlight.style.display = "none";

		return highlight;
	}

	/**
	 * Highlight a specific element with smooth animation
	 */
	public highlightElement(targetElement: Element): void {
		const rect = targetElement.getBoundingClientRect();
		const scrollY = window.scrollY || document.documentElement.scrollTop;
		const scrollX = window.scrollX || document.documentElement.scrollLeft;

		// Calculate fixed position
		this.element.style.top = `${rect.top}px`;
		this.element.style.left = `${rect.left}px`;
		this.element.style.width = `${rect.width}px`;
		this.element.style.height = `${rect.height}px`;

		this.show();
	}

	/**
	 * Move highlight to new position with transition
	 */
	public moveTo(rect: DOMRect | null): void {
		if (!rect) {
			this.hide();
			return;
		}

		// Add transitioning class for smooth movement
		this.element.classList.add("transitioning");

		this.element.style.top = `${rect.top}px`;
		this.element.style.left = `${rect.left}px`;
		this.element.style.width = `${rect.width}px`;
		this.element.style.height = `${rect.height}px`;

		// Remove transitioning class after animation
		setTimeout(() => {
			this.element.classList.remove("transitioning");
		}, 400);

		this.show();
	}

	/**
	 * Show highlight with entrance animation
	 */
	public show(): void {
		this.element.style.display = "block";

		// Trigger reflow to restart animation
		this.element.style.animation = "none";
		this.element.offsetHeight; // Force reflow
		this.element.style.animation = "";
	}

	/**
	 * Hide highlight
	 */
	public hide(): void {
		this.element.style.display = "none";
	}

	/**
	 * Update position when window resizes or scrolls
	 */
	public updatePosition(targetElement: Element): void {
		if (this.element.style.display === "none") return;

		const rect = targetElement.getBoundingClientRect();

		// Smooth transition to new position
		this.element.classList.add("transitioning");
		this.element.style.top = `${rect.top}px`;
		this.element.style.left = `${rect.left}px`;
		this.element.style.width = `${rect.width}px`;
		this.element.style.height = `${rect.height}px`;

		setTimeout(() => {
			this.element.classList.remove("transitioning");
		}, 400);
	}

	/**
	 * Remove highlight from DOM
	 */
	public destroy(): void {
		this.element.remove();
	}

	/**
	 * Pulse animation for extra attention
	 */
	public pulse(): void {
		this.element.style.animation = "highlightPulse 0.6s ease-out";

		setTimeout(() => {
			this.element.style.animation = "";
		}, 600);
	}
}
