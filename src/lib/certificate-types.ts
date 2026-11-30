export type CertificateStatus = {
	isIssued: boolean;
	isEmailed: boolean;
	isViewed: boolean;
	isShared: boolean;
	isAddedToProfile: boolean;
};

export type IssuedCertificate = {
	id: string;
	name: string;
	recipientEmail: string;
	templateName: string;
	createdAt: Date;
	status: CertificateStatus;
	expiresAt?: Date;
	scheduledAt?: Date;
};
