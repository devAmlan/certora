import type { Recipient } from "@/features/recipients/types";
import { CERTIFICATE_FILTERS } from "@/lib/certificate-filters";
import { liftFilterGroups } from "@/lib/filters";

export const RECIPIENT_FILTERS = liftFilterGroups(CERTIFICATE_FILTERS, (r: Recipient) => r.certificates);
