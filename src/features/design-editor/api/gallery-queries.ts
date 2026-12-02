import { queryOptions } from "@tanstack/react-query";
import {
	galleryCategoryListSchema,
	galleryTemplateListSchema,
	galleryTemplateSchema,
} from "@/features/design-editor/schemas";
import { apiFetch } from "@/lib/api-client";

/** gallery content only changes when the backend seed runs */
const GALLERY_STALE_TIME = 10 * 60 * 1000;
/** the gallery is small; one page holds all of it */
const GALLERY_PAGE_SIZE = 100;

/** Gallery content is global, so keys have no workspace id. */
export const galleryKeys = {
	all: ["gallery"] as const,
	categories: () => [...galleryKeys.all, "categories"] as const,
	templates: () => [...galleryKeys.all, "templates"] as const,
	template: (id: string) => [...galleryKeys.all, "template", id] as const,
};

export const galleryCategoriesQueryOptions = queryOptions({
	queryKey: galleryKeys.categories(),
	queryFn: () => apiFetch("/v1/gallery/categories", { schema: galleryCategoryListSchema }),
	staleTime: GALLERY_STALE_TIME,
});

/** Every gallery template, in display order; filter by category/orientation on the client. */
export const galleryTemplatesQueryOptions = queryOptions({
	queryKey: galleryKeys.templates(),
	queryFn: () =>
		apiFetch(`/v1/gallery/templates?limit=${GALLERY_PAGE_SIZE}`, { schema: galleryTemplateListSchema }),
	staleTime: GALLERY_STALE_TIME,
});

export function galleryTemplateQueryOptions(id: string) {
	return queryOptions({
		queryKey: galleryKeys.template(id),
		queryFn: () =>
			apiFetch(`/v1/gallery/templates/${encodeURIComponent(id)}`, { schema: galleryTemplateSchema }),
		staleTime: GALLERY_STALE_TIME,
	});
}
