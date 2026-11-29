# Destination v1.1.8 — user-confirmed working release

2026-11-29. Live CRM Deluge source is archived here: shipment_destination_apply.ds (single destination function) and Shipment.ds (existing Pickup Request function). The shared JS source is [destination-contact-filter.js](../destination-contact-filter.js).

## Client Scripts

Module: Shipments, Standard layout, Detail Page (Standard). Attach the same Static Resource v1.1.8 to each event. Use only the one-line caller.

Page Event / onLoad:
```javascript
log(await destinationContactFilter(zrc, ZDK, $Page.record_id));
```

Customer Company / Field Event / onBeforeUpdate:
```javascript
log(await destinationContactFilter(zrc, ZDK, $Page.record_id, "Customer_Company", value));
```

Destination Warehouse / Field Event / onBeforeUpdate:
```javascript
log(await destinationContactFilter(zrc, ZDK, $Page.record_id, "Destination_Warehouse", value));
```

Shipment Type / Field Event / onBeforeUpdate (available binding; installation not verified):
```javascript
log(await destinationContactFilter(zrc, ZDK, $Page.record_id, "Shipment_Type", value));
```

The user confirmed the destination scripts work. The exact installed client-script code and bindings cannot be exported through the CRM connection because of OAUTH_SCOPE_MISMATCH.

## Conditional destination requirement

Destination Visibility (4888374000134469101) remains active. Existing visibility actions preserved. Two Set Mandatory actions added conditional on Shipment Status display value Create Shipment (actual value Shipment created) and Shipment Type. Separate layout rule creation was rejected because the status field and target lookup fields were already used by other layout rules. The previously inactive rule Block adding PO when in transit was backed up and removed; no active business logic from it was changed.

The existing Create shipment transition (4888374000131829019) still independently requires Destination Warehouse. Transition configuration API is blocked by OAUTH_SCOPE_MISMATCH. In the Blueprint editor, mark Destination Warehouse Optional, add Customer Company Optional, preserve Forwarder and existing actions, then test whether the layout rule makes the relevant lookup mandatory during the transition. The new Layout Rule is saved and verified; actual transition validation has not been confirmed. No test transition executed (avoids triggering live pickup communications).

## Shipment creation method
New optional picklist in Shipment Information, immediately below Shipment Type (sequence 6 in Standard layout).
- Label: Shipment Creation Method
- API name: Shipment_Creation_Method
- Field ID: 4888374000134527110
- Self-arranged — logistics arranges the shipment internally; no automated request.
- Request Forwarder — ask the forwarder to arrange the shipment by email; implementation pending user's email template.
- No default selected. Make this field mandatory only in Create shipment transition, not globally. Transition API authorization unavailable; manual configuration required. No outgoing emails or new workflows were created.
