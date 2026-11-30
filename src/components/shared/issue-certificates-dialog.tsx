import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { type ComponentType, type ReactElement, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ManualRecipientsPreview } from "@/components/shared/manual-recipients-preview";
import { SpreadsheetUploadPreview } from "@/components/shared/spreadsheet-upload-preview";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Method = "manual" | "spreadsheet";

const METHODS: { value: Method; label: string; badge?: string; Preview: ComponentType<{ className?: string }> }[] = [
	{
		value: "manual",
		label: "Add recipients manually",
		badge: "Ideal for quick start",
		Preview: ManualRecipientsPreview,
	},
	{ value: "spreadsheet", label: "Upload via spreadsheet", Preview: SpreadsheetUploadPreview },
];

export function IssueCertificatesDialog({
	trigger,
	templates,
	defaultTemplateId,
}: {
	trigger: ReactElement;
	templates: { id: string; name: string }[];
	defaultTemplateId?: string;
}) {
	const [method, setMethod] = useState<Method>("manual");
	const [templateId, setTemplateId] = useState(defaultTemplateId ?? templates[0]?.id ?? "");
	const [consent, setConsent] = useState(false);

	return (
		<Dialog>
			<DialogTrigger render={trigger} />
			<DialogContent className="gap-0 p-0 sm:max-w-2xl">
				<motion.div
					className="flex flex-col"
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.2, ease: "easeOut" }}
				>
					<div className="flex flex-col gap-5 p-6">
					<DialogHeader className="items-start p-0 text-left">
						<DialogTitle className="text-xl">Select a certificate template &amp; add recipients</DialogTitle>
					</DialogHeader>
					<RadioGroup
						value={method}
						onValueChange={(v) => setMethod(v as Method)}
						className="grid grid-cols-2 gap-4"
					>
						{METHODS.map((m) => (
							<Label
								key={m.value}
								className={cn(
									"relative flex cursor-pointer flex-col overflow-hidden rounded-xl border transition-colors",
									method === m.value ? "border-primary" : "hover:border-primary/40",
								)}
							>
								<m.Preview className="aspect-[16/9] w-full overflow-hidden" />
								{m.badge && (
									<Badge className="absolute top-3 left-0 rounded-l-none rounded-r-md">{m.badge}</Badge>
								)}
								<span className="flex items-center gap-3 p-4 font-normal">
									<RadioGroupItem value={m.value} />
									{m.label}
								</span>
							</Label>
						))}
					</RadioGroup>
					<div className="flex flex-col gap-2">
						<Label htmlFor="certificate-template-name">Certificate Template Name</Label>
						<Select value={templateId} onValueChange={(v) => v && setTemplateId(v)}>
							<SelectTrigger id="certificate-template-name" className="w-full">
								<SelectValue>{templates.find((t) => t.id === templateId)?.name}</SelectValue>
							</SelectTrigger>
							<SelectContent>
								{templates.map((t) => (
									<SelectItem key={t.id} value={t.id}>
										{t.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<Label className="font-normal">
						<Checkbox checked={consent} onCheckedChange={(c) => setConsent(c === true)} />
						I have the right to use the personal data of these recipients
					</Label>
					</div>
					<DialogFooter>
						<DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
						<DialogClose
							render={
								// a link can't be disabled, so only render it once consent is given
								consent ? (
									<Button
										nativeButton={false}
										render={<Link to="/certificates/issuance" search={{ templateId, method }} />}
									/>
								) : (
									<Button disabled />
								)
							}
						>
							Add Recipients
						</DialogClose>
					</DialogFooter>
				</motion.div>
			</DialogContent>
		</Dialog>
	);
}
