# Shipment Destination Client Scripts v1.0.0

Verified Shipments Standard layout (4888374000001150015), field API names and source module fields in CRM on 2026-11-28.

Visibility: Inbound/Dropship => Destination_Warehouse only; Outbound/Direct Shipment => Customer_Company only; unset => neither. No record writes on load.

Install via Setup > Developer Hub > Client Script > New Script. Category Module, Shipments, Standard.

| Page | Type | Event | File |
|---|---|---|---|
| Create Page | Page Event | onLoad | destination-onload.js |
| Edit Page | Page Event | onLoad | destination-onload.js |
| Detail Page (Standard) | Page Event | onLoad | destination-onload.js |
| Create Page | Page Event | onChange | destination-onchange.js |
| Edit Page | Page Event | onChange | destination-onchange.js |

The onChange script fetches only the selected source record, fills address/name/hours/phone/notes, warehouse email, and resets stale destination details when the source changes. Customer delivery contact/email stay manual; no verified dedicated source exists. Explicit Custom stays manual until a lookup is selected. Existing lookup values are not deleted; only visibility is changed. Use Edit to change destination and auto-fill; inline field changes on Standard Detail are not covered. Standard Detail visibility is refreshed on reopening the record.

Deployment blocked: Zoho client-script page-list and create endpoints return OAUTH_SCOPE_MISMATCH. Scripts are not installed or runtime-tested. No production settings changed. Verify both create and edit flows and all four types, and ensure the relevant profiles have Client Script permissions.