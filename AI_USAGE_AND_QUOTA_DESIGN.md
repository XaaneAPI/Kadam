# AI usage and quota design

Students see understandable units: basic explanation (1), practice set (1), detailed answer review (2), document analysis (3), image question (3), and long tutoring session (5). The code supports disabled, introductory, credit, monthly-pass, sponsored, promotional/admin-grant-compatible credit, and bring-your-own-key modes.

Before inference, the client and server check remaining units plus daily/monthly ceilings. The server also applies request size, daily request, context, timeout, and response limits. Successful usage stores provider/model, units, time, status, and incognito flag—never incognito prompt content. Common non-incognito explanations may be cached; incognito requests bypass content caches. Duplicate request IDs are intended as idempotency keys.

When exhausted, the UI explains the limit and keeps all offline features available. There is no fake unlimited tier. Production payment remains disabled until credentials, provider review, owner approval, refunds, tax, and consumer-policy handling are complete.
