---
id: own.tut.radius
slug: setup-radius
title: "Configurer un routeur RADIUS (pfSense, OPNsense, Omada)"
description: "Ajouter un hotspot RADIUS dans SpaiHub, enregistrer le secret une fois, coller quelques valeurs dans le contrôleur et vendre un forfait de test."
role: ["owner"]
section: tutorials
intents: ["radius", "pfsense", "opnsense", "omada", "secret partagé", "guide de configuration", "nas", "comment connecter"]
buttons: ["Ajouter un routeur", "RADIUS", "Profil du modèle", "Guide de configuration", "Renouveler le secret RADIUS", "Je les ai enregistrés", "Copier", "Prévisualiser le portail", "Expulser"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.router-types", "own.ref.locations", "tip.anti-tether-off", "tip.speed-vs-quota"]
updatedAt: 2026-11-21
minutes: 20
---

## Objectif

Connecter **pfSense**, **OPNsense**, **TP-Link Omada** ou un autre portail captif RADIUS à SpaiHub en collant des valeurs — surtout des clics dans les menus du contrôleur. Les invités paient sur SpaiHub ; votre routeur demande l’autorisation à SpaiHub et ouvre le Wi‑Fi. Les MikroTik existants ne changent pas.

Si **Ajouter un routeur** ne montre que MikroTik physique / CHR, demandez à l’opérateur d’activer les autres marques. L’opérateur doit aussi faire tourner le service RADIUS SpaiHub (UDP) — vous ne collez que l’hôte fourni dans le **Guide de configuration**.

## Ce dont vous avez besoin

- Un accès administrateur à pfSense, OPNsense, Omada Controller ou autre portail captif RADIUS
- Environ 20 minutes
- Un site dans SpaiHub

## Étape par étape

### 1. Ajouter le routeur dans SpaiHub

1. **Sites** → déplier le site → **Ajouter un routeur**.
2. **Marque du routeur** → **RADIUS (pfSense, OPNsense, Omada, other)**.
3. **Profil du modèle** → choisissez votre produit (par exemple **pfSense captive portal** ou **TP-Link Omada**).
4. Lisez la fiche des capacités. Les limites de temps sont typiques. **Expulser** fonctionne si vous renseignez l’IP publique du NAS ou le tunnel WireGuard dans SpaiHub (étape 3 du **Guide de configuration**). Sur pfSense c’est **approximatif** — le Wi‑Fi captif peut rester un moment jusqu’à la fin du temps. L’anti-partage reste désactivé.
5. Validez.

### 2. Enregistrer le secret partagé RADIUS (une fois)

1. Touchez **Copier** sur le **Secret partagé RADIUS**.
2. Rangez-le en sécurité.
3. Touchez **Je les ai enregistrés**.

Perdu ? **Renouveler le secret RADIUS** sur la ligne du routeur, puis collez la nouvelle valeur dans le contrôleur.

### 3. Coller SpaiHub dans votre contrôleur

Ouvrez **Guide de configuration** sur la ligne du routeur. Chaque valeur a son bouton **Copier** :

1. Serveur RADIUS (auth) — en général le port **1812**
2. Serveur RADIUS (comptabilité) — en général le port **1813**
3. **NAS-Identifier** — c’est l’id du routeur SpaiHub. Collez-le exactement.
4. Secret partagé — celui que vous avez enregistré

Réglez l’authentification sur **PAP** (mot de passe), pas CHAP, sauf indication contraire ultérieure de SpaiHub.

Facultatif pour **Expulser** et la sécurité : modifiez le routeur dans SpaiHub et renseignez l’**IP publique du NAS** (WAN du pare-feu) ou les champs **WireGuard** fournis par l’opérateur. L’étape **Facultatif — IP NAS, WireGuard et Expulser** du **Guide de configuration** l’explique.

Puis terminez le chemin de menus de votre marque (aussi dans le guide) :

- **pfSense** — Services → Captive Portal → votre zone → RADIUS, puis URL du portail externe = lien portail SpaiHub.
- **OPNsense** — Services → Captive Portal → Zones → RADIUS, puis template vers le portail SpaiHub. Préférez les forfaits **au temps** tant que le profil n’est pas pleinement vérifié.
- **Omada** — Settings → Authentication → RADIUS Profile, puis External Portal = URL du portail SpaiHub (ou le lien browserauth si le contrôleur l’exige).

### 4. Vendre un forfait de test

1. Rejoignez le Wi‑Fi invité sur un téléphone.
2. Terminez le portail SpaiHub et achetez un petit forfait **au temps**.
3. Confirmez que vous passez en ligne.

Les sessions se terminent à la fin du temps. **Expulser** met fin au forfait payé dans SpaiHub et envoie Disconnect si l’IP NAS ou WireGuard est configurée. Sur pfSense, le Wi‑Fi captif peut rester brièvement.

## Si ça coince

| Ce que vous voyez | Que faire |
|-------------------|-----------|
| Le portail n’apparaît jamais | Mauvaise URL de portail externe ; le SSID n’utilise pas le profil RADIUS / portail |
| Échec de connexion / pas d’internet après paiement | NAS-Identifier ≠ id SpaiHub ; mauvais secret ; hôte RADIUS injoignable (demandez à l’opérateur) |
| Omada refuse l’auth | Le contrôleur doit envoyer Message-Authenticator — vérifiez les options du profil RADIUS Omada |

## Ce que cela ne fait pas

- Cela ne modifie pas les scripts MikroTik ni les assistants CHR.
- **Expulser** sans IP NAS / WireGuard ne fait qu’arrêter la session SpaiHub — l’invité peut rester en Wi‑Fi jusqu’à expiration.
- Cela n’affiche pas aux invités les Go restants de l’usage équitable.
- L’anti-partage de connexion reste désactivé.
