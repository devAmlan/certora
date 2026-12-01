import type { IssuedCertificate } from "@/lib/certificate-types";
import type { Certificate } from "./schemas";

/** A date-only API value (`YYYY-MM-DD`) as a local-midnight Date, so it displays as that day. */
function localDate(value: string): Date {
	const [year = 0, month = 1, day = 1] = value.split("-").map(Number);
	return new Date(year, month - 1, day);
}

/**
 * The shape the certificate table and detail screens use. Approval isn't in the API yet, so issued
 * certificates read as approved; engagement comes from the API (all false until tracking exists).
 */
export function toIssuedCertificate(certificate: Certificate): IssuedCertificate {
	return {
		id: certificate.id,
		name: certificate.name,
		recipientEmail: certificate.recipient.email,
		templateName: certificate.certificateTemplate.name,
		createdAt: localDate(certificate.issueDate),
		status: {
			approvalStatus: certificate.status === "draft" ? "pending" : "approved",
			...certificate.engagement,
		},
		expiresAt: certificate.expirationDate ? localDate(certificate.expirationDate) : undefined,
		scheduledAt: certificate.scheduledAt ? new Date(certificate.scheduledAt) : undefined,
	};
}
