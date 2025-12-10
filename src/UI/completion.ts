/**
 * Completion Screen Component
 * Displays celebratory message when tour is completed
 */

export class CompletionScreen {
	private element: HTMLDivElement;
	private onClose: () => void;

	constructor(onClose: () => void) {
		this.onClose = onClose;
		this.element = this.createScreen();
	}

	private createScreen(): HTMLDivElement {
		const screen = document.createElement("div");
		screen.className = "tour-completion";

		screen.innerHTML = `
      <div class="tour-completion-content">
        <div class="tour-completion-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M8 12l2 2 4-4"></path>
          </svg>
        </div>
        <h2 class="tour-completion-title">Tour Completed! 🎉</h2>
        <p class="tour-completion-message">You've successfully completed the tour. You're all set to explore on your own!</p>
        <button class="tour-completion-btn">Got it, thanks!</button>
      </div>
    `;

		// Attach event listener to button
		const button = screen.querySelector(".tour-completion-btn");
		button?.addEventListener("click", () => this.onClose());

		// Also allow clicking backdrop to close
		screen.addEventListener("click", (e) => {
			if (e.target === screen) {
				this.onClose();
			}
		});

		return screen;
	}

	/**
	 * Show completion screen
	 */
	public show(): void {
		if (!document.body.contains(this.element)) {
			document.body.appendChild(this.element);
		}

		// Trigger animation
		this.element.style.display = "flex";
		this.element.offsetHeight; // Force reflow
	}

	/**
	 * Hide completion screen
	 */
	public hide(): void {
		this.element.style.display = "none";
	}

	/**
	 * Remove from DOM
	 */
	public destroy(): void {
		this.element.remove();
	}
}
