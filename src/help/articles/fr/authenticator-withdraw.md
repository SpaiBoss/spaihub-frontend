---
id: own.tut.authenticator
slug: authenticator-withdraw
title: "Activer une appli authenticator pour les retraits"
description: "Scannez un QR dans Paramètres avec n’importe quelle appli TOTP (Google Authenticator, Authy ou similaire). Codes de secours une fois. Le portefeuille exige un code à 6 chiffres avant MoMo."
role: ["owner", "contributor"]
section: tutorials
intents: ["authenticator", "totp", "2fa", "google authenticator", "authy", "codes de secours", "retrait"]
buttons: ["Activer l’authenticator", "Code authenticator", "Valider le retrait"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.tut.withdraw", "own.ref.settings", "con.tut.withdraw"]
updatedAt: 2026-10-01
minutes: 10
---

SpaiHub n’envoie pas un code Gmail pour encaisser. L’e-mail sert à vérifier l’inscription et aux alertes de sécurité. Les **retraits** demandent un **code à 6 chiffres** d’une **application authenticator** sur le téléphone. C’est le verrou argent : un jeton tableau de bord volé dans le navigateur ne suffit pas à envoyer du MoMo.

Il n’y a pas de bouton Google-only ni de SMS. SpaiHub affiche un QR (TOTP `otpauth`). Toute appli standard qui le scanne marche : **Google Authenticator**, **Authy**, **Microsoft Authenticator**, 2FAS, Aegis, et les applis Android courantes au Cameroun. Choisissez **une** appli et gardez-la.

Propriétaires et contributeurs s’enrôlent dans **Paramètres**. Le portefeuille n’autorise pas **Valider le retrait** / **Demander le retrait** tant que l’authenticator n’est pas actif. Si vous avez déjà un solde, ouvrez Paramètres d’abord — pas de retrait silencieux.

## Ce que vous aurez

- Carte **Application authenticator** **active** dans **Paramètres**
- Dix **codes de secours** affichés **une fois** (notez-les ou **Copier les codes de secours**)
- Champ **Code authenticator** sur chaque nouveau retrait
- Une fois actif, **Se connecter** demande aussi le même code à 6 chiffres (ou un code de secours inutilisé si le téléphone a disparu)

Vous n’aurez pas le GB restant de fair-use sur cette page. L’inscription ne configure pas l’authenticator.

## Avant de commencer

- Un login propriétaire ou contributeur qui marche (e-mail déjà vérifié).
- Un téléphone qui peut installer une appli authenticator. Hors ligne après le premier scan, c’est normal — les codes tournent toutes les 30 secondes sur l’appareil.
- Votre **Mot de passe actuel**. **Activer l’authenticator** le demande.
- Du papier ou des notes privées pour les codes de secours. Pas une capture sur un téléphone de boutique partagé.
- Deux minutes calmes. Ne scannez pas deux QR sur deux téléphones ; terminez **une** confirmation.

Contributeurs : cette page n’a toujours pas de formulaire **Changer le mot de passe**. Utilisez **Mot de passe oublié ?** à la connexion contributeur. Vous tapez quand même **Mot de passe actuel** sur la carte authenticator.

## Étapes

1. Connectez-vous comme aujourd’hui. Ouvrez **Paramètres** (barre latérale propriétaire, ou **Paramètres** contributeur).
2. Trouvez **Application authenticator**. L’aide : scannez avec Google Authenticator, Authy ou similaire. Obligatoire avant les retraits.
3. Saisissez **Mot de passe actuel**. Appuyez sur **Activer l’authenticator** (occupé **Démarrage...**).
4. Scannez le QR dans l’appli. Si la caméra échoue, saisissez le secret sous le QR à la main.
5. Tapez le **Code authenticator** (six chiffres). Appuyez sur **Confirmer l’authenticator**.
6. **Notez ces codes de secours.** Chacun ne marche qu’une fois. **Copier les codes de secours** si besoin, puis **J’ai enregistré les codes de secours**.
7. Retrait propriétaire : **Portefeuille** (téléphone **Caisse**) → **Retirer vers MoMo** → montant, numéro, méthode → **Code authenticator** → **Valider le retrait** une fois.
8. Retrait contributeur : **Portefeuille** → **Retirer** → montant, téléphone → **Code authenticator** → **Demander le retrait** une fois.

Si l’authenticator est éteint, le portefeuille affiche **Activez l’authenticator dans Paramètres avant de retirer.** et **Ouvrir Paramètres**. **Valider** reste désactivé.

![Screenshot](about:blank)
_Emplacement capture : QR authenticator Paramètres et code portefeuille (staging)._

## Ce que vous devez voir

- **L’authenticator est actif. Les retraits demandent un code à 6 chiffres de l’appli.**
- Un bon code, puis le même toast **Retrait envoyé vers votre MoMo** ou file qu’aujourd’hui.
- Mauvais code : **Code authenticator invalide**. Cinq échecs : verrou 15 minutes.
- Après activation, la prochaine **Connexion** montre **Code authenticator** puis **Vérifier et se connecter**.
- Changer le **mot de passe** propriétaire demande aussi le **Code authenticator** une fois l’appli active.

## Si ça échoue

**Impossible de démarrer la configuration.** Mauvais **Mot de passe actuel**, ou l’appli est déjà active.

**Code authenticator invalide.** Attendez le prochain numéro de 30 secondes. L’horloge du téléphone doit être à peu près juste. Ne réutilisez pas une vieille capture des chiffres.

**Activez l’authenticator dans Paramètres avant de retirer.** Vous avez sauté l’enrôlement. Le portefeuille ne contourne pas ça. L’API refuse aussi une requête fabriquée.

**Trop d’essais authenticator échoués. Réessayez dans 15 minutes.** Attendez. Ne marteler pas cinq autres essais.

**Téléphone perdu.** Utilisez un **code de secours** inutilisé dans le champ **Code authenticator** (pas les six chiffres). Puis **Nouveaux codes de secours** ou **Désactiver l’authenticator** avec mot de passe plus un code restant, et scannez un nouveau QR. Si tous les codes de secours sont usés, contactez le support SpaiHub — l’Aide ne contourne pas ce verrou.

**J’ai enregistré les codes de secours** et la liste s’est fermée. SpaiHub ne réaffiche pas les mêmes dix chaînes. Générez-en de nouveaux depuis la carte active.

Liens : [Premier retrait MoMo](/fr/help/first-withdrawal), [Référence paramètres](/fr/help/reference-settings), [Retirer les gains contributeur](/fr/help/contributor-withdraw).

Gardez l’authenticator sur le téléphone que vous emportez vraiment à la boutique. Une tablette au bureau et un téléphone au corridor, c’est comme ça que les retraits du vendredi calent. Les codes de secours sont la clé de rechange, pas un second portefeuille. N’inventez pas de GB restant de fair-use dans ce flux ; ça n’a rien à voir avec le MoMo.
