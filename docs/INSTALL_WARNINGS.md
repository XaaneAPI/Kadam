# Why Windows and Android warn, and what actually removes it

**Read this first:** the warnings are not a bug I can patch, and no code change makes
them go away. They exist because the operating system does not yet know who published
this software. Only the steps in "What actually removes it" below change that — everything
else just reduces how alarming it looks.

Anyone who tells you a registry tweak, a manifest flag or a build setting removes
SmartScreen is wrong. Please do not tell students to disable their security software.

---

## Windows: "Windows protected your PC"

### Why

SmartScreen checks two things: is the installer signed by a known publisher, and has this
exact file been downloaded enough times to have a reputation? A brand-new unsigned
installer fails both.

### What actually removes it

| Option                                     | Cost                             | Effect                                                |
| ------------------------------------------ | -------------------------------- | ----------------------------------------------------- |
| **EV code-signing certificate**            | ~₹25,000–40,000/year             | Warning gone immediately on signing                   |
| **Standard (OV) code-signing certificate** | ~₹8,000–20,000/year              | Warning persists until reputation builds, then clears |
| **Microsoft Store**                        | ₹1,500 one-off developer account | No warning; subject to Store review                   |
| Nothing                                    | free                             | Warning stays                                         |

Certificates must be bought in a registered name (individual or company) with identity
verification. Once you have one, signing is a build step — the release script has the
right shape for it already.

### What we do instead, today

- Publish a SHA-256 checksum for every release.
- `Install-KadamOne.ps1` verifies that checksum and **refuses to run on a mismatch**.
- The student instructions explain the warning honestly rather than telling anyone to
  turn off Defender.

### What a student should do

Click **More info → Run anyway**, after checking the checksum matches the one published
on the site. If it does not match, stop — the file has been altered.

---

## Android: "Unsafe app blocked" / Play Protect

### Why

The APK is sideloaded, and Play Protect flags installs from outside Google Play,
especially from an unrecognised signing certificate.

### What actually removes it

| Option                     | Cost        | Effect                                                                       |
| -------------------------- | ----------- | ---------------------------------------------------------------------------- |
| **Publish on Google Play** | $25 one-off | No warning; requires review, a privacy policy and a content rating           |
| Stable release signing key | free        | Does not remove the sideload warning, but repeated installs stop looking new |
| Nothing                    | free        | Warning stays for sideloaded installs                                        |

Publishing to Play is the realistic path, and the privacy policy it requires already
exists at `/terms.html#privacy`.

### Important: the signing key

The current APK is signed with a **development key** generated on the build machine
(`D:\AI_projects\Artifacts\kadamone-dev.keystore`).

Before publishing anywhere public, generate a **release key**, and understand this:

> If you lose the release key, you can never update the app for existing users again.
> They would have to uninstall and reinstall, losing local data.

Back it up in at least two places, and never commit it.

### What a student should do

Allow installs from the browser once, then tap **Install anyway** if Play Protect asks.
Verify the published SHA-256 first if they want to be careful.

---

## Honest summary

|                       | Now | After certificates        |
| --------------------- | --- | ------------------------- |
| Windows warning       | Yes | No (EV) / eventually (OV) |
| Android warning       | Yes | No, via Play              |
| Checksum verification | Yes | Yes                       |
| Cost                  | ₹0  | ~₹25,000/yr + $25         |

For sharing with a handful of students you know, the current state is workable. For public
distribution, budget for the certificates — there is no free path that removes the warnings.
