// Shipment Destination Visibility v1.0.0 | 2026-11-28
// Module: Shipments, Standard. Page event: onLoad.
var shipmentType = ZDK.Page.getField("Shipment_Type").getValue();
var warehouse = ZDK.Page.getField("Destination_Warehouse");
var customer = ZDK.Page.getField("Customer_Company");
if (shipmentType === "Inbound" || shipmentType === "Dropship") {
    warehouse.setVisibility(true);
    customer.setVisibility(false);
} else if (shipmentType === "Outbound" || shipmentType === "Direct Shipment") {
    warehouse.setVisibility(false);
    customer.setVisibility(true);
} else {
    warehouse.setVisibility(false);
    customer.setVisibility(false);
}