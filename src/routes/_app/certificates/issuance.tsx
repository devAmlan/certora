import { createFileRoute } from "@tanstack/react-router";
import { ChevronRightIcon } from "lucide-react";
import { Fragment } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { IssuanceTable } from "@/features/certificates/components/issuance-table";
import { SpreadsheetUpload } from "@/features/certificates/components/spreadsheet-upload";

export const Route = createFileRoute("/_app/certificates/issuance")({
	validateSearch: z.object({
		templateId: z.string().optional(),
		method: z.enum(["manual", "spreadsheet"]).optional(),
	}),
	component: IssuancePage,
});

const STEPS = {
	manual: ["1. Add recipients", "2. Preview before issuing"],
	spreadsheet: ["1. Upload spreadsheet", "2. Map columns & Add recipients", "3. Preview before issuing"],
};

function IssuancePage() {
	const { templateId, method = "manual" } = Route.useSearch();

	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				{STEPS[method].map((step, i) => (
					<Fragment key={step}>
						{i > 0 && <ChevronRightIcon className="size-4 text-muted-foreground" />}
						<span className={i === 0 ? "font-medium" : "text-muted-foreground"}>{step}</span>
					</Fragment>
				))}
				{method === "manual" && (
					// ponytail: disabled until at least one recipient can be added
					<Button className="ml-auto" disabled>
						Next: Preview
					</Button>
				)}
			</header>
			{method === "manual" ? <IssuanceTable /> : <SpreadsheetUpload templateId={templateId} />}
		</>
	);
}
