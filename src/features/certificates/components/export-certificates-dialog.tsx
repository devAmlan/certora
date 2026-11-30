import { type ReactElement, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const FILE_TYPES = [
	{ value: "csv", label: "CSV" },
	{ value: "pdf", label: "PDF" },
	{ value: "png", label: "PNG" },
	{ value: "json", label: "JSON" },
] as const;

type FileType = (typeof FILE_TYPES)[number]["value"];

function isFileType(value: unknown): value is FileType {
	return FILE_TYPES.some((t) => t.value === value);
}

type ExportCertificatesDialogProps = {
	count: number;
	trigger: ReactElement;
};

// ponytail: UI only; Generate Export just closes until the export API exists
export function ExportCertificatesDialog({ count, trigger }: ExportCertificatesDialogProps) {
	const [fileType, setFileType] = useState<FileType>("csv");

	return (
		<Dialog>
			<DialogTrigger render={trigger} />
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>
						Export {count} {count === 1 ? "certificate" : "certificates"}
					</DialogTitle>
					<DialogDescription>
						Choose a file type for the selected certificates. The download starts automatically
						once the export is ready.
					</DialogDescription>
				</DialogHeader>
				<div className="flex flex-col gap-5 px-8 pb-8">
					<div className="flex flex-col gap-2">
						<Label htmlFor="export-file-type">File type</Label>
						<Select
							value={fileType}
							onValueChange={(v) => {
								if (isFileType(v)) setFileType(v);
							}}
						>
							<SelectTrigger id="export-file-type" className="w-full">
								<SelectValue>{FILE_TYPES.find((t) => t.value === fileType)?.label}</SelectValue>
							</SelectTrigger>
							<SelectContent>
								{FILE_TYPES.map((t) => (
									<SelectItem key={t.value} value={t.value}>
										{t.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</div>
				<DialogFooter>
					<DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
					<DialogClose render={<Button />}>Generate Export</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
