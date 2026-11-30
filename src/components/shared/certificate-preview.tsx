import { StarIcon } from "lucide-react";
import type { CertificateFields } from "@/lib/certificate-fields";
import { cn } from "@/lib/utils";

function Signatory({ name, role }: { name: string; role: string }) {
	return (
		<div className="flex w-[28cqw] flex-col items-center gap-[1cqw]">
			<span className="w-full border-primary/60 border-b pb-[1cqw] text-center font-semibold text-[2cqw] uppercase">
				{name}
			</span>
			<span className="text-[1.8cqw] text-muted-foreground">{role}</span>
		</div>
	);
}

function Corner({ className }: { className: string }) {
	return <span aria-hidden className={cn("absolute size-[2.5cqw] rounded-full bg-primary-foreground/80", className)} />;
}



type CertificatePreviewProps = { fields: CertificateFields; className?: string };

// ponytail: static dummy design until the certificate renderer exists
export function CertificatePreview({ fields, className }: CertificatePreviewProps) {
	return (
		<div className={cn("@container mx-auto w-full max-w-md", className)}>
		<figure
			aria-label={`Certificate of participation for ${fields.recipientName}`}
			className="relative aspect-[210/297] bg-primary p-[4cqw] shadow-md"
		>
			<Corner className="top-[2cqw] left-[2cqw]" />
			<Corner className="top-[2cqw] right-[2cqw]" />
			<Corner className="bottom-[2cqw] left-[2cqw]" />
			<Corner className="right-[2cqw] bottom-[2cqw]" />
			<div className="flex h-full flex-col items-center rounded-[3cqw] border-[0.6cqw] border-primary-foreground/70 bg-card px-[6cqw] py-[8cqw] text-center text-card-foreground">
				<span className="text-[1.8cqw] text-muted-foreground">{fields.issuerName}</span>
				<h2 className="mt-[4cqw] font-heading text-[7.5cqw] text-primary leading-tight">
					Certificate
					<br />
					of participation
				</h2>
				<span className="mt-[8cqw] text-[1.8cqw] text-muted-foreground uppercase tracking-wider">
					This is to certify that
				</span>
				<span className="mt-[3cqw] font-heading text-[7cqw] italic">{fields.recipientName}</span>
				<span aria-hidden className="mt-[2cqw] h-px w-3/5 bg-primary/60" />
				<p className="mt-[4cqw] text-[1.8cqw] text-muted-foreground leading-relaxed">
					demonstrated exceptional engagement and involvement during the {fields.groupName},
					which took place from 02–04 April 2026, exhibiting an enthusiastic and dedicated approach,
					actively participating for a total of 12 hours.
				</p>
				<div className="mt-auto flex w-full items-end justify-between">
					<Signatory name="Dr. Abbie Robbins" role="Manager" />
					<div className="flex size-[16cqw] flex-col items-center justify-center rounded-full border-[0.4cqw] border-primary/40 bg-primary/5 text-primary">
						<div className="flex">
							<StarIcon className="size-[2.2cqw] fill-current" />
							<StarIcon className="size-[2.8cqw] fill-current" />
							<StarIcon className="size-[2.2cqw] fill-current" />
						</div>
						<span className="font-semibold text-[1.6cqw] uppercase">Completed</span>
						<span className="text-[1.6cqw]">{fields.year}</span>
					</div>
					<Signatory name="James Fraser" role="CTO" />
				</div>
				<span className="mt-[5cqw] text-[1.5cqw] text-muted-foreground">
					Certificate ID: {fields.certificateId} · Issuing Date: {fields.issuedOn}
				</span>
			</div>
		</figure>
		</div>
	);
}
