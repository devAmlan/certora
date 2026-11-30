import { Link } from "@tanstack/react-router";
import { DownloadIcon, FolderIcon, UploadIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

// downloadable CSV template: header row only
const TEMPLATE_HREF = `data:text/csv;charset=utf-8,${encodeURIComponent("Recipient Name,Recipient Email\n")}`;

export function SpreadsheetUpload({ templateId }: { templateId?: string }) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [fileName, setFileName] = useState<string | null>(null);

	return (
		<div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-6 py-12">
			<div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-dashed">
				<div className="flex flex-col items-center gap-3 bg-muted/30 px-6 py-10 text-center">
					<FolderIcon className="size-14 text-muted-foreground/30" strokeWidth={1} />
					<p className="mt-2 text-sm font-medium">Upload a spreadsheet with recipients’ data from your computer</p>
					<p className="text-xs text-muted-foreground">We accept CSV, XLSX, and XLS formats</p>
					{fileName && <p className="text-xs text-primary">Selected: {fileName}</p>}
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
					<Button
						variant="ghost"
						className="h-14 rounded-none"
						onClick={() => inputRef.current?.click()}
					>
						<UploadIcon /> Upload Recipients List
					</Button>
					{/* ponytail: the file is only picked, not parsed; step 2 (map columns) is not built */}
					<input
						ref={inputRef}
						type="file"
						accept=".csv,.xlsx,.xls"
						className="hidden"
						onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
					/>
				</div>
			</div>
			<p className="mt-6 text-sm">
				or{" "}
				<Link to="/certificates/issuance" search={{ templateId, method: "manual" }} className="text-primary hover:underline">
					Switch to manual recipient upload
				</Link>
			</p>
		</div>
	);
}
