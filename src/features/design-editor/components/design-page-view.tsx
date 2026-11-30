import { QrCodeImage } from "@/features/design-editor/components/qr-code-image";
import { type EditorElement, elementHeight, type PageSize } from "@/features/design-editor/editor-store";
import { pageUnit, textClassName, textStyle } from "@/features/design-editor/element-style";
import { cn } from "@/lib/utils";

type DesignPageViewProps = {
	elements: readonly EditorElement[];
	page: PageSize;
	className?: string;
	/** CSS width; defaults to filling the parent */
	width?: string;
};

/** read-only render of a design; same geometry as the editor canvas */
export function DesignPageView({ elements, page, className, width }: DesignPageViewProps) {
	const u = pageUnit(page.width);
	function heightOf(element: EditorElement): string | undefined {
		const height = elementHeight(element);
		return height === undefined ? undefined : u(height);
	}

	return (
		<div
			className={cn("@container relative overflow-hidden bg-background", className)}
			// dynamic: paper size and orientation
			style={{ aspectRatio: page.width / page.height, width }}
		>
			{elements.map((element) => (
				<div
					key={element.id}
					className="absolute"
					// dynamic: element geometry in page units
					style={{
						left: u(element.x),
						top: u(element.y),
						width: u(element.width),
						height: heightOf(element),
						transform: `rotate(${element.rotation}deg)`,
					}}
				>
					{element.kind === "image" ? (
						<img src={element.src} alt={element.name} className="size-full object-fill" />
					) : element.kind === "qr" ? (
						<QrCodeImage element={element} />
					) : (
						<span className={textClassName(element)} style={textStyle(element, u)}>
							{element.text}
						</span>
					)}
				</div>
			))}
		</div>
	);
}
