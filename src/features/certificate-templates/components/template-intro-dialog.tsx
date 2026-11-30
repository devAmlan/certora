import { motion } from "motion/react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const STORAGE_KEY = "certora:template-intro-seen";

function hasSeenIntro() {
	try {
		return localStorage.getItem(STORAGE_KEY) === "1";
	} catch {
		return false;
	}
}

function markIntroSeen() {
	try {
		localStorage.setItem(STORAGE_KEY, "1");
	} catch {
		// storage unavailable: dialog will just show again next visit
	}
}

export function TemplateIntroDialog() {
	const [open, setOpen] = useState(() => !hasSeenIntro());

	function handleOpenChange(next: boolean) {
		setOpen(next);
		if (!next) markIntroSeen();
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-4xl">
				<motion.div
					className="grid md:grid-cols-2"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
				>
					<div className="flex flex-col items-start justify-center gap-4 p-10 py-16">
						<Badge variant="outline">Info</Badge>
						<DialogTitle className="text-2xl font-semibold">What is a Certificate Template?</DialogTitle>
						<DialogDescription className="text-base leading-relaxed text-foreground/80">
							A Certificate Template includes{" "}
							<strong className="text-foreground">all the details and settings for your certificate</strong>{" "}
							— such as its name, design, description, and advanced options like expiration rules or
							recipient permissions.
						</DialogDescription>
						<Button onClick={() => handleOpenChange(false)}>Got It, Thanks!</Button>
					</div>
					{/* ponytail: placeholder until the illustration asset exists */}
					<div className="hidden min-h-96 items-center justify-center bg-muted md:flex" />
				</motion.div>
			</DialogContent>
		</Dialog>
	);
}
