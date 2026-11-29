import { Link } from "@tanstack/react-router";
import { BadgeCheckIcon } from "lucide-react";
import { IssueCredentialsButton } from "@/features/dashboard/components/issue-credentials-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const COLUMNS = ["Name", "Email", "Credential Template", "Issue Date", "Status"];

export function RecentCredentials() {
	return (
		<section className="flex flex-col gap-3">
			<div className="flex items-center justify-between">
				<h2 className="text-lg font-semibold">Recent Credentials</h2>
				<Button variant="link" render={<Link to="/dashboard" />}>
					View All Credentials
				</Button>
			</div>
			<Card className="overflow-hidden py-0">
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
				</Table>
				<CardContent className="flex min-h-72 flex-col items-center justify-center gap-4 text-center">
					<BadgeCheckIcon className="size-12 text-muted-foreground/50" />
					<p className="max-w-sm text-sm text-muted-foreground">
						Recent Credentials list will be available once you issue your first credentials.
					</p>
					<IssueCredentialsButton variant="outline">Issue Credentials</IssueCredentialsButton>
				</CardContent>
			</Card>
		</section>
	);
}
