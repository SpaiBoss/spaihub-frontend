---
id: own.tut.authenticator
slug: authenticator-withdraw
title: "Turn on an authenticator app for withdrawals"
description: "Scan a QR in Settings with any TOTP app (Google Authenticator, Authy, or similar). Backup codes once. Wallet needs a 6-digit code before MoMo payouts."
role: ["owner", "contributor"]
section: tutorials
intents: ["authenticator", "totp", "2fa", "google authenticator", "authy", "backup codes", "withdraw lock"]
buttons: ["Enable authenticator", "Authenticator code", "Submit Withdrawal"]
do_not_say: ["remaining fair-use GB to guests"]
related: ["own.tut.withdraw", "own.ref.settings", "con.tut.withdraw"]
updatedAt: 2026-10-01
minutes: 10
---

SpaiHub does not send a Gmail code to cash out. Email is for signup verify and security alerts. **Withdrawals** need a **6-digit code** from an **authenticator app** on your phone. That is the money lock: a stolen dashboard token in the browser is not enough to send MoMo.

There is no Google-only button and no SMS. SpaiHub shows a QR (`otpauth` TOTP). Any standard app that scans it works: **Google Authenticator**, **Authy**, **Microsoft Authenticator**, 2FAS, Aegis, and similar apps common on Cameroon Android phones. Pick one app and keep it.

Owners and contributors both enroll on **Settings**. Wallet will not let you tap **Submit Withdrawal** / **Submit withdrawal** until the authenticator is on. If you already have a balance, open Settings first — you will not get a silent empty payout.

## What you will have

- Authenticator card **on** in **Settings**
- Ten **backup codes** shown **once** (write them down or **Copy backup codes**)
- Wallet field **Authenticator code** on every new withdrawal
- After it is on, **Sign in** also asks for the same 6-digit code (or an unused backup code if the phone is gone)

You will not get remaining fair-use GB from this page. You will not enroll from register.

## Before you start

- A working owner or contributor login (email already verified).
- A phone that can install an authenticator app. Offline after the first scan is fine — codes rotate every 30 seconds on the device.
- Your **Current password**. **Enable authenticator** asks for it.
- Paper or a private notes app for backup codes. Do not leave a screenshot on a shared shop phone.
- Quiet two minutes. Do not enroll twice on two phones with two QRs; finish one confirm.

Contributors: this page still has no **Change password** form. Use **Forgot password?** on contributor sign-in. You still type **Current password** on the authenticator card.

## Steps

1. Sign in as today. Open **Settings** (owner sidebar, or contributor **Settings**).
2. Find **Authenticator app**. Hint: scan with Google Authenticator, Authy, or similar. Required before withdrawals.
3. Type **Current password**. Tap **Enable authenticator** (busy **Starting...**).
4. Scan the QR in your app. If the camera fails, type the secret under the QR by hand.
5. Type the **Authenticator code** (six digits). Tap **Confirm authenticator**.
6. **Write these backup codes down.** Each works once. Tap **Copy backup codes** if you must, then **I saved the backup codes**.
7. For an owner payout: **Wallet** (phone **Cash**) → **Withdraw to MoMo** → amount, number, method → **Authenticator code** → **Submit Withdrawal** once.
8. For a contributor payout: **Wallet** → **Withdraw** → amount, phone → **Authenticator code** → **Submit withdrawal** once.

If authenticator is off, Wallet shows **Turn on Authenticator in Settings before you can withdraw.** and **Open Settings**. **Submit** stays disabled.

![Screenshot](about:blank)
_Screenshot slot: Settings Authenticator QR and Wallet Authenticator code (staging)._

## What you should see

- **Authenticator is on. Withdrawals need a 6-digit code from the app.**
- Wallet accepts a good code and shows the same **Withdrawal sent to your MoMo** or queued toast as today.
- Bad code: **Invalid authenticator code**. Five failures lock you for 15 minutes.
- After enable, the next **Sign in** shows **Authenticator code** then **Verify and sign in**.
- Changing owner **password** also asks for **Authenticator code** once the app is on.

## If it fails

**Could not start authenticator setup.** Wrong **Current password**, or the app is already on.

**Invalid authenticator code.** Wait for the next 30-second number. Phone clock must be roughly correct. Do not reuse an old screenshot of digits.

**Turn on Authenticator in Settings before you can withdraw.** You skipped enroll. Wallet cannot bypass this. API returns the same lock even if someone crafts a request.

**Too many failed authenticator attempts. Try again in 15 minutes.** Wait. Do not hammer five more guesses.

**Lost phone.** Use an unused **backup code** in the **Authenticator code** field (not the six digits). Then **Get new backup codes** or **Disable authenticator** with password plus a leftover code, and scan a new QR. If every backup is spent, contact SpaiHub support for a reset — Help will not walk around that lock.

**I saved the backup codes** and closed the list. SpaiHub will not show the same ten strings again. Generate new ones from the on card.

Related: [First withdrawal to MoMo](/help/first-withdrawal), [Settings reference](/help/reference-settings), [Withdraw contributor earnings](/help/contributor-withdraw).

Keep the authenticator on the same handset you actually carry to the shop. A tablet left in the office and a phone at the corridor is how Friday payouts stall. Backup codes are the spare key, not a second wallet. Never type remaining fair-use GB into this flow; it has nothing to do with MoMo.
