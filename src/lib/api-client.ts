import { z } from "zod";

const envSchema = z.object({
	VITE_API_URL: z.url("VITE_API_URL must be set to the backend URL, e.g. http://localhost:1338"),
});

/** Backend base URL from `.env` (`VITE_API_URL`), without a trailing slash. */
const API_URL = envSchema.parse(import.meta.env).VITE_API_URL.replace(/\/+$/, "");

const apiErrorBodySchema = z.object({
	code: z.string(),
	message: z.string(),
	requestId: z.string().optional(),
});

/** Non-2xx response from the backend, carrying its standard error body. */
export class ApiError extends Error {
	readonly status: number;
	readonly code: string;
	readonly requestId: string | undefined;

	constructor({
		status,
		code,
		message,
		requestId,
	}: {
		status: number;
		code: string;
		message: string;
		requestId?: string;
	}) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.code = code;
		this.requestId = requestId;
	}
}

export function isApiError(error: unknown, status?: number): error is ApiError {
	return error instanceof ApiError && (status === undefined || error.status === status);
}

type ApiRequest<T> = {
	method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
	body?: unknown;
	schema: z.ZodType<T>;
};

type ApiRequestNoContent = {
	method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
	body?: unknown;
	schema?: undefined;
};

const UNREACHABLE_MESSAGE = "Can't reach the server. Check your connection and try again.";

/** True when the backend couldn't be reached at all (offline, down, or a proxy/gateway error). */
export function isServerUnreachable(error: unknown): boolean {
	return error instanceof ApiError && error.code === "SERVER_UNREACHABLE";
}

async function toApiError(res: Response): Promise<ApiError> {
	if (res.status === 502 || res.status === 503 || res.status === 504) {
		return new ApiError({ status: res.status, code: "SERVER_UNREACHABLE", message: UNREACHABLE_MESSAGE });
	}
	const parsed = apiErrorBodySchema.safeParse(await res.json().catch(() => null));
	if (parsed.success) {
		return new ApiError({ status: res.status, ...parsed.data });
	}
	return new ApiError({
		status: res.status,
		code: "UNKNOWN",
		message: "Something went wrong. Please try again.",
	});
}

/**
 * Calls the backend with the session cookie and validates the JSON response with `schema`.
 * Without a schema the response body is ignored (e.g. 204 No Content).
 * Throws `ApiError` on non-2xx responses.
 */
export async function apiFetch<T>(path: string, request: ApiRequest<T>): Promise<T>;
export async function apiFetch(path: string, request?: ApiRequestNoContent): Promise<void>;
export async function apiFetch<T>(
	path: string,
	{ method = "GET", body, schema }: Partial<ApiRequest<T>> = {},
): Promise<T | undefined> {
	let res: Response;
	try {
		res = await fetch(`${API_URL}${path}`, {
			method,
			credentials: "include",
			headers: body === undefined ? undefined : { "Content-Type": "application/json" },
			body: body === undefined ? undefined : JSON.stringify(body),
		});
	} catch {
		// fetch only rejects on network failure (server down, offline, CORS)
		throw new ApiError({ status: 0, code: "SERVER_UNREACHABLE", message: UNREACHABLE_MESSAGE });
	}

	if (!res.ok) {
		throw await toApiError(res);
	}
	if (!schema) {
		return undefined;
	}
	return schema.parse(await res.json());
}
