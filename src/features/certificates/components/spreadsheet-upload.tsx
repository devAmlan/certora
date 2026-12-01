import { useNavigate } from "@tanstack/react-router";
import { DownloadIcon, FolderIcon, LoaderCircleIcon, TriangleAlertIcon, UploadIcon } from "lucide-react";
import { type DragEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStartIssuance, useStartSpreadsheetIssuance } from "@/features/certificates/api/issuance-mutations";
import {
	MAX_SPREADSHEET_ROWS,
	parseSpreadsheet,
	SPREADSHEET_ACCEPT,
	SpreadsheetError,
} from "@/features/certificates/spreadsheet/parse-spreadsheet";
import { IssueCertificatesButton } from "@/features/certificate-templates";
import { useSession } from "@/hooks/use-session";
import { isApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

// built in the browser: the columns every issuance needs (header only, so no example row gets
// issued by accident); the mapping table offers the template's other attributes after upload
const TEMPLATE_CSV = "Recipient Name,Recipient Email\r\n";
const TEMPLATE_HREF = `data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE_CSV)}`;

/** Step 1 of a spreadsheet issuance: pick a file, which creates the draft and opens the mapping table. */
export function SpreadsheetUpload({ templateId }: { templateId?: string }) {
	if (!templateId) {
		return (
			<div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
				<p className="max-w-sm text-muted-foreground">Choose a certificate template to issue certificates from.</p>
				<IssueCertificatesButton>Issue Certificates</IssueCertificatesButton>
			</div>
		);
	}
	return <UploadPanel templateId={templateId} />;
}

function UploadPanel({ templateId }: { templateId: string }) {
	const { activeWorkspace } = useSession();
	const navigate = useNavigate();
	const inputRef = useRef<HTMLInputElement>(null);
	const [isReading, setIsReading] = useState(false);
	const [isDragging, setIsDragging] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const startSpreadsheet = useStartSpreadsheetIssuance(activeWorkspace.id);
	const startManual = useStartIssuance(activeWorkspace.id);
	const isBusy = isReading || startSpreadsheet.isPending;

	async function handleFile(file: File | undefined) {
		if (!file || isBusy) return;
		setError(null);
		setIsReading(true);
		try {
			const data = await parseSpreadsheet(file);
			setIsReading(false);
			const issuance = await startSpreadsheet.mutateAsync({ certificateTemplateId: templateId, data });
			void navigate({ to: "/certificates/issuance/$issuanceId", params: { issuanceId: issuance.id } });
		} catch (e) {
			setError(
				e instanceof SpreadsheetError || isApiError(e)
					? e.message
					: "Couldn't upload the spreadsheet. Please try again.",
			);
		} finally {
			setIsReading(false);
			if (inputRef.current) inputRef.current.value = "";
		}
	}

	function handleDrop(event: DragEvent) {
		event.preventDefault();
		setIsDragging(false);
		void handleFile(event.dataTransfer.files[0]);
	}

	function handleSwitchToManual() {
		startManual.mutate(
			{ certificateTemplateId: templateId, method: "manual", hasConsent: true },
			{
				onSuccess: (issuance) =>
					void navigate({ to: "/certificates/issuance/$issuanceId", params: { issuanceId: issuance.id } }),
				onError: (e) => toast.error(isApiError(e) ? e.message : "Couldn't start issuing. Please try again."),
			},
		);
	}

	return (
		<div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6 py-12">
			<div
				onDragOver={(e) => {
					e.preventDefault();
					setIsDragging(true);
				}}
				onDragLeave={() => setIsDragging(false)}
				onDrop={handleDrop}
				className={cn(
					"w-full max-w-2xl overflow-hidden rounded-2xl border border-dashed transition-colors",
					isDragging && "border-primary bg-primary/5",
				)}
			>
				<div className="flex flex-col items-center gap-3 bg-muted/30 px-6 py-10 text-center" aria-live="polite">
					{isBusy ? (
						<LoaderCircleIcon className="size-14 animate-spin text-muted-foreground/50" strokeWidth={1} />
					) : (
						<FolderIcon className="size-14 text-muted-foreground/30" strokeWidth={1} />
					)}
					<p className="mt-2 text-sm font-medium">
						{isReading
							? "Reading your spreadsheet…"
							: startSpreadsheet.isPending
								? "Adding recipients…"
								: "Upload a spreadsheet with recipients’ data from your computer, or drop it here"}
					</p>
					<p className="text-xs text-muted-foreground">
						CSV or XLSX, first row as headers, up to {MAX_SPREADSHEET_ROWS.toLocaleString()} recipients
					</p>
					{error && (
						<p role="alert" className="flex items-center gap-1.5 text-sm text-destructive">
							<TriangleAlertIcon className="size-4 shrink-0" /> {error}
						</p>
					)}
				</div>
				<div className="grid grid-cols-2 divide-x border-t border-dashed">
					<Button
						variant="ghost"
						className="h-14 rounded-none"
						nativeButton={false}
						render={<a href={TEMPLATE_HREF} download="recipients-template.csv" />}
					>
						<DownloadIcon /> Get Spreadsheet Template
					</Button>
					<Button variant="ghost" className="h-14 rounded-none" disabled={isBusy} onClick={() => inputRef.current?.click()}>
						<UploadIcon /> Upload Recipients List
					</Button>
					<input
						ref={inputRef}
						type="file"
						accept={SPREADSHEET_ACCEPT}
						className="hidden"
						onChange={(e) => void handleFile(e.target.files?.[0])}
					/>
				</div>
			</div>
			<p className="mt-6 text-sm">
				or{" "}
				<Button
					variant="link"
					className="h-auto p-0"
					disabled={startManual.isPending || isBusy}
					onClick={handleSwitchToManual}
				>
					Switch to manual recipient upload
				</Button>
			</p>
		</div>
	);
}
