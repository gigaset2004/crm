# Destination Contact Filter v1.1.6 — one shared JS source

Upload destination-contact-filter.js as a Static Resource in Setup → Developer Hub → Client Script → Static Resources. In the Client Script IDE, open the Static Resources panel and Add this resource for Shipments Standard Detail Page. It is available for the scripts on that page.

Replace the old onLoad body only after adding the resource and verifying in Run mode. All script bodies are one line; no copied implementation.

| Script | Event | Field | Body |
| --- | --- | --- | --- |
| Destination Contact Filter (existing) | Page Event / onLoad | — | `log(await destinationContactFilter(zrc, ZDK, $Page.record_id));` |
| Destination Warehouse Change | Field Event / onBeforeUpdate | Destination Warehouse | `log(await destinationContactFilter(zrc, ZDK, $Page.record_id, "Destination_Warehouse", value));` |
| Destination Customer Change | Field Event / onBeforeUpdate | Customer Company | `log(await destinationContactFilter(zrc, ZDK, $Page.record_id, "Customer_Company", value));` |
| Destination Type Change | Field Event / onBeforeUpdate | Shipment Type | `log(await destinationContactFilter(zrc, ZDK, $Page.record_id, "Shipment_Type", value));` |

Module Shipments, Detail Page (Standard), layout Standard. Standard Detail does not expose a universal Page onChange. Field event bindings must be separate; the logic itself exists once. Do not keep duplicate v1.1.5 scripts active. No new fields, Deluge functions or workflows. Do not use return false in event scripts. 

Tests: the exact shared JavaScript function executed against mocked ZRC/ZDK using live CRM REST response fixtures: onLoad warehouse 12; warehouse change 7; customer change 2; type change 2; customer onLoad 2; clear lookup 0; no contacts 0. Actual Static Resource import and onBeforeUpdate runtime require verification in the CRM UI. The existing v1.1.4 onLoad filter was confirmed working by the user. API installation unavailable due to prior OAuth scope mismatch.

Documentation: https://www.zoho.com/crm/developer/docs/client-script/static-resources.html
