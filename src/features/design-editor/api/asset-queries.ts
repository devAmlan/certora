import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import type { Upload } from "@/features/design-editor/editor-store";
import { apiFetch, apiUrl } from "@/lib/api-client";

/** how designs reference an uploaded image */
const ASSET_ID_PREFIX = "asset:";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const assetSchema = z.object({
	id: z.string(),
	assetId: z.string(),
	name: z.string(),
	contentType: z.enum(["image/png", "image/jpeg", "image/svg+xml"]),
	sizeBytes: z.number().int(),
	width: z.number().int(),
	height: z.number().int(),
	createdAt: z.iso.datetime(),
});
type Asset = z.infer<typeof assetSchema>;

const assetListSchema = z.object({ data: z.array(assetSchema) });

/** Uploads are per workspace. */
export const assetKeys = {
	list: (workspaceId: string) => ["assets", "list", workspaceId] as const,
};

/** the newest uploads the Uploads panel lists */
const RECENT_UPLOADS = 50;

/** the upload's id in the API, from its design reference (`asset:<uuid>`) */
function uploadUuid(assetId: string): string | undefined {
	if (!assetId.startsWith(ASSET_ID_PREFIX)) return undefined;
	const id = assetId.slice(ASSET_ID_PREFIX.length);
	return UUID.test(id) ? id : undefined;
}

/** URL of an uploaded image (`asset:<uuid>`), served to members of its workspace; `undefined` otherwise. */
export function assetFileUrl(assetId: string): string | undefined {
	const id = uploadUuid(assetId);
	return id === undefined ? undefined : apiUrl(`/v1/assets/${id}/file`);
}

/** an uploaded image as the editor places it */
function toUpload(asset: Asset): Upload {
	return {
		id: asset.assetId,
		name: asset.name,
		url: assetFileUrl(asset.assetId) ?? "",
		width: asset.width,
		height: asset.height,
	};
}

/** The workspace's uploaded images, newest first. */
export function uploadListQueryOptions(workspaceId: string) {
	return queryOptions({
		queryKey: assetKeys.list(workspaceId),
		queryFn: async () =>
			(await apiFetch(`/v1/assets?limit=${RECENT_UPLOADS}`, { schema: assetListSchema })).data.map(toUpload),
		staleTime: 60_000,
	});
}

/** Uploads an image to the workspace (the server checks its type and size again). */
export function useUploadImage(workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (file: File) => {
			const form = new FormData();
			form.append("file", file);
			return toUpload(await apiFetch("/v1/assets", { method: "POST", body: form, schema: assetSchema }));
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: assetKeys.list(workspaceId) }),
	});
}

/**
 * Removes an upload from the workspace's list. Designs and certificates that already use it keep
 * showing it (the server keeps the file).
 */
export function useDeleteUpload(workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (upload: Upload) => {
			const id = uploadUuid(upload.id);
			if (id === undefined) throw new Error("Not an uploaded image");
			await apiFetch(`/v1/assets/${id}`, { method: "DELETE" });
		},
		onSuccess: (_result, upload) => {
			queryClient.setQueryData(assetKeys.list(workspaceId), (uploads: Upload[] | undefined) =>
				uploads?.filter((u) => u.id !== upload.id),
			);
			return queryClient.invalidateQueries({ queryKey: assetKeys.list(workspaceId) });
		},
	});
}
