import { ImageIcon, PlusIcon } from "lucide-react";
import { motion } from "motion/react";
import type { ReactElement } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { ChooseDesignDialog } from "@/features/credential-templates/components/choose-design-dialog";

export function AttachDesignDialog({ trigger }: { trigger: ReactElement }) {
	return (
		<Dialog>
			<DialogTrigger render={trigger} />
			<DialogContent className="gap-0 p-0 sm:max-w-3xl">
				<motion.div
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
				>
					<DialogHeader className="items-start gap-1.5 border-b px-6 py-5 pr-14 text-left">
						<DialogTitle className="text-xl">
							Select the design(s) you want to attach to the credential template
						</DialogTitle>
						<DialogDescription className="text-sm">Select at least one design to attach to the credential template.</DialogDescription>
					</DialogHeader>
					{/* ponytail: designs list not built; always shows the empty state */}
					<div className="flex min-h-96 flex-col items-center justify-center gap-4 p-6 text-center">
						<ImageIcon className="size-16 text-muted-foreground/40" strokeWidth={1} />
						<p className="max-w-sm text-sm text-muted-foreground">
							You don't have any designs yet. Please create your first design to add it to the credential template.
						</p>
						<ChooseDesignDialog
							trigger={
								<Button variant="outline">
									<PlusIcon /> Create Design Template
								</Button>
							}
						/>
					</div>
				</motion.div>
			</DialogContent>
		</Dialog>
	);
}
