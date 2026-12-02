import { createFileRoute } from "@tanstack/react-router";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { RecipientList } from "@/features/recipients/components/recipient-list";

export const Route = createFileRoute("/_app/recipients")({ component: RecipientsPage });

function RecipientsPage() {
	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">Recipients</span>
			</header>
			<RecipientList />
		</>
	);
}
