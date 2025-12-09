export async function waitForElement(
	selector: string,
	timeout = 5000
): Promise<Element | null> {
	const start = Date.now();
	return new Promise((resolve) => {
		const check = () => {
			const el = document.querySelector(selector);
			if (el) return resolve(el);
			if (Date.now() - start >= timeout) return resolve(null);
			requestAnimationFrame(check);
		};
		check();
	});
}

export function scrollToElement(el: Element) {
	try {
		(el as HTMLElement).scrollIntoView({ behavior: "smooth", block: "center" });
	} catch (e) {
		/* ignore */
	}
}

export function getBoundingRect(el: Element) {
	return (el as HTMLElement).getBoundingClientRect();
}
