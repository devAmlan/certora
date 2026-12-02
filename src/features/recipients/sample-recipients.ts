import type { Recipient } from "@/features/recipients/types";
import { SAMPLE_CERTIFICATES } from "@/lib/sample-certificates";

function groupByRecipient(): Recipient[] {
	const byEmail = new Map<string, Recipient>();
	for (const certificate of SAMPLE_CERTIFICATES) {
		const existing = byEmail.get(certificate.recipientEmail);
		if (existing) {
			existing.certificates.push(certificate);
			if (certificate.createdAt < existing.createdAt) existing.createdAt = certificate.createdAt;
			continue;
		}
		byEmail.set(certificate.recipientEmail, {
			id: certificate.recipientEmail,
			name: certificate.name,
			email: certificate.recipientEmail,
			createdAt: certificate.createdAt,
			certificates: [certificate],
		});
	}
	return [...byEmail.values()];
}

// ponytail: derived from sample certificates until recipients come from the API
export const SAMPLE_RECIPIENTS: Recipient[] = groupByRecipient();
