import { type ReactElement, useState } from "react";
import { LoadingButton } from "@/components/shared/loading-button";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type RejectCertificatesDialogProps = {
	count: number;
	trigger: ReactElement;
	isPending: boolean;
	/** resolves when the rejection is saved, so the dialog can close */
	onReject: (reason: string) => Promise<unknown>;
};

/** Asks an owner for an optional reason before rejecting certificates. */
export function RejectCertificatesDialog({ count, trigger, isPending, onReject }: RejectCertificatesDialogProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [reason, setReason] = useState("");
	const noun = count === 1 ? "this certificate" : `${count} certificates`;

	async function handleReject() {
		try {
			await onReject(reason.trim());
			setIsOpen(false);
			setReason("");
		} catch {
			// the caller shows the error; keep the dialog open to retry
		}
	}

	return (
		<Dialog open={isOpen} onOpenChange={(open) => !isPending && setIsOpen(open)}>
			<DialogTrigger render={trigger} />
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Reject {noun}?</DialogTitle>
					<DialogDescription>
						{count === 1 ? "It" : "They"} won't be issued. Your team can fix {count === 1 ? "it" : "them"} and send{" "}
						{count === 1 ? "it" : "them"} for approval again.
					</DialogDescription>
				</DialogHeader>
				<div className="flex flex-col gap-2 px-8 pb-8">
					<Label htmlFor="reject-reason">Reason (optional)</Label>
					<Textarea
						id="reject-reason"
						value={reason}
						maxLength={500}
						placeholder="e.g. The course name is wrong"
						onChange={(e) => setReason(e.target.value)}
					/>
				</div>
				<DialogFooter>
					<DialogClose render={<Button variant="outline" disabled={isPending} />}>Cancel</DialogClose>
					<LoadingButton
						variant="destructive"
						isLoading={isPending}
						loadingText="Rejecting…"
						onClick={() => void handleReject()}
					>
						Reject
					</LoadingButton>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
