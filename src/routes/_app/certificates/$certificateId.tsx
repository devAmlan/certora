import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CertificateDetail } from "@/features/certificates/components/certificate-detail";
import { findSampleCertificate } from "@/lib/sample-certificates";

export const Route = createFileRoute("/_app/certificates/$certificateId")({
	loader: ({ params }) => {
		const certificate = findSampleCertificate(params.certificateId);
		if (!certificate) throw notFound();
		return certificate;
	},
	component: CertificatePage,
	notFoundComponent: CertificateNotFound,
});

function CertificatePage() {
	const certificate = Route.useLoaderData();
	return <CertificateDetail certificate={certificate} />;
}

function CertificateNotFound() {
	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
			<p className="text-muted-foreground">This certificate doesn't exist.</p>
			<Button variant="outline" nativeButton={false} render={<Link to="/certificates" />}>
				Back to All Certificates
			</Button>
		</div>
	);
}
