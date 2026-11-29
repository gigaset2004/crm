# Shipment Destination v1.1.0 (server resolver v1.1.1)
2026-11-29

One optional Contacts lookup Destination_Contact_Lookup (field ID 4888374000134469109, display label Destination Contact) in the Destination section. The legacy Destination_Name, Destination_Type and text Destination_Contact were moved to unused fields, not permanently deleted. Existing Destination Visibility layout rule remains active.

SOURCE workflow: when Warehouse, Customer Company or Shipment Type changes, refresh source details and resolve the existing linked contacts. Preserve a selected contact only if still linked; otherwise auto-select a sole contact or leave the lookup empty. Zero contacts: source phone/email fallback. CONTACT workflow: verify selected contact belongs to the destination; prefer contact phone/mobile/other phone and email/secondary email, fall back to source phone/email, leave address/hours/notes untouched. Invalid contact cleared. No guessing by department or title. No new fields on Logistics or Contacts.

Server functions: server/shipment_destination_apply.ds: 4888374000134510166; server/shipment_destination_sync.ds: 4888374000134539156; server/shipment_destination_contact_sync.ds: 4888374000134469122; server/Shipment.ds: 4888374000131735259. Existing Pickup Request derives destination from shipment type and selected lookup, verifies selected contact membership, preserves other logic.
Workflow IDs: 4888374000134538134 (source change), 4888374000134499079 (create), 4888374000134470144 (contact change), all active.

Live checks on test shipment tttt 4888374000134559575: Prime Transport Los Angeles Warehouse contact populated warehousela@prime-transport.com and fell back to company phone, preserved address. ASAP Warehouse sole contact Daniel auto-selected. Restored original Prime Transport Los Angeles and no selected contact, with company email/phone. Customer branch and new Pickup Request not independently runtime-tested; no test email sent.

## Lookup dropdown filter
Client Script API creation blocked by OAUTH_SCOPE_MISMATCH. The source file is supplied for manual installation; UI filter not runtime-tested. Until installed the standard Contacts lookup displays all accessible contacts, while server workflow checks membership.
Install Destination Contact Detail: Module / Shipments / Standard / Detail Page (Standard) / Page Event / onLoad. Code client/destination-contact-filter.js. Refresh detail page after changing destination. For Create and Edit, use the same file onLoad and onChange (four additional scripts only if those forms are used to select contacts). The script restricts IDs based on linked records and performs no writes. For Department/Title columns, use native Add Column in lookup search. Disable old Destination auto-fill Client Scripts if installed.
