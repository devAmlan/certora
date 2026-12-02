import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SettingsSidebar } from "@/components/settings-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireSession } from "@/lib/route-guards";

export const Route = createFileRoute("/settings")({
	beforeLoad: ({ context, location }) =>
		requireSession({ queryClient: context.queryClient, currentPath: location.href }),
	component: SettingsLayout,
});

function SettingsLayout() {
	return (
		<SidebarProvider>
			<SettingsSidebar />
			<SidebarInset className="h-svh overflow-hidden">
				<Outlet />
			</SidebarInset>
		</SidebarProvider>
	);
}
