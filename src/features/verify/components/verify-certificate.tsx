import {
	AwardIcon,
	BadgeCheckIcon,
	CalendarClockIcon,
	FileImageIcon,
	FileTextIcon,
	LoaderCircleIcon,
	SearchXIcon,
	TriangleAlertIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "@/lib/toast";
import { CertificateImage } from "@/components/shared/certificate-image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type PublicCertificate, publicDownloadPath } from "@/features/verify/public-certificate";
import { apiDownload, isApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

const LONG_DATE = new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeZone: "UTC" });

/** `YYYY-MM-DD` as a readable date (read as UTC so it never shifts a day). */
function formatIsoDate(value: string): string {
	return LONG_DATE.format(new Date(`${value}T00:00:00Z`));
}

function PublicShell({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-svh bg-muted/30">
			<header className="border-b bg-background">
				<div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6">
					<AwardIcon className="size-6" aria-hidden />
					<span className="text-lg font-semibold tracking-tight">Certora</span>
					<span className="ml-2 text-sm text-muted-foreground">Certificate verification</span>
				</div>
			</header>
			<main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">{children}</main>
		</div>
	);
}

export function VerifyCertificatePending() {
	return (
		<PublicShell>
			<div className="grid gap-6 lg:grid-cols-[1fr_22rem]" aria-busy>
				<Skeleton className="aspect-[1123/794] w-full rounded-xl" />
				<Skeleton className="h-80 rounded-xl" />
			</div>
		</PublicShell>
	);
}

export function VerifyCertificateNotFound({ code }: { code: string }) {
	return (
		<PublicShell>
			<Card className="mx-auto max-w-lg items-center gap-3 p-10 text-center">
				<SearchXIcon className="size-12 text-muted-foreground/60" strokeWidth={1.5} />
				<h1 className="text-xl font-semibold">Certificate not found</h1>
				<p className="text-sm text-muted-foreground">
					No valid certificate has the code <span className="font-mono">{code.toUpperCase()}</span>. Check the link,
					or contact the organisation that issued it.
				</p>
			</Card>
		</PublicShell>
	);
}

export function VerifyCertificateError({ onRetry }: { onRetry: () => void }) {
	return (
		<PublicShell>
			<Card role="alert" className="mx-auto max-w-lg items-center gap-3 p-10 text-center">
				<TriangleAlertIcon className="size-10 text-amber-500" />
				<p className="text-sm text-muted-foreground">We couldn't check this certificate right now.</p>
				<Button variant="outline" onClick={onRetry}>
					Try again
				</Button>
			</Card>
		</PublicShell>
	);
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="flex flex-col gap-0.5">
			<dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
			<dd className="text-sm">{children}</dd>
		</div>
	);
}

/** The public verification page: the certificate, whether it's valid, and downloads. */
export function VerifyCertificate({ certificate }: { certificate: PublicCertificate }) {
	const [downloading, setDownloading] = useState<"pdf" | "png" | null>(null);
	const isValid = certificate.status === "valid";

	async function handleDownload(format: "pdf" | "png") {
		setDownloading(format);
		try {
			await apiDownload(publicDownloadPath(certificate.code, format), `certificate-${certificate.code}.${format}`);
		} catch (e) {
			toast.error(isApiError(e) ? e.message : "Couldn't download the certificate. Please try again.");
		} finally {
			setDownloading(null);
		}
	}

	return (
		<PublicShell>
			<div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
				<CertificateImage
					src={certificate.imageUrl}
					alt={`${certificate.certificateTemplateName} certificate awarded to ${certificate.recipientName}`}
				/>
				<Card className="gap-6 p-6">
					<div
						role="status"
						className={cn(
							"flex items-start gap-3 rounded-lg border p-3",
							isValid
								? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
								: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
						)}
					>
						{isValid ? (
							<BadgeCheckIcon className="mt-0.5 size-5 shrink-0" />
						) : (
							<CalendarClockIcon className="mt-0.5 size-5 shrink-0" />
						)}
						<div className="flex flex-col gap-0.5">
							<p className="font-semibold">{isValid ? "Verified certificate" : "Expired certificate"}</p>
							<p className="text-sm opacity-80">
								{isValid
									? `Issued by ${certificate.issuerName || "the organisation"} and currently valid.`
									: `Issued by ${certificate.issuerName || "the organisation"}; it expired on ${certificate.expirationDate ? formatIsoDate(certificate.expirationDate) : "its expiry date"}.`}
							</p>
						</div>
					</div>
					<div className="flex flex-col gap-1">
						<h1 className="text-xl font-semibold">{certificate.recipientName}</h1>
						<p className="text-sm text-muted-foreground">{certificate.certificateTemplateName}</p>
					</div>
					{certificate.certificateTemplateDescription && (
						<p className="text-sm text-muted-foreground">{certificate.certificateTemplateDescription}</p>
					)}
					<dl className="grid grid-cols-2 gap-4">
						<Detail label="Issued by">{certificate.issuerName || "—"}</Detail>
						<Detail label="Issue date">{formatIsoDate(certificate.issueDate)}</Detail>
						<Detail label="Expires">
							{certificate.expirationDate ? formatIsoDate(certificate.expirationDate) : "Never"}
						</Detail>
						<Detail label="Certificate ID">
							<span className="font-mono text-xs break-all">{certificate.code}</span>
						</Detail>
					</dl>
					<div className="flex flex-col gap-2">
						<Button disabled={downloading !== null} onClick={() => void handleDownload("pdf")}>
							{downloading === "pdf" ? <LoaderCircleIcon className="animate-spin" /> : <FileTextIcon />} Download PDF
						</Button>
						<Button variant="outline" disabled={downloading !== null} onClick={() => void handleDownload("png")}>
							{downloading === "png" ? <LoaderCircleIcon className="animate-spin" /> : <FileImageIcon />} Download
							image
						</Button>
					</div>
				</Card>
			</div>
		</PublicShell>
	);
}
