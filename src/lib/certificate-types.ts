export type ApprovalStatus = "pending" | "approved" | "rejected";

export type CertificateStatus = {
	approvalStatus: ApprovalStatus;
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
