import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireSession } from "@/lib/route-guards";

export const Route = createFileRoute("/_app")({
	beforeLoad: ({ context, location }) =>
		requireSession({ queryClient: context.queryClient, currentPath: location.href }),
	component: AppLayout,
});

function AppLayout() {
	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset className="h-svh overflow-hidden">
				<Outlet />
			</SidebarInset>
		</SidebarProvider>
	);
}
