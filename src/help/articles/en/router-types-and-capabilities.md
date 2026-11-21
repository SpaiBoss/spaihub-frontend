---
id: own.ref.router-types
slug: router-types-and-capabilities
title: "Router types and capabilities"
description: "Choose a router brand in Add Router, read the capability card and verification badge, and handle one-time secrets and rotation."
role: ["owner"]
section: reference
intents: ["router", "router type", "capabilities", "verification", "agent token", "radius secret", "rotate secret", "openwrt", "pfsense", "opnsense", "omada"]
buttons: ["Router brand", "Model profile", "Capabilities", "Hide capabilities", "Setup guide", "Edit router", "Rotate agent token", "Rotate RADIUS secret", "I saved them", "Copy"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.locations", "own.tut.hex-existing", "own.tut.opennds", "own.tut.radius", "tip.anti-tether-off", "tip.speed-vs-quota"]
updatedAt: 2026-11-21
minutes: 7
---

## What this is

SpaiHub started on MikroTik. Your platform may now also offer other router types in **Add Router**. The extra choices appear **only when SpaiHub has turned them on for the platform**. Until then **Add Router** shows the two MikroTik choices only, and everything works as it always has. Existing MikroTik routers are never changed by this feature.

If you do not see **Router brand** in **Add Router**, this page does not apply to you yet.

## Terms

**Router brand** — the kind of router at the site. Each brand is handled by its own connector. MikroTik is unchanged.

**Model profile** — a more exact choice inside a brand (for example a specific captive-portal product). Each profile lists what it can really enforce.

**Capability** — something the router can enforce for SpaiHub: a time limit, a speed limit per user, a data cap, disconnecting a session, and so on.

**Verification** — how sure SpaiHub is that a capability works.

- **Lab-tested** — proven on real hardware.
- **Confirmed by vendor docs** — the maker documents it.
- **Reported to work** — others report it. Not proven by SpaiHub.
- **Not verified** — unknown.

## Every control

### **Router brand** (Add Router)

A list of router brands. A brand that is not ready yet is greyed out and says **Not available yet**. Picking MikroTik shows the usual **Router type** choice (**Physical MikroTik** or **MikroTik CHR**). Any other brand hides it.

### **Model profile**

Appears when a brand has more than one profile. Each entry shows a tier: **Full control**, **Time limits only**, or **Experimental**.

### Capability card

Shown under the picker and, after creation, from **Capabilities** on the router row. It has one line per capability:

- **Time limit**, **Idle timeout**, **Speed per user**, **Data cap**, **Disconnect a session (Kick)**, **Change limits mid-session**, **Anti-tethering**, **Usage reports**.
- Each line says **Yes**, **No**, **Soft limit** (works but not a hard ceiling), or **Approximate** (SpaiHub estimates it from usage reports).
- **Not sellable yet** appears on a package feature that is switched on but not verified. You cannot sell a package that depends on it until it is verified.
- A red notice says **Not verified yet** when the whole profile is unverified.
- **Planned, not active yet** lists features the brand may support later. They do nothing today.

Anti-tethering is **No** everywhere today. See [Anti-tether stays off](/help/anti-tether-stays-off).

### **Capabilities** / **Hide capabilities**

On a router row of a non-MikroTik brand. Opens or closes the card for that router.

### **Setup guide**

On a non-MikroTik router row. Opens **Router setup guide** with the steps and config snippets for that brand. MikroTik rows keep **Setup script** or **Setup CHR**.

### Secrets: **Save these secrets now**

Some brands need a secret on the router:

- **Agent token** — lets the small program on your router talk to SpaiHub.
- **RADIUS shared secret** — the password between your router and SpaiHub.

They are shown **once**, right after you add the router or rotate the secret. SpaiHub keeps only a one-way hash or an encrypted copy, so no one can show it to you again. Tap **Copy**, put it on the router, then tap **I saved them**. The text **Copied to clipboard** confirms a copy.

### **Edit router** (RADIUS network)

On **RADIUS** rows only. Optional **NAS public IP**, **WireGuard public key**, and **WireGuard tunnel IP**. Used for **Kick** (RADIUS Disconnect) and, when your operator enables it, to allowlist which UDP sources may talk to SpaiHub RADIUS. See [Set up a RADIUS router](/help/setup-radius). The capability card may warn if Kick is on but no IP is set.

### **Rotate agent token** / **Rotate RADIUS secret**

Browser confirm: **Rotate this secret? The router stops working until you paste the new one.** Confirm, then a new secret is shown once and the old one stops working at once. Toast **New secret created**, or **Failed to rotate secret**.

Rotate if a secret was pasted into a chat, photographed, or a technician who knew it has left.

## What this does not do

- It does not change MikroTik routers that already work.
- It does not let you sell something the router cannot enforce.
- It does not show guests any usage numbers. Guests never see remaining fair-use GB.
- It is not a bell or notification setting. Settings still has no notification preferences.

## Related jobs

- Add a router and open its guide: [Locations reference](/help/reference-locations).
- Why speed and data caps differ by router: [Speed vs data cap](/help/speed-vs-data-cap).
