import { Link } from "@tanstack/react-router";
import { TriangleAlertIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ComponentProps } from "react";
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

// ponytail: no templates exist yet, so this always shows the "no template" dialog.
// Once templates are fetched, only open the dialog when none exist or none is selected.
export function IssueCredentialsButton(props: ComponentProps<typeof Button>) {
	return (
		<Dialog>
			<DialogTrigger render={<Button {...props} />} />
			<DialogContent className="gap-0 p-0 sm:max-w-md">
				<motion.div
					className="flex flex-col"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
				>
					<DialogHeader>
						<TriangleAlertIcon className="size-10 text-amber-500" strokeWidth={1.5} />
						<DialogTitle>You have no credential templates yet</DialogTitle>
						<DialogDescription>
							You should have at least one credential template to proceed with the issuing process.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter className="grid-flow-row grid-cols-[1fr_1.8fr] [&>*]:px-4">
						<DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
						<Button render={<Link to="/credential-templates/create" />}>Create Credential Template</Button>
					</DialogFooter>
				</motion.div>
			</DialogContent>
		</Dialog>
	);
}
