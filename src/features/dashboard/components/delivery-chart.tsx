import { useQuery } from "@tanstack/react-query";
import { ChartColumnIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { IssueCertificatesButton } from "@/features/certificate-templates";
import { useSession } from "@/hooks/use-session";
import { dashboardStatsQueryOptions } from "@/lib/workspace";

const chartConfig = {
	issued: { label: "Issued", color: "var(--primary)" },
	downloaded: { label: "Downloaded", color: "var(--color-emerald-500)" },
} satisfies ChartConfig;

const MONTH = new Intl.DateTimeFormat(undefined, { month: "short", timeZone: "UTC" });
const MONTH_YEAR = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
const utcDate = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

/** Issued vs downloaded certificates per month over the last 12 months. */
export function DeliveryChart() {
	const { activeWorkspace } = useSession();
	const stats = useQuery(dashboardStatsQueryOptions(activeWorkspace.id));

	if (stats.isPending) {
		return (
			<Card className="gap-4 p-6" aria-busy>
				<Skeleton className="h-5 w-48" />
				<Skeleton className="h-64 w-full" />
			</Card>
		);
	}
	if (stats.isError) {
		return (
			<Card role="alert" className="min-h-72 items-center justify-center gap-3 text-sm text-muted-foreground">
				Couldn't load the overview.
				<Button variant="outline" size="sm" onClick={() => void stats.refetch()}>
					Try again
				</Button>
			</Card>
		);
	}
	if (stats.data.issued === 0) {
		return (
			<Card>
				<CardContent className="flex h-full min-h-72 flex-col items-center justify-center gap-4 text-center">
					<ChartColumnIcon className="size-12 text-muted-foreground/50" />
					<p className="max-w-sm text-sm text-muted-foreground">
						Certificates delivery summary analytics will be available once you issue your first certificates.
					</p>
					<IssueCertificatesButton variant="outline">Issue Certificates</IssueCertificatesButton>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="gap-4">
			<CardHeader>
				<CardTitle>Delivery summary</CardTitle>
				<CardDescription>Certificates issued and downloaded by recipients, per month</CardDescription>
			</CardHeader>
			<CardContent>
				<ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
					<BarChart data={stats.data.months} margin={{ left: -16, right: 8 }} barGap={4}>
						<CartesianGrid vertical={false} />
						<XAxis
							dataKey="periodStart"
							tickLine={false}
							axisLine={false}
							tickMargin={8}
							tickFormatter={(value: string) => MONTH.format(utcDate(value))}
						/>
						<YAxis tickLine={false} axisLine={false} allowDecimals={false} width={48} />
						<ChartTooltip
							cursor={false}
							content={
								<ChartTooltipContent
									labelFormatter={(_label, payload) => {
										const periodStart = payload?.[0]?.payload?.periodStart;
										return typeof periodStart === "string" ? MONTH_YEAR.format(utcDate(periodStart)) : "";
									}}
								/>
							}
						/>
						<ChartLegend content={<ChartLegendContent />} />
						<Bar dataKey="issued" fill="var(--color-issued)" radius={[4, 4, 0, 0]} maxBarSize={28} />
						<Bar dataKey="downloaded" fill="var(--color-downloaded)" radius={[4, 4, 0, 0]} maxBarSize={28} />
					</BarChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);
}
