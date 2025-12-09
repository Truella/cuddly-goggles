import { Overlay } from "../UI/overlay";
import { Highlight } from "../UI/highlight";
import { Tooltip } from "../UI/tooltip";
import { waitForElement, scrollToElement, getBoundingRect } from "../utils/dom";
import { generateSessionId } from "../utils/session";
import { TourAnalytics } from "../analytics/TourAnalytics";
import "../styles/tooltip.css";

export type Step = {
	id: string;
	selector?: string | null;
	title?: string | null;
	content?: string | null;
	order?: number | null;
};

export type Tour = {
	id: string;
	title: string;
	description?: string;
	steps: Step[];
};

export class TourEngine {
	tour: Tour;
	overlay: Overlay;
	highlight: Highlight;
	tooltip: Tooltip;
	sessionId: string;
	analytics: TourAnalytics;
	currentIndex = -1;
	isRunning = false;
	_resizeHandler: () => void;

	constructor(tour: Tour, apiUrl?: string) {
		this.tour = tour;
		this.overlay = new Overlay();
		this.highlight = new Highlight();
		this.tooltip = new Tooltip();
		this.sessionId = generateSessionId();
		this.analytics = new TourAnalytics(tour.id, this.sessionId, apiUrl);
		this._resizeHandler = () => this._updateUiForCurrentStep();
	}

	async start() {
		if (!this.tour || !this.tour.steps?.length) {
			console.warn("No tour steps found");
			return;
		}
		if (this.isRunning) return;
		this.isRunning = true;
		this.currentIndex = 0;
		await this._showCurrent();
		this.analytics.track("tour_started");
		window.addEventListener("resize", this._resizeHandler);
	}

	async next() {
		if (!this.isRunning) return;
		this.analytics.track("step_next", {
			stepId: this.tour.steps[this.currentIndex]?.id,
			stepIndex: this.currentIndex,
		});
		if (this.currentIndex < this.tour.steps.length - 1) {
			this.currentIndex++;
			await this._showCurrent();
		} else {
			await this.complete();
		}
	}

	async back() {
		if (!this.isRunning) return;
		if (this.currentIndex > 0) {
			this.currentIndex--;
			await this._showCurrent();
			this.analytics.track("step_back", {
				stepId: this.tour.steps[this.currentIndex].id,
				stepIndex: this.currentIndex,
			});
		}
	}

	async skip() {
		this.analytics.track("tour_skipped");
		this.stop();
	}

	async complete() {
		this.analytics.track("tour_completed");
		this.stop();
		// show tiny completion UI (could be extended)
		const el = document.createElement("div");
		el.textContent = "Tour complete — thanks!";
		el.style.position = "fixed";
		el.style.right = "12px";
		el.style.bottom = "12px";
		el.style.zIndex = "2147483003";
		el.style.background = "#fff";
		el.style.padding = "8px 12px";
		el.style.borderRadius = "8px";
		document.body.appendChild(el);
		setTimeout(() => el.remove(), 3000);
	}

	stop() {
		this.isRunning = false;
		this.currentIndex = -1;
		this.overlay.destroy();
		this.highlight.destroy();
		this.tooltip.destroy();
		window.removeEventListener("resize", this._resizeHandler);
	}

	async _showCurrent() {
		const step = this.tour.steps[this.currentIndex];
		if (!step) return;
		// Resolve element
		let rect: DOMRect | null = null;
		if (step.selector) {
			const el = await waitForElement(step.selector, 4000);
			if (el) {
				scrollToElement(el);
				rect = getBoundingRect(el);
			} else {
				// If no element — we still show tooltip centered
				rect = new DOMRect(window.innerWidth / 2 - 150, 80, 300, 80);
				this.analytics.track("tour_error", {
					metadata: { message: "selector_not_found", selector: step.selector },
				});
			}
		} else {
			// no selector - center top
			rect = new DOMRect(window.innerWidth / 2 - 150, 80, 300, 80);
		}

		// update UI
		this.overlay.setHole(rect);
		this.highlight.moveTo(rect);
		const contentHtml = `
  <div class="tour-close-x" id="tour-close">×</div>

  <div class="tour-progress">${this.currentIndex + 1}/${
			this.tour.steps.length
		}</div>

  <div class="tour-title">${step.title ?? ""}</div>
  <div class="tour-body">${step.content ?? ""}</div>

  <div class="tour-controls">
    <div class="tour-buttons">
      <button class="tour-btn" id="tour-back" ${
				this.currentIndex === 0 ? "disabled" : ""
			}>Back</button>
      <button class="tour-btn tour-btn-primary" id="tour-next">
        ${this.currentIndex === this.tour.steps.length - 1 ? "Finish" : "Next"}
      </button>
    </div>
  </div>

  <div class="tour-dont-show" id="tour-dont-show">Don’t show again</div>
`;

		this.tooltip.show(contentHtml, rect);

		// attach button handlers (delegated)
		setTimeout(() => {
			const next = document.getElementById("tour-next");
			const back = document.getElementById("tour-back");
			const skip = document.getElementById("tour-skip");
			next?.addEventListener("click", () => this.next());
			back?.addEventListener("click", () => this.back());
			skip?.addEventListener("click", () => this.skip());
		}, 50);

		// send analytics: viewed
		this.analytics.track("step_viewed", {
			stepId: step.id,
			stepIndex: this.currentIndex,
		});
	}

	_updateUiForCurrentStep() {
		if (!this.isRunning || this.currentIndex < 0) return;
		// re-evaluate selector location
		const step = this.tour.steps[this.currentIndex];
		if (!step) return;
		const el = step.selector ? document.querySelector(step.selector) : null;
		const rect = el
			? (el as HTMLElement).getBoundingClientRect()
			: new DOMRect(window.innerWidth / 2 - 150, 80, 300, 80);
		this.overlay.setHole(rect);
		this.highlight.moveTo(rect);
		this.tooltip.show(this.tooltip.el.innerHTML, rect);
	}
}
