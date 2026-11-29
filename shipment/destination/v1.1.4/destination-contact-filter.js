// Destination Contact Filter v1.1.4 | 2026-11-29
// Shipments / Standard / Detail Page (Standard) / Page Event / onLoad.
// ZRC CRM REST API returns the actual linked records, without ZDK record-model ambiguity.
// Only applies lookup criteria; never locks fields or writes records.
async function applyDestinationFilter(api, target, shipmentId) {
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
        var count = await applyDestinationFilter(zrc, target, $Page.record_id);
        log("[Destination Filter v1.1.4] Linked contacts: " + count);
    }
} catch (error) {
    log("[Destination Filter v1.1.4] " + String(error));
    ZDK.Client.showMessage("Contact filter unavailable. Select a contact linked to the destination.", {type:"warning"});
}
