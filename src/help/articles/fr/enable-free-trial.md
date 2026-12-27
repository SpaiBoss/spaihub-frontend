---
id: own.tut.free-trial
slug: enable-free-trial
title: "Activer un essai gratuit de 5 minutes"
description: "Activation par site après acceptation des risques. SpaiHub met une commande MikroTik en file ; les clients voient Essai gratuit 5 minutes sur le portail si le routeur est en ligne."
role: ["owner"]
section: tutorials
intents: ["essai gratuit", "wifi essai", "activer essai"]
buttons: ["Activer l’essai gratuit", "Désactiver l’essai gratuit", "Politique d’accès"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.locations", "own.ref.access-policy", "own.tut.preview"]
updatedAt: 2026-12-27
minutes: 5
---

## Quand l’utiliser

L’**essai gratuit** est **désactivé par défaut**. Activez-le seulement si vous voulez que les clients goûtent le Wi‑Fi **cinq minutes** sans MoMo ni bon — par exemple un café qui veut un aperçu avant l’achat.

L’essai ne **crédite pas** votre portefeuille SpaiHub. Abus et bande passante pendant l’essai sont **à votre charge**. Le débit d’essai est **plafonné sur le MikroTik** (pas la vitesse complète de vos forfaits).

## Activer (un site)

1. **Sites** → développez le site → onglet **Accès**.
2. Dans **Essai gratuit 5 minutes**, lisez les trois puces de risque.
3. Cochez **Je comprends les risques…** → **Activer l’essai gratuit**.

SpaiHub enregistre l’acceptation et met une commande **UPDATE_FREE_TRIAL** en file sur **chaque routeur actif** du site. Les routeurs la récupèrent au prochain poll **Script 2** (~15 s en ligne). Si un routeur est **hors ligne**, la commande attend son retour.

**Activé le DATE** s’affiche après activation.

## Expérience client

Routeur **EN LIGNE** et essai activé : le portail MoMo affiche **Essai gratuit 5 minutes**. Le client doit ouvrir le portail depuis le Wi‑Fi (redirection captive avec `link-login-only` dans l’URL). Le bouton ouvre l’URL de login hotspot pour que MikroTik applique **trial-uptime**.

Les utilisateurs en essai pur n’ont pas de ligne de transaction SpaiHub payante.

## Désactiver

**Désactiver l’essai gratuit** sur la même carte — pas de case de confirmation. SpaiHub met en file la commande d’arrêt sur le routeur.

## Nouveaux routeurs et Script 1

Le **Script 1** inclut des lignes essai activé/désactivé selon le site. Après un basculement, inutile de recoller Script 1 si Script 2 tourne déjà ; la commande en file suffit.

## Limites

- Pas d’alertes SMS ou push pour abus d’essai (non livré).
- Pas de durée ou débit d’essai réglables par propriétaire en v1.
- Nœuds **RADIUS / openNDS** : essai v1 = **routeurs MikroTik script** uniquement.