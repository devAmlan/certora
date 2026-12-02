import { CopyPlusIcon, EllipsisIcon, MoveIcon, RotateCwIcon, Trash2Icon } from "lucide-react";
import { type KeyboardEvent, type PointerEvent, type RefObject, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Attribute } from "@/features/design-editor/attributes";
import { AttributePicker } from "@/features/design-editor/components/attribute-picker";
import { CanvasText } from "@/features/design-editor/components/canvas-text";
import { QrCodeImage } from "@/features/design-editor/components/qr-code-image";
import {
	type EditorAction,
	type EditorElement,
	type ElementPatch,
	elementHeight,
	elementName,
} from "@/features/design-editor/editor-store";
import { pageUnit } from "@/features/design-editor/element-style";
import { cn } from "@/lib/utils";

const MIN_SIZE = 16;
const NUDGE = 1;
const NUDGE_LARGE = 10;
const ROTATE_SNAP = 15;

type Corner = "nw" | "ne" | "sw" | "se";
const CORNERS: { id: Corner; className: string }[] = [
	{ id: "nw", className: "top-0 left-0 -translate-1/2 cursor-nwse-resize" },
	{ id: "ne", className: "top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize" },
	{ id: "sw", className: "bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize" },
	{ id: "se", className: "right-0 bottom-0 translate-1/2 cursor-nwse-resize" },
];

type Drag =
	| { kind: "move"; startX: number; startY: number; x: number; y: number }
	| {
			kind: "resize";
			corner: Corner;
			startX: number;
			x: number;
			y: number;
			width: number;
			height: number;
			fontSize: number;
	  }
	| { kind: "rotate"; centerX: number; centerY: number };

/** the caret of the last text edit, kept only while the text is unchanged */
type Caret = { text: string; start: number; end: number };

/** a partial selection is replaced; otherwise (no caret, whole text selected) the placeholder is appended */
function withPlaceholder(text: string, placeholder: string, caret: Caret | null): string {
	const isWholeText = caret !== null && caret.start === 0 && caret.end === text.length;
	if (caret && caret.text === text && !isWholeText) {
		return text.slice(0, caret.start) + placeholder + text.slice(caret.end);
	}
	const separator = text === "" || /\s$/.test(text) ? "" : " ";
	return `${text}${separator}${placeholder}`;
}

type CanvasElementProps = {
	element: EditorElement;
	pageWidth: number;
	pageRef: RefObject<HTMLDivElement | null>;
	isSelected: boolean;
	isEditing: boolean;
	/** attributes the text toolbar can insert */
	attributes: readonly Attribute[];
	dispatch: (action: EditorAction) => void;
};

