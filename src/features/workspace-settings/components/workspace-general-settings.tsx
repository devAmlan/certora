import { SettingsSection } from "@/components/shared/settings-section";
import { DeleteWorkspace } from "@/features/workspace-settings/components/delete-workspace";
import { WorkspaceGeneralForm } from "@/features/workspace-settings/components/workspace-general-form";
import { CURRENT_WORKSPACE } from "@/lib/current-workspace";

export function WorkspaceGeneralSettings() {
	return (
		<div className="min-h-0 flex-1 overflow-y-auto">
			<div className="mx-auto w-full max-w-3xl px-6 py-6 md:py-10">
				<SettingsSection title="Workspace" visuallyHiddenTitle>
					<WorkspaceGeneralForm id={CURRENT_WORKSPACE.id} name={CURRENT_WORKSPACE.name} />
				</SettingsSection>
				<SettingsSection title="Delete Workspace">
					<DeleteWorkspace
						name={CURRENT_WORKSPACE.name}
						isOnlyWorkspace={CURRENT_WORKSPACE.memberOfCount <= 1}
					/>
				</SettingsSection>
			</div>
		</div>
	);
}
