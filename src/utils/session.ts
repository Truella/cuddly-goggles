
export function generateSessionId(prefix = "sess") {
	return `${prefix}_${Math.random().toString(36).slice(2, 12)}`;
}
