import { type EditorAction, type EditorState, editorReducer } from "@/features/design-editor/editor-store";

/** what undo restores: the document, not the selection */
type Snapshot = Pick<EditorState, "paper" | "orientation" | "elements" | "customAttributes">;

export type EditorHistory = {
	present: EditorState;
	past: readonly Snapshot[];
	future: readonly Snapshot[];
	/** the last recorded change, so a burst of the same change becomes one undo step */
	last: { key: string; at: number } | null;
};

export type HistoryAction =
	/** `at`: when it happened (ms), to merge bursts such as a drag or typing */
	| { type: "apply"; action: EditorAction; at: number }
	| { type: "undo" }
	| { type: "redo" };

/** undo steps kept */
const MAX_STEPS = 100;
/** the same change repeated within this gap (a drag, typing, arrow-key nudges) is one step */
const MERGE_WINDOW_MS = 800;

export function initialHistory(present: EditorState): EditorHistory {
	return { present, past: [], future: [], last: null };
}

function snapshotOf({ paper, orientation, elements, customAttributes }: EditorState): Snapshot {
	return { paper, orientation, elements, customAttributes };
}

function isSameDocument(a: EditorState, b: EditorState): boolean {
	return (
		a.paper === b.paper &&
		a.orientation === b.orientation &&
		a.elements === b.elements &&
		a.customAttributes === b.customAttributes
	);
}

/** changes that merge into one step: updating the same properties of the same element */
function mergeKey(action: EditorAction): string | null {
	return action.type === "update"
		? `${action.id}:${Object.keys(action.patch).sort().join(",")}`
		: null;
}

function restore(state: EditorState, snapshot: Snapshot): EditorState {
	const keepsSelection = snapshot.elements.some((e) => e.id === state.selectedId);
	return {
		...state,
		...snapshot,
		selectedId: keepsSelection ? state.selectedId : null,
		editingId: null,
	};
}

/** The editor reducer with undo/redo: records each document change; selection changes aren't steps. */
export function editorHistoryReducer(history: EditorHistory, action: HistoryAction): EditorHistory {
	switch (action.type) {
		case "apply": {
			const next = editorReducer(history.present, action.action);
			if (isSameDocument(next, history.present)) return { ...history, present: next };
			const key = mergeKey(action.action);
			const isMerged =
				key !== null &&
				history.last?.key === key &&
				action.at - history.last.at < MERGE_WINDOW_MS;
			return {
				present: next,
				past: isMerged ? history.past : [...history.past, snapshotOf(history.present)].slice(-MAX_STEPS),
				future: [],
				last: key === null ? null : { key, at: action.at },
			};
		}
		case "undo": {
			const previous = history.past.at(-1);
			if (!previous) return history;
			return {
				present: restore(history.present, previous),
				past: history.past.slice(0, -1),
				future: [snapshotOf(history.present), ...history.future],
				last: null,
			};
		}
		case "redo": {
			const [next, ...future] = history.future;
			if (!next) return history;
			return {
				present: restore(history.present, next),
				past: [...history.past, snapshotOf(history.present)],
				future,
				last: null,
			};
		}
		default: {
			const unreachable: never = action;
			return unreachable;
		}
	}
}
