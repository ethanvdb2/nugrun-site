# nugrun. site (Vercel)
Static site, no build step beyond `python3 build.py` (regenerates public/*.html). Deploy `public/` + `api/`.
- Data: public/data/{batches,stores,drops}.json (edit drops weekly; add batches here)
- Signup: api/join.js posts to env JOIN_WEBHOOK_URL
- COA PDFs currently link to existing Wix URLs, and merch images/checkout still point at Wix. Both need migrating before the domain swap.
