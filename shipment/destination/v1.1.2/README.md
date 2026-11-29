# Destination v1.1.2 — consolidated automation

2026-11-29. One custom Deluge function: automation.shipment_destination_apply(string shipmentId, string syncMode), CRM ID 4888374000134510166. Function source remains verified v1.1.1; v1.1.2 is an automation wiring release, not a rewrite.

Two Workflow Action configurations call the same function directly with static mode SOURCE (4888374000134538148) or CONTACT (4888374000134478200).

Three active workflows: Shipment - Sync Destination on Lookup Change (4888374000134538134); Shipment - Sync Destination on Creation (4888374000134499079); Shipment - Sync Selected Destination Contact (4888374000134470144).

Deleted obsolete wrapper functions shipment_destination_sync (4888374000134539156) and shipment_destination_contact_sync (4888374000134469122) after successful direct-call tests. Removed former action definitions 4888374000134517129 and 4888374000134476244. Historical release remains in GitHub.

Live test shipment tttt: source switch to ASAP Warehouse selected sole contact Daniel and populated address/phone/email; restored Prime Transport Los Angeles; selecting Warehouse changed email to warehousela@prime-transport.com and retained address; cleared contact and restored company fallback. Creation and Customer branch not separately tested. Pickup Request function remains separate and unchanged. Native lookup; Client Script filter not required by user.
