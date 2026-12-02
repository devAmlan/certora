import { z } from "zod";

const envSchema = z.object({
	VITE_ASSETS_URL: z.url("VITE_ASSETS_URL must be set to the assets CDN URL"),
});

/** Assets CDN base URL from `.env` (`VITE_ASSETS_URL`), without a trailing slash. */
const ASSETS_URL = envSchema.parse(import.meta.env).VITE_ASSETS_URL.replace(/\/+$/, "");

const BUILTIN_PREFIX = "builtin:";
const BUILTIN_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Public URL of a built-in asset (`builtin:<name>`, gallery template artwork), or `undefined`
 * for any other asset id.
 */
export function builtinAssetUrl(assetId: string): string | undefined {
	if (!assetId.startsWith(BUILTIN_PREFIX)) return undefined;
	const name = assetId.slice(BUILTIN_PREFIX.length);
	return BUILTIN_NAME.test(name) ? `${ASSETS_URL}/builtin/${name}.svg` : undefined;
}
