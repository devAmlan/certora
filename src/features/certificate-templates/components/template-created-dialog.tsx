import { Link } from "@tanstack/react-router";
import { CheckIcon } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function TemplateCreatedDialog({
	open,
	name,
	onOpenChange,
}: {
	open: boolean;
	name: string;
	onOpenChange: (open: boolean) => void;
}) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent showCloseButton={false} className="gap-0 p-0 sm:max-w-md">
				<motion.div
					className="flex flex-col"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
				>
					<div className="flex flex-col items-center gap-5 px-8 pt-10 pb-8 text-center">
					<motion.span
						className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
						initial={{ scale: 0.8 }}
						animate={{ scale: 1 }}
						transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
					>
						<CheckIcon className="size-7" strokeWidth={2.5} />
					</motion.span>
					<div className="flex flex-col gap-2">
						<DialogTitle>
							You've just created a certificate template for{" "}
							<span className="break-words text-primary">“{name}”</span>
						</DialogTitle>
						<DialogDescription>
							Reuse this certificate template whenever you need to issue new certificates to other recipients in the
							future. Ensure it has a proper name since your recipients can see it.
						</DialogDescription>
					</div>
				</div>
					<DialogFooter>
						<Button render={<Link to="/certificate-templates" />}>Got It</Button>
					</DialogFooter>
				</motion.div>
			</DialogContent>
		</Dialog>
	);
}
