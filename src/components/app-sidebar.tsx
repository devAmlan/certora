import {
	AwardIcon,
	ChartLineIcon,
	CircleArrowUpIcon,
	ClipboardListIcon,
	HomeIcon,
	ImageIcon,
	MailIcon,
	PlugIcon,
	RocketIcon,
	SendIcon,
	UsersIcon,
	WorkflowIcon,
} from "lucide-react";
import type { ComponentProps } from "react";
import { type NavGroup, NavMain } from "@/components/nav-main";
import { TeamSwitcher } from "@/components/team-switcher";
import { Button } from "@/components/ui/button";
import { CURRENT_WORKSPACE } from "@/lib/current-workspace";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar";

const teams = [{ name: CURRENT_WORKSPACE.name, logo: <AwardIcon />, plan: CURRENT_WORKSPACE.plan }];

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
	return (
		<Sidebar collapsible="icon" {...props}>
			<SidebarHeader>
				<TeamSwitcher teams={teams} />
			</SidebarHeader>
			<SidebarContent>
				<NavMain groups={groups} />
			</SidebarContent>
			<SidebarFooter className="group-data-[collapsible=icon]:hidden">
				<div className="flex items-center justify-between rounded-lg border p-3 text-sm">
					<span className="flex items-center gap-2">
						<RocketIcon className="size-4" /> Getting Started
					</span>
					<span>33%</span>
				</div>
				<div className="flex flex-col gap-2 rounded-lg bg-muted p-3 text-sm">
					<div className="flex justify-between">
						<span>Certificate Usage</span>
						<span>0 / 250</span>
					</div>
					<div className="h-2 rounded-full bg-border" />
					<Button>
						<CircleArrowUpIcon /> Upgrade
					</Button>
				</div>
			</SidebarFooter>
			<SidebarRail />
		</Sidebar>
	);
}
