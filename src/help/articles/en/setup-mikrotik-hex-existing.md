---
id: own.tut.hex-existing
slug: setup-mikrotik-hex-existing
title: "Physical Hex — advanced: keep existing hotspot"
description: "Same router runs office + guest. Script 1 keeps a working hotspot or creates guest 10.10.10.0/24 only if none, then SpaiHub overlay."
role: ["owner"]
section: tutorials
intents: ["hex", "script", "existing hotspot", "physical mikrotik", "setup script"]
buttons: ["Setup script", "Advanced: keep existing hotspot"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["tip.script-1-vs-2", "tip.login-html", "own.tut.online-momo"]
updatedAt: 2026-11-21
minutes: 16
---

Use this **advanced** path when the Hex is **not** a dedicated guest-only box — it already runs office LAN or an existing hotspot you must keep. Default new installs should use [dedicated router (recommended)](/help/setup-mikrotik-hex-guest). You still paste **Script 1** then **Script 2** (**Connect to SpaiHub**).

**Script 1** vs **Script 2** in one breath: 1 = walled garden, PAP, `login.html` / `status.html`. 2 = schedulers that talk to SpaiHub. Heartbeat alone does **not** grant WiFi after MoMo. Full split: [Script 1 vs Script 2](/help/script-1-vs-script-2).

If you bought a router **only** for the hotspot, do **not** use this article — use [dedicated router](/help/setup-mikrotik-hex-guest).

## What you will have

The same WAN you had this morning, plus SpaiHub’s captive HTML, plus three schedulers: **spaihub-heartbeat** (1 minute), **spaihub-commands** (15 seconds), **spaihub-hotspot-active** (2 minutes). Dashboard status should reach **ONLINE** (heartbeat within 2 minutes). Then you can [test MoMo](/help/test-momo-online).

RouterOS has **no** `login-url` property. That is why Script 1 downloads HTML files. See [RouterOS has no login-url](/help/no-login-url).

## Before you start

- Owner **Sign in**, a location, and a router row: **Locations** → **Routers** → **Add Router** → **Physical MikroTik**. Name it so the technician will not mix two Hexes.
- At least one active package so the portal is not empty.
- WinBox or a terminal on the Hex. You must paste into **this** box, not a neighbour’s.
- Prefer an existing hotspot that already assigns IPs. If there is **no** hotspot, Script 1 still creates guest `10.10.10.0/24` on the LAN port you set (it does **not** wipe hotspots like the dedicated path).
- The Hex must reach SpaiHub over **HTTPS (TCP 443)** outbound. A walled garden that blocks the API host will sit **OFFLINE** forever.
- Script 1 runs **`/export file=spaihub-backup-before`** automatically. Winbox backup is still fine before you paste.

Do not skip Script 2 because “the page already looks pretty”. Pretty is Script 1. Paid WiFi is Script 2.

## Steps

1. **Locations** → expand the site → **Routers** → on the Hex row tap **Setup script**. The sheet says two pastes. You can still **Preview portal** any time.
2. **Script 1 path**: choose **Advanced: keep existing hotspot**. Set **LAN (guest)** and **WAN** if Script 1 must create guest DHCP on a port.
3. Copy **1. Hotspot setup (once)** and paste it in the MikroTik terminal. Look for **`SpaiHub OK: login.html`**. **`SpaiHub ERROR`** on login.html means HTTPS to the API host failed — fix WAN before guests connect.
4. Copy **2. Connect to SpaiHub** (Script 2) and paste it next. This installs the three schedulers. Heartbeat marks **ONLINE**. **spaihub-commands** (15s) pulls GRANT/KICK. **spaihub-hotspot-active** (2m) reports who is actually on the box.
5. Stay on the dashboard until **Last Seen** is recent and status is **ONLINE** (≤ 2 minutes since heartbeat). **DEGRADED** is 2–5 minutes. **OFFLINE** is never or > 5 minutes.
6. Tap **Preview portal** and confirm the guest page. Then run a cheap live pay: [Confirm ONLINE and a test MoMo pay](/help/test-momo-online).

Re-pasting **Script 2** later should **not** mass-kick paying users. It refreshes polling. See [Re-paste the connection script](/help/repaste-connection-script). Re-run Script 1 only when the captive page itself is wrong.

![Screenshot](about:blank)
_Screenshot slot: Setup script with Existing hotspot selected (staging)._

## What you should see

- Terminal: scripts added, schedulers listed. On the Hex: `/system scheduler print` shows **spaihub-heartbeat**, **spaihub-commands**, **spaihub-hotspot-active**.
- Dashboard: not **Never (normal without MikroTik)** anymore.
- Guest SSID still your old SSID; login page now SpaiHub HTML.
- After MoMo: username = 9-digit phone, PIN 6 digits, **Connect to WiFi now** (~22s preparing). **Sessions** should show **On router**.

If you only have heartbeat, the row can go green while grants never land. Green is not “WiFi works”.

## If it fails

**Last seen still Never.** Script 2 did not run, HTTPS 443 is blocked, or you pasted on the wrong router. Check WAN DNS and that the Hex is not in a lab VLAN with no internet.

**ONLINE but paid users stay captive.** Commands scheduler missing. Confirm **spaihub-commands**. Re-paste Script 2 only. Staff script: [Paid but no WiFi](/help/paid-but-no-wifi). Do **not** take a second MoMo.

**Login page still the old MikroTik default.** Script 1 did not download HTML, or you are hitting a different hotspot profile. Paste Script 1 again on **Advanced**. Remember: no `login-url` knob to twist.

**I pasted Dedicated router by mistake.** That path wipes guest stack on the LAN port and rebuilds `10.10.10.0/24`. If you share office LAN, use **Advanced**. If you meant a dedicated guest box, that was correct — see [dedicated router](/help/setup-mikrotik-hex-guest).

**Mass disconnect after a paste.** Script 2 should not mass-kick. If people dropped, look for a reboot, a DHCP change, or Script 1 hitting the wrong interface — not “SpaiHub hates my clients”.

**OFFLINE blocks Pay.** Expected. The portal disables MoMo until reconnect. Fix 443 and Script 2, then test.

You can **Remove** the router row if this Hex will never come back; guests will no longer reach the portal through it.
