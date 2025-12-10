/**
 * Enhanced Tour Engine
 * Main orchestrator for the guided tour with progress tracking
 */
import { Overlay } from "../UI/overlay";
import { Highlight } from "../UI/highlight";
import { Tooltip } from "../UI/tooltip";
import { CompletionScreen } from "../UI/completion";
import { TourStorage } from "../utils/storage";
import { TourAnalytics } from "../analytics/TourAnalytics";
import { waitForElement, scrollToElement, getBoundingRect } from "../utils/dom";
import { generateSessionId } from "../utils/session";
export interface Step {
	id: string;
	selector?: string | null;
	title?: string | null;
	content?: string | null;
	order?: number | null;
}

export interface Tour {
	id: string;
	title: string;
	description?: string;
	steps: Step[];
}

export class TourEngine {
	private tour: Tour;
	private overlay: Overlay;
	private highlight: Highlight;
	private tooltip: Tooltip;
	private storage: TourStorage;
	private analytics: TourAnalytics;
	private sessionId: string;
	private currentIndex: number = -1;
	private isRunning: boolean = false;
	private resizeHandler: () => void;
	private currentElement: Element | null = null;

	constructor(tour: Tour, apiUrl?: string) {
		this.tour = tour;
		this.storage = new TourStorage(tour.id);
		this.sessionId = generateSessionId();
		this.analytics = new TourAnalytics(tour.id, this.sessionId, apiUrl);

		// Initialize UI components
		this.overlay = new Overlay();
		this.highlight = new Highlight();
		this.tooltip = new Tooltip(
			() => this.next(),
			() => this.back(),
			() => this.skip(),
			() => this.permanentlyDismiss()
		);

		// Bind resize handler for responsive updates
		this.resizeHandler = () => this.updateUIForCurrentStep();
	}

	/**
	 * Start tour with storage check
	 * - Won't start if permanently dismissed
	 * - Will resume from saved progress if available
	 * - Won't auto-start if completed (but can be manually started)
	 */
	public async start(forceStart: boolean = false): Promise<void> {
		if (!this.tour || !this.tour.steps?.length) {
			console.warn("⚠️ No tour steps found");
			return;
		}

		// Check if permanently dismissed
		if (this.storage.isPermanentlyDismissed() && !forceStart) {
			console.log("🚫 Tour permanently dismissed");
			return;
		}

		// Check if already completed (allow manual restart)
		if (this.storage.isCompleted() && !forceStart) {
			console.log("✅ Tour already completed. Use forceStart to restart.");
			return;
		}

		if (this.isRunning) {
			console.warn("⚠️ Tour already running");
			return;
		}

		this.isRunning = true;

		// Try to resume from saved progress
		const savedProgress = this.storage.getProgress();
		if (savedProgress !== null && savedProgress >= 0 && !forceStart) {
			console.log("🔄 Resuming from step:", savedProgress + 1);
			this.currentIndex = savedProgress;
		} else {
			this.currentIndex = 0;
		}

		// Track tour start
		this.analytics.track("tour_started", {
			stepIndex: this.currentIndex,
			resumed: savedProgress !== null,
		});

		// Show overlay and first step
		this.overlay.show();
		await this.showCurrentStep();

		// Listen for window resize to update positions
		window.addEventListener("resize", this.resizeHandler);
	}

	/**
	 * Display current step
	 */
	private async showCurrentStep(): Promise<void> {
		const step = this.tour.steps[this.currentIndex];
		if (!step) {
			console.error("❌ Step not found at index:", this.currentIndex);
			return;
		}

		console.log(
			`📍 Step ${this.currentIndex + 1}/${this.tour.steps.length}:`,
			step.title
		);

		// Track step view
		this.analytics.track("step_viewed", {
			stepId: step.id,
			stepIndex: this.currentIndex,
		});

		// Find target element
		let targetElement: Element | null = null;
		if (step.selector) {
			targetElement = await waitForElement(step.selector, 4000);

			if (!targetElement) {
				console.warn("⚠️ Element not found:", step.selector);
				this.analytics.track("tour_error", {
					stepId: step.id,
					stepIndex: this.currentIndex,
					metadata: { error: "element_not_found", selector: step.selector },
				});
			}
		}

		this.currentElement = targetElement;

		// If element found, scroll and highlight it
		if (targetElement) {
			scrollToElement(targetElement);

			// Wait for scroll to complete
			await new Promise((resolve) => setTimeout(resolve, 300));

			const rect = getBoundingRect(targetElement);
			this.highlight.moveTo(rect);

			// Position tooltip near element
			this.positionTooltip(rect);
		} else {
			// No element - show tooltip centered
			this.highlight.hide();
			this.showTooltipCentered();
		}

		// Render tooltip content
		this.tooltip.render(step, this.currentIndex + 1, this.tour.steps.length);

		this.tooltip.show();

		// Save progress automatically
		this.storage.saveProgress(this.currentIndex);
	}

