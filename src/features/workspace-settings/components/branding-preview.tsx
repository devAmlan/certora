import { DownloadIcon, Share2Icon, ShieldCheckIcon } from "lucide-react";
import type { ImageFile } from "@/lib/read-image-file";
import { readableOn } from "@/lib/color";

type BrandingPreviewProps = { issuerName: string; logo: ImageFile | null; color: string };

/** a small mock of the public certificate page with the draft branding applied */
export function BrandingPreview({ issuerName, logo, color }: BrandingPreviewProps) {
	const onColor = readableOn(color);

	return (
		<figure aria-label="Preview of your certificate page" className="flex flex-col gap-2">
			<div className="overflow-hidden rounded-xl border bg-background shadow-sm">
				<div className="flex h-14 items-center gap-3 border-b px-4">
					{logo ? (
						<img src={logo.url} alt="" className="max-h-8 max-w-32 object-contain" />
					) : (
						<span
							aria-hidden
							className="flex size-8 items-center justify-center rounded-md text-sm font-semibold"
							// dynamic: brand colour
							style={{ backgroundColor: color, color: onColor }}
						>
							{issuerName.charAt(0).toUpperCase()}
						</span>
					)}
					<span className="truncate text-sm font-medium">{issuerName}</span>
				</div>
				<div className="flex flex-col gap-4 p-5">
					<div className="aspect-[1.414] w-full rounded-lg border bg-muted/40" />
					<div className="flex flex-col gap-1">
						<span className="text-xs text-muted-foreground">Issued to</span>
						<span className="font-medium">Johnathan Alexander</span>
					</div>
					<div className="flex flex-wrap gap-2">
						<span
							className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
							// dynamic: brand colour with a readable label
							style={{ backgroundColor: color, color: onColor }}
						>
							<DownloadIcon className="size-3.5" /> Download
						</span>
						<span
							className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium"
							// dynamic: brand colour
							style={{ borderColor: color, color }}
						>
							<Share2Icon className="size-3.5" /> Share
						</span>
					</div>
					<span className="flex items-center gap-1.5 text-xs" style={{ color }}>
						<ShieldCheckIcon className="size-3.5" /> Verified certificate
					</span>
				</div>
			</div>
			<figcaption className="text-center text-xs text-muted-foreground">
				How recipients see your certificate page
			</figcaption>
		</figure>
	);
}
