// Destination Contact Filter v1.1.7 | 2026-11-29
// One self-contained script. No Static Resources, no extra functions.
// Shipments / Standard / Detail Page (Standard).
// Paste EXACTLY this same code into Page Event onLoad and Field Event onBeforeUpdate
// for Shipment Type, Destination Warehouse and Customer Company only.
// Uses the existing Destination Visibility layout rule.
// Filters contact lookup only. No record writes, no locks, no page reloads.
async function applyDestinationFilter(api, target, shipmentId, isFieldEvent, pendingValue) {
    function idOf(value) {
        if (value && typeof value === "object") value = value.id;
        return typeof value === "string" && /^[0-9]{15,20}$/.test(value) ? value : "";
    }
    shipmentId = idOf(shipmentId);
    if (!shipmentId) throw new Error("Shipment ID unavailable");
    var result = await api.get("/crm/v8/Shipments/" + shipmentId +
        "?fields=Shipment_Type,Destination_Warehouse,Customer_Company");
    var shipment = result && result.data && result.data.data && result.data.data[0];
    if (!shipment || !idOf(shipment.id)) throw new Error("Shipment record unavailable");
    // Detail field onBeforeUpdate provides "value", not "field_name".
    // Only bind this script to Shipment Type, Destination Warehouse and Customer Company.
    // The active layout rule exposes just the destination lookup appropriate to Shipment Type.
    if (isFieldEvent) {
        var supportedTypes = ["Inbound", "Dropship", "Outbound", "Direct Shipment"];
        var pendingType = typeof pendingValue === "string" ? pendingValue :
            pendingValue && (pendingValue.actual_value || pendingValue.value || pendingValue.display_value);
        if (supportedTypes.indexOf(pendingType) !== -1) {
            shipment.Shipment_Type = pendingType;
        } else if (pendingValue == null || pendingValue === "" || pendingValue === "-None-") {
            // Clearing any of these three fields removes the active destination choice.
            shipment.Shipment_Type = "";
        } else {
            var pendingId = idOf(pendingValue);
            if (!pendingId) throw new Error("Unsupported destination event value");
            // Only the active source lookup can be edited in the Detail layout.
            if (shipment.Shipment_Type === "Inbound" || shipment.Shipment_Type === "Dropship") {
                shipment.Destination_Warehouse = {id: pendingId};
            } else if (shipment.Shipment_Type === "Outbound" || shipment.Shipment_Type === "Direct Shipment") {
                shipment.Customer_Company = {id: pendingId};
            } else {
                throw new Error("Shipment Type is not set");
            }
        }
    }
    var warehouse = shipment.Shipment_Type === "Inbound" || shipment.Shipment_Type === "Dropship";
    var customer = shipment.Shipment_Type === "Outbound" || shipment.Shipment_Type === "Direct Shipment";
    var sourceId = warehouse ? idOf(shipment.Destination_Warehouse)
        : customer ? idOf(shipment.Customer_Company) : "";
    var ids = [];
    if (sourceId) {
        var endpoint = warehouse ? "/crm/v8/Logistics/" + sourceId + "/Contacts18"
            : "/crm/v8/Accounts/" + sourceId + "/Contacts";
        var fields = warehouse ? "id,Logistics" : "id";
        var more = true;
        for (var page = 1; more && page <= 10; page++) {
            var response = await api.get(endpoint + "?fields=" + fields + "&per_page=200&page=" + page);
            if (response && response.status === 204) {
                more = false;
                break;
            }
            var body = response && response.data;
            if (!body || !Array.isArray(body.data)) throw new Error("Unexpected related-record response");
            for (var i = 0; i < body.data.length; i++) {
                var row = body.data[i];
                var contactId = warehouse ? idOf(row.Logistics) : idOf(row.id);
                if (!contactId) throw new Error("Invalid contact ID in related records");
                if (ids.indexOf(contactId) === -1) ids.push(contactId);
            }
            more = Boolean(body.info && body.info.more_records);
        }
        if (more) throw new Error("Too many related records for one lookup filter");
    }
    // No contacts: a Shipment ID cannot match a Contact record ID.
    // Keep the field editable while offering no unrelated contacts.
    var criteria = ids.length ? "((id:in:" + ids.join(",") + "))"
        : "((id:equals:" + shipmentId + "))";
    target.setCriteria(criteria, {filterOnSearch: true});
    return ids.length;
}

var target = null;
try {
    target = ZDK.Page.getField("Destination_Contact_Lookup");
    if (target) {
        // "value" is a native Zoho argument only for Field onBeforeUpdate.
        var fieldEvent = typeof value !== "undefined";
        var count = await applyDestinationFilter(
            zrc, target, $Page.record_id, fieldEvent, fieldEvent ? value : null
        );
        log("[Destination Filter v1.1.7] " + count + " linked contacts");
    }
} catch (error) {
    log("[Destination Filter v1.1.7] " + String(error));
    // Prevent stale choices; do not block record save or lock the field.
    try {
        if (target && $Page.record_id) {
            target.setCriteria("((id:equals:" + $Page.record_id + "))", {filterOnSearch: true});
        }
    } catch (filterError) {
        log("[Destination Filter v1.1.7] " + String(filterError));
    }
    ZDK.Client.showMessage("Could not refresh destination contacts. Reopen the record if needed.", {type:"warning"});
}
