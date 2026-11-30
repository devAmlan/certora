import {
	Building2Icon,
	CheckIcon,
	ChevronsUpDownIcon,
	LogOutIcon,
	PlusIcon,
	SettingsIcon,
	UserIcon,
	UserPlusIcon,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

type Team = {
	name: string;
	logo: ReactNode;
	plan: string;
};

type TeamSwitcherProps = {
	teams: Team[];
};

// ponytail: organization settings, invite and log-out have no routes or handlers yet
export function TeamSwitcher({ teams }: TeamSwitcherProps) {
	const { isMobile } = useSidebar();
	const [activeTeam, setActiveTeam] = useState(teams[0]);
	if (!activeTeam) {
		return null;
	}
	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<SidebarMenuButton
								size="lg"
								className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
							/>
						}
					>
						<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
							{activeTeam.logo}
						</div>
						<div className="grid flex-1 text-left text-sm leading-tight">
							<span className="truncate font-medium">{activeTeam.name}</span>
							<span className="truncate text-xs">{activeTeam.plan}</span>
						</div>
						<ChevronsUpDownIcon className="ml-auto" />
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className="w-64"
						align="start"
						side={isMobile ? "bottom" : "right"}
						sideOffset={4}
					>
						<DropdownMenuGroup>
							{teams.map((team) => {
								const isActive = team.name === activeTeam.name;
								return (
									<DropdownMenuItem
										key={team.name}
										onClick={() => setActiveTeam(team)}
										className={cn("gap-2 p-2", isActive && "bg-accent text-primary")}
									>
										<div className="flex size-6 items-center justify-center rounded-md border">
											{team.logo}
										</div>
										<span className="truncate">{team.name}</span>
										{isActive && <CheckIcon className="ml-auto" />}
									</DropdownMenuItem>
								);
							})}
							<DropdownMenuItem className="gap-2 p-2 text-primary">
								<PlusIcon className="text-primary" />
								Add Workspace
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem className="gap-2 p-2" render={<Link to="/settings/account" />}>
								<UserIcon /> Account Settings
							</DropdownMenuItem>
							<DropdownMenuItem className="gap-2 p-2" render={<Link to="/settings/workspace/general" />}>
								<SettingsIcon /> Workspace Settings
							</DropdownMenuItem>
							<DropdownMenuItem className="gap-2 p-2">
								<Building2Icon /> Organization Settings
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem className="gap-2 p-2">
								<UserPlusIcon /> Invite Members
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuItem className="gap-2 p-2">
							<LogOutIcon /> Log Out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
