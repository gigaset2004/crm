# Front Sidebar — source and live snapshot

This folder contains the Front sidebar application source, server code and publishing instructions, plus the previously saved `live-v1.9/` snapshot. The source was copied from the local project on 2026-11-10; before publishing, verify it matches the running server and account for any later changes.

- `src.js` and adjacent modules: editable sidebar source and tests.
- `public/`: current bundled frontend and PHP backend, including access-control files.
- `publisher/README.md`: Google Cloud publishing workflow and operational history.
- `live-v1.9/`: the prior public frontend snapshot retained unchanged.

Configuration files, credentials, sessions, local backups, and installed dependencies are deliberately excluded. Restore dependencies from the lockfile and configure secrets separately. Never commit credentials. Review the publisher instructions carefully: some entries are historical and do not authorize copying a Front API token to WPX.

## Live release — 2.0 (2026-11-10)

Production now loads `app-2.0.js` (the preserved v1.9.4 bundle with a conversation-context bridge), `app-2.0.1.js` (the new tabs), and `style-2.0.css`. The existing Information Lead/Contact functionality is preserved. SO, PO and Shipments appear when linked to the current Front Conversation ID; available Zoho Blueprint transitions open inline forms with required fields and explicit user confirmation.

The server action handlers in `public/zoho.php` validate the Zoho user session, module, exact Front Conversation ID linkage, transition availability, and required field inputs before executing an API transition. No CRM records were modified for release testing.

Existing connected users must click **Reconnect Zoho** to authorize the new SO/PO/custom UPDATE and COQL scopes. Front sidebar UI and real Blueprint writes still require an interactive acceptance test in Front; backend and static tests alone do not establish that.

The pre-release SHA-256 manifest confirmed exact server parity for the five preexisting v1.9 files, including PHP. Production releases and validation are documented in `publisher/README.md`. The original `live-v1.9/` snapshot remains unchanged.

## Version 2.0.1 — Blueprint buttons, owner editing, Shipment type (2026-11-10)

- Current manual Blueprint transitions appear as a footer button row, ordered by Zoho `sequence`, using `color_code` and `text_color_code` directly from the Blueprint API. Choosing a button opens an inline form styled like the Lead/Contact creation form (Save/Cancel); no transition is run without confirmation.
- SO/PO/Shipment Owner selectors display the full name resolved from the already authenticated `users` endpoint. Changing an Owner is supported for each linked CRM record, validates an active user and exact Front Conversation ID, verifies the prior owner ID, and confirms the change via Zoho readback.
- Shipment Type displays in the card's upper-right corner, using the exact existing Zoho Shipment_Type picklist colors verified on this date: Inbound #67c480, Dropship #af38fa, Outbound #f27e22, Direct Shipment #168aef. Shipment status remains visible on the next line.
- Node and PHP tests passed: Cloud Build `427ac2ce-2258-427b-a025-c0760f966a3d`. Published through existing Cloud Run publisher in two releases: assets `ce7ab596-7c76-42d5-bfa2-11564359fa75` and backend/index `83d8da0f-076b-4bf7-bcd9-9fb407bb9992`. Live page reports Version 2.0.1, health works, and unauthenticated owner writes are blocked. No actual CRM record was changed for testing.
- Live authenticated user interaction remains to be checked inside Front; the deploy and unauthenticated checks do not constitute end-to-end Blueprint/Owner write verification.

## 2026-11-10 — Version 2.0.3 hybrid Blueprint transitions

- SO / PO / Shipment tabs show no counts. Current status and Shipment Type are compact badges on the same row; Shipment Type retains Zoho picklist colors.
- All manual Blueprint transitions retain Zoho sequence and configured colors. Buttons with supported **verified simple fields** open a native Front inline Save/Cancel form; no-field transitions may be executed from Front after confirmation if metadata confirms they contain no widget or other extra input.
- Transitions configured with a **widget, kiosk, checklist, attachment, related item, notes, tags, unsupported fields, or unverified configuration** open the matching CRM record instead. Zoho does not provide a supported documented URL to pre-click its Blueprint button, so the user completes the transition in CRM.
- The server obtains `during_inputs` from `GET /crm/v8/settings/blueprints/transitions?ids=...` to distinguish simple fields from widgets. All inline POST transitions re-fetch and enforce the same metadata in addition to conversation linkage, field validation, availability and user confirmation. If metadata access fails, the action fails closed to the CRM route.
- An OAuth reconnection is required once to add `ZohoCRM.settings.transitions.read` to the existing scope. Until reconnected, buttons fall back to opening the CRM record.
- Build `af955ff1-ec34-4db3-a4ac-b25141357a26` passed Node/PHP/publisher tests. Production deployment succeeded via Cloud Run publisher with assets then PHP/index. Live index verified Version 2.0.3, JS/CSS match GitHub and anonymous Blueprint endpoint denies access.
- **No real CRM Blueprint transition was executed during testing.** An authenticated in-Front acceptance test is still needed to confirm the new Zoho scope and metadata response in this organization.

