---
id: own.tut.migrate-router
slug: migrate-router-type
title: "Move a site to a new router type"
description: "Existing MikroTik sites keep working. Moving to openNDS or another brand means adding a new node, testing it, then retiring the old one."
role: ["owner"]
section: tutorials
intents: ["migrate", "switch router", "opennds", "replace mikrotik"]
buttons: ["Add Router", "Setup guide", "Remove", "Preview portal"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.router-types", "own.tut.opennds", "own.tut.radius", "own.ref.locations"]
updatedAt: 2026-11-21
minutes: 5
---

## What this is

Your current MikroTik routers stay on the same scripts and do not change. If you want **OpenWrt + openNDS** (or another brand when SpaiHub offers it), you add a **new** router and cut over when you are ready. SpaiHub does not rewrite a live MikroTik into another brand in place.

## Steps

1. Keep the MikroTik online so guests can still buy.
2. **Add Router** → pick the new brand → save secrets once → finish **Setup guide**.
3. Test with **Preview portal**: buy a package, confirm online, try **Kick** if the capability card says disconnect works.
4. Move the guest Wi‑Fi / captive path to the new router.
5. When no one uses the old box, **Remove** it from the location.

## What this does not do

- It does not force any existing node to migrate.
- It does not show guests remaining fair-use GB.
- Anti-tethering stays off on every brand.
