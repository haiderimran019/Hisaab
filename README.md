# Hisaab

Hisaab is a free, private bookkeeping app for Pakistani freelancers. It tracks what clients paid, what reached your bank, and roughly how much income tax to keep aside.

**[Open Hisaab](https://haiderimran019.github.io/Hisaab/)**. No sign-up. It opens with sample data, so you can look around first.

![Hisaab showing income by month, with sample data](docs/screenshot.png)

## What you can do

- Record income, expenses and invoices in USD, GBP, EUR, AED or PKR, with the real exchange rate and fees.
- Import a bank statement as a CSV file. Hisaab flags repeats and transfers between your own accounts, then asks you what each line was.
- Ask questions in English, Urdu or Roman Urdu, such as "where does my money go?"
- See a tax estimate for tax years 2026 and 2027, with the official FBR source behind each rule. FBR is Pakistan's tax authority.
- Run **Check before filing** to see which records still need fixing.
- Download a Filing Pack (PDF) for your accountant, or export to Excel and CSV.

## How it works

```mermaid
flowchart LR
  A[Your records and CSV statements] --> B[Calculations in your browser]
  B --> C[Tax estimate and Filing Pack]
  A --> D[Encrypted storage on your device]
  D -. only if you connect an account .-> E[Encrypted copy in Supabase]
```

Your workspace is locked with a passphrase and encrypted (AES-256-GCM) before it is saved in the browser. All money sums are plain TypeScript code with tests. The built-in chat reads its figures from those sums, and it never saves a record without your confirmation.

## Run it

You need Node 22.

```sh
npm ci
npm run dev            # open the address it prints
npm test               # app tests
npm run test:service   # tests for the optional service
npm run build
```

## Limits

- It gives estimates, not tax advice. No Pakistani tax practitioner has reviewed the rules yet.
- It covers resident individual freelancers only. Salary, property, companies and provincial sales tax are not calculated.
- It does not file your return, and it has no confirmed codes for IRIS, FBR's filing website.
- If you forget your passphrase, nobody can recover your records. Keep a backup.
- Account sync and the online assistant are an unfinished pilot.

## More

[Details](docs/details.md) · [Tax rules and sources](docs/TAX-RULES.md) · [Privacy](docs/PRIVACY.md) · [Security](SECURITY.md) · [What was tested](docs/VERIFICATION.md) · [Design](DESIGN.md) · [IRIS map](docs/IRIS-MAP.md) · [Cloud setup](docs/CLOUD-SETUP.md)

## Licence

No open-source licence has been added, so the default applies: all rights reserved.
