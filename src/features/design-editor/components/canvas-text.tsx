import type { EditorAction, TextElement } from "@/features/design-editor/editor-store";
import { textClassName, textStyle } from "@/features/design-editor/element-style";
import { cn } from "@/lib/utils";

type CanvasTextProps = {
	element: TextElement;
	isEditing: boolean;
	u: (n: number) => string;
	dispatch: (action: EditorAction) => void;
};

export function CanvasText({ element, isEditing, u, dispatch }: CanvasTextProps) {
	// dynamic: the element's own typography, scaled with the page
	const style = textStyle(element, u);

	if (!isEditing) {
		return (
			<span className={textClassName(element)} style={style}>
				{element.text}
			</span>
		);
	}
	return (
		<textarea
			aria-label="Edit text"
			// biome-ignore lint/a11y/noAutofocus: entering edit mode should put the caret in the text
			autoFocus
			value={element.text}
			onChange={(e) => dispatch({ type: "update", id: element.id, patch: { text: e.target.value } })}
			onBlur={() => dispatch({ type: "edit", id: null })}
			onKeyDown={(e) => {
				if (e.key === "Escape") e.currentTarget.blur();
			}}
			onFocus={(e) => e.currentTarget.select()}
			className={cn(textClassName(element), "field-sizing-content resize-none bg-transparent p-0 outline-none")}
			style={style}
		/>
	);
}
