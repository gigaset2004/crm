// Shipment Destination onChange v1.0.0 | 2026-11-28
// Module: Shipments, Standard. Create/Edit page, Page event: onChange.
if (["Shipment_Type", "Destination_Type", "Destination_Warehouse", "Customer_Company"].indexOf(field_name) < 0) {
    return;
}
var shipmentType = ZDK.Page.getField("Shipment_Type").getValue();
var warehouse = ZDK.Page.getField("Destination_Warehouse");
var customer = ZDK.Page.getField("Customer_Company");
var typeField = ZDK.Page.getField("Destination_Type");
var sourceType = "";
if (shipmentType === "Inbound" || shipmentType === "Dropship") {
    warehouse.setVisibility(true);
    customer.setVisibility(false);
    sourceType = "Warehouse";
} else if (shipmentType === "Outbound" || shipmentType === "Direct Shipment") {
    warehouse.setVisibility(false);
    customer.setVisibility(true);
    sourceType = "Customer";
} else {
    warehouse.setVisibility(false);
    customer.setVisibility(false);
    return;
}
// Preserve the explicitly selected Custom destination and manual fields.
if (typeField.getValue() === "Custom" && field_name !== "Destination_Warehouse" && field_name !== "Customer_Company") {
    return;
}
var lookupName = sourceType === "Warehouse" ? "Destination_Warehouse" : "Customer_Company";
if ((field_name === "Destination_Warehouse" || field_name === "Customer_Company") && field_name !== lookupName) {
    return;
}
if (field_name === "Destination_Type" && typeField.getValue() !== sourceType) {
    typeField.setValue(sourceType);
    return;
}
var previousType = typeField.getValue();
var source = sourceType === "Warehouse" ? warehouse.getValue() : customer.getValue();
// Do not overwrite manual details simply because a shipment changes between
// two types that use the same destination source (Inbound / Dropship, etc.).
if (field_name === "Shipment_Type" && previousType === sourceType) {
    return;
}
var values = {
    Destination_Name: "",
    Delivery_Address: "",
    Destination_Hours: "",
    Destination_Phone: "",
    Destination_Contact: "",
    Destination_Email: "",
    Destination_Notes: ""
};
if (source && source.id) {
    try {
        var record = sourceType === "Warehouse"
            ? ZDK.Apps.CRM.Logistics.fetchById(String(source.id))
            : ZDK.Apps.CRM.Accounts.fetchById(String(source.id));
        if (!record || (!record.id && !record.Id && !record.Name && !record.Account_Name)) {
            ZDK.Client.showMessage("Destination record could not be loaded. Check access and address.", {type:"error"});
            return;
        }
        if (sourceType === "Warehouse") {
            values.Destination_Name = record.Name || source.name || "";
            values.Delivery_Address = record.Address_Combined_Details || [record.Street,record.City,record.State,record.Zip_Code,record.Country].filter(function(v){return v !== null && v !== undefined && String(v).trim() !== "";}).join(", ");
            values.Destination_Hours = record.Warehouse_Hours || "";
            values.Destination_Phone = record.Phone || "";
            values.Destination_Email = record.Email || "";
            values.Destination_Notes = record.Comments || "";
        } else {
            values.Destination_Name = record.Shipping_warehouse_name || record.Account_Name || source.name || "";
            var billing = record.Shipping_address_the_same === "Yes" && !String(record.Shipping_Street || "").trim();
            var parts = billing
                ? [record.Billing_Street,record.Billing_City,record.Billing_State,record.Billing_Code,record.Billing_Country]
                : [record.Shipping_Street,record.Shipping_City,record.Shipping_State,record.Shipping_Code,record.Shipping_Country];
            values.Delivery_Address = record.Logistics_Address_Combined || parts.filter(function(v){return v !== null && v !== undefined && String(v).trim() !== "";}).join(", ");
            values.Destination_Hours = record.Account_Site || "";
            values.Destination_Phone = record.Warehouse_phone || record.Phone || "";
            values.Destination_Notes = record.Logistics_comments || "";
            // Customer delivery email and named receiving contact have no verified
            // dedicated source fields. Leave blank rather than guess.
        }
    } catch (e) {
        log(e);
        ZDK.Client.showMessage("Could not load destination details. Please check manually.", {type:"error"});
        return;
    }
}
typeField.setValue(sourceType);
Object.keys(values).forEach(function(api) {
    var field = ZDK.Page.getField(api);
    if (field) field.setValue(String(values[api] || ""));
});