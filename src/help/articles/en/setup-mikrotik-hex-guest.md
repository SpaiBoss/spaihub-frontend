---
id: own.tut.hex-guest
slug: setup-mikrotik-hex-guest
title: "Physical Hex — dedicated hotspot router (recommended)"
description: "Default Script 1 path: auto-backup, clear guest LAN hotspots, build 10.10.10.0/24 + SpaiHub. WAN stays."
role: ["owner"]
section: tutorials
intents: ["guest hotspot", "dedicated router", "create guest", "10.10.10", "hex from scratch"]
buttons: ["Dedicated router (recommended)", "Setup script"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.tut.hex-existing", "tip.walled-garden"]
updatedAt: 2026-11-21
minutes: 15
---

Use this for the common case: a **physical RouterOS router bought only for the guest hotspot** — hAP lite, hAP ac², RB750, hEX, CCR, or any Ethernet MikroTik where you pick the guest port in Setup. In **Setup script**, leave **Script 1 path** on **Dedicated router (recommended)**.

Script 1 runs **`/export file=spaihub-backup-before`** for you, fixes NTP/DNS, removes existing hotspots and guest DHCP/NAT on the LAN port you pick, builds **10.10.10.0/24**, creates **hotspot1**, installs SpaiHub HTML, walled garden, and PAP. **WAN** and **wireless** are not wiped.

If this same box also runs the shop office LAN and you must keep an old hotspot, use [Physical Hex — advanced (keep existing)](/help/setup-mikrotik-hex-existing).

The Hex still needs **HTTPS (TCP 443)** out to SpaiHub. See [Hex needs HTTPS out to SpaiHub](/help/walled-garden-https).

## What you will have

Guest LAN (default **ether2**) with `10.10.10.0/24`, hotspot, Script 1 overlay, and **Connect to SpaiHub** (Script 2) with **spaihub-heartbeat** (1m), **spaihub-commands** (15s), **spaihub-hotspot-active** (2m). Script 2 also sets RouterOS **script policies** so schedulers run without a manual permission click.

## Before you start

- **Add Router** → **Physical MikroTik** on the right location.
- A package so the portal is not empty.
- Run `/interface print` before you guess ports. Set **LAN (guest)** and **WAN** in the dashboard to match.
- Optional extra backup in Winbox if you are nervous — Script 1 still writes `spaihub-backup-before.rsc`.

## Steps

1. **Locations** → **Routers** → **Setup script**.
2. **Script 1 path** → **Dedicated router (recommended)**. Set **LAN (guest)** (often `ether2`) and **WAN** (often `ether1`).
3. On **Dedicated router**, check **I understand Script 1 will remove guest hotspots…**, then use **Copy** on **1. Hotspot setup (once)** and paste in the terminal. Look for **`SpaiHub OK: backup`**, **`SpaiHub OK: hotspot`**, **`SpaiHub OK: login.html`**.
4. Copy **2. Connect to SpaiHub** → paste. Look for **`SpaiHub OK: schedulers installed`**.
5. Wait for **ONLINE**. Test on the guest AP/SSID with **Preview portal** as a sanity check.

Then [test MoMo online](/help/test-momo-online).

## If it fails

**Wrong LAN/WAN.** Guest DHCP on the uplink — restore `spaihub-backup-before.rsc`, fix names from `/interface print`, paste again.

**OFFLINE.** Script 2 missing or outbound 443 blocked.

**Office LAN died.** You used Dedicated on a shared router — switch to [advanced keep existing](/help/setup-mikrotik-hex-existing) or use a dedicated guest box.

**CHR.** Cloud VMs use [CHR from a blank VM](/help/setup-chr).