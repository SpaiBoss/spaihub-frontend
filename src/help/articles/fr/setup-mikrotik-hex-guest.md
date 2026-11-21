---
id: own.tut.hex-guest
slug: setup-mikrotik-hex-guest
title: "Hex physique — routeur hotspot dédié (recommandé)"
description: "Chemin script 1 par défaut : sauvegarde auto, nettoyage hotspots invité sur le LAN, 10.10.10.0/24 + SpaiHub. WAN inchangé."
role: ["owner"]
section: tutorials
intents: ["guest hotspot", "routeur dédié", "create guest", "10.10.10", "hex from scratch"]
buttons: ["Routeur dédié (recommandé)", "Script de setup"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.tut.hex-existing", "tip.walled-garden"]
updatedAt: 2026-11-21
minutes: 15
---

Cas le plus fréquent : un **routeur RouterOS acheté uniquement pour le hotspot invité** — hAP, Hex, RB, etc. ; vous choisissez le port invité dans Setup. Dans **Script de setup**, laisse **Chemin du script 1** sur **Routeur dédié (recommandé)**.

Le script 1 lance **`/export file=spaihub-backup-before`**, corrige NTP/DNS, supprime les hotspots et le DHCP/NAT invité sur le port LAN choisi, construit **10.10.10.0/24**, crée **hotspot1**, puis installe HTML SpaiHub, walled garden et PAP. **WAN** et **wifi** ne sont pas effacés.

Si le même boîtier sert aussi le bureau avec un ancien hotspot à garder, utilise [Hex physique — avancé (garder l’existant)](/fr/help/setup-mikrotik-hex-existing).

HTTPS sortant (TCP 443) vers SpaiHub reste obligatoire : [HTTPS sortant pour le Hex](/fr/help/walled-garden-https).

## Étapes

1. **Sites** → **Routeurs** → **Script de setup**.
2. **Routeur dédié (recommandé)**. **LAN (invité)** (souvent `ether2`), **WAN** (souvent `ether1`).
3. Sur **Routeur dédié**, coche **Je comprends que le script 1 supprimera…**, puis **Copier** sur **1. Setup hotspot (une fois)** et colle dans le terminal. Cherche **`SpaiHub OK: backup`**, **`SpaiHub OK: hotspot`**, **`SpaiHub OK: login.html`**.
4. Colle **2. Connecter à SpaiHub**. Cherche **`SpaiHub OK: schedulers installed`**.
5. Attends **En ligne**, teste sur le SSID/AP invité.

Puis [tester MoMo en ligne](/fr/help/test-momo-online).

## En cas d’échec

**Mauvais LAN/WAN** : restaure `spaihub-backup-before.rsc`, corrige avec `/interface print`.

**Hors ligne** : script 2 manquant ou 443 bloqué.

**Bureau coupé** : tu as utilisé Dédié sur un routeur partagé — passe en [avancé](/fr/help/setup-mikrotik-hex-existing) ou prends une box invité dédiée.