import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TextSpec } from "@/features/design-editor/editor-store";
import {
	FONT_FAMILY_CLASS,
	PLAIN_TEXT,
	TEXT_COMBINATIONS,
	TEXT_STYLES,
} from "@/features/design-editor/text-presets";
import { cn } from "@/lib/utils";

/** combination thumbnails show the real text scaled down */
const PREVIEW_SCALE = 0.3;

const STYLE_BUTTON_CLASS: Record<(typeof TEXT_STYLES)[number]["id"], string> = {
	heading: "h-18 text-4xl font-bold",
	subheading: "h-14 text-2xl font-semibold",
	normal: "h-12 text-base",
};

type TextPanelProps = { onAdd: (specs: readonly TextSpec[]) => void };

export function TextPanel({ onAdd }: TextPanelProps) {
	return (
		<>
			<div className="flex h-14 shrink-0 items-center border-b px-4 font-medium">Text</div>
			<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
				<Button variant="outline" className="w-full" onClick={() => onAdd([PLAIN_TEXT])}>
					<PlusIcon /> Add text
				</Button>
				<section className="flex flex-col gap-3">
					<h3 className="text-sm text-muted-foreground">Text styles</h3>
					{TEXT_STYLES.map((style) => (
						<button
							key={style.id}
							type="button"
							onClick={() => onAdd([style.spec])}
							className={cn(
								"w-full rounded-xl border font-sans transition-colors outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring",
								STYLE_BUTTON_CLASS[style.id],
							)}
						>
							{style.label}
						</button>
					))}
				</section>
				<section className="flex flex-col gap-3">
					<h3 className="text-sm text-muted-foreground">Combinations</h3>
					<ul className="grid grid-cols-2 gap-3">
						{TEXT_COMBINATIONS.map((combo) => (
							<li key={combo.id}>
								<button
									type="button"
									aria-label={`Add ${combo.label}`}
									onClick={() => onAdd(combo.specs)}
									className="flex aspect-square w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border p-2 text-center transition-colors outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
								>
									{combo.specs.map((spec) => (
										<span
											key={spec.text}
											className={cn(
												"leading-tight",
												FONT_FAMILY_CLASS[spec.fontFamily],
												spec.isUppercase && "uppercase",
											)}
											// dynamic: scaled from the preset's real size
											style={{
												fontSize: spec.fontSize * PREVIEW_SCALE,
												fontWeight: spec.fontWeight,
												letterSpacing: spec.letterSpacing * PREVIEW_SCALE,
											}}
										>
											{spec.text}
										</span>
									))}
								</button>
							</li>
						))}
					</ul>
				</section>
			</div>
		</>
	);
}
