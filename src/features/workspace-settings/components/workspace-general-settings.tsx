import { SettingsSection } from "@/components/shared/settings-section";
import { DeleteWorkspace } from "@/features/workspace-settings/components/delete-workspace";
import { WorkspaceGeneralForm } from "@/features/workspace-settings/components/workspace-general-form";
import { useSession } from "@/hooks/use-session";

export function WorkspaceGeneralSettings() {
	const { workspaces, activeWorkspace } = useSession();
	return (
		<div className="min-h-0 flex-1 overflow-y-auto">
			<div className="mx-auto w-full max-w-3xl px-6 py-6 md:py-10">
				<SettingsSection title="Workspace" visuallyHiddenTitle>
					<WorkspaceGeneralForm
						key={activeWorkspace.id}
						id={activeWorkspace.id}
						name={activeWorkspace.name}
						canEdit={activeWorkspace.role === "owner" || activeWorkspace.role === "admin"}
					/>
				</SettingsSection>
				{/* only the owner can delete a workspace */}
				{activeWorkspace.role === "owner" && (
					<SettingsSection title="Delete Workspace">
						<DeleteWorkspace
							name={activeWorkspace.name}
							isOnlyWorkspace={workspaces.length <= 1}
						/>
					</SettingsSection>
				)}
			</div>
		</div>
	);
}
