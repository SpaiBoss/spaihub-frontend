---
id: own.tut.opennds
slug: setup-opennds
title: "Configurer OpenWrt + openNDS"
description: "Ajouter un hotspot openNDS dans SpaiHub, enregistrer le jeton une fois, installer l’assistant sur le routeur et confirmer En ligne."
role: ["owner"]
section: tutorials
intents: ["opennds", "openwrt", "agent", "fas", "guide de configuration", "en ligne", "comment connecter"]
buttons: ["Ajouter un routeur", "OpenWrt + openNDS", "Guide de configuration", "Renouveler le jeton de l’agent", "Je les ai enregistrés", "Copier", "Prévisualiser le portail"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.router-types", "own.ref.locations", "tip.anti-tether-off"]
updatedAt: 2026-11-21
minutes: 15
---

## Objectif

Mettre un **nouveau** hotspot OpenWrt en vente sur SpaiHub sans appeler le support. Les invités paient sur SpaiHub ; un petit assistant sur le routeur ouvre le Wi‑Fi. Vos routeurs MikroTik existants ne changent pas.

Si **Ajouter un routeur** ne montre que MikroTik physique / CHR, demandez à l’opérateur de la plateforme d’activer les autres marques.

## Ce dont vous avez besoin

- Un routeur OpenWrt avec **openNDS** (et **curl**) déjà installés
- Un ordinateur qui peut ouvrir une session SSH vers ce routeur (ou un ami pendant ~15 minutes)
- Un site dans SpaiHub sous **Sites**

## Étape par étape

### 1. Ajouter le routeur dans SpaiHub

1. Ouvrez **Sites** → dépliez votre site → **Ajouter un routeur**.
2. **Marque du routeur** → **OpenWrt + openNDS**.
3. Lisez la fiche des capacités (le débit est une limite souple ; l’anti-partage reste désactivé).
4. Validez.

### 2. Enregistrer le jeton de l’agent (une fois)

SpaiHub affiche **Enregistrez ces secrets maintenant** avec le **Jeton de l’agent**.

1. Touchez **Copier**.
2. Collez-le dans une appli notes que vous contrôlez.
3. Touchez **Je les ai enregistrés**.

SpaiHub ne réaffiche plus ce jeton. Perdu ? Utilisez **Renouveler le jeton de l’agent** sur la ligne du routeur, puis copiez le nouveau.

### 3. Installer l’assistant sur le routeur

1. Sur la ligne du routeur, ouvrez **Guide de configuration**.
2. Suivez l’**étape 2** : copiez le dossier `agents/opennds` sur le routeur, puis collez la **commande d’installation** en SSH et lancez-la.

Quand c’est fini, l’assistant démarre tout seul. Vous n’avez en principe pas à retaper le jeton — la commande l’inclut déjà si SpaiHub vient de créer le routeur.

### 4. Pointer la page de connexion vers SpaiHub

Toujours dans **Guide de configuration**, utilisez l’**étape 3** :

1. Copiez l’**id du routeur SpaiHub** — c’est le nom de passerelle.
2. Copiez le bloc des **réglages FAS** dans la config openNDS du routeur.
3. Redémarrez openNDS.

Le nom de passerelle doit correspondre **exactement** à l’id du routeur SpaiHub.

### 5. Vérifier que ça marche

1. Attendez environ une minute. La ligne du routeur doit dire **En ligne**.
2. Touchez **Prévisualiser le portail** → achetez un petit forfait au temps sur un téléphone en Wi‑Fi invité.
3. Confirmez que le téléphone passe en ligne. Essayez **Expulser** — le téléphone doit se déconnecter.

## Si ça coince

| Ce que vous voyez | Que faire |
|-------------------|-----------|
| Jamais **En ligne** | Revérifiez la commande d’install ; confirmez que l’assistant tourne ; confirmez que le routeur joint SpaiHub en HTTPS |
| Mauvais portail / forfaits vides | Nom de passerelle ≠ id SpaiHub — corrigez le FAS et redémarrez openNDS |
| Payé mais toujours hors ligne | Rouvrez le **Guide de configuration** ; réinstallez ou redémarrez l’assistant ; attendez un cycle de commandes (~15 s) |

## Ce que cela ne fait pas

- Cela ne modifie pas les scripts MikroTik ni les assistants CHR.
- Cela n’affiche pas aux invités les Go restants de l’usage équitable.
- L’anti-partage de connexion reste désactivé.
