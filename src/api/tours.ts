import { supabaseClient } from "../lib/supabaseClient";

export type WidgetStep = {
	id: string;
	selector?: string | null;
	title?: string | null;
	content?: string | null;
	order?: number | null;
};

export type WidgetTour = {
	id: string;
	title: string;
	description?: string | null;
	steps: WidgetStep[];
};

export async function fetchTourConfig(tourId: string): Promise<WidgetTour> {
	const supabase = supabaseClient.get();

	const { data, error } = await supabase
		.from("tours")
		.select(
			`
      id,
      title,
      description,
      tour_steps (
        id,
        step_id,
        title,
        content,
        selector,
        "order"
      )
    `
		)
		.eq("id", tourId)
		.single();

	if (error) throw error;

	const steps = (data.tour_steps || [])
		.sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
		.map((s: any) => ({
			id: s.step_id,
			selector: s.selector,
			title: s.title,
			content: s.content,
			order: s.order,
		}));

	return {
		id: data.id,
		title: data.title,
		description: data.description,
		steps,
	};
}
