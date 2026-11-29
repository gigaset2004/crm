# Destination auto-fill v1.0.1

Use the same destination-onchange.js for exactly two Client Scripts:
- Destination Create Change: Module > Shipments > Standard > Create Page > Page Event > onChange.
- Destination Edit Change: Module > Shipments > Standard > Edit Page > Page Event > onChange.

The active native Layout Rule Destination Visibility (4888374000134469101) manages lookup visibility. Do not install the v1.0.0 onLoad scripts. If those scripts were previously installed, deactivate them. No visibility calls remain in v1.0.1. No new fields are required.

Existing fields and destination auto-fill mapping are unchanged. Contact and customer receiving email remain manual. The script auto-fills on Create/Edit page events, not direct inline edits on the Standard Detail page.

Deployment still requires the Client Script IDE because the CRM connector does not have the necessary Client Script scope. Test by selecting a different warehouse on a Dropship edit and verifying destination fields before saving.