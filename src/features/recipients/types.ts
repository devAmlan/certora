import type { IssuedCertificate } from "@/lib/certificate-types";

export type Recipient = {
	id: string;
	name: string;
	email: string;
	createdAt: Date;
	certificates: IssuedCertificate[];
};
