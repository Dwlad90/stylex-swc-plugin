# Keep deduplication and priority order under the chosen mechanism

Status: resolved
Type: grilling
Blocked by: 03, 04

## Question

With the chosen mechanism, how do the rules from all modules become one
result that is deduplicated and sorted by priority, in dev and in build?

## Answer

Both transports end in one `processStylexRules` call on the carrier
stylesheet, so the sheet text is upstream's. See `../design.md` sections 6.4
and 6.5.
