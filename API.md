# Certora API

HTTP API required by the Certora frontend. Covers every screen that exists today: authentication, dashboard, design templates and the design editor, certificate templates, issuance, certificates, recipients, analytics and public verification.

---

## Conventions

### Base URL

```
/api/v1
```

Public (unauthenticated) endpoints live under `/api/v1/public`.

### Authentication

- Session-based. A successful sign-in or sign-up sets an HTTP-only, secure, same-site session cookie.
- Every endpoint outside `/auth/*` and `/public/*` requires a valid session. Otherwise it returns `401`.
- Every resource belongs to a **workspace**. The active workspace is sent in the `X-Workspace-Id` header. A user can only read or change resources in workspaces they are a member of (`403` otherwise; `404` when the resource is not in that workspace).

### Format

- Request and response bodies are JSON (`Content-Type: application/json`) unless stated otherwise (file upload, file download).
- Field names are `camelCase`.
- Dates are ISO 8601 calendar dates (`2026-11-30`). Timestamps are ISO 8601 in UTC (`2026-11-30T14:40:02Z`).
- IDs are opaque, unguessable strings. Certificate IDs are 16-character alphanumeric codes (`7K2QX9M4A1BZ0P3R`).

### Lists: pagination, sorting, search, filters

All list endpoints accept:

| Query param | Type | Default | Notes |
|---|---|---|---|
| `page` | integer ≥ 1 | `1` | |
| `pageSize` | `10` \| `25` \| `50` \| `100` | `100` | |
| `sort` | string | `-createdAt` | Field name; prefix `-` for descending. `createdAt` is supported everywhere. |
| `q` | string | — | Case-insensitive search over the resource's name/email fields. |

Filters use the same shape everywhere: `filter[<field>]=<value>` for "is", `filter[<field>][not]=<value>` for "is not". Repeat the parameter to select several values (any match). Each list endpoint documents its filter fields.

List response:

```json
{
  "items": [],
  "page": 1,
  "pageSize": 100,
  "totalItems": 0,
  "totalPages": 0
}
```

### Errors

Every error uses one shape:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Human-readable summary.",
    "details": [{ "path": "email", "message": "Enter a valid email address" }]
  }
}
```

`details` is present only for `validation_failed`.

| Status | `code` | When |
|---|---|---|
| 400 | `validation_failed` | Body, query or file fails validation |
| 401 | `unauthenticated` | No or expired session |
| 403 | `forbidden` | Not a member of the workspace, or plan does not include the feature |
| 404 | `not_found` | Resource does not exist in this workspace |
| 409 | `conflict` | Duplicate (e.g. email already registered, attribute name taken) or invalid state (e.g. editing an issued certificate's immutable field) |
| 413 | `payload_too_large` | Upload exceeds the size limit |
| 415 | `unsupported_media_type` | Upload type not allowed |
| 422 | `limit_reached` | Plan quota exhausted (e.g. certificate usage) |
| 429 | `rate_limited` | Too many requests |
| 500 | `internal` | Unexpected error (no internals leaked) |

### Idempotency

`POST` endpoints that issue certificates or send email accept an `Idempotency-Key` header. Repeating a request with the same key returns the original result without repeating the side effect.

### Asynchronous jobs

Long operations (bulk issuance, exports) return `202 Accepted` with a job:

```json
{ "jobId": "job_01…", "status": "queued" }
```

`status` is one of `queued`, `running`, `succeeded`, `failed`. Poll with the resource's job endpoint.

---

## Data models

### User

```json
{ "id": "usr_…", "name": "Amlan", "email": "amlan@example.com", "createdAt": "2026-11-30T09:00:00Z" }
```

### Workspace

```json
{
  "id": "ws_…",
  "name": "amlan's work",
  "plan": "free",
  "role": "owner",
  "supportEmail": null
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | string | |
| `name` | string | Used for the `[issuer.name]` attribute. |
| `supportEmail` | string \| null | Used for `[issuer.support_email]`. |
| `plan` | `free` \| `pro` \| `business` | |
| `role` | `owner` \| `admin` \| `member` | Caller's role. |

### Design

A design template. `document` is serializable JSON and is the single source the renderer uses on client and server.

```json
{
  "id": "dsn_…",
  "name": "My design #1",
  "kind": "certificate",
  "isPrivate": false,
  "document": { "schemaVersion": 1, "page": {}, "elements": [] },
  "thumbnailUrl": "https://…/thumb.png",
  "usedInTemplateCount": 1,
  "createdAt": "…",
  "updatedAt": "…"
}
```

| Field | Type | Notes |
|---|---|---|
| `kind` | `badge` \| `certificate` \| `transcript` \| `training_record` \| `assessment` \| `letter` | |
| `isPrivate` | boolean | Private designs are visible only to their creator. |
| `document.schemaVersion` | integer | Server migrates older versions on read. |
| `document.page.size` | `a4` \| `letter` | |
| `document.page.orientation` | `landscape` \| `portrait` | |
| `document.customAttributes` | Attribute[] | Custom attributes the design defined (see Attribute). |
| `document.elements` | Element[] | Paint order: last is on top. |

#### Element

Coordinates and sizes are in logical page pixels at 96 DPI (A4 portrait = 794 × 1123), independent of zoom.

Common fields: `id`, `kind`, `x`, `y`, `width`, `rotation` (degrees), `isLocked` (boolean).

| `kind` | Extra fields |
|---|---|
| `image` | `assetId` (upload or element-catalog asset), `name`, `height` |
| `text` | `text` (may contain attribute placeholders), `fontSize`, `fontWeight`, `fontFamily` (`sans` \| `serif` \| `script`), `isUppercase`, `isItalic`, `letterSpacing`, `color` (hex) |
| `qr` | `source` (`verification` \| `custom`), `value` (URL or `[certificate.verification_url]`), `color` (hex). Square: height = width. |

### Attribute

A dynamic value a design shows through a placeholder.

```json
{
  "placeholder": "[recipient.name]",
  "label": "Recipient Name",
  "group": "recipient",
  "type": "text",
  "scope": "certificate",
  "dateFormat": null,
  "isCustom": false
}
```

| Field | Type | Notes |
|---|---|---|
| `group` | `recipient` \| `certificate` \| `issuer` \| `certificate_template` \| `custom` | |
| `type` | `text` \| `date` \| `email` | |
| `scope` | `certificate` \| `fixed` | `certificate`: differs per issued certificate (entered at issuance). `fixed`: resolved from workspace or certificate template. |
| `dateFormat` | string \| null | For `date` attributes, e.g. `YYYY-MM-DD`, `DD MMM YYYY`. |

Built-in attributes:

| Placeholder | Label | Group | Type | Scope | Source |
|---|---|---|---|---|---|
| `[recipient.name]` | Recipient Name | recipient | text | certificate | Issuance row |
| `[recipient.email]` | Recipient Email | recipient | email | certificate | Issuance row |
| `[certificate.uuid]` | Certificate UUID | certificate | text | certificate | Generated: 16-char alphanumeric |
| `[certificate.issued_on]` | Issue Date | certificate | date | certificate | Issuance |
| `[certificate.expires_on]` | Expiry Date | certificate | date | certificate | Issuance row or template default |
| `[certificate.verification_url]` | Verification URL | certificate | text | certificate | Generated from UUID |
| `[issuer.name]` | Issuer Name | issuer | text | fixed | Workspace `name` |
| `[issuer.support_email]` | Issuer Support Email | issuer | email | fixed | Workspace `supportEmail` |
| `[certificate_template.name]` | Certificate Template Name | certificate_template | text | fixed | Certificate template |
| `[certificate_template.description]` | Certificate Template Description | certificate_template | text | fixed | Certificate template |

Custom attributes use `[custom.<key>]`, where `<key>` is the label in `snake_case`.

### Upload

```json
{ "id": "upl_…", "name": "logo.png", "url": "https://…", "mimeType": "image/png", "width": 512, "height": 512, "sizeBytes": 48211, "createdAt": "…" }
```

### Certificate template

```json
{
  "id": "ctp_…",
  "name": "The AI Notes",
  "description": "A hands-on programme…",
  "type": "course",
  "level": "intermediate",
  "format": "online",
  "duration": { "value": 12, "unit": "hours" },
  "skills": ["Note-taking", "Prompting"],
  "designIds": ["dsn_…"],
  "designs": [{ "id": "dsn_…", "name": "My design #1", "thumbnailUrl": "…" }],
  "issuedCount": 0,
  "createdAt": "…",
  "updatedAt": "…"
}
```

| Field | Values |
|---|---|
| `type` | `achievement` \| `event` \| `certification` \| `conference` \| `course` \| `membership` \| `license` \| `program` \| null |
| `level` | `introductory` \| `foundational` \| `intermediate` \| `advanced` \| `professional` \| null |
| `format` | `online` \| `offline` \| `hybrid` \| null |
| `duration.unit` | `minutes` \| `hours` \| `days` \| `weeks` \| `months` \| `years` |

### Certificate

```json
{
  "id": "7K2QX9M4A1BZ0P3R",
  "recipient": { "id": "rcp_…", "name": "Ishaan Gupta", "email": "ishaan.gupta@example.com" },
  "name": "Ishaan Gupta",
  "certificateTemplate": { "id": "ctp_…", "name": "test-certificate" },
  "designId": "dsn_…",
  "attributes": { "[custom.course_level]": "Advanced" },
  "status": "issued",
  "engagement": { "isEmailed": true, "isViewed": true, "isShared": false, "isAddedToProfile": false },
  "email": { "status": "sent", "isOpened": true },
  "issueDate": "2026-11-28",
  "expirationDate": "2027-11-28",
  "scheduledAt": null,
  "verificationUrl": "https://…/verify/7K2QX9M4A1BZ0P3R",
  "createdAt": "…",
  "updatedAt": "…"
}
```

| Field | Values / notes |
|---|---|
| `name` | Recipient name as printed on this certificate. Fixed at issuance; not synced from the recipient profile. |
| `status` | `draft` \| `scheduled` \| `issued` \| `expired` |
| `email.status` | `not_sent` \| `sent` \| `bounced` |
| `attributes` | Values for custom attributes used by the design. |

### Recipient

Created automatically when the first certificate is issued to a new email. Identified by email (case-insensitive) within a workspace.

```json
{
  "id": "rcp_…",
  "name": "Ishaan Gupta",
  "email": "ishaan.gupta@example.com",
  "certificateCount": 2,
  "lastCertifiedAt": "2026-11-28T10:00:00Z",
  "createdAt": "…"
}
```

---

## 1. Authentication

### `POST /auth/sign-up`

Creates a user and their first workspace, then starts a session.

Body:

| Field | Type | Rules |
|---|---|---|
| `name` | string | Required, 1–100 chars |
| `email` | string | Required, valid email, stored lowercase |
| `password` | string | Required, 8–128 chars |

`201` → `{ "user": User, "workspace": Workspace }` and session cookie.
Errors: `400`, `409` (email already registered).

### `POST /auth/sign-in`

Body: `{ "email": string, "password": string }`

`200` → `{ "user": User, "workspaces": Workspace[] }` and session cookie.
Errors: `400`, `401` (wrong email or password; same message for both).

### `POST /auth/sign-out`

Ends the session. `204`.

### `GET /auth/me`

`200` → `{ "user": User, "workspaces": Workspace[] }`. Errors: `401`.

---

## 2. Workspace

### `GET /workspaces`

Workspaces the user belongs to (team switcher). `200` → `Workspace[]`.

### `GET /workspace`

Active workspace (from `X-Workspace-Id`). `200` → `Workspace`.

### `PATCH /workspace`

Body (all optional): `{ "name": string, "supportEmail": string | null }`. `200` → `Workspace`. Errors: `400`, `403`.

### `GET /workspace/usage`

Sidebar usage meter.

`200`:

```json
{
  "certificates": { "used": 0, "limit": 250, "period": "year", "resetsAt": "2027-01-01T00:00:00Z" },
  "plan": "free"
}
```

### `GET /workspace/onboarding`

"Getting Started" progress.

`200`:

```json
{
  "percentComplete": 33,
  "steps": [
    { "id": "create_design", "label": "Create a design", "isDone": true },
    { "id": "create_certificate_template", "label": "Create a certificate template", "isDone": false },
    { "id": "issue_certificate", "label": "Issue your first certificate", "isDone": false }
  ]
}
```

---

## 3. Dashboard

### `GET /dashboard/stats`

"Issuing Overview" cards. Window: last 12 months.

`200`:

```json
{
  "issued": 0,
  "opened": 0,
  "shared": 0,
  "from": "2025-11-30",
  "to": "2026-11-30"
}
```

### `GET /dashboard/delivery-summary`

Data for the delivery-summary chart.

Query: `from`, `to` (dates; default last 12 months), `interval` (`day` \| `week` \| `month`, default `month`).

`200`:

```json
{
  "series": [
    { "periodStart": "2026-11-01", "issued": 0, "emailed": 0, "opened": 0, "shared": 0 }
  ]
}
```

### `GET /dashboard/value-delivered`

"Value Delivered" carousel.

`200`:

```json
{
  "co2PreventedKg": 0.75,
  "timeSavedHours": 6,
  "professionalIssuersPercent": 94,
  "viewsPerShare": 2.42,
  "leads": { "isLocked": true, "count": null }
}
```

`leads.isLocked` is `true` when the plan does not include lead tracking.

### Recent Certificates

Uses `GET /certificates?sort=-createdAt&pageSize=10` (see §8).

---

## 4. Design templates

### `GET /designs`

Query: list params plus filters:

| Filter | Values |
|---|---|
| `filter[kind]` | Design `kind` |
| `filter[createdAt][from]`, `filter[createdAt][to]` | Dates |
| `filter[usedInTemplate]` | `true` \| `false` |

Sort fields: `createdAt`, `name`.

`200` → list of Design **without** `document`.

### `POST /designs`

Body:

| Field | Type | Rules |
|---|---|---|
| `name` | string | Required, 1–120 chars |
| `kind` | Design kind | Required |
| `document` | Design document | Required; validated against the document schema |
| `fromGalleryTemplateId` | string | Optional; start from a gallery template instead of `document` |

`201` → Design. Errors: `400`.

### `GET /designs/{designId}`

`200` → Design with `document`. Errors: `404`.

### `PATCH /designs/{designId}`

Body (all optional): `name`, `kind`, `document`, `isPrivate`.

`200` → Design. Errors: `400`, `404`.

Changing a design does not change certificates already issued with it.

### `DELETE /designs/{designId}`

`204`. Errors: `404`, `409` (design is attached to a certificate template; detach first).

### `POST /designs/{designId}/duplicate`

Body: `{ "name": string }` (optional; default "Copy of …"). `201` → Design.

### `POST /designs/{designId}/render`

Renders the design with sample or supplied values. Used for thumbnails and the editor's preview at export quality.

Body:

```json
{
  "document": {},
  "values": { "[recipient.name]": "Johnathan Alexander" },
  "format": "png",
  "dpi": 300
}
```

`document` is optional (defaults to the saved one, so unsaved edits can be previewed). `format`: `png` \| `pdf`. `dpi`: `96` \| `150` \| `300`.

`200` → binary file (`image/png` or `application/pdf`). Errors: `400`, `404`.

---

## 5. Design editor assets

### Gallery templates (Templates panel, "Choose design" dialog)

#### `GET /gallery/categories`

`200` → `[{ "id": "completion", "label": "Completion" }, …]`
(Course, CPD, Completion, Participation, Webinar, Training, Recognition, Achievement.)

#### `GET /gallery/templates`

Query: `category`, `orientation` (`landscape` \| `portrait`), list params.

`200` → list of `{ "id", "name", "category", "orientation", "thumbnailUrl" }`.

#### `GET /gallery/templates/{galleryTemplateId}`

`200` → `{ "id", "name", "category", "orientation", "document" }`.

### Uploads (Uploads panel)

#### `POST /uploads`

`multipart/form-data` with field `file`.

Rules:
- Types: `image/svg+xml`, `image/png`, `image/jpeg`. Type is checked against the file's leading bytes, not only the declared type.
- Max size: 2 MB.
- SVGs are sanitized (scripts, event handlers and external references removed).
- The server generates the stored file name; the client file name is kept only as `name`.

`201` → Upload. Errors: `400`, `413`, `415`.

#### `GET /uploads`

"All Used" list. Query: list params. `200` → list of Upload, newest first.

#### `DELETE /uploads/{uploadId}`

`204`. Errors: `404`, `409` (used in a saved design).

### Element catalog (Elements panel)

#### `GET /elements/categories`

`200`:

```json
[
  { "id": "shapes", "label": "Shapes", "previewItems": [ElementAsset] },
  { "id": "graphics", "label": "Graphics", "previewItems": [ElementAsset] },
  { "id": "ribbons", "label": "Ribbons", "previewItems": [ElementAsset] },
  { "id": "bases", "label": "Bases", "previewItems": [ElementAsset] }
]
```

`previewItems` holds the first items shown in each strip.

#### `GET /elements`

"Show All" for a category. Query: `category` (required), list params.

`200` → list of ElementAsset:

```json
{ "id": "star-row", "label": "Row of five stars", "category": "graphics", "url": "https://…/star-row.svg", "width": 200, "height": 40 }
```

---

## 6. Attributes

### `GET /attributes`

Built-in plus workspace custom attributes (Attributes panel).

`200` → `{ "items": Attribute[] }`, grouped by `group` in the order: recipient, certificate, issuer, certificate_template, custom.

### `POST /attributes`

Creates a custom attribute ("Add Custom Attribute").

Body: `{ "label": string }` (1–60 chars; must contain a letter or digit).

`201` → Attribute with `placeholder` `[custom.<key>]`. Errors: `400`, `409` (label or key already exists).

### `PATCH /attributes/{placeholder}`

`placeholder` URL-encoded. Body (all optional):

| Field | Applies to | Notes |
|---|---|---|
| `label` | custom | Renaming keeps the placeholder key. |
| `dateFormat` | `date` attributes | Format used when rendering issued certificates. |

`200` → Attribute. Errors: `400`, `404`, `409`.

### `DELETE /attributes/{placeholder}`

Custom attributes only. `204`. Errors: `404`, `409` (used by a design or an unissued certificate).

---

## 7. Certificate templates

### `GET /certificate-templates`

Query: list params plus:

| Filter | Values |
|---|---|
| `filter[createdAt][from]`, `filter[createdAt][to]` | Dates |
| `filter[designId]` | Design ID |

Sort fields: `createdAt`, `name`.

`200` → list of Certificate template.

### `POST /certificate-templates`

Body:

| Field | Type | Rules |
|---|---|---|
| `name` | string | Required, 1–120 chars |
| `designIds` | string[] | At least one design |
| `type`, `level`, `format` | enums | Optional |
| `duration` | `{ value: number ≥ 0, unit }` | Optional |
| `description` | string | Optional, ≤ 2000 chars; plain text |
| `skills` | string[] | Optional, each 1–50 chars, ≤ 30 items |

`201` → Certificate template. Errors: `400`, `404` (unknown design).

### `GET /certificate-templates/{templateId}`

`200` → Certificate template. Errors: `404`.

### `PATCH /certificate-templates/{templateId}`

Body: any field from create. `200` → Certificate template. Errors: `400`, `404`.

### `DELETE /certificate-templates/{templateId}`

`204`. Errors: `404`, `409` (has issued certificates).

### `POST /certificate-templates/{templateId}/copy`

Body: `{ "name": string }` (optional). `201` → Certificate template.

### `PUT /certificate-templates/{templateId}/designs`

Attach/detach designs ("Attach design" dialog). Body: `{ "designIds": string[] }` (≥ 1). `200` → Certificate template.

### `GET /certificate-templates/options`

Enum values for the template form.

`200` → `{ "types": [], "levels": [], "formats": [], "durationUnits": [] }`.

---

## 8. Issuance

Flow: choose a certificate template and method → add recipients (manually, or upload and map a spreadsheet) → preview → issue.

### `POST /issuances`

Starts a draft issuance.

Body:

| Field | Type | Rules |
|---|---|---|
| `certificateTemplateId` | string | Required |
| `designId` | string | Optional; defaults to the template's first design |
| `method` | `manual` \| `spreadsheet` | Required |
| `hasConsent` | boolean | Must be `true` ("I have the right to use the personal data of these recipients") |

`201` → Issuance:

```json
{
  "id": "iss_…",
  "certificateTemplateId": "ctp_…",
  "designId": "dsn_…",
  "method": "manual",
  "status": "draft",
  "columns": [
    { "id": "col_1", "title": "Recipient Name", "attribute": "[recipient.name]", "isRequired": true },
    { "id": "col_2", "title": "Recipient Email", "attribute": "[recipient.email]", "isRequired": true }
  ],
  "rowCount": 0,
  "validRowCount": 0,
  "createdAt": "…"
}
```

`columns` starts with every `certificate`-scope attribute the design uses.

`status`: `draft` \| `scheduled` \| `issuing` \| `completed` \| `failed`.

### `GET /issuances/{issuanceId}`

`200` → Issuance.

### `DELETE /issuances/{issuanceId}`

Discards a draft. `204`. Errors: `409` (already issuing or completed).

### Spreadsheet

#### `GET /issuances/spreadsheet-template?certificateTemplateId={id}`

`200` → `text/csv` with one header row of the attribute columns the template's design needs.

#### `POST /issuances/{issuanceId}/spreadsheet`

`multipart/form-data`, field `file`. Types: CSV, XLSX. Max 10 MB, max 10,000 data rows.

`200`:

```json
{
  "sourceColumns": [
    { "index": 0, "header": "Name", "sampleValues": ["Ishaan Gupta", "Kavya Reddy"], "suggestedAttribute": "[recipient.name]" }
  ],
  "rowCount": 120
}
```

Errors: `400` (unreadable, no header row), `413`, `415`.

#### `PUT /issuances/{issuanceId}/column-mapping`

Body:

```json
{
  "mapping": [
    { "sourceIndex": 0, "attribute": "[recipient.name]" },
    { "sourceIndex": 1, "attribute": "[recipient.email]" },
    { "sourceIndex": 2, "attribute": null }
  ]
}
```

`attribute: null` skips the column. Every required attribute must be mapped exactly once.

`200` → Issuance with rows created from the file. Errors: `400`.

### Columns (manual table)

#### `POST /issuances/{issuanceId}/columns`

Body: `{ "title": string, "attribute": string | null }`. `201` → Column.

#### `PATCH /issuances/{issuanceId}/columns/{columnId}`

Body: `{ "title"?: string, "attribute"?: string | null }`. `200` → Column.

#### `DELETE /issuances/{issuanceId}/columns/{columnId}`

Required columns cannot be deleted. `204`. Errors: `409`.

### Rows (recipients in the issuance)

#### `GET /issuances/{issuanceId}/rows`

Query: list params; `filter[validity]` (`valid` \| `invalid`).

`200` → list of Row:

```json
{
  "id": "row_…",
  "values": { "[recipient.name]": "Ishaan Gupta", "[recipient.email]": "ishaan.gupta@example.com" },
  "errors": [{ "attribute": "[recipient.email]", "message": "Enter a valid email" }],
  "isValid": false
}
```

#### `POST /issuances/{issuanceId}/rows`

Body: `{ "rows": [{ "values": {} }] }` (1–500 rows per request). Each row is validated; invalid rows are stored with `errors`.

`201` → `{ "items": Row[] }`.

#### `PATCH /issuances/{issuanceId}/rows/{rowId}`

Body: `{ "values": {} }` (partial). `200` → Row (re-validated).

#### `DELETE /issuances/{issuanceId}/rows/{rowId}`

`204`.

Validation per row:
- `[recipient.name]`: required, 1–200 chars.
- `[recipient.email]`: required, valid email; duplicate emails within one issuance are flagged.
- `date` attributes: valid ISO date; `[certificate.expires_on]` must be after the issue date.
- Text values are treated as plain text (never rendered as HTML).

### Preview

#### `GET /issuances/{issuanceId}/preview`

Query: `rowId` (optional; default first valid row), `format` (`png` \| `pdf`, default `png`).

`200` → rendered certificate for that row. Errors: `404`, `409` (no valid rows).

### Issue

#### `POST /issuances/{issuanceId}/issue`

Headers: `Idempotency-Key` (required).

Body:

| Field | Type | Notes |
|---|---|---|
| `issueDate` | date | Default today |
| `expirationDate` | date \| null | Applied to rows without their own value |
| `scheduledAt` | timestamp \| null | Issue later instead of now |
| `sendEmail` | boolean | Default `true` |

Only valid rows are issued; invalid rows are reported and skipped. Issuing creates or reuses a Recipient per email, generates each certificate's 16-character ID, and counts toward the workspace usage limit.

`202` → `{ "jobId": "job_…", "status": "queued", "issuableRowCount": 118, "skippedRowCount": 2 }`.
Errors: `409` (not a draft, or no valid rows), `422` (`limit_reached`: would exceed the plan's certificate usage).

#### `GET /issuances/{issuanceId}/job`

`200`:

```json
{ "status": "running", "total": 118, "processed": 40, "failed": 0, "errors": [] }
```

---

## 9. Certificates

### `GET /certificates`

"All Certificates", dashboard "Recent Certificates", recipient profile.

Query: list params (`q` searches recipient name and email) plus:

| Filter | Values |
|---|---|
| `filter[certificateTemplateId]` | Template ID (Certificate Template › Name) |
| `filter[status]` | `draft` \| `scheduled` \| `issued` \| `expired` |
| `filter[engagement]` | `viewed` \| `not_viewed` \| `shared` \| `added_to_profile` |
| `filter[issueDate][from]`, `filter[issueDate][to]` | Dates |
| `filter[expirationDate]` | `next_30_days` \| `expired` \| `has_expiration` \| `no_expiration` |
| `filter[scheduled]` | `true` \| `false` |
| `filter[emailStatus]` | `sent` \| `not_sent` \| `bounced` |
| `filter[emailEngagement]` | `opened` \| `not_opened` |
| `filter[recipientId]` | Recipient ID |

All filters support `[not]`. Sort fields: `createdAt`, `issueDate`, `name`.

`200` → list of Certificate.

### `GET /certificates/{certificateId}`

`200` → Certificate. Errors: `404`.

### `PATCH /certificates/{certificateId}`

Information tab "Save".

Body (all optional):

| Field | Type | Rules |
|---|---|---|
| `name` | string | 1–200 chars |
| `email` | string | Valid email. Moves the certificate to the recipient with that email (created if new). |
| `issueDate` | date | |
| `expirationDate` | date \| null | Must be after `issueDate` |
| `attributes` | object | Custom attribute values |

For a `draft` or `scheduled` certificate the change applies in place. For an `issued` certificate the server re-issues: it records the change in history and re-renders the certificate with the same ID. The previous version stays in history.

`200` → Certificate. Errors: `400`, `404`.

### `DELETE /certificates/{certificateId}`

Permanently deletes the certificate; its public verification page stops working. `204`.

### `POST /certificates/{certificateId}/issue`

Issues a `draft` certificate. Headers: `Idempotency-Key`. Body: `{ "sendEmail": boolean }` (default `true`).

`200` → Certificate. Errors: `409` (not a draft), `422` (`limit_reached`).

### `POST /certificates/{certificateId}/resend-email`

Headers: `Idempotency-Key`. `202` → `{ "status": "queued" }`. Errors: `409` (not issued).

### `GET /certificates/{certificateId}/download`

Export a single certificate.

Query: `format` (`pdf` \| `png`, default `pdf`), `dpi` (`150` \| `300`, default `300`).

`200` → binary file with `Content-Disposition: attachment`.

### `GET /certificates/{certificateId}/recipient-view`

"Recipient View": the link the recipient receives.

`200` → `{ "url": "https://…/c/7K2QX9M4A1BZ0P3R" }`.

### `GET /certificates/{certificateId}/history`

History tab.

`200` → list of:

```json
{ "id": "evt_…", "type": "issued", "actor": { "id": "usr_…", "name": "Amlan" }, "changes": [{ "field": "name", "from": "…", "to": "…" }], "occurredAt": "…" }
```

`type`: `created` \| `updated` \| `scheduled` \| `issued` \| `reissued` \| `email_sent` \| `email_bounced` \| `deleted`.

### `GET /certificates/{certificateId}/engagement`

Engagement tab.

`200`:

```json
{
  "views": 12,
  "downloads": 3,
  "shares": { "linkedin": 1, "twitter": 0, "facebook": 0, "link": 2 },
  "addedToProfile": false,
  "events": [{ "type": "viewed", "channel": null, "occurredAt": "…" }]
}
```

### Bulk actions (table selection)

#### `POST /certificates/bulk-delete`

Body: `{ "ids": string[] }` (1–1000). `200` → `{ "deleted": 10 }`.

#### `POST /certificates/bulk-resend-email`

Headers: `Idempotency-Key`. Body: `{ "ids": string[] }`. `202` → `{ "queued": 10, "skipped": 0 }`.

#### `POST /certificates/exports`

See §11.

---

## 10. Recipients

### `GET /recipients`

Query: list params (`q` searches name and email). Filters: the certificate filters from §9, matching recipients with **any** certificate that matches.

`200` → list of Recipient.

### `GET /recipients/{recipientId}`

Profile header and stats.

`200` → Recipient plus `{ "issuerPortalUrl": string | null }`.

### `PATCH /recipients/{recipientId}`

Body: `{ "name": string }` (1–200 chars). Email cannot be changed (it identifies the recipient). Renaming does not change names on issued certificates.

`200` → Recipient. Errors: `400`, `404`.

### `DELETE /recipients/{recipientId}`

Permanently deletes the recipient **and all their certificates**. Cannot be undone. `204`.

### `POST /recipients/bulk-delete`

Body: `{ "ids": string[] }` (1–1000). Same effect as single delete. `200` → `{ "deletedRecipients": 3, "deletedCertificates": 7 }`.

### `GET /recipients/{recipientId}/certificates`

Certificates tab. Same query and response as `GET /certificates` scoped to the recipient.

### `GET /recipients/{recipientId}/activity`

Activity tab.

Query: list params, `filter[type]` (`email_sent` \| `viewed` \| `downloaded` \| `shared` \| `added_to_profile`), `from`, `to`.

`200` → list of `{ "id", "type", "certificateId", "channel", "occurredAt" }`.

---

## 11. Exports

### `POST /exports`

Body:

| Field | Type | Notes |
|---|---|---|
| `resource` | `certificates` \| `recipients` | |
| `ids` | string[] | Optional; export these only |
| `filters` | object | Optional; same filter fields as the resource's list endpoint, used when `ids` is absent |
| `format` | `csv` \| `xlsx` \| `pdf_zip` | `pdf_zip` only for certificates |

`202` → Export (`status: "queued"`).

### `GET /exports`

Export history. Query: list params.

`200` → list of Export:

```json
{ "id": "exp_…", "resource": "recipients", "format": "csv", "status": "succeeded", "rowCount": 120, "downloadUrl": "https://…", "expiresAt": "…", "createdAt": "…" }
```

Exports are deleted 14 days after creation.

### `GET /exports/{exportId}`

`200` → Export.

---

## 12. Analytics

All endpoints accept `from`, `to` (dates; default last 12 months) and `certificateTemplateId` (optional).

### `GET /analytics/summary`

`200` → `{ "issued", "emailed", "opened", "viewed", "shared", "downloaded", "addedToProfile" }` (counts).

### `GET /analytics/engagement-breakdown`

"Recipient Engagement Breakdown".

`200`:

```json
{ "items": [
  { "channel": "download", "count": 25, "percent": 25 },
  { "channel": "linkedin", "count": 40, "percent": 40 },
  { "channel": "twitter", "count": 10, "percent": 10 },
  { "channel": "facebook", "count": 25, "percent": 25 }
] }
```

### `GET /analytics/top-promoters`

"Top Promoters". Query: `limit` (default 10, max 50).

`200` → `{ "items": [{ "recipientId", "name", "views": 185, "channels": ["linkedin", "twitter"] }] }`.

### `GET /analytics/timeseries`

Query: `metric` (`issued` \| `opened` \| `shared` \| `viewed`), `interval` (`day` \| `week` \| `month`).

`200` → `{ "series": [{ "periodStart": "2026-11-01", "value": 0 }] }`.

---

## 13. Public (no authentication)

Rate limited per IP.

### `GET /public/certificates/{certificateId}`

Verification page (target of the verification QR code and recipient link). Returns only what is needed to verify.

`200`:

```json
{
  "id": "7K2QX9M4A1BZ0P3R",
  "recipientName": "Ishaan Gupta",
  "issuerName": "test org",
  "certificateTemplateName": "The AI Notes",
  "issueDate": "2026-11-28",
  "expirationDate": "2027-11-28",
  "status": "valid",
  "imageUrl": "https://…/7K2QX9M4A1BZ0P3R.png"
}
```

`status`: `valid` \| `expired` \| `revoked`. Recipient email and internal IDs are never returned.

Errors: `404` (unknown, deleted, draft or scheduled certificate).

### `GET /public/certificates/{certificateId}/download`

Query: `format` (`pdf` \| `png`). `200` → binary file.

### `POST /public/certificates/{certificateId}/events`

Records recipient engagement from the public page (feeds dashboard, analytics and engagement).

Body: `{ "type": "viewed" | "downloaded" | "shared" | "added_to_profile", "channel": "linkedin" | "twitter" | "facebook" | "link" | null }`

`204`. Duplicate views from the same visitor within 30 minutes count once.

### `GET /public/email/open/{token}`

Email open tracking pixel. `200` → 1×1 transparent image.

---

## Not covered

These sidebar sections have no screens yet, so they have no endpoints here: Email Templates, Forms, Integrations, Automations, Emails, Pathways, Settings (other than workspace basics), Billing/Upgrade.
