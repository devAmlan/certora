import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { IssueCertificatesButton } from "@/components/shared/issue-certificates-button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { CertificateList } from "@/features/certificates/components/certificate-list";

export const Route = createFileRoute("/_app/certificates/")({
	validateSearch: z.object({ templateName: z.string().optional() }),
	component: AllCertificatesPage,
});

function AllCertificatesPage() {
	const { templateName } = Route.useSearch();

	return (
		<>
			<header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
				<SidebarTrigger />
				<Separator orientation="vertical" className="h-4" />
				<span className="font-medium">All Certificates</span>
				<IssueCertificatesButton className="ml-auto">Issue Certificates</IssueCertificatesButton>
			</header>
			{/* keyed so a new template search param re-applies the preset filter */}
			<CertificateList key={templateName} templateName={templateName} />
		</>
	);
}
