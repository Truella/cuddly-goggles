/**
 * Enhanced Tooltip Component
 * Displays tour step content with improved styling and animations
 */

export interface TourStep {
	id: string;
	selector?: string | null;
	title?: string | null;
	content?: string | null;
}

export class Tooltip {
	private element: HTMLDivElement;
	private onNext: () => void;
	private onBack: () => void;
	private onSkip: () => void;
	private onDismiss?: () => void;

	constructor(
		onNext?: () => void,
		onBack?: () => void,
		onSkip?: () => void,
		onDismiss?: () => void
	) {
		// Provide default no-op functions if not provided
		this.onNext = onNext || (() => {});
		this.onBack = onBack || (() => {});
		this.onSkip = onSkip || (() => {});
		this.onDismiss = onDismiss;
		this.element = this.createTooltip();
	}

	private createTooltip(): HTMLDivElement {
		const tooltip = document.createElement("div");
		tooltip.className = "tour-tooltip";

		// Build dismiss button if callback provided
		const dismissButton = this.onDismiss
			? `<div class="tour-dont-show">Don't show this tour again</div>`
			: "";

		tooltip.innerHTML = `
      <button class="tour-close-x" aria-label="Close tour">×</button>
      <div class="tour-progress"></div>
      
      <div class="tour-tooltip-content">
        <h3 class="tour-title"></h3>
        <div class="tour-body"></div>
      </div>
      
      <div class="tour-controls">
        <div class="tour-buttons">
          <button class="tour-btn tour-btn-secondary" data-action="back">
            ← Back
          </button>
          <button class="tour-btn tour-btn-primary" data-action="next">
            Next →
          </button>
        </div>
        ${dismissButton}
      </div>
    `;

		// Attach event listeners
		this.attachEventListeners(tooltip);

		return tooltip;
	}

	private attachEventListeners(tooltip: HTMLDivElement): void {
		// Next button
		const nextBtn = tooltip.querySelector('[data-action="next"]');
		nextBtn?.addEventListener("click", () => this.onNext());

		// Back button
		const backBtn = tooltip.querySelector('[data-action="back"]');
		backBtn?.addEventListener("click", () => this.onBack());

		// Close button
		const closeBtn = tooltip.querySelector(".tour-close-x");
		closeBtn?.addEventListener("click", () => this.onSkip());

		// Dismiss permanently button
		if (this.onDismiss) {
			const dismissBtn = tooltip.querySelector(".tour-dont-show");
			dismissBtn?.addEventListener("click", () => {
				if (
					confirm(
						"Are you sure you want to hide this tour permanently? You can always restart it manually."
					)
				) {
					this.onDismiss!();
				}
			});
		}
	}

	/**
	 * Render step content and update button states
	 */
	public render(step: TourStep, currentStep: number, totalSteps: number): void {
		const title = this.element.querySelector(".tour-title");
		const content = this.element.querySelector(".tour-body");
		const progress = this.element.querySelector(".tour-progress");
		const backBtn = this.element.querySelector(
			'[data-action="back"]'
		) as HTMLButtonElement;
		const nextBtn = this.element.querySelector(
			'[data-action="next"]'
		) as HTMLButtonElement;

		// Update content
		if (title) title.textContent = step.title || "Tour Step";
		if (content) content.textContent = step.content || "";
		if (progress) progress.textContent = `${currentStep} / ${totalSteps}`;

		// Update button states
		if (backBtn) {
			backBtn.disabled = currentStep === 1;
			backBtn.style.opacity = currentStep === 1 ? "0.4" : "1";
		}

		// Change "Next" to "Finish" on last step
		if (nextBtn) {
			if (currentStep === totalSteps) {
				nextBtn.textContent = "Finish ✓";
				nextBtn.style.minWidth = "120px";
			} else {
				nextBtn.textContent = "Next →";
				nextBtn.style.minWidth = "100px";
			}
		}
	}

	/**
	 * Position tooltip relative to target element
	 */
	public setPosition(top: number, left: number, placement?: string): void {
		this.element.style.top = `${top}px`;
		this.element.style.left = `${left}px`;

		// Set placement for arrow positioning
		if (placement) {
			this.element.setAttribute("data-placement", placement);
		}
	}

	/**
	 * Show tooltip with animation
	 */
	public show(): void {
		if (!document.body.contains(this.element)) {
			document.body.appendChild(this.element);
		}

		// Trigger reflow for animation
		this.element.offsetHeight;
		this.element.style.display = "block";
	}

	/**
	 * Hide tooltip
	 */
	public hide(): void {
		this.element.style.display = "none";
	}

	/**
	 * Remove tooltip from DOM
	 */
	public destroy(): void {
		this.element.remove();
	}

	/**
	 * Add loading state to buttons
	 */
	public setLoading(isLoading: boolean): void {
		const buttons = this.element.querySelectorAll("button");
		buttons.forEach((btn) => {
			if (isLoading) {
				btn.classList.add("tour-loading");
				btn.setAttribute("disabled", "true");
			} else {
				btn.classList.remove("tour-loading");
				btn.removeAttribute("disabled");
			}
		});
	}
}
