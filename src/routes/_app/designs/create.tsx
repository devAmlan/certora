import confetti from "canvas-confetti";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { NextStepDialog } from "@/features/design-editor/components/next-step-dialog";
import { DesignEditor } from "@/features/design-editor/components/design-editor";

export const Route = createFileRoute("/_app/designs/create")({
	validateSearch: z.object({ designTemplateId: z.string().optional() }),
	component: CreateDesignPage,
});

function celebrate() {
	toast.success("Design template created");
	confetti({ particleCount: 120, spread: 80, startVelocity: 45, origin: { x: 0.5, y: 1 } });
}

// ponytail: no certificate templates exist yet; replace with real data once the API exists
const hasCertificateTemplates = false;

function CreateDesignPage() {
	const [nextStepOpen, setNextStepOpen] = useState(false);

	function handleCreate() {
		celebrate();
		if (!hasCertificateTemplates) setNextStepOpen(true);
	}

	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<Button variant="ghost" size="sm" render={<Link to="/designs" />}>
					<ArrowLeftIcon /> Back
				</Button>
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">New Design Template</span>
				<Input aria-label="Design name" defaultValue="My design #1" className="ml-auto w-72" />
				<Button onClick={handleCreate}>Create Design Template</Button>
			</header>
			<DesignEditor />
			<NextStepDialog open={nextStepOpen} onOpenChange={setNextStepOpen} />
		</>
	);
}
