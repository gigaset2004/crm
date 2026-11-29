// Destination Contact Filter v1.1.0 | 2026-11-29
// Shipments / Standard. Page Event onLoad or onChange.
// Native CRM workflows handle all writes and verify contact membership.
// This script only restricts the lookup choices to the selected destination.
if (typeof field_name !== "undefined" &&
    ["Shipment_Type", "Destination_Warehouse", "Customer_Company"].indexOf(field_name) === -1) {
    return;
}

var target = ZDK.Page.getField("Destination_Contact_Lookup");
if (!target) return;

var type = ZDK.Page.getField("Shipment_Type").getValue();
var warehouse = type === "Inbound" || type === "Dropship";
var customer = type === "Outbound" || type === "Direct Shipment";
var source = null;
if (warehouse) source = ZDK.Page.getField("Destination_Warehouse").getValue();
if (customer) source = ZDK.Page.getField("Customer_Company").getValue();

function crmId(value) {
    if (value && typeof value === "object") value = value.id || value._id || value.Id;
    var str = String(value || "");
    return /^[0-9]{15,20}$/.test(str) ? str : "";
}

try {
    target.setReadOnly(true);
    var sourceId = crmId(source);
    if (!sourceId) return;
    var response = warehouse
        ? ZDK.Apps.CRM.Logistics.fetchRelatedRecords(sourceId, "Contacts18")
        : ZDK.Apps.CRM.Accounts.fetchRelatedRecords(sourceId, "Contacts");
    var rows = Array.isArray(response) ? response : response && response.data;
    if (!Array.isArray(rows)) throw new Error("Unexpected related contacts response");
    var ids = [];
    for (var i = 0; i < rows.length; i++) {
        var row = rows[i] || {};
        // Contacts18 returns linking records. Never use row.id as a contact ID.
        var id = warehouse
            ? crmId(row.Logistics) || crmId(row._Logistics) ||
              crmId(row.Logistics_Id) || crmId(row._Logistics_Id)
            : crmId(row.id) || crmId(row._id) || crmId(row.Id);
        if (!id) throw new Error("Could not resolve related contact ID");
        if (ids.indexOf(id) < 0) ids.push(id);
    }
    if (!ids.length) return;
    target.setCriteria("(id:in:" + ids.join(",") + ")", {filterOnSearch: true});
    target.setReadOnly(false);
} catch (error) {
    log("Destination Contact filter: " + String(error));
    target.setReadOnly(true);
    ZDK.Client.showMessage("Could not load destination contacts. Refresh the record and retry.", {type:"error"});
}