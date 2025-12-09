import { supabaseClient } from "../lib/supabaseClient";

export type TourEventType =
	| "tour_started"
	| "tour_completed"
	| "tour_skipped"
	| "step_viewed"
	| "step_next"
	| "step_back"
	| "tour_error"
	| "progress_saved";

export async function logTourEvent(params: {
	tour_id: string;
	step_id?: string | null;
	event_type: TourEventType;
	session_id: string;
	metadata?: any;
}) {
	const supabase = supabaseClient.get();
	const payload = {
		tour_id: params.tour_id,
		step_id: params.step_id ?? null,
		event_type: params.event_type,
		session_id: params.session_id,
		metadata: params.metadata ?? null,
		created_at: new Date().toISOString(),
	};

	const { error } = await supabase.from("tour_events").insert(payload);

	if (error) {
		console.warn("logTourEvent error:", error);
	}
}
