import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useCreateDesign } from "@/features/designs/api/design-mutations";
import type { Design } from "@/features/designs/schemas";
import { apiFetch } from "@/lib/api-client";
import { designSchema } from "@/features/designs/schemas";
import type { DesignDocument } from "@/shared/design-document";

/** wait for a pause in editing, as autosave does */
const CREATE_DELAY_MS = 1000;

type Values = { name: string; document: DesignDocument };

/** `edit`: created because it was edited; `button`: the user asked to create it */
export type CreatedBy = "edit" | "button";

/**
 * A new design is created as soon as it's edited (after a short pause), so nothing is lost on a
 * reload; the caller then moves to the edit page, which autosaves. `createNow` creates it at once
 * (the Create button); either way only one design is created. Edits made while the request is in
 * flight are saved right after it, before `onCreated`.
 */
export function useCreateOnFirstChange(
	workspaceId: string,
	values: Values,
	onCreated: (design: Design, createdBy: CreatedBy) => void,
): { isCreating: boolean; error: Error | null; createNow: () => void } {
	const createDesign = useCreateDesign(workspaceId);
	const name = values.name.trim();
	const snapshot = JSON.stringify({ name, document: values.document });
	const [initialSnapshot] = useState(snapshot);
	const latestRef = useRef({ snapshot, values: { name, document: values.document } });
	const hasStartedRef = useRef(false);

	const isChanged = snapshot !== initialSnapshot;
	const canCreate = isChanged && name !== "";

	useEffect(() => {
		latestRef.current = { snapshot, values: { name, document: values.document } };
	});

	function create(createdBy: CreatedBy) {
		if (hasStartedRef.current || latestRef.current.values.name === "") return;
		hasStartedRef.current = true;
		const sent = latestRef.current;
		createDesign.mutate(
			{ ...sent.values, kind: "certificate" },
			{
				onSuccess: async (design) => {
					// edits made while it was being created
					const latest = latestRef.current;
					const saved =
						latest.snapshot === sent.snapshot || latest.values.name === ""
							? design
							: await apiFetch(`/v1/designs/${encodeURIComponent(design.id)}`, {
									method: "PATCH",
									body: latest.values,
									schema: designSchema,
								}).catch(() => design);
					onCreated(saved, createdBy);
				},
				onError: () => {
					hasStartedRef.current = false;
				},
			},
		);
	}

	const createAfterPause = useEffectEvent(() => create("edit"));

	// syncs the new design to the server once it has content worth keeping
	// biome-ignore lint/correctness/useExhaustiveDependencies: snapshot is the trigger, not a value read here
	useEffect(() => {
		if (!canCreate || hasStartedRef.current) return;
		const timer = window.setTimeout(createAfterPause, CREATE_DELAY_MS);
		return () => window.clearTimeout(timer);
	}, [snapshot, canCreate]);

	// asks before leaving with edits that aren't on the server yet
	useEffect(() => {
		if (!isChanged) return;
		function handleBeforeUnload(event: BeforeUnloadEvent) {
			event.preventDefault();
		}
		window.addEventListener("beforeunload", handleBeforeUnload);
		return () => window.removeEventListener("beforeunload", handleBeforeUnload);
	}, [isChanged]);

	return { isCreating: createDesign.isPending, error: createDesign.error, createNow: () => create("button") };
}
