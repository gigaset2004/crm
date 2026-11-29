# Destination Contact Filter v1.1.8

Replace the JS file of the existing Destination Contact Filter Static Resource. Do not create a new resource or duplicate scripts. The live diagnostic returned value "Mirror N Girls" and Error: Unsupported lookup event value from v1.1.6. The new implementation accepts lookup display names, IDs, and objects. Uses the module's Search Records endpoint with exact-name verification; refuses ambiguous matches, handles empty results and clears stale criteria without locking or writing records.

Restore Customer Change script to its original single line:
```javascript
log(await destinationContactFilter(zrc, ZDK, $Page.record_id, "Customer_Company", value));
```

All other event callers remain unchanged. No Deluge changes or additional fields/workflows. Browser execution remains to be verified; the live REST data and exact authored function were tested against simulated ZRC and ZDK. Search API exact-name matches verified against live records. Tests: [{"name":"customer name","count":1},{"name":"customer without contacts","count":0},{"name":"customer name 2","count":2},{"name":"warehouse name","count":7},{"name":"warehouse with parentheses","count":0},{"name":"warehouse onLoad","count":12},{"name":"customer lookup object","count":1},{"name":"type change","count":1},{"name":"clear destination","count":0},{"name":"ambiguous name rejected","count":0}].
