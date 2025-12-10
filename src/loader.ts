import '../src/styles/completion.css'
import '../src/styles/overlay.css'
import '../src/styles/tooltip.css'
import '../src/styles/highlight.css'
import { TourEngine } from "./core/index";
import type { WidgetTour } from "./types";
class TourLoader {
	private apiBaseUrl: string;

	constructor() {
		this.apiBaseUrl = "https://your-project-url.supabase.co/functions/v1/tours";
	}

	public async init(): Promise<void> {
		const scriptTag = this.findScriptTag();

		if (!scriptTag) {
			console.warn("⚠️ Tour script tag not found.");
			return;
		}

		const tourId = scriptTag.getAttribute("data-tour-id");
		const autoStart = scriptTag.getAttribute("data-auto-start") !== "false";
		const apiUrl = scriptTag.getAttribute("data-api-url");

		if (!tourId) {
			console.error("❌ data-tour-id is required.");
			return;
		}

		if (apiUrl) {
			this.apiBaseUrl = apiUrl;
		}

		try {
			const tour = await this.fetchTour(tourId);
			const engine = new TourEngine(tour);

			if (autoStart) {
				const startEngine = () => setTimeout(() => engine.start(), 500);

				document.readyState === "loading"
					? document.addEventListener("DOMContentLoaded", startEngine)
					: startEngine();
			}

			(window as any).TourWidget = {
				start: () => engine.start(),
			};
		} catch (error) {
			console.error("❌ Failed to load tour:", error);
		}
	}

	private findScriptTag(): HTMLScriptElement | null {
		const scripts = document.querySelectorAll("script[data-tour-id]");
		return scripts[scripts.length - 1] as HTMLScriptElement;
	}

	private async fetchTour(tourId: string): Promise<WidgetTour> {
		let url = this.apiBaseUrl;
		console.log("Initial API URL:", url);
		// Normalize
		if (!url) throw new Error("API URL missing");

		// If user provided direct JSON file -> DO NOT append anything
		if (url.endsWith(".json")) {
			// Do nothing — use url as is
		}
		// If user provided directory ending with tourId -> append index.json
		else if (url.endsWith(tourId)) {
			url = `${url}/index.json`;
		}
		// If user provided base folder -> generate full path
		else {
			url = `${url}/${tourId}/index.json`;
		}

		console.log("📡 Fetching mock tour at:", url);

		const res = await fetch(url);

		if (!res.ok) {
			throw new Error(`Failed to fetch tour: ${res.status}`);
		}

		return await res.json();
	}
}

const loader = new TourLoader();
loader.init();