## Version 2.0.4 — Wise sender exclusion (2026-11-18)

- Exactly `noreply@wise.com` is excluded (case-insensitive) in SDK participant collection, server historical-recipient filtering, CRM lookup, and creation. Other `@wise.com` senders remain eligible.
- Validated via Cloud Build `2e2cdd39-ee54-4190-8e46-296f78302dcc` (Node/PHP/publisher tests), then deployed through the existing Cloud Run SFTP publisher in two stages (frontend, then PHP/index).
- Live frontend matches the repository and displays Version 2.0.4. No Zoho data were changed. Historical participant caches expire on their existing 120-second schedule; reload the Front sidebar to see the new filters immediately.

## Version 2.0.5 — CRM lookup and connection reliability (2026-12-04)

- Found that `status` previously returned `connected:true` based only on a locally stored ticket, without refreshing/verifying the Zoho access token. Now `status` refreshes OAuth as required and checks an authenticated Contact search before displaying a green connection.
- Contact and Lead lookups now have independent error handling. A failure reading one module does not hide matches from the other, e.g. the Contacts record for Waheed Niazi. If both fail, the precise safe error is surfaced. Partial failures are reported as `module_warnings` for future display; the response retains any results successfully loaded.
- Scope and token errors return a reconnect-required status instead of leaving a misleading green indicator.
- Release uses existing Cloud Run SFTP publisher and publishes only `zoho.php` and `index.html`, leaving all JS and Front UI features intact. Build `6261d35d-47b7-4ba0-bd82-3c9c299699cb` and publish `2e47b48c-10ee-4ed4-9d1d-09c3f8f49220` succeeded. Live index shows Version 2.0.5, public health 200. User-authenticated in-Front retest remains necessary to establish that the specific OAuth session is healthy.


## Version 2.0.6 — Sales Order card layout and Accounting links (2026-12-04)

- SO heading uses the Information-style record link: compact blue, semi-bold, without a permanent underline.
- SO fields use one left-aligned two-column grid. Status, Accounting status and Logistics status appear in that order above Created; empty statuses show a dash.
- SO Owner is read-only; PO and Shipment owner editing remains unchanged.
- SO Accounting records are discovered via a scoped COQL join on the validated `Accounting.Sales_Order` lookup and displayed by their true `Name`, linked to the CRM Accounting module (`CustomModule19`).
- SO Blueprint shows all manual transitions in Zoho sequence. Only `criteria_matched=true` transitions are actionable; others are dimmed, disabled and explain availability on hover. For sample `SO-261203VDG-EOS`, only Cancel is currently permitted by Zoho Blueprint; the other options remain disabled.
- SO-specific CSS does not change Information, PO or Shipment cards. Versioned script/CSS query parameters reduce stale iframe caching.
- Node, PHP syntax, publisher unit tests passed in Cloud Build `c1de9f43-a66b-4941-abfe-af9a3b18b142`. No CRM record was modified by testing.

## Version 2.0.7 — Pending Payment action (2026-12-04)

- Sales Order detail rows now show Created, Customer, Total, Owner, **Status**, **Accounting status**, **Logistics status**, with the statuses immediately under Owner.
- Unavailable/dimmed SO Blueprint transitions are hidden. Only Zoho-approved transitions remain actionable. Existing inline-vs-CRM widget routing remains unchanged.
- Accounting is visually separated by a 2-pixel divider, heading shortened to **Accounting**, and each linked Accounting record displays its real CRM name plus its own Request_Status.
- A **Pending Payment** button sets Accounting.`Request_Status` to the verified Zoho picklist value `Pending`. This field is not under an active Accounting Blueprint, so a normal Zoho Update Records API call with `trigger:['workflow']` is used. Six active Accounting workflows were inspected, including Sales Order invoicing, Front Sales tag sync, and payment-delay calculations. Their actual completion is not claimed without an authenticated live acceptance test.
- The new API handler validates the Front Conversation ID against the Sales Order, validates the Accounting.Sales_Order lookup, verifies the current status to avoid stale updates, blocks overriding an existing Paid/Partially Paid/Deposit Paid status or nonzero Amount_Paid, requests Zoho validation rules and workflow triggers, and reads back the saved Request_Status. It performs **no CRM change until the user clicks**.
- The existing SO Owner remains read-only and the server now rejects attempts to edit SO Owner from the sidebar. PO and Shipment owner editing is unchanged.
- Build `060d0ff9-c245-4415-a5c8-3201051a6f60` pinned to GitHub commit `ade8957c909f5b6f9eaad1a5239c3fb63bf49f44` passed all Node/PHP/publisher tests. Deployment uses the existing Cloud Run publisher in two stages, assets then backend/index. No live CRM record has been changed during testing.

## Version 2.0.8 — Separate Accounting tab and consistent Zoho links (2026-12-04)

- New **Accounting** tab appears when the current Front Conversation has linked SO Accounting records. It uses a separate authenticated `conversation_accounting` route; it discovers SOs via exact Front_Conversation_ID, then associated Accounting records via `Accounting.Sales_Order`. SO responses no longer contain Accounting record lists. Permissions are unchanged; independent endpoints make later per-role restrictions possible.
- SO shows only its own Accounting status and Logistics status fields. The Accounting tab displays each native Accounting record by its real name, readonly current Request Status and the previously implemented Pending Payment action (only if appropriate). No Accounting Blueprint exists, so workflows still run via the guarded Zoho API update, never automatically from rendering.
- Normal SO/PO/Shipment/Accounting record links and Blueprint links all use the same Front SDK `openUrl` flow as the Supplier and Contact links. Removed `target=_blank` within the sidebar iframe to avoid separate small popup windows. The host/browser ultimately determines which browser tab opens.
- Verified SO-261203VDG-EOS remains Requested because Send deposit invoice and Send invoice transitions both target Requested; Ordered requires Accounting status Deposit paid or Paid. Both send transitions were reported available by Zoho record Blueprint at time of verification. If unavailable in Sidebar, metadata OAuth scope or Front session is a separate issue.
- All Node, PHP and publisher tests passed in Cloud Build `44bf6b31-2280-4caf-b9a4-2e81d90e164d` pinned to commit `ab83bc0ad382af2adea68da0252848e66aca1c3f`. Production deployed via Cloud Run publisher in two stages (assets, then PHP/index) with successful executions `front-app-publisher-wt9ck` and `front-app-publisher-2gsdm`. Live public HTML/JS/CSS match GitHub; page shows Version 2.0.8 and backend health reports Zoho HTTP 200. No CRM records were modified for this release.

## Version 2.0.9 — Accounting card field cleanup (2026-12-04)

- Accounting cards no longer display Owner or Due date.
- Accounting Created is rendered as MM/DD/YYYY (e.g. 2026-12-03 -> 12/03/2026) without converting a timezone-sensitive timestamp into a Date object. Invalid/missing input shows a dash.
- SO, PO, Shipment, Accounting status, and Pending Payment workflow handling remain unchanged.
- Node tests and publisher tests passed in Cloud Build `47c07b4b-083d-4381-b8e9-cf2b28d573c1`. Deployed only `app-2.0.1.js`, followed by `index.html` (2.0.9 cache-busting). Executions `front-app-publisher-tdscz`, `front-app-publisher-4xwm8` completed successfully. Live files were compared against GitHub and `zoho.php?action=health` returned Zoho HTTP 200. No CRM records were modified.

## Version 2.0.10 — Safety lock for Accounting Blueprint (2026-12-04)

- **Critical incident:** The previous Pending Payment action updated `Accounting.Request_Status` directly with Zoho Update Records. The impacted Accounting record `4888374000134958161` now has `Request_Status=Pending` but the Blueprint endpoint returns `RECORD_NOT_IN_PROCESS`, confirming it was removed from the active process.
- Investigation found active `Accounting - SO` Blueprint `4888374000133800022`, controlled by `Request_Status`. Entry criterion is `Deposit invoice sent` or `Invoice sent`; Pending is a later state reached through configured `Pending` transition. Ordinary field updates bypass that process.
- The `accounting_status_update` server endpoint now unconditionally rejects changes with HTTP 409 and no record update call. The misleading Pending Payment button and action handler have been removed from the sidebar.
- The affected record has **not** been modified during remediation. Restoration of its Blueprint membership needs separate review of entry and transition side-effects; do not reset its status via another ordinary API update. Safe future implementation must retrieve and execute Zoho's *actual* record Blueprint transition when the record is in process, and fail closed otherwise.
- Tests passed (Node, PHP syntax, publisher); existing Cloud Run publisher deployed updated JS, PHP, and index. Public page verified Version 2.0.10, JavaScript matched GitHub, health returned Zoho HTTP 200. No other order or customer records modified.


## Version 2.1 — SO Created date format (2026-12-04)

- SO `Created` now displays in `MM/DD/YYYY`, matching Accounting. For example, `2026-12-04T13:00:00-05:00` displays `12/04/2026`. It uses ISO date components without a timezone conversion.
- The formatter is shared by SO and Accounting, without changing PO, Shipment or other UI fields.
- The existing Accounting direct status update remains disabled following the 2.0.10 Blueprint safety fix.
- Verified Node date/UI tests, PHP syntax and publisher tests via Cloud Build `ff0baaea-08af-4415-9f03-deedf36d840d`. The existing Cloud Run publisher deployed JS and index in separate successful executions `front-app-publisher-knhcs` and `front-app-publisher-t8tdc`.
- Live WPX index and JS match GitHub; index reports `Version 2.1` and loads the script with `?v=2.1`. Public backend health returned Zoho HTTP 200. No CRM records were modified.