	/**
	 * Position tooltip relative to highlighted element
	 */
	private positionTooltip(rect: DOMRect): void {
		const tooltipWidth = 380;
		const tooltipHeight = 250;
		const padding = 20;

		// Try to position below element
		let top = rect.bottom + padding;
		let left = rect.left + rect.width / 2 - tooltipWidth / 2;

		// Check if tooltip fits below, otherwise position above
		if (top + tooltipHeight > window.innerHeight) {
			top = rect.top - tooltipHeight - padding;
		}

		// Keep tooltip within viewport horizontally
		if (left < padding) {
			left = padding;
		} else if (left + tooltipWidth > window.innerWidth - padding) {
			left = window.innerWidth - tooltipWidth - padding;
		}

		this.tooltip.setPosition(top, left, top > rect.bottom ? "bottom" : "top");
	}

	/**
	 * Show tooltip centered when no element to highlight
	 */
	private showTooltipCentered(): void {
		const tooltipWidth = 380;
		const tooltipHeight = 250;

		const top = window.innerHeight / 2 - tooltipHeight / 2;
		const left = window.innerWidth / 2 - tooltipWidth / 2;

		this.tooltip.setPosition(top, left);
	}

	/**
	 * Move to next step
	 */
	public async next(): Promise<void> {
		if (!this.isRunning) return;

		this.analytics.track("step_next", {
			stepId: this.tour.steps[this.currentIndex]?.id,
			stepIndex: this.currentIndex,
		});

		if (this.currentIndex < this.tour.steps.length - 1) {
			this.currentIndex++;
			await this.showCurrentStep();
		} else {
			await this.complete();
		}
	}

	/**
	 * Move to previous step
	 */
	public async back(): Promise<void> {
		if (!this.isRunning) return;

		if (this.currentIndex > 0) {
			this.analytics.track("step_back", {
				stepId: this.tour.steps[this.currentIndex]?.id,
				stepIndex: this.currentIndex,
			});

			this.currentIndex--;
			await this.showCurrentStep();
		}
	}

	/**
	 * Skip/close tour (saves progress for resume)
	 */
	public skip(): void {
		console.log("⏭️ Tour skipped - progress saved for resume");

		this.analytics.track("tour_skipped", {
			stepIndex: this.currentIndex,
		});

		// Progress already saved in showCurrentStep
		this.cleanup();
	}

	/**
	 * Permanently dismiss tour (never show again)
	 */
	public permanentlyDismiss(): void {
		console.log("🚫 Tour permanently dismissed");

		this.analytics.track("tour_skipped", {
			stepIndex: this.currentIndex,
			metadata: { permanent: true },
		});

		this.storage.markPermanentlyDismissed();
		this.cleanup();
	}

	/**
	 * Complete tour successfully
	 */
	private async complete(): Promise<void> {
		console.log("✅ Tour completed!");

		this.analytics.track("tour_completed");
		this.storage.markCompleted();

		// Hide current UI
		this.tooltip.hide();
		this.highlight.hide();

		// Show completion screen
		const completion = new CompletionScreen(() => {
			completion.destroy();
			this.cleanup();
		});
		completion.show();
	}

	/**
	 * Stop tour and cleanup
	 */
	public stop(): void {
		this.cleanup();
	}

	/**
	 * Update UI when window resizes
	 */
	private updateUIForCurrentStep(): void {
		if (!this.isRunning || this.currentIndex < 0) return;
		if (!this.currentElement) return;

		const rect = getBoundingRect(this.currentElement);
		this.highlight.updatePosition(this.currentElement);
		this.positionTooltip(rect);
	}

	/**
	 * Cleanup all resources
	 */
	private cleanup(): void {
		this.isRunning = false;
		this.currentIndex = -1;
		this.currentElement = null;

		this.overlay.destroy();
		this.highlight.destroy();
		this.tooltip.destroy();

		window.removeEventListener("resize", this.resizeHandler);
	}

	/**
	 * Force restart tour (ignore completion/dismissal state)
	 */
	public restart(): void {
		this.storage.clearProgress();
		this.start(true);
	}

	/**
	 * Reset all tour data (for testing)
	 */
	public reset(): void {
		this.storage.resetAll();
		console.log("🔄 Tour data reset");
	}

	/**
	 * Get debug information
	 */
	public getDebugInfo() {
		return {
			tourId: this.tour.id,
			isRunning: this.isRunning,
			currentStep: this.currentIndex + 1,
			totalSteps: this.tour.steps.length,
			storage: this.storage.getDebugInfo(),
		};
	}
}
