import { useState } from "react";
import { toast } from "@/lib/toast";
import { SettingsSection } from "@/components/shared/settings-section";
import { Button } from "@/components/ui/button";
import { DEFAULT_BRAND_COLOR } from "@/features/workspace-settings/brand-colors";
import { BrandColorField } from "@/features/workspace-settings/components/brand-color-field";
import { BrandingPreview } from "@/features/workspace-settings/components/branding-preview";
import { LogoField } from "@/features/workspace-settings/components/logo-field";
import { useSession } from "@/hooks/use-session";
import type { ImageFile } from "@/lib/read-image-file";

type Branding = { logo: ImageFile | null; color: string };

// ponytail: no API yet; load from GET /workspace/branding and save with PUT (logo via POST /uploads)
const SAVED_BRANDING: Branding = { logo: null, color: DEFAULT_BRAND_COLOR };

export function BrandingSettings() {
	const { activeWorkspace } = useSession();
	const [saved, setSaved] = useState<Branding>(SAVED_BRANDING);
	const [draft, setDraft] = useState<Branding>(SAVED_BRANDING);
	// remounting the colour field resets its typed text on discard
	const [colorFieldKey, setColorFieldKey] = useState(0);
	const isDirty = draft.logo !== saved.logo || draft.color !== saved.color;

	function handleSave() {
		setSaved(draft);
		toast.success("Branding saved");
	}

	function handleDiscard() {
		setDraft(saved);
		setColorFieldKey((k) => k + 1);
	}

	return (
		<div className="min-h-0 flex-1 overflow-y-auto">
			<div className="mx-auto grid w-full max-w-5xl gap-10 px-6 py-6 md:py-10 lg:grid-cols-[1fr_20rem]">
				<div className="min-w-0">
					<SettingsSection
						title="Logo"
						description="Shown on your certificate pages, the issuer portal and certificate emails."
					>
						<LogoField logo={draft.logo} onChange={(logo) => setDraft((d) => ({ ...d, logo }))} />
					</SettingsSection>
					<SettingsSection
						title="Brand Color"
						description="Used for buttons and links recipients see on your certificate pages."
					>
						<BrandColorField
							key={colorFieldKey}
							value={draft.color}
							onChange={(color) => setDraft((d) => ({ ...d, color }))}
						/>
					</SettingsSection>
					<div className="flex gap-2 pt-2">
						<Button disabled={!isDirty} onClick={handleSave}>
							Save
						</Button>
						<Button variant="ghost" disabled={!isDirty} onClick={handleDiscard}>
							Discard changes
						</Button>
					</div>
				</div>
				<div className="lg:sticky lg:top-10 lg:self-start lg:pt-8">
					<BrandingPreview issuerName={activeWorkspace.name} logo={draft.logo} color={draft.color} />
				</div>
			</div>
		</div>
	);
}
