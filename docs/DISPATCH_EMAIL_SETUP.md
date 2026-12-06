# DV Towing website inquiry delivery
Live hosting is Vercel project dvtowing on StackSync, not the duplicate on Trusted. The intended recipient is info@dvtowing.ca, never the Euro & Diesel mailbox.

Default: existing mail app and urgent phone path, no network request or false confirmation. With the online flags enabled, the website sends a non-urgent inquiry; Resend acceptance does not guarantee inbox delivery or confirm a booking. Store no request records in this repo.

Before enabling: verify DV's sender domain in Resend with its DNS manager; put a sender-scoped key in the proper Vercel project, choose a verified DV From address, and configure managed rate limiting for POST /api/dispatch-request (no opt-in subscriptions). Validate the live endpoint only with an authorized test inbox/recipient; keep the public flag off until delivery is confirmed. Environment variables are DV_RESEND_API_KEY, DV_DISPATCH_FROM, DV_DISPATCH_RATE_LIMIT_READY and DV_DISPATCH_ONLINE. Secrets are server-side only. Exact DNS records come from the DV domain's Resend dashboard; do not modify root MX or unrelated Shopify/hosting records. Retain the old flow if setup is incomplete.

GeoPosts are a separate workflow. Existing receiver, signature validation and rendering are already present. Verify the sender and scope credentials separately; test first with an owner-cleared story and photo, through isolated storage if feasible. Do not store private customer job details in Git history or trigger builds on the GeoPost data branch.
