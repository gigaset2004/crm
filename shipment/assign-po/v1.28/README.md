# Shipment PO Delivery Type sync — v1.23 / function v1.7

- PO field `Delivery_Type` is a picklist (Inbound / Dropship), under Logistics Information.
- On `Assign PO`, widget preflights the selected and already-linked POs; rejects mixed Inbound and Dropship before any new link is created. When all linked POs have the same nonempty Delivery Type, copies it into Shipment `Shipment_Type`, verifies readback, and preserves existing Shipped Products, Pickup Locations, and Blueprint process. If any PO is missing Delivery Type, existing Shipment Type remains unchanged with a warning.
- On `CreateShipmentFromPOs`, function v1.6 mirrors the type when all selected PO types are set and match; rejects conflicting non-empty types; when any PO is missing Delivery Type, leaves Shipment Type unset without preventing legacy Shipment creation.
- The ZIP must be uploaded to the active Zoho widget `Assign PO to Shipment`. GitHub commit does not deploy widget package.

## v1.23 — Google Drive
- After Add Selected and before Complete Assign PO, invokes OAuth-enabled `shipment_drive_sync_widget` through the Zoho CRM SDK. Server verifies linked PO folder parents and preserves folder IDs. Server also invokes managed owner access synchronization. Widget reports folder errors separately; on completion, users can retry or explicitly continue with links saved. Permissions are not independently verified by the widget.
- Existing product, pickup, Delivery Type, Blueprint, layout and unlink behavior preserved. Unlink does not move folders back; access reconciliation after unlink is not included.
- Upload the ZIP to the existing widget; index path /index.html. OAuth already enabled. No live widget test performed.

## v1.24 — hosting package fix
- Correct ZET package layout: app/index.html, app/app.js, app/styles.css and root plugin-manifest.json.
- Same business logic as v1.23. Upload ZIP with index /index.html (relative to hosted /app).

## v1.25 — CSS loading fix
- Use physical versioned asset filenames, without query strings. Include identical v1.22 CSS inline as a fallback to Zoho's static-asset loading.
- Keep the working app/ archive structure and /index.html hosting index.
- Preserve all business logic; only asset references, packaging and displayed version changed.

## v1.26 — Purchase Items read fix
- Preserve existing getRecord read; when Purchase_Items is absent, empty or incomplete, use the logged-in user's SDK COQL query against Purchase_Items by Parent_Id, selecting the same fields required by the existing product sync. Tested this query against PO 4888374000134463031: one valid row, Quantity 200.
- Keep existing validation, row matching, quantity preservation, and all Drive and Blueprint behavior. No production record modified during verification.

## v1.27 — server-side Shipped Products sync
- Replace the unsupported embedded SDK Purchase_Items COQL read with CRM V8 server-side synchronization. The existing OAuth-enabled shipment_drive_sync_widget accepts its original plain Shipment ID for Drive and products:<ShipmentID> for product synchronization. No new REST activation required.
- Shipment Products Sync uses verified CRM V8 linked PO lines and append-only updates. Existing row IDs and PO/product counts are verified, and updates use If-Unmodified-Since. Existing fields and quantities are not overwritten. Existing unlink guard remains active in the current session.
- CRM accepted both function implementations; exact COQL read on the test PO returned 200 units. Full runtime test from connector blocked by schedule OAuth scope; temporary test function removed. Widget still needs end-to-end execution in CRM.

## Release verification — 2026-11-28
- **WORKING:** User confirmed Assign PO v1.27 works in Zoho CRM after deployment.
- ZIP and both server-side Deluge functions are retained in this release directory.
- This confirmation covers the reported Assign PO product synchronization issue. It does not independently certify every Google Drive permission or folder-move scenario.

## v1.28 — asynchronous Drive workflow
- Keep verified v1.27 product and pickup logic and styling. Add Selected no longer executes Google Drive calls. Complete Assign PO writes a durable Drive_Sync_Status queue token with workflow trigger, then completes Blueprint without waiting for Google Drive.
- Active CRM rule Shipment - Process Drive Sync Queue (4888374000134499040) invokes Shipment Drive Queue Worker v1.0.1 (4888374000134529097). Status field 4888374000134538065: Queued, Processing, Synced (folder placement verified), or Error. Errors no longer block the UI after successful queue submission; failed queue submission does block completion to avoid silently dropping work.
- Existing Drive gateway v1.1.1 retains diagnostics and permission safeguards. Old v1.27 remains the user-confirmed working product-sync release. New asynchronous flow needs an end-to-end CRM test. Existing Drive and permission workflow triggers are unchanged.
- Live CRM queue test: request accepted; status transitioned to Processing, Shipment remained New and retained its two product rows. Final result and widget end-to-end test are separate checks.