export function CanvasElement({
	element,
	pageWidth,
	pageRef,
	isSelected,
	isEditing,
	attributes,
	dispatch,
}: CanvasElementProps) {
	const boxRef = useRef<HTMLDivElement>(null);
	const dragRef = useRef<Drag | null>(null);
	const caretRef = useRef<Caret | null>(null);
	const u = pageUnit(pageWidth);
	const label = `${element.kind === "text" ? "Text" : element.kind === "qr" ? "" : "Image"} ${elementName(element)}`.trim();
	const fixedHeight = elementHeight(element);
	const isLocked = element.isLocked === true;

	function screenScale(): number {
		const width = pageRef.current?.getBoundingClientRect().width;
		return width ? width / pageWidth : 1;
	}

	function update(patch: ElementPatch) {
		dispatch({ type: "update", id: element.id, patch });
	}

	function insertAttribute(attribute: Attribute) {
		if (element.kind !== "text") return;
		update({ text: withPlaceholder(element.text, attribute.placeholder, caretRef.current) });
		caretRef.current = null;
	}

	function startDrag(e: PointerEvent<HTMLElement>, drag: Drag) {
		e.stopPropagation();
		e.currentTarget.setPointerCapture(e.pointerId);
		dragRef.current = drag;
	}

	function startMove(e: PointerEvent<HTMLElement>) {
		if (isEditing) return;
		dispatch({ type: "select", id: element.id });
		startDrag(e, { kind: "move", startX: e.clientX, startY: e.clientY, x: element.x, y: element.y });
	}

	function startResize(e: PointerEvent<HTMLElement>, corner: Corner) {
		const scale = screenScale();
		const height =
			fixedHeight ?? (boxRef.current?.offsetHeight ?? 0) / scale;
		startDrag(e, {
			kind: "resize",
			corner,
			startX: e.clientX,
			x: element.x,
			y: element.y,
			width: element.width,
			height,
			fontSize: element.kind === "text" ? element.fontSize : 0,
		});
	}

	function startRotate(e: PointerEvent<HTMLElement>) {
		const rect = boxRef.current?.getBoundingClientRect();
		if (!rect) return;
		startDrag(e, {
			kind: "rotate",
			centerX: rect.left + rect.width / 2,
			centerY: rect.top + rect.height / 2,
		});
	}

	function handlePointerMove(e: PointerEvent<HTMLElement>) {
		const drag = dragRef.current;
		if (!drag) return;
		const scale = screenScale();
		switch (drag.kind) {
			case "move":
				update({
					x: drag.x + (e.clientX - drag.startX) / scale,
					y: drag.y + (e.clientY - drag.startY) / scale,
				});
				break;
			case "resize": {
				// ponytail: resizes along the unrotated axes; fine for small angles
				const isLeft = drag.corner === "nw" || drag.corner === "sw";
				const isTop = drag.corner === "nw" || drag.corner === "ne";
				const dx = ((e.clientX - drag.startX) / scale) * (isLeft ? -1 : 1);
				const width = Math.max(MIN_SIZE, drag.width + dx);
				const ratio = width / drag.width;
				const height = drag.height * ratio;
				update({
					width,
					x: isLeft ? drag.x + drag.width - width : drag.x,
					y: isTop ? drag.y + drag.height - height : drag.y,
					...(element.kind === "text" ? { fontSize: drag.fontSize * ratio } : { height }),
				});
				break;
			}
			case "rotate": {
				const angle =
					(Math.atan2(e.clientY - drag.centerY, e.clientX - drag.centerX) * 180) / Math.PI + 90;
				const snapped = e.shiftKey ? Math.round(angle / ROTATE_SNAP) * ROTATE_SNAP : Math.round(angle);
				update({ rotation: ((snapped % 360) + 360) % 360 });
				break;
			}
			default: {
				const unreachable: never = drag;
				return unreachable;
			}
		}
	}

	function handlePointerUp() {
		dragRef.current = null;
	}

	function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
		if (isEditing || e.target !== e.currentTarget) return;
		const step = e.shiftKey ? NUDGE_LARGE : NUDGE;
		const nudges: Record<string, ElementPatch> = {
			ArrowLeft: { x: element.x - step },
			ArrowRight: { x: element.x + step },
			ArrowUp: { y: element.y - step },
			ArrowDown: { y: element.y + step },
		};
		const nudge = nudges[e.key];
		if (nudge) {
			update(nudge);
		} else if (e.key === "Delete" || e.key === "Backspace") {
			dispatch({ type: "remove", id: element.id });
		} else if (e.key === "Enter" && element.kind === "text") {
			dispatch({ type: "edit", id: element.id });
		} else if (e.key === "Escape") {
			dispatch({ type: "select", id: null });
		} else if (e.key === "d" && (e.metaKey || e.ctrlKey)) {
			dispatch({ type: "duplicate", id: element.id });
		} else {
			return;
		}
		e.preventDefault();
	}

	const dragHandlers = { onPointerMove: handlePointerMove, onPointerUp: handlePointerUp };

	return (
		<div
			className="pointer-events-none absolute"
			// dynamic: element geometry in page units
			style={{
				left: u(element.x),
				top: u(element.y),
				width: u(element.width),
				height: fixedHeight === undefined ? undefined : u(fixedHeight),
			}}
		>
			{/* biome-ignore lint/a11y/useSemanticElements: a draggable canvas object, not a form button */}
			<div
				ref={boxRef}
				role="button"
				tabIndex={isLocked ? -1 : 0}
				aria-disabled={isLocked}
				aria-label={label}
				aria-pressed={isSelected}
				onPointerDown={startMove}
				onDoubleClick={() => element.kind === "text" && dispatch({ type: "edit", id: element.id })}
				onKeyDown={handleKeyDown}
				onFocus={() => !isSelected && dispatch({ type: "select", id: element.id })}
				{...dragHandlers}
				className={cn(
					"relative w-full touch-none outline-none select-none",
					!isLocked && "pointer-events-auto",
					fixedHeight !== undefined && "h-full",
					isEditing ? "cursor-text" : "cursor-move",
					isSelected ? "ring-2 ring-primary" : "hover:ring-1 hover:ring-primary/50",
				)}
				// dynamic: user-set rotation
				style={{ transform: `rotate(${element.rotation}deg)` }}
			>
				{element.kind === "image" ? (
					<img src={element.src} alt={element.name} draggable={false} className="size-full object-fill" />
				) : element.kind === "qr" ? (
					<QrCodeImage element={element} />
				) : (
					<CanvasText
						element={element}
						isEditing={isEditing}
						u={u}
						dispatch={dispatch}
						onCaretLeave={(start, end) => {
							caretRef.current = { text: element.text, start, end };
						}}
					/>
				)}
				{isSelected &&
					!isEditing &&
					!isLocked &&
					CORNERS.map((c) => (
						<span
							key={c.id}
							aria-hidden
							onPointerDown={(e) => startResize(e, c.id)}
							{...dragHandlers}
							className={cn(
								"absolute size-3 touch-none rounded-full border-2 border-primary bg-background",
								c.className,
							)}
						/>
					))}
			</div>
			{isSelected && !isLocked && (
				<div className="pointer-events-auto absolute bottom-full left-1/2 mb-4 flex -translate-x-1/2 gap-0.5 rounded-lg border bg-popover p-1 shadow-md">
					{element.kind === "text" && <AttributePicker attributes={attributes} onPick={insertAttribute} />}
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label="Duplicate"
						onClick={() => dispatch({ type: "duplicate", id: element.id })}
					>
						<CopyPlusIcon />
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						aria-label="Delete"
						onClick={() => dispatch({ type: "remove", id: element.id })}
					>
						<Trash2Icon />
					</Button>
					<DropdownMenu>
						<DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More options" />}>
							<EllipsisIcon />
						</DropdownMenuTrigger>
						<DropdownMenuContent align="start" className="w-auto">
							<DropdownMenuItem
								onClick={() => dispatch({ type: "reorder", id: element.id, direction: "forward" })}
							>
								Bring forward
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => dispatch({ type: "reorder", id: element.id, direction: "backward" })}
							>
								Send backward
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			)}
			{isSelected && !isEditing && !isLocked && (
				<div className="pointer-events-auto absolute top-full left-1/2 mt-4 flex -translate-x-1/2 gap-2">
					<button
						type="button"
						aria-label="Rotate (hold Shift to snap)"
						onPointerDown={startRotate}
						{...dragHandlers}
						className="flex size-7 cursor-grab touch-none items-center justify-center rounded-full border bg-background shadow-sm [&_svg]:size-3.5"
					>
						<RotateCwIcon />
					</button>
					<button
						type="button"
						aria-label="Move"
						onPointerDown={startMove}
						{...dragHandlers}
						className="flex size-7 cursor-move touch-none items-center justify-center rounded-full border bg-background shadow-sm [&_svg]:size-3.5"
					>
						<MoveIcon />
					</button>
				</div>
			)}
		</div>
	);
}
