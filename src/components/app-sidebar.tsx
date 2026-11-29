import {
	AwardIcon,
	ChartLineIcon,
	CircleArrowUpIcon,
	ClipboardListIcon,
	HomeIcon,
	ImageIcon,
	MailIcon,
	RocketIcon,
	UsersIcon,
	WaypointsIcon,
} from "lucide-react";
import type { ComponentProps } from "react";
import { type NavGroup, NavMain } from "@/components/nav-main";
import { TeamSwitcher } from "@/components/team-switcher";
import { Button } from "@/components/ui/button";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar";

const teams = [{ name: "amlan's work", logo: <AwardIcon />, plan: "Free" }];

const groups: NavGroup[] = [
	{
		label: "Issue & Track",
		items: [
			{ title: "Dashboard", to: "/dashboard", icon: <HomeIcon /> },
			{
				title: "Credentials",
				icon: <AwardIcon />,
				children: [
					{ title: "Credential Templates", to: "/credential-templates" },
					{ title: "All Credentials", match: ["/credentials"] },
				],
			},
			{ title: "Recipients", icon: <UsersIcon />, badge: "New" },
			{ title: "Pathways", icon: <WaypointsIcon /> },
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
						<span>Credential Usage</span>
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
