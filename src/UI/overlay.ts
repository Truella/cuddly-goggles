/**
 * Enhanced Overlay Component
 * Creates a semi-transparent backdrop with blur effect
 */

export class Overlay {
	private element: HTMLDivElement;

	constructor() {
		this.element = this.createOverlay();
	}

	private createOverlay(): HTMLDivElement {
		const overlay = document.createElement("div");
		overlay.className = "tour-overlay";

		// Add to DOM but hidden initially
		document.body.appendChild(overlay);
		overlay.style.display = "none";

		return overlay;
	}

	/**
	 * Show overlay with fade-in animation
	 */
	public show(): void {
		this.element.style.display = "block";

		// Trigger reflow to restart animation
		this.element.offsetHeight;
	}

	/**
	 * Hide overlay
	 */
	public hide(): void {
		this.element.style.display = "none";
	}

	/**
	 * Remove overlay from DOM
	 */
	public destroy(): void {
		this.element.remove();
	}

	/**
	 * Update opacity for different contexts
	 */
	public setOpacity(opacity: number): void {
		// Parse current background and update alpha
		const alpha = Math.max(0, Math.min(1, opacity));
		this.element.style.background = `rgba(0, 0, 0, ${alpha * 0.6})`;
	}
}
