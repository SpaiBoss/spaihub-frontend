---
id: own.tut.radius
slug: setup-radius
title: "Set up a RADIUS router (pfSense, OPNsense, Omada)"
description: "Add a RADIUS hotspot in SpaiHub, save the shared secret once, paste a few values into your controller, and sell a test package."
role: ["owner"]
section: tutorials
intents: ["radius", "pfsense", "opnsense", "omada", "shared secret", "setup guide", "nas", "how to connect"]
buttons: ["Add Router", "RADIUS", "Model profile", "Setup guide", "Rotate RADIUS secret", "I saved them", "Copy", "Preview portal", "Kick"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.router-types", "own.ref.locations", "tip.anti-tether-off", "tip.speed-vs-quota"]
updatedAt: 2026-11-21
minutes: 22
---

## Goal

Connect **pfSense**, **OPNsense**, **TP-Link Omada**, or another RADIUS captive portal to SpaiHub by pasting values — mostly clicks in your controller’s menus. Guests pay on SpaiHub; your router asks SpaiHub for permission and opens Wi‑Fi. Existing MikroTik routers are unchanged.

If **Add Router** only shows Physical MikroTik / CHR, ask the platform operator to turn on other router brands. The operator must also run SpaiHub’s RADIUS service (UDP) — you only paste the host they give you via **Setup guide**.

## What you need

- Admin login to your pfSense, OPNsense, Omada Controller, or other RADIUS captive portal
- About 20 minutes
- A location in SpaiHub

## Step by step

### 1. Add the router in SpaiHub

1. **Locations** → expand the site → **Add Router**.
2. **Router brand** → **RADIUS (pfSense, OPNsense, Omada, other)**.
3. **Model profile** → pick your product (for example **pfSense captive portal** or **TP-Link Omada**).
4. Read the capability card. Time limits are typical. **Kick** works when you set your NAS public IP or WireGuard tunnel in SpaiHub (see step 3 in **Setup guide**). On pfSense it is **approximate** — Wi‑Fi may linger until the time limit. Anti-tethering stays off.
5. Submit.

### 2. Save the RADIUS shared secret (once)

1. Tap **Copy** on the **RADIUS shared secret**.
2. Store it somewhere safe.
3. Tap **I saved them**.

Lost it? **Rotate RADIUS secret** on the router row, then paste the new value into your controller.

### 3. Paste SpaiHub into your controller

Open **Setup guide** on the router row. It lists each value with its own **Copy** button:

1. RADIUS server (auth) — usually port **1812**
2. RADIUS server (accounting) — usually port **1813**
3. **NAS-Identifier** — this is your SpaiHub router id. Paste it exactly.
4. Shared secret — the one you saved

Set authentication to **PAP** (password), not CHAP, unless SpaiHub later documents otherwise.

Optional for **Kick** and tighter security: edit the router in SpaiHub and set **NAS public IP** (your firewall WAN) or **WireGuard** fields your operator gave you. The **Setup guide** step **Optional — NAS IP, WireGuard, and Kick** explains this.

Then finish the menu path for your brand (also in the guide):

- **pfSense** — Services → Captive Portal → your zone → RADIUS, then set the external portal URL to SpaiHub’s portal link.
- **OPNsense** — Services → Captive Portal → Zones → RADIUS, then point the template at the SpaiHub portal. Prefer **time** packages only until the profile is fully verified.
- **Omada** — Settings → Authentication → RADIUS Profile, then set External Portal to the SpaiHub portal URL (or the browserauth link if the controller requires it).

### 4. Sell a test package

1. Join guest Wi‑Fi on a phone.
2. Complete the SpaiHub portal and buy a small **time** package.
3. Confirm you get online.

Sessions end when the time runs out. **Kick** ends the paid session in SpaiHub and sends Disconnect when NAS IP or WireGuard is configured. On pfSense, captive Wi‑Fi may linger briefly.

## If something fails

| What you see | What to try |
|--------------|-------------|
| Portal never appears | External portal URL wrong; SSID not using the RADIUS / portal profile |
| Login fails / no internet after pay | NAS-Identifier ≠ SpaiHub router id; wrong shared secret; RADIUS host unreachable (ask the operator) |
| Omada rejects auth | Controller must send Message-Authenticator — check Omada RADIUS profile options |

## What this does not do

- It does not change MikroTik scripts or CHR wizards.
- **Kick** without NAS IP / WireGuard only ends the SpaiHub session — the guest may stay on Wi‑Fi until expiry.
- It does not show guests remaining fair-use GB.
- Anti-tethering stays off.
