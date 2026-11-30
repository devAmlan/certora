import { useNavigate } from "@tanstack/react-router";
import { TypeToConfirmDialog } from "@/components/shared/type-to-confirm-dialog";
import { Button } from "@/components/ui/button";

export function DeleteAccountDialog() {
	const navigate = useNavigate();

	return (
		<TypeToConfirmDialog
			trigger={
				<Button variant="destructive" className="w-fit">
					Delete account
				</Button>
			}
			title="Delete your account?"
			description="This permanently deletes your account and signs you out. Workspaces you own, with their designs, templates and issued certificates, are deleted too. This can't be undone."
			confirmText="DELETE"
			actionLabel="Delete account"
			// ponytail: no API yet; replace with DELETE /auth/me, then clear the session
			onConfirm={() => void navigate({ to: "/sign-up" })}
		/>
	);
}
