# Where to put your API keys

Short answer: **on the server, never in the app and never in this repository.**

Anything shipped inside the desktop installer, the APK or the website is readable by
whoever downloads it. A key placed there is a key you have given away — it will be found
and used, and you will pay for the usage.

---

## 1. Kimi K3 through airouter.in

The AI gateway reads three environment variables. Nothing is hardcoded, so switching
provider or model later is a configuration change, not a rebuild.

| Variable               | Example                  | Required                |
| ---------------------- | ------------------------ | ----------------------- |
| `KADAMONE_AI_API_KEY`  | your airouter.in key     | yes                     |
| `KADAMONE_AI_BASE_URL` | `https://airouter.in/v1` | no, this is the default |
| `KADAMONE_AI_MODEL`    | `kimi-k3`                | no, this is the default |

**With no key set, the tutor is simply disabled and the whole free product still works.**

### Running the server locally

Create `server/.env` (already git-ignored — check before you commit):

```bash
KADAMONE_AI_API_KEY=your-airouter-key-here
KADAMONE_AI_BASE_URL=https://airouter.in/v1
KADAMONE_AI_MODEL=kimi-k3
```

### On Vercel

Project → **Settings → Environment Variables**. Add each one, choose the environments
(Production / Preview / Development), and redeploy. Vercel encrypts them at rest and they
are never exposed to the browser — only to server-side code.

> Do **not** prefix these with `VITE_` or `NEXT_PUBLIC_`. Those prefixes deliberately
> publish a value to the client bundle, which is exactly what you are trying to avoid.

---

## 2. Payments (Razorpay)

| Variable                 | Purpose                                                |
| ------------------------ | ------------------------------------------------------ |
| `RAZORPAY_KEY_ID`        | public key id, safe to send to the client              |
| `RAZORPAY_KEY_SECRET`    | **secret** — server only, never in the client          |
| `KADAMONE_PAYMENTS_LIVE` | `true` to leave test mode; anything else stays test    |
| `KADAMONE_UPI_VPA`       | your collection address, currently `macbeast789@oksbi` |
| `KADAMONE_UPI_NAME`      | payee name shown in the student's UPI app              |

The key secret is what signs and verifies payments. If it leaks, anyone can forge a
"payment succeeded" response and unlock Pro for free.

---

## 3. Licence keys

| Variable                  | Purpose                                    |
| ------------------------- | ------------------------------------------ |
| `KADAMONE_LICENCE_SECRET` | signs the unlock keys issued after payment |

Must be at least 24 characters of random text. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Keep it stable. Rotating it invalidates every licence key you have already issued, so
everyone who paid would lose Pro.

---

## 4. If a key leaks

1. Revoke it in the provider's dashboard immediately — do not wait to investigate.
2. Issue a new one and update the environment variable.
3. Redeploy.
4. Check the provider's usage log for spend you did not make.

Rotating `KADAMONE_LICENCE_SECRET` is the one exception: it invalidates issued licences,
so plan a reissue before you rotate it.

---

## 5. Checklist before publishing

- [ ] No key appears in any file in this repository (`git grep -i "sk-\|api_key\|secret"`).
- [ ] `server/.env` is git-ignored and was never committed.
- [ ] No secret uses a `VITE_` or `NEXT_PUBLIC_` prefix.
- [ ] Production payments stay disabled until you have tested the full flow in test mode.
- [ ] If a key was ever committed, it is rotated — deleting the file does not remove it
      from git history, and history is public once pushed.
