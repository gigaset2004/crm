// Destination Contact Filter v1.1.6 | 2026-11-29
// Shared Static Resource. Shipments / Standard / Detail Page.
// Preserves v1.1.4 REST lookup filtering; supports onLoad and pending field updates.
// No record writes, read-only changes, or page reloads.
async function destinationContactFilter(api, sdk, shipmentId, changedField, newValue) {
    var target = null;
    try {
        target = sdk.Page.getField("Destination_Contact_Lookup");
        if (!target) return {ok:false, error:"Destination Contact field unavailable"};
        function idOf(v) {
            if (v && typeof v === "object") v = v.id;
            return typeof v === "string" && /^[0-9]{15,20}$/.test(v) ? v : "";
        }
        shipmentId = idOf(shipmentId);
        if (!shipmentId) throw new Error("Shipment ID unavailable");
        var result = await api.get("/crm/v8/Shipments/" + shipmentId +
            "?fields=Shipment_Type,Destination_Warehouse,Customer_Company");
        var shipment = result && result.data && result.data.data && result.data.data[0];
        if (!shipment || !idOf(shipment.id)) throw new Error("Shipment record unavailable");

        // onBeforeUpdate supplies the pending value, not yet saved in CRM.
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
                throw new Error("Unsupported lookup event value");
            }
            shipment[changedField] = changedId ? {id:changedId} : null;
        } else if (changedField) {
            throw new Error("Unsupported destination field");
        }
        var warehouse = shipment.Shipment_Type === "Inbound" || shipment.Shipment_Type === "Dropship";
        var customer = shipment.Shipment_Type === "Outbound" || shipment.Shipment_Type === "Direct Shipment";
        var sourceId = warehouse ? idOf(shipment.Destination_Warehouse) :
            customer ? idOf(shipment.Customer_Company) : "";
        var ids = [];
        if (sourceId) {
            var endpoint = warehouse ? "/crm/v8/Logistics/" + sourceId + "/Contacts18" :
                "/crm/v8/Accounts/" + sourceId + "/Contacts";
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
        // An empty list must not show unrelated contacts.
        // A Shipment ID cannot match a Contacts record ID.
        target.setCriteria(ids.length ? "((id:in:" + ids.join(",") + "))" :
            "((id:equals:" + shipmentId + "))", {filterOnSearch:true});
        return {ok:true, version:"1.1.6", contacts:ids.length, field:changedField || "onLoad"};
    } catch (error) {
        // Do not block record saving. Remove stale choices where possible.
        try {
            if (target && typeof shipmentId === "string" && /^[0-9]{15,20}$/.test(shipmentId)) {
                target.setCriteria("((id:equals:" + shipmentId + "))", {filterOnSearch:true});
            }
        } catch (filterError) {
            // Server-side workflow still validates contact membership.
        }
        sdk.Client.showMessage("Could not refresh destination contacts. Reopen the record if needed.", {type:"warning"});
        return {ok:false, version:"1.1.6", error:String(error)};
    }
}
