import { Link } from "@tanstack/react-router";
import {
	BracesIcon,
	Building2Icon,
	CodeIcon,
	CreditCardIcon,
	DownloadIcon,
	FileClockIcon,
	LandmarkIcon,
	MailIcon,
	SettingsIcon,
	ShieldCheckIcon,
	TypeIcon,
	UserIcon,
	UsersIcon,
	ChevronLeftIcon,
} from "lucide-react";
import type { ComponentProps } from "react";
import { type NavGroup, NavMain } from "@/components/nav-main";
import {
	Sidebar,
	SidebarContent,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

// ponytail: only Account, Workspace › General, Team Members and Issuer › Branding are built; the rest render as "#" until their pages exist
const groups: NavGroup[] = [
	{
		label: "User",
		items: [
			{ title: "Account", to: "/settings/account", icon: <UserIcon /> },
			{ title: "Export History", icon: <DownloadIcon />, badge: "Coming soon", isDisabled: true },
		],
	},
	{
		label: "Workspace",
		items: [
			{ title: "General", to: "/settings/workspace/general", icon: <SettingsIcon /> },
			{
				title: "Issuer",
				icon: <LandmarkIcon />,
				children: [
					{ title: "General" },
					{ title: "Branding", to: "/settings/workspace/issuer/branding" },
					{ title: "Custom Domain" },
					{ title: "Issuer's Portal" },
					{ title: "Printing" },
				],
			},
			{ title: "Email Settings", icon: <MailIcon /> },
			{ title: "Attributes", icon: <BracesIcon /> },
			{ title: "Custom Fonts", icon: <TypeIcon /> },
			{ title: "Team Members", to: "/settings/workspace/team", icon: <UsersIcon /> },
			{ title: "Roles", icon: <ShieldCheckIcon /> },
			{ title: "Activity Logs", icon: <FileClockIcon /> },
			{ title: "Developers", icon: <CodeIcon /> },
		],
	},
	{
		label: "Organization",
		items: [
			{ title: "General", icon: <Building2Icon /> },
			{ title: "Billing", icon: <CreditCardIcon /> },
		],
	},
];

export function SettingsSidebar(props: ComponentProps<typeof Sidebar>) {
	return (
		<Sidebar collapsible="offcanvas" {...props}>
			<SidebarHeader className="h-14 justify-center border-b">
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton render={<Link to="/dashboard" />} aria-label="Back to the app">
							<ChevronLeftIcon />
							<span className="font-medium">Settings</span>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain groups={groups} />
			</SidebarContent>
		</Sidebar>
	);
}
