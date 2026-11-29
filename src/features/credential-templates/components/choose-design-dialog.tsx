import { Link } from "@tanstack/react-router";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "lucide-react";
import { motion } from "motion/react";
import { type ReactElement, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CERTIFICATE_CATEGORIES, CERTIFICATE_TEMPLATES } from "@/lib/certificate-templates";

const ALL = "all";

export function ChooseDesignDialog({ trigger }: { trigger: ReactElement }) {
	const [category, setCategory] = useState<string>(ALL);
	const scrollRef = useRef<HTMLDivElement>(null);
	const templates = CERTIFICATE_TEMPLATES.filter((t) => category === ALL || t.category === category);

	return (
		<Dialog>
			<DialogTrigger render={trigger} />
			<DialogContent className="gap-0 p-0 sm:max-w-5xl">
				<motion.div
					className="flex h-[80vh] min-w-0 flex-col"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
				>
					<DialogHeader className="items-start gap-1.5 border-b px-6 py-5 pr-14 text-left">
						<DialogTitle className="text-xl">Choose a design template</DialogTitle>
					</DialogHeader>
					<div className="flex shrink-0 items-center gap-2 border-b px-6">
						<div ref={scrollRef} className="min-w-0 flex-1 overflow-x-auto">
							<Tabs value={category} onValueChange={(v) => setCategory(String(v))}>
								<TabsList variant="line" className="w-max gap-6">
									{[ALL, ...CERTIFICATE_CATEGORIES].map((c) => (
										<TabsTrigger key={c} value={c} className="flex-none">
											{c === ALL ? "All categories" : c}
										</TabsTrigger>
									))}
								</TabsList>
							</Tabs>
						</div>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Scroll categories left"
							onClick={() => scrollRef.current?.scrollBy({ left: -200, behavior: "smooth" })}
						>
							<ChevronLeftIcon />
						</Button>
						<Button
							variant="ghost"
							size="icon-sm"
							aria-label="Scroll categories right"
							onClick={() => scrollRef.current?.scrollBy({ left: 200, behavior: "smooth" })}
						>
							<ChevronRightIcon />
						</Button>
					</div>
					<div className="min-h-0 flex-1 overflow-y-auto">
						<div className="grid grid-cols-3 content-start gap-4 p-6">
							<button
								type="button"
								aria-label="Start with a blank certificate"
								className="flex aspect-[4/3] items-center justify-center rounded-xl border bg-muted/30 text-muted-foreground transition-colors hover:bg-muted/50"
							>
								<PlusIcon />
							</button>
							{templates.map((t) => (
								<div
									key={t.id}
									className="group relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted/30"
								>
									<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/55 opacity-0 backdrop-blur-[2px] transition-opacity group-hover:opacity-100 [&>*]:w-36">
										<Button
											render={<Link to="/designs/create" search={{ designTemplateId: t.id }} />}
										>
											Customize
										</Button>
										<Button variant="outline" className="border-white/50! bg-transparent! text-white! hover:bg-white/15!">
											Preview
										</Button>
									</div>
								</div>
							))}
						</div>
					</div>
				</motion.div>
			</DialogContent>
		</Dialog>
	);
}
