# Destination Contact Filter v1.1.5

Keep the confirmed working v1.1.4 Detail Page onLoad script unchanged.
Add three Detail Page (Standard), Standard layout, Field Event / onBeforeUpdate bindings:
- Destination Contact - Warehouse Change: Destination Warehouse (destination-warehouse-onbeforeupdate.js)
- Destination Contact - Customer Change: Customer Company (customer-company-onbeforeupdate.js)
- Destination Contact - Type Change: Shipment Type (shipment-type-onbeforeupdate.js)

Each script uses the same working v1.1.4 filter implementation with the new event value overlaid on the saved shipment record. No Deluge function, workflow, lookup configuration, record write, setReadOnly, page refresh or save interception. In case of filter failure, display warning and try to clear stale choices without blocking save. On successful execution, dropdown should immediately reflect the new destination. Native Zoho field rendering may require refreshing to see server-populated phone/email/address. Browser runtime test required; API cannot install client scripts (OAUTH_SCOPE_MISMATCH previously observed).