import { Link } from "@tanstack/react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CertificateStatusIcons } from "@/features/certificates/components/certificate-status-icons";
import { formatDate } from "@/lib/format-date";
import type { IssuedCertificate } from "@/lib/certificate-types";

const COLUMNS = ["Name", "Email", "Certificate Template", "Issue Date", "Status"];

/** The given certificates in order (the caller fetches the newest ones). */
export function RecentCertificateTable({ certificates }: { certificates: IssuedCertificate[] }) {
	return (
		<Table>
			<TableHeader className="bg-muted/40">
				<TableRow>
					{COLUMNS.map((c) => (
						<TableHead key={c} className="h-12 px-6">
							{c}
						</TableHead>
					))}
				</TableRow>
			</TableHeader>
			<TableBody>
				{certificates.map((c) => (
					<TableRow key={c.id}>
						<TableCell className="px-6 font-medium">
							<Link
								to="/certificates/$certificateId"
								params={{ certificateId: c.id }}
								className="hover:text-primary hover:underline"
							>
								{c.name}
							</Link>
						</TableCell>
						<TableCell className="px-6 text-muted-foreground">{c.recipientEmail}</TableCell>
						<TableCell className="px-6">{c.templateName}</TableCell>
						<TableCell className="px-6">{formatDate(c.createdAt)}</TableCell>
						<TableCell className="px-6">
							<CertificateStatusIcons status={c.status} />
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	);
}
