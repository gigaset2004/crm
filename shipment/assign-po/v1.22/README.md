# Shipment PO Delivery Type sync — v1.22 / function v1.6

- PO field `Delivery_Type` is a picklist (Inbound / Dropship), under Logistics Information.
- On `Assign PO`, widget preflights the selected and already-linked POs; rejects mixed Inbound and Dropship before any new link is created. When all linked POs have the same nonempty Delivery Type, copies it into Shipment `Shipment_Type`, verifies readback, and preserves existing Shipped Products, Pickup Locations, and Blueprint process. If any PO is missing Delivery Type, existing Shipment Type remains unchanged with a warning.
- On `CreateShipmentFromPOs`, function v1.6 mirrors the type when all selected PO types are set and match; rejects conflicting non-empty types; when any PO is missing Delivery Type, leaves Shipment Type unset without preventing legacy Shipment creation.
- The ZIP must be uploaded to the active Zoho widget `Assign PO to Shipment`. GitHub commit does not deploy widget package.
