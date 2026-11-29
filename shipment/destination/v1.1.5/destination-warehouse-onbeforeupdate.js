// Destination Contact Filter v1.1.5 | 2026-11-29
// Shipments / Standard / Detail Page (Standard) / Field Event / onBeforeUpdate
// Field: Destination_Warehouse
// Same proven REST filter as v1.1.4. Apply pending field value before save.
// Only changes lookup criteria. Does not save, lock or refresh the record.
async function applyDestinationFilter(api, target, shipmentId, changedField, newValue) {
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
    // onBeforeUpdate runs before the new value is persisted.
    // Use the event value instead of the old value from the REST record.
    if (changedField === "Shipment_Type") {
        var newType = typeof newValue === "string" ? newValue :
            newValue && (newValue.actual_value || newValue.value || newValue.display_value);
        if (newValue != null && typeof newType !== "string") {
            throw new Error("Unsupported Shipment Type event value");
        }
        shipment.Shipment_Type = newType || "";
    } else if (changedField === "Destination_Warehouse" || changedField === "Customer_Company") {
        var changedId = idOf(newValue);
        if (newValue != null && newValue !== "" && !changedId) {
            throw new Error("Unsupported lookup event value: " + JSON.stringify(newValue));
        }
        shipment[changedField] = changedId ? {id: changedId} : null;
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

try {
    var target = ZDK.Page.getField("Destination_Contact_Lookup");
    if (target) {
        var count = await applyDestinationFilter(zrc, target, $Page.record_id, "Destination_Warehouse", value);
        log("[Destination Filter v1.1.5] Destination_Warehouse: " + count + " linked contacts");
    }
} catch (error) {
    log("[Destination Filter v1.1.5] " + String(error));
    // Do not block saving or leave a previous destination's contacts in the lookup.
    try {
        if (target && $Page.record_id) {
            target.setCriteria("((id:equals:" + $Page.record_id + "))", {filterOnSearch: true});
        }
    } catch (filterError) {
        log("[Destination Filter v1.1.5] " + String(filterError));
    }
    ZDK.Client.showMessage("Could not refresh destination contacts. Reopen the record if needed.", {type:"warning"});
}
