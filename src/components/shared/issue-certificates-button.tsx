import type { ComponentProps } from "react";
import { IssueCertificatesDialog } from "@/components/shared/issue-certificates-dialog";
import { Button } from "@/components/ui/button";
import { CERTIFICATE_TEMPLATES } from "@/lib/certificate-templates";

export function IssueCertificatesButton(props: ComponentProps<typeof Button>) {
	return <IssueCertificatesDialog templates={CERTIFICATE_TEMPLATES} trigger={<Button {...props} />} />;
}
