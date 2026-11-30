import { renderSVG } from "uqr";
import type { QrSource } from "@/features/design-editor/editor-store";
import { svgDataUrl } from "@/features/design-editor/svg";

// ponytail: no verification route yet; point at the real public verify page once it exists
export const VERIFICATION_URL_PLACEHOLDER = "[certificate.verification_url]";
const VERIFY_BASE_URL = "https://certora.app/verify/";

export function verificationUrl(certificateUuid: string): string {
	return `${VERIFY_BASE_URL}${certificateUuid}`;
}

export const QR_SOURCE_LABEL: Record<QrSource, string> = {
	verification: "Verification page QR code",
	custom: "Custom URL QR code",
};

/** pure: QR code for `value` as an SVG data URL; no quiet zone so it lines up with its box */
export function qrDataUrl(value: string, color: string): string {
	return svgDataUrl(renderSVG(value || " ", { border: 0, blackColor: color, whiteColor: "transparent" }));
}
