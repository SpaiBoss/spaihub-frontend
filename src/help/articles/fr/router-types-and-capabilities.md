---
id: own.ref.router-types
slug: router-types-and-capabilities
title: "Types de routeur et capacités"
description: "Choisir une marque de routeur dans Ajouter un routeur, lire la fiche des capacités et le badge de vérification, gérer les secrets affichés une seule fois et leur rotation."
role: ["owner"]
section: reference
intents: ["routeur", "type de routeur", "capacités", "vérification", "jeton agent", "secret radius", "renouveler secret", "openwrt", "pfsense", "opnsense", "omada"]
buttons: ["Marque du routeur", "Profil du modèle", "Capacités", "Masquer les capacités", "Guide de configuration", "Modifier le routeur", "Renouveler le jeton de l’agent", "Renouveler le secret RADIUS", "Je les ai enregistrés", "Copier"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.ref.locations", "own.tut.hex-existing", "own.tut.opennds", "own.tut.radius", "tip.anti-tether-off", "tip.speed-vs-quota"]
updatedAt: 2026-11-21
minutes: 7
---

## De quoi il s’agit

SpaiHub a démarré sur MikroTik. Votre plateforme peut maintenant proposer d’autres types de routeur dans **Ajouter un routeur**. Ces choix en plus n’apparaissent **que si SpaiHub les a activés pour la plateforme**. Tant que ce n’est pas fait, **Ajouter un routeur** ne montre que les deux choix MikroTik, et tout fonctionne comme avant. Les routeurs MikroTik existants ne sont jamais modifiés par cette fonction.

Si vous ne voyez pas **Marque du routeur** dans **Ajouter un routeur**, cette page ne vous concerne pas encore.

## Termes

**Marque du routeur** — le type de routeur sur le site. Chaque marque a son propre connecteur. MikroTik ne change pas.

**Profil du modèle** — un choix plus précis dans une marque (par exemple un produit de portail captif). Chaque profil liste ce qu’il sait vraiment appliquer.

**Capacité** — ce que le routeur sait appliquer pour SpaiHub : une limite de durée, une limite de débit par utilisateur, un plafond de données, la déconnexion d’une session, etc.

**Vérification** — à quel point SpaiHub est sûr qu’une capacité fonctionne.

- **Testé en labo** — prouvé sur du vrai matériel.
- **Confirmé par la doc du fabricant** — le fabricant le documente.
- **Signalé comme fonctionnel** — d’autres le rapportent. Non prouvé par SpaiHub.
- **Non vérifié** — inconnu.

## Chaque commande

### **Marque du routeur** (Ajouter un routeur)

Une liste de marques. Une marque pas encore prête est grisée et indique **Pas encore disponible**. Choisir MikroTik affiche le choix habituel **Type de routeur** (**MikroTik physique** ou **MikroTik CHR**). Toute autre marque le masque.

### **Profil du modèle**

Apparaît quand une marque a plus d’un profil. Chaque entrée affiche un niveau : **Contrôle complet**, **Limites de durée seulement** ou **Expérimental**.

### Fiche des capacités

Affichée sous le sélecteur puis, après création, depuis **Capacités** sur la ligne du routeur. Une ligne par capacité :

- **Limite de durée**, **Délai d’inactivité**, **Débit par utilisateur**, **Plafond de données**, **Déconnecter une session (Expulser)**, **Changer les limites en cours de session**, **Anti-partage de connexion**, **Rapports de consommation**.
- Chaque ligne indique **Oui**, **Non**, **Limite souple** (fonctionne mais sans plafond strict) ou **Approximatif** (SpaiHub l’estime à partir des rapports de consommation).
- **Pas encore vendable** apparaît sur une fonction de forfait activée mais non vérifiée. Vous ne pouvez pas vendre un forfait qui en dépend tant qu’elle n’est pas vérifiée.
- Un avis rouge indique **Pas encore vérifié** quand tout le profil est non vérifié.
- **Prévu, pas encore actif** liste des fonctions que la marque pourrait gérer plus tard. Elles ne font rien aujourd’hui.

L’anti-partage de connexion est sur **Non** partout aujourd’hui. Voir [L’anti-partage reste désactivé](/help/anti-tether-stays-off).

### **Capacités** / **Masquer les capacités**

Sur la ligne d’un routeur d’une marque autre que MikroTik. Ouvre ou ferme la fiche de ce routeur.

### **Guide de configuration**

Sur la ligne d’un routeur non MikroTik. Ouvre **Guide de configuration du routeur** avec les étapes et les extraits de configuration de cette marque. Les lignes MikroTik gardent **Script de setup** ou **Setup CHR**.

### Secrets : **Enregistrez ces secrets maintenant**

Certaines marques ont besoin d’un secret sur le routeur :

- **Jeton de l’agent** — permet au petit programme de votre routeur de parler à SpaiHub.
- **Secret partagé RADIUS** — le mot de passe entre votre routeur et SpaiHub.

Ils s’affichent **une seule fois**, juste après l’ajout du routeur ou la rotation du secret. SpaiHub ne garde qu’un hachage à sens unique ou une copie chiffrée : personne ne peut vous le réafficher. Touchez **Copier**, collez-le sur le routeur, puis touchez **Je les ai enregistrés**. Le texte **Copié dans le presse-papiers** confirme la copie.

### **Modifier le routeur** (réseau RADIUS)

Uniquement sur les lignes **RADIUS**. Champs facultatifs **IP publique NAS**, **clé publique WireGuard**, **IP tunnel WireGuard** — pour **Expulser** (Disconnect RADIUS) et le filtrage des sources UDP. Voir [Configurer un routeur RADIUS](/fr/help/setup-radius).

### **Renouveler le jeton de l’agent** / **Renouveler le secret RADIUS**

Confirmation du navigateur : **Renouveler ce secret ? Le routeur ne fonctionne plus tant que vous n’avez pas collé le nouveau.** Après confirmation, un nouveau secret s’affiche une fois et l’ancien cesse de fonctionner aussitôt. Toast **Nouveau secret créé**, ou **Échec du renouvellement du secret**.

Renouvelez si un secret a été collé dans une discussion, photographié, ou si un technicien qui le connaissait est parti.

## Ce que cela ne fait pas

- Cela ne modifie pas les routeurs MikroTik qui fonctionnent déjà.
- Cela ne vous laisse pas vendre ce que le routeur ne sait pas appliquer.
- Cela n’affiche aucun chiffre de consommation aux invités. Les invités ne voient jamais les Go restants de l’usage équitable.
- Ce n’est pas un réglage de cloche ou de notifications. Paramètres n’a toujours pas de préférences de notification.

## Tâches liées

- Ajouter un routeur et ouvrir son guide : [Référence Sites](/help/reference-locations).
- Pourquoi le débit et les plafonds de données diffèrent selon le routeur : [Débit ou plafond de données](/help/speed-vs-data-cap).
