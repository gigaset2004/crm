# Shipping Documents v1.0.0

Related List widget for Shipments. Uses existing Shipment folder, adds a CRM-marked Shipping Documents subfolder on first upload, and shows clickable filenames plus a short Open Google Drive Folder link. No CRM attachments, duplicate technical URL fields, email workflows, or permission changes.

## Installation
Upload Shipping_Documents_v1.0.0.zip in Setup > Developer Hub > Widgets. Type: Related List, Hosting: Zoho, Index: /app/index.html. Add it to the Shipments related lists. Existing OAuth-enabled shipment_drive_sync_widget v1.1.2 routes shippingdocs requests to shipment_shipping_documents.

## Verification and limits
Server Deluge saved and compilation verified; gateway readback verified against patched source. ZIP structure and JavaScript syntax checked. Real CRM widget runtime/upload/list/trash still require testing. Initial limit: 2 MiB per file, 100 files in list. Shipment owner/super admin only. Upload/trash only at Create Shipment. Existing verified limited-access folder required. Failed incomplete uploads are visible for review, not silently retried. Trash is reversible. Existing folder URL remains for automation. No existing document folders or ACLs modified by deployment.
