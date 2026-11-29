import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { DesignList } from "@/features/designs/components/design-list";

export const Route = createFileRoute("/_app/designs/")({ component: DesignsPage });

function DesignsPage() {
	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">Design Templates</span>
				<Button className="ml-auto" render={<Link to="/designs/create" />}>
					Create Design Template
				</Button>
			</header>
			<DesignList />
		</>
	);
}
