const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export function formatDate(date: Date | undefined): string {
	return date ? DATE_FORMAT.format(date) : "—";
}
