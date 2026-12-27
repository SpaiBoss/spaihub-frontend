---
id: own.tut.free-trial
slug: enable-free-trial
title: "Enable a 5-minute free trial"
description: "Opt in per location after accepting risk. SpaiHub queues a MikroTik command; guests see Try 5 minutes free on the portal when the router is online."
role: ["owner"]
section: tutorials
intents: ["free trial", "trial wifi", "enable trial", "guest preview"]
buttons: ["Enable free trial", "Disable free trial", "Access policy"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.locations", "own.ref.access-policy", "own.tut.preview"]
updatedAt: 2026-12-27
minutes: 5
---

## When to use it

**Free trial** is **off by default**. Turn it on only when you want guests to sample Wi‑Fi for **five minutes** without MoMo or a voucher — for example a café that wants a quick taste before they buy.

Trial does **not** credit your SpaiHub wallet. Abuse and bandwidth during trial are **your** cost. Trial speed is **capped on the MikroTik** (not your full package speeds).

## Enable (one location)

1. Open **Locations** → expand the site → **Access** tab.
2. In **5-minute free trial**, read the three risk bullets.
3. Check **I understand the risks…** → **Enable free trial**.

SpaiHub saves the acceptance timestamp and queues an **UPDATE_FREE_TRIAL** command on **each active router** at that location. Routers pick it up on the next **Script 2** poll (~15 seconds when online). If a router is **offline**, the command stays pending until it returns.

**Enabled on DATE** shows after a successful enable.

## Guest experience

When the router is **ONLINE** and trial is enabled, the MoMo portal shows **Try 5 minutes free**. The guest must reach the portal from Wi‑Fi (captive redirect with `link-login-only` in the URL). The button opens the hotspot login URL so MikroTik applies **trial-uptime** on the router.

Trial users do **not** get paid-session credentials in SpaiHub — there is no transaction row for a pure trial login.

## Disable

**Disable free trial** on the same card — no confirmation checkbox. SpaiHub queues a command to turn trial off on the router.

## New routers and Script 1

**Script 1** (hotspot setup) includes trial-on or trial-off lines matching the location flag. After toggling trial, you do not need to repaste Script 1 unless you are rebuilding the hotspot; the queued command is enough when Script 2 is already running.

## What not to expect

- No SMS or push alerts for trial abuse (not shipped).
- No per-owner trial length or speed tuning in v1.
- **RADIUS / openNDS** nodes: trial in this release is **MikroTik script routers** only.