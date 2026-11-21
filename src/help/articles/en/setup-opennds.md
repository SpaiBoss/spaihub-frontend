---
id: own.tut.opennds
slug: setup-opennds
title: "Set up OpenWrt + openNDS"
description: "Add an openNDS hotspot in SpaiHub, save the agent token once, install the helper on the router, and confirm Online."
role: ["owner"]
section: tutorials
intents: ["opennds", "openwrt", "agent", "fas", "setup guide", "online", "how to connect"]
buttons: ["Add Router", "OpenWrt + openNDS", "Setup guide", "Rotate agent token", "I saved them", "Copy", "Preview portal"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.router-types", "own.ref.locations", "tip.anti-tether-off"]
updatedAt: 2026-11-21
minutes: 15
---

## Goal

Get a **new** OpenWrt hotspot selling on SpaiHub without calling support. Guests pay on SpaiHub; a small helper on the router opens Wi‑Fi. Your existing MikroTik routers do not change.

If **Add Router** only shows Physical MikroTik / CHR, ask the platform operator to turn on other router brands.

## What you need

- An OpenWrt router with **openNDS** (and **curl**) already installed
- A computer that can open an SSH window to that router (or a friend who can for ~15 minutes)
- A location in SpaiHub under **Locations**

## Step by step

### 1. Add the router in SpaiHub

1. Open **Locations** → expand your site → **Add Router**.
2. **Router brand** → **OpenWrt + openNDS**.
3. Read the capability card (speed is a soft limit; anti-tethering stays off).
4. Submit.

### 2. Save the agent token (once)

SpaiHub shows **Save these secrets now** with the **Agent token**.

1. Tap **Copy**.
2. Paste it into a notes app you control.
3. Tap **I saved them**.

SpaiHub never shows that token again. Lost it? Use **Rotate agent token** on the router row, then copy the new one.

### 3. Install the helper on the router

1. On the router row, open **Setup guide**.
2. Follow **step 2** there: copy the `agents/opennds` folder onto the router, then paste the **Install command** in SSH and run it.

When it finishes, the helper starts by itself. You should not need to type the token by hand — the command already includes it when SpaiHub just created the router.

### 4. Point guest login at SpaiHub

Still in **Setup guide**, use **step 3**:

1. Copy the **SpaiHub router id** — this is the gateway name.
2. Copy the **FAS settings** block into the openNDS config on the router.
3. Restart openNDS.

The gateway name must match the SpaiHub router id **exactly**.

### 5. Check that it works

1. Wait about one minute. The router row should say **Online**.
2. Tap **Preview portal** → buy a small time package on a phone on guest Wi‑Fi.
3. Confirm the phone gets online. Try **Kick** — the phone should drop.

## If something fails

| What you see | What to try |
|--------------|-------------|
| Never **Online** | Re-check the install command; confirm the helper is running; confirm the router can reach SpaiHub over HTTPS |
| Wrong portal / empty packages | Gateway name ≠ SpaiHub router id — fix FAS and restart openNDS |
| Paid but still offline | Open **Setup guide** again; reinstall or restart the helper; wait one command poll (~15 seconds) |

## What this does not do

- It does not change MikroTik scripts or CHR wizards.
- It does not show guests remaining fair-use GB.
- Anti-tethering stays off.
