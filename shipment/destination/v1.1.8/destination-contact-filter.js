// Destination Contact Filter v1.1.8 | 2026-11-29
// Shared Static Resource. Shipments / Standard / Detail Page.
// Fix confirmed live onBeforeUpdate payload: a display name string, not an ID.
// Existing onLoad and field event one-line callers are unchanged.
async function destinationContactFilter(api, sdk, shipmentId, changedField, newValue) {
    var target = null;
    var version = "1.1.8";
    function idOf(v) {
        if (v && typeof v === "object") v = v.id;
        return typeof v === "string" && /^[0-9]{15,20}$/.test(v) ? v : "";
    }
    async function readRows(url) {
        var rows = [], more = true;
        for (var page = 1; more && page <= 10; page++) {
            var response = await api.get(url + "&per_page=200&page=" + page);
            if (response && Number(response.status) === 204) {
                more = false;
                break;
            }
            var body = response && response.data;
            if (!body || !Array.isArray(body.data)) {
                throw new Error("Unexpected CRM response");
            }
            rows = rows.concat(body.data);
            more = Boolean(body.info && body.info.more_records);
        }
        if (more) throw new Error("CRM result exceeds supported page limit");
        return rows;
    }
    async function resolveLookup(field, v) {
        if (v == null || v === "" || v === "-None-") return null;
        var directId = idOf(v);
        if (directId) return {id:directId};
        // Detail onBeforeUpdate sends the display name, not a lookup object.
        // Confirmed in the live UI: value = "Mirror N Girls".
        var name = typeof v === "string" ? v :
            v && typeof v.name === "string" ? v.name : "";
        if (!name.trim()) throw new Error("Unsupported lookup event value");
        var module = field === "Destination_Warehouse" ? "Logistics" : "Accounts";
        var nameField = module === "Logistics" ? "Name" : "Account_Name";
        // Escape Zoho Search criteria delimiters before URL encoding.
        var escaped = name.replace(/[\\(),]/g, "\\$&");
        var criteria = "(" + nameField + ":equals:" + escaped + ")";
        var rows = await readRows("/crm/v8/" + module + "/search?criteria=" +
            encodeURIComponent(criteria) + "&fields=id," + nameField);
        var ids = [];
        for (var i = 0; i < rows.length; i++) {
            // Search equals can also return partial matches. Never guess.
            var row = rows[i];
            var id = idOf(row.id);
            if (row[nameField] === name && id && ids.indexOf(id) === -1) ids.push(id);
        }
        if (ids.length !== 1) {
            throw new Error(ids.length ? "Duplicate destination name: " + name :
                "Destination not found: " + name);
        }
        return {id:ids[0], name:name};
    }
    try {
        target = sdk.Page.getField("Destination_Contact_Lookup");
        if (!target) return {ok:false, version:version, error:"Destination Contact field unavailable"};
        shipmentId = idOf(shipmentId);
        if (!shipmentId) throw new Error("Shipment ID unavailable");
        var result = await api.get("/crm/v8/Shipments/" + shipmentId +
            "?fields=Shipment_Type,Destination_Warehouse,Customer_Company");
        var shipment = result && result.data && result.data.data && result.data.data[0];
        if (!shipment || !idOf(shipment.id)) throw new Error("Shipment record unavailable");
        if (changedField === "Shipment_Type") {
            var newType = typeof newValue === "string" ? newValue :
                newValue && (newValue.actual_value || newValue.value || newValue.display_value);
            if (newValue != null && typeof newType !== "string") {
                throw new Error("Unsupported Shipment Type event value");
            }
            shipment.Shipment_Type = newType || "";
        } else if (changedField === "Destination_Warehouse" || changedField === "Customer_Company") {
            shipment[changedField] = await resolveLookup(changedField, newValue);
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
            var related = await readRows(endpoint + "?fields=" + fields);
            for (var j = 0; j < related.length; j++) {
                var contactId = warehouse ? idOf(related[j].Logistics) : idOf(related[j].id);
                if (!contactId) throw new Error("Invalid contact ID in related records");
                if (ids.indexOf(contactId) === -1) ids.push(contactId);
            }
        }
        target.setCriteria(ids.length ? "((id:in:" + ids.join(",") + "))" :
            "((id:equals:" + shipmentId + "))", {filterOnSearch:true});
        return {ok:true, version:version, contacts:ids.length, field:changedField || "onLoad"};
    } catch (error) {
        // Never lock the lookup or write records. Remove obsolete choices.
        try {
            if (target && idOf(shipmentId)) {
                target.setCriteria("((id:equals:" + shipmentId + "))", {filterOnSearch:true});
            }
        } catch (filterError) {
            // The server workflow still verifies the selected contact.
        }
        sdk.Client.showMessage("Could not refresh destination contacts. Reopen the record if needed.", {type:"warning"});
        return {ok:false, version:version, error:String(error)};
    }
}
