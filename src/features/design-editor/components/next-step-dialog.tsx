import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function NextStepDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-4xl">
				<motion.div
					className="grid md:grid-cols-2"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
				>
					<div className="flex flex-col items-start justify-center gap-4 p-10 py-16">
						<Badge variant="outline">Next Step</Badge>
						<DialogTitle className="text-2xl font-semibold">
							Create a <span className="rounded bg-primary/15 px-1">Certificate Template</span> now!
						</DialogTitle>
						<DialogDescription className="text-base leading-relaxed text-foreground/80">
							Let's turn your design into a{" "}
							<strong className="text-foreground">
								complete certificate by creating a Certificate Template
							</strong>{" "}
							— a reusable setup that includes name, description, and other details.
						</DialogDescription>
						<div className="flex gap-2">
							<Button render={<Link to="/certificate-templates/create" />}>Create Certificate Template</Button>
							<Button variant="outline" render={<Link to="/designs" />}>
								Not Now
							</Button>
						</div>
					</div>
					{/* ponytail: placeholder until the illustration asset exists */}
					<div className="hidden min-h-96 bg-muted md:block" />
				</motion.div>
			</DialogContent>
		</Dialog>
	);
}
