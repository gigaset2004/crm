# Procurement Workspace / Create PO widget

## Current archived widget: v1.9.25 (2026-11-28)

- **Widget:** v1.9.25 — [source](widget/) | [installation ZIP](releases/v1.9.25/Procurement_Widget_v1.9.25.zip)
- [Immutable v1.9.25 source snapshot](releases/v1.9.25/widget/)
- [Full release notes](releases/v1.9.25/widget/README.txt)

### Install

Upload the v1.9.25 ZIP in **Zoho CRM → Developer Hub → Widgets → Procurement Workspace / Create PO**. The ZIP is repackaged from the verified identical file contents of the approved v1.9.25 build.

### Main changes

- Required Delivery Type (Inbound or Dropship) in the bottom action bar before creating a new PO.
- No Delivery Type requirement when appending to an existing PO.
- Delivery Type is transmitted in the existing owner envelope.
- Compact copy/paste icon buttons stacked to the right of PO Unit Cost.
- Delivery Type placeholder inside the selector; desktop actions remain on one line.
- Versioned CSS and JavaScript filenames to avoid stale assets.

### Dependencies and history

Requires the corresponding v1.9.23-or-later Procurement Create PO backend that validates and saves Delivery_Type and invokes the PO Drive-folder automation. Backend deployment is managed separately; this release does not modify production CRM or deploy Deluge code.

Previous releases remain unchanged: [v1.9.22](releases/v1.9.22/) and [v1.9.18](releases/v1.9.18/).
