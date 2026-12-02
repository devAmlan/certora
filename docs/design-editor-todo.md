# Design Editor — TODO

What's left in the design editor (`src/features/design-editor`), from the audit on 2026-12-02.
Tick items off here as they land; keep the file paths current.

Status key: **Broken** = gives wrong results today · **Dummy** = UI with nothing behind it ·
**Mismatch** = wired up but misleading · **Feature** = missing capability.

## Done

- [x] **Uploaded images are stored on the server** (was: kept only in the browser tab, lost on
      reload, missing on issued certificates).
  - Backend: `workspace_asset` table, `POST /v1/assets` (bytes-checked PNG/JPG/safe SVG, 2 MB),
    `GET /v1/assets`, `GET /v1/assets/{id}/file`; designs reference uploads as `asset:<uuid>`;
    the renderer inlines them from the certificate's own workspace only.
  - Frontend: Uploads panel uploads to the API and lists "Your Uploads"; session-only warning removed.
- [x] **Undo / redo** with Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl+Y (`editor-history.ts`,
      `hooks/use-undo-shortcuts.ts`). Covers elements, attributes, paper size and templates; a drag,
      typing or repeated nudges count as one step; selection isn't a step.
- [x] **Add Background Image** — picks an upload (or uploads one) and stretches it over the page as
      a locked bottom layer; picking again replaces it.
- [x] **Removed** the Premium (gem) toolbar button and the "Premium feature" badges.
- [x] **QR Codes panel hidden for now** (`IS_QR_ENABLED` in `editor-sidebar.tsx`); existing QR
      elements still render and can be moved or deleted.
- [x] **Uploads can be deleted** (`DELETE /v1/assets/{id}`, migration `0013` adds
      `workspace_asset.archived_at`). The file is kept, so designs and certificates already using
      it still show it. The confirmation reads "Delete this image?" (file names can be any length).
      Renaming isn't needed.
- [x] **Script font matches in editor and export** — self-hosted Dancing Script
      (`@fontsource-variable/dancing-script`) in the frontend (`--font-script`) and embedded by the
      backend renderer (`libs/render/fonts.ts`).
- [x] **Elements strip arrows no longer bounce**; added a Prev arrow.
- [x] **New designs save as soon as they're edited** (was: nothing on `/designs/create` was saved
      until "Create Design Template"). See `use-create-on-first-change.ts`.

## Broken

- [ ] **Workspace logo isn't uploaded either.** `workspace-settings/components/logo-field.tsx`
      reads the file in the browser only (same problem uploads had).
  - Fix: reuse `POST /v1/assets` (or a logo-specific variant) and store the reference on the
    workspace.

## Dummy controls (canvas toolbar, `components/editor-canvas.tsx`)

- [ ] **Lock button** — no handler. Per-layer lock works in the Layers panel; either lock the
      selected element here or remove it.

## Mismatches

- [ ] **Date format setting doesn't exist.** Date attributes' info text (`attributes.ts`
      `DATE_INFO`) says the format can be chosen "in the Settings"; every design saves
      `dateFormat: null` and certificates print `2026-12-01`.
  - Fix: add a date format per date attribute (or a workspace setting) and apply it in the
    backend's `certificatePlaceholders`; or change the text until then.
- [ ] **Preview uses made-up issuer/template values.** "test org", "The AI Notes", etc.
      (`attributes.ts` `BUILT_IN_ATTRIBUTES`, `ponytail` note). Issued certificates use real values.
  - Fix: fill Issuer from the active workspace (name, support email); Template values stay samples
    since a design isn't tied to one template.
- [ ] **QR preview points at a hardcoded domain** (low priority while QR codes are hidden). `qr.ts` `VERIFY_BASE_URL` is
      `https://certora.app/verify/`; issued certificates use the backend's real verification URL.
  - Fix: build it from the app's origin (`window.location.origin + "/verify/"`) or a `VITE_` var.
- [ ] **Custom attributes are always text.** `add-custom-attribute-dialog.tsx` never asks for a
      type, although the schema and backend support `date` and `email`.
  - Fix: add a type `Select` (Text / Date / Email) to the dialog.

## Smaller issues

- [ ] **Resize ignores rotation** — handles drift on rotated elements
      (`components/canvas-element.tsx`, `ponytail` note).
- [ ] **Next-step dialog illustration is a placeholder box** (`components/next-step-dialog.tsx`).
- [ ] **Link-buttons missing `nativeButton={false}`** (base-ui warns; a11y): editor header Back
      (`design-editor-header.tsx`), next-step dialog's two buttons, gallery template card
      (`gallery-template-card.tsx`).
- [ ] **Elements are static SVG images**, not editable shapes (`element-catalog.ts`, `ponytail`
      note) — colour/stroke can't be changed after placing.
- [ ] **Uploads list shows the newest 50 only** — needs paging.
- [ ] **Editor remounts after a new design is created** (create page → edit page), resetting the
      selection and open sidebar panel once.
- [ ] **Background image is stretched**, so an image with other proportions than the page looks
      squashed (the picker says so). A "cover" crop would need page clipping in the editor.
- [ ] **Old designs with session-only uploads** show "Image unavailable" for those images; the
      files never reached the server, so they must be re-uploaded.

## Open questions

- **Who may delete uploads?** Today anyone who can edit designs can delete any upload in the
  workspace. Alternative: only the uploader, plus owners and admins.
- **QR codes:** hidden in the editor for now. Decide when to bring them back (and whether they're a
  paid feature, which would need a check in the API too).

## Suggested order

1. Broken: the workspace logo upload.
2. Quick cleanups: the Lock button, the date-format text, `nativeButton={false}`.
3. Features: real issuer values in the preview, custom attribute types, uploads paging, resize
   with rotation.
