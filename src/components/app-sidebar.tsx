import {
	AwardIcon,
	ChartLineIcon,
	ClipboardListIcon,
	HomeIcon,
	ImageIcon,
	MailIcon,
	PlugIcon,
	SendIcon,
	UsersIcon,
	WorkflowIcon,
} from "lucide-react";
import type { ComponentProps } from "react";
import { type NavGroup, NavMain } from "@/components/nav-main";
import { GettingStartedCard } from "@/components/getting-started-card";
import { TeamSwitcher } from "@/components/team-switcher";
import { UsageMeter } from "@/components/usage-meter";
import { useSession } from "@/hooks/use-session";
import { formatPlan } from "@/lib/session";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar";

const groups: NavGroup[] = [
	{
		label: "Issue & Track",
		items: [
			{ title: "Dashboard", to: "/dashboard", icon: <HomeIcon /> },
			{
				title: "Certificates",
				icon: <AwardIcon />,
				children: [
					{ title: "Certificate Templates", to: "/certificate-templates" },
					{ title: "All Certificates", to: "/certificates" },
				],
			},
			{ title: "Recipients", to: "/recipients", icon: <UsersIcon />, badge: "New" },
			{ title: "Analytics", to: "/analytics", icon: <ChartLineIcon /> },
		],
	},
	{
		label: "Assets",
		items: [
			{ title: "Design Templates", to: "/designs", icon: <ImageIcon /> },
			{ title: "Email Templates", icon: <MailIcon /> },
			{ title: "Forms", icon: <ClipboardListIcon /> },
		],
	},
	{
		label: "Workflows",
		items: [
			{ title: "Integrations", icon: <PlugIcon /> },
			{ title: "Automations", icon: <WorkflowIcon /> },
			{ title: "Emails", icon: <SendIcon />, badge: "New" },
		],
	},
];

export function AppSidebar(props: ComponentProps<typeof Sidebar>) {
	const { workspaces, activeWorkspace } = useSession();
	const teams = workspaces.map((workspace) => ({
		id: workspace.id,
		name: workspace.name,
		logo: <AwardIcon />,
		plan: formatPlan(workspace.plan),
	}));
	return (
		<Sidebar collapsible="icon" {...props}>
			<SidebarHeader>
				<TeamSwitcher teams={teams} activeTeamId={activeWorkspace.id} />
			</SidebarHeader>
			<SidebarContent>
				<NavMain groups={groups} />
			</SidebarContent>
			<SidebarFooter className="group-data-[collapsible=icon]:hidden">
				<GettingStartedCard workspaceId={activeWorkspace.id} />
				<UsageMeter workspaceId={activeWorkspace.id} />
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
