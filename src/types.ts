export interface WidgetTour {
	id: string;
	title: string;
	description: string;
	steps: WidgetTourStep[];
}
export interface WidgetTourStep {
	id: string; 
	selector: string;
	title: string;
	content: string;
	order: number;
	position: string | null;
}
