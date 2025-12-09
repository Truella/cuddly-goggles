import { logTourEvent } from "../api/events";

export class TourAnalytics {
	tourId: string;
	sessionId: string;
	apiEndpoint?: string;

	constructor(tourId: string, sessionId: string, apiEndpoint?: string) {
		this.tourId = tourId;
		this.sessionId = sessionId;
		this.apiEndpoint = apiEndpoint;
	}

	async track(event: string, data: any = {}) {
		const payload = {
			tour_id: this.tourId,
			step_id: data.stepId ?? null,
			event_type: event as any,
			session_id: this.sessionId,
			metadata: data.metadata ?? { stepIndex: data.stepIndex },
		};

		logTourEvent(payload).catch((err) =>
			console.warn("analytics supabase error", err)
		);

		if (this.apiEndpoint) {
			try {
				fetch(this.apiEndpoint, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ event, data }),
				}).catch(() => {});
			} catch {}
		}

		// Dispatch browser event
		window.dispatchEvent(
			new CustomEvent("tour-event", { detail: { event, data: payload } })
		);
	}
}
