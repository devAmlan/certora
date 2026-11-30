import { Link } from "@tanstack/react-router";
import {
	ArrowLeftIcon,
	DownloadIcon,
	EyeIcon,
	InfoIcon,
	MailIcon,
	SendIcon,
	Trash2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CertificatePreview } from "@/components/shared/certificate-preview";
import { CertificateInfoForm } from "@/features/certificates/components/certificate-info-form";
import type { IssuedCertificate } from "@/lib/certificate-types";

const ISO_DATE = new Intl.DateTimeFormat("en-CA");

export function CertificateDetail({ certificate }: { certificate: IssuedCertificate }) {
	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/certificates" />}>
					<ArrowLeftIcon /> Back
				</Button>
				<Separator orientation="vertical" className="h-4" />
				<h1 className="min-w-0 shrink-0 truncate font-medium font-sans text-base">{certificate.name}</h1>
				{/* ponytail: actions are inert until the certificates API exists */}
				<div className="ml-auto flex items-center gap-2">
					<Button variant="outline" size="sm" aria-label="Delete">
						<Trash2Icon /> <span className="hidden xl:inline">Delete</span>
					</Button>
					<Button variant="outline" size="sm" aria-label="Recipient View">
						<EyeIcon /> <span className="hidden xl:inline">Recipient View</span>
					</Button>
					<Button variant="outline" size="sm" aria-label="Export">
						<DownloadIcon /> <span className="hidden xl:inline">Export</span>
					</Button>
					<Button variant="outline" size="sm" aria-label="Resend Email">
						<MailIcon /> <span className="hidden xl:inline">Resend Email</span>
					</Button>
					<Button variant="outline" size="sm" aria-label="Issue" disabled={certificate.status.approvalStatus === "approved"}>
						<SendIcon /> <span className="hidden xl:inline">Issue</span>
					</Button>
				</div>
			</header>
			<div className="flex min-h-0 flex-1 flex-col overflow-auto md:flex-row md:overflow-hidden">
				<section
					aria-label="Certificate preview"
					className="flex flex-col gap-6 bg-muted/30 p-6 md:min-h-0 md:flex-1 md:overflow-auto"
				>
					{certificate.status.approvalStatus === "approved" && (
						<p
							role="status"
							className="flex items-center gap-2 self-start rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-sm"
						>
							<InfoIcon className="size-4 shrink-0 text-primary" />
							This certificate is issued. Changes will be live upon saving.
						</p>
					)}
					<CertificatePreview
						fields={{
							issuerName: "test org",
							recipientName: certificate.name,
							groupName: certificate.templateName,
							year: String(certificate.createdAt.getFullYear()),
							certificateId: certificate.id,
							issuedOn: ISO_DATE.format(certificate.createdAt),
						}}
					/>
				</section>
				<Tabs defaultValue="info" className="shrink-0 gap-0 border-t md:w-96 md:overflow-auto md:border-t-0 md:border-l">
					<TabsList variant="line" className="w-full shrink-0 border-b px-4">
						<TabsTrigger value="info">Information</TabsTrigger>
						<TabsTrigger value="history">History</TabsTrigger>
						<TabsTrigger value="engagement">Engagement</TabsTrigger>
					</TabsList>
					<TabsContent value="info">
						<CertificateInfoForm certificate={certificate} />
					</TabsContent>
					{/* ponytail: history and engagement have no spec yet */}
					<TabsContent value="history" className="p-6 text-muted-foreground text-sm">
						Certificate history coming soon.
					</TabsContent>
					<TabsContent value="engagement" className="p-6 text-muted-foreground text-sm">
						Engagement tracking coming soon.
					</TabsContent>
				</Tabs>
			</div>
		</>
	);
}
