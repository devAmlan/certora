import { LoaderCircleIcon, UploadIcon } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Upload } from "@/features/design-editor/editor-store";
import { IMAGE_ACCEPT, readImageFile } from "@/lib/read-image-file";
import { cn } from "@/lib/utils";

type UploadsPanelProps = {
	uploads: readonly Upload[];
	usedUploadIds: ReadonlySet<string>;
	/** a new file was uploaded: keep it and place it on the page */
	onUpload: (upload: Upload) => void;
	/** an existing upload was clicked: place another copy on the page */
	onUse: (upload: Upload) => void;
};

export function UploadsPanel({ uploads, usedUploadIds, onUpload, onUse }: UploadsPanelProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isReading, setIsReading] = useState(false);

	async function handleFiles(files: FileList | null) {
		if (!files || files.length === 0) return;
		setIsReading(true);
		for (const file of files) {
			const result = await readImageFile(file);
			if (result.ok) onUpload({ id: crypto.randomUUID(), ...result.image });
			else toast.error(`${file.name}: ${result.error}`);
		}
		setIsReading(false);
	}

	return (
		<>
			<div className="flex h-14 shrink-0 items-center border-b px-4 font-medium">Uploads</div>
			<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
				<div className="flex flex-col gap-3">
					<Button
						variant="outline"
						className="w-full"
						disabled={isReading}
						onClick={() => inputRef.current?.click()}
					>
						{isReading ? <LoaderCircleIcon className="animate-spin" /> : <UploadIcon />} Upload File
					</Button>
					<input
						ref={inputRef}
						type="file"
						accept={IMAGE_ACCEPT}
						multiple
						hidden
						onChange={(e) => {
							void handleFiles(e.currentTarget.files);
							// allow picking the same file again
							e.currentTarget.value = "";
						}}
					/>
					<p className="text-center text-sm text-muted-foreground">SVG, PNG, and JPG files up to 2 MB</p>
				</div>
				{uploads.length > 0 && (
					<section className="flex flex-col gap-3">
						<h3 className="text-sm text-muted-foreground">All Used</h3>
						<ul className="grid grid-cols-2 gap-3">
							{uploads.map((upload) => (
								<li key={upload.id}>
									<button
										type="button"
										aria-label={`Add ${upload.name} to the design`}
										title={upload.name}
										onClick={() => onUse(upload)}
										className={cn(
											"flex aspect-[4/3] w-full items-center justify-center rounded-lg border bg-muted/30 p-2 transition-colors outline-none hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring",
											usedUploadIds.has(upload.id) && "border-primary",
										)}
									>
										<img src={upload.url} alt="" className="max-h-full max-w-full object-contain" />
									</button>
								</li>
							))}
						</ul>
					</section>
				)}
			</div>
		</>
	);
}
