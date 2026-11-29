// Destination Contact Filter v1.1.3 | 2026-11-29
// Shipments / Standard / Detail Page / Page Event / onLoad.
// Filters the native lookup only. Existing workflows perform all writes.
if (typeof field_name !== "undefined" &&
    ["Shipment_Type", "Destination_Warehouse", "Customer_Company"].indexOf(field_name) === -1) {
    return;
}
var target = ZDK.Page.getField("Destination_Contact_Lookup");
if (!target) return;

function crmId(value) {if(value&&typeof value==="object") value=value.id||value._id||value.Id;return typeof value==="string"&&/^[0-9]{15,20}$/.test(value)?value:""}

function getRows(response) {
    if (Array.isArray(response)) return response;
    if (response && Array.isArray(response.data)) {
        if (response.info && response.info.more_records) return null;
        return response.data;
    }
    return null;
}

function warehouseIds(rows) {
    if (!Array.isArray(rows)) return null;
    var ids = [];
    for (var i = 0; i < rows.length; i++) {
        var row = rows[i] || {};
        // ZDK uses <API_Name>_Lookup_Id. REST exposes the lookup as an object.
        var id = crmId(row.Logistics_Lookup_Id) ||
                 crmId(row._Logistics_Lookup_Id) ||
                 crmId(row.Logistics) ||
                 crmId(row._Logistics) ||
                 crmId(row.Logistics_Id) ||
                 crmId(row._Logistics_Id);
        if (!id) {
            var raw = JSON.parse(JSON.stringify(row));
            id = crmId(raw.Logistics_Lookup_Id) ||
                 crmId(raw._Logistics_Lookup_Id) ||
                 crmId(raw.Logistics) ||
                 crmId(raw._Logistics);
        }
        // Never use the linking record's own ID as a Contact ID.
        if (!id) {
            log("[Destination Filter v1.1.3] Unresolved linked row keys: " + Object.keys(row).join(","));
            return null;
        }
        if (ids.indexOf(id) === -1) ids.push(id);
    }
    return ids;
}

try {
    target.setReadOnly(false);
    var type = ZDK.Page.getField("Shipment_Type").getValue();
    var warehouse = type === "Inbound" || type === "Dropship";
    var customer = type === "Outbound" || type === "Direct Shipment";
    var source = null;
    if (warehouse) source = ZDK.Page.getField("Destination_Warehouse").getValue();
    if (customer) source = ZDK.Page.getField("Customer_Company").getValue();
    var sourceId = crmId(source);
    if (!sourceId) {
        target.setReadOnly(true);
        return;
    }
    var ids = [];
    if (warehouse) {
        // Related list is authoritative. Direct warehouse reads return at most
        // the first 10 linked rows in the live CRM (verified on Prime NY).
        ids = null;
        try {
            var related = ZDK.Apps.CRM.Logistics.fetchRelatedRecords(sourceId, "Contacts18");
            ids = warehouseIds(getRows(related));
        } catch (relatedError) {
            log("[Destination Filter v1.1.3] Related list: " + String(relatedError));
        }
        if (ids === null || ids.length === 0) {
            var wh = ZDK.Apps.CRM.Logistics.fetchById(sourceId);
            var links = wh && (getRows(wh.Logistics) || getRows(wh._Logistics));
            // Do not use a truncated result as a complete list.
            if (links && links.length < 10) {
                ids = warehouseIds(links);
            } else {
                ids = null;
            }
        }
        if (ids === null) throw new Error("Unable to resolve complete warehouse contact list");
    } else if (customer) {
        var relatedContacts = ZDK.Apps.CRM.Accounts.fetchRelatedRecords(sourceId, "Contacts");
        var contacts = getRows(relatedContacts);
        if (contacts === null) throw new Error("Unexpected Accounts Contacts response");
        for (var j = 0; j < contacts.length; j++) {
            var ct = contacts[j] || {};
            var contactId = crmId(ct.id) || crmId(ct._id) || crmId(ct.Id);
            if (!contactId) throw new Error("Unable to resolve account contact ID");
            if (ids.indexOf(contactId) === -1) ids.push(contactId);
        }
    } else {
        return;
    }
    if (ids.length === 0) {
        target.setReadOnly(true);
        log("[Destination Filter v1.1.3] No linked contacts");
        return;
    }
    // Field.setCriteria supports the in operator specifically for id.
    target.setCriteria("((id:in:" + ids.join(",") + "))", {filterOnSearch: true});
    log("[Destination Filter v1.1.3] Applied " + ids.length + " contact IDs");
} catch (error) {
    // Filtering failure must not lock the user out of the native lookup.
    // Server-side workflow still validates contact membership.
    try {
        target.setReadOnly(false);
    } catch (unlockError) {
        log("[Destination Filter v1.1.3] Unlock: " + String(unlockError));
    }
    log("[Destination Filter v1.1.3] " + String(error));
    ZDK.Client.showMessage("Contact filter unavailable. Use a linked contact.", {type:"warning"});
}
