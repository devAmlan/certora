import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { apiFetch } from "@/lib/api-client";

export const publicCertificateSchema = z.object({
	code: z.string(),
	recipientName: z.string(),
	issuerName: z.string(),
	certificateTemplateName: z.string(),
	certificateTemplateDescription: z.string().nullable(),
	issueDate: z.iso.date(),
	expirationDate: z.iso.date().nullable(),
	status: z.enum(["valid", "expired"]),
	imageUrl: z.string(),
});
export type PublicCertificate = z.infer<typeof publicCertificateSchema>;

/** A certificate as anyone with its code sees it (no sign-in). */
export function publicCertificateQueryOptions(code: string) {
	return queryOptions({
		queryKey: ["public-certificate", code.toUpperCase()],
		queryFn: () =>
			apiFetch(`/v1/public/certificates/${encodeURIComponent(code)}`, { schema: publicCertificateSchema }),
		// a 404 is an answer, not a transient failure
		retry: false,
	});
}

export function publicDownloadPath(code: string, format: "pdf" | "png"): string {
	return `/v1/public/certificates/${encodeURIComponent(code)}/download?format=${format}`;
}
