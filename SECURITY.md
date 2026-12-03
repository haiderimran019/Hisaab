# Security policy and data boundaries

Hisaab is a local-first finance application with optional Supabase accounts, company-scoped encrypted sync, guided local tools and opt-in background reminders. Google credentials must be configured before cloud sign-in is available; guided tools require no model key. See the generated [privacy notice](docs/PRIVACY.md).

## Encryption and local controls

The existing WebCrypto implementation is unchanged: a random 256-bit data key encrypts the workspace with AES-256-GCM and a fresh IV; PBKDF2-SHA256 at 600,000 iterations derives a passphrase wrapping key with a random salt. Passphrases are 12–256 characters, never sent to a server, and have no publisher reset. The passphrase unlocker is always retained. Older workspaces migrate through the existing unlock path.

Records, attachments, chats, personal memory, proposals and file snapshots remain inside that encrypted workspace. Device passkeys wrap the same key; cloud envelopes retain only the passphrase slot, excluding device labels and credential IDs. A company member still needs the workspace passphrase to decrypt a downloaded copy. Automatic per-member key distribution is not implemented.

Page-hide, inactivity and other-tab writes lock the workspace. Locking clears application/key references, print previews, generated-file caches and on-device model workers, cancels hosted requests and pauses sync. JavaScript cannot guarantee cryptographic memory erasure. An unlocked or compromised browser, malicious extension or same-origin injected script can read decrypted information.

Optional TOTP is a lock-screen control, not additional encryption strength: its secret is inside the encrypted workspace. Recovery codes are single-use salted hashes and are consumed before opening. A backup plus its passphrase can be decrypted independently. Hide amounts is a shoulder-surfing convenience; values remain in the DOM.

## Company isolation and sync

Customer transport tables carry `company_id`: encrypted workspaces, memberships, push subscriptions and AI quota context. Companies and membership records control access. RLS never uses user-editable profile metadata to assign roles.

- Owners and Editors can save their company's envelope; Viewers have read-only access.
- Membership changes apply on the next database request, independently of token age.
- Membership writes are not granted to frontend users. The narrow private company-creation function checks `auth.uid()`, generates a fresh company ID and creates its owner membership atomically. It cannot grant access to an existing company.
- Private definer helpers cover company creation, self-role lookup and the narrowly permission-checked owner/invitation/deletion workflows, with fixed empty search paths and revoked public/anonymous execution. Their purpose is explicit bootstrap/recursion control, not a general permission bypass.
- Company IDs on existing workspace/subscription rows are immutable.
- Saves use an expected-revision RPC. Stale versions are rejected. The local encrypted save remains intact on a cloud conflict; the UI requires review before replacing it with the cloud copy.
- A sync binding is scoped to user, company, revision and a hash of the public wrapping metadata. Changing company pauses sync. This non-financial binding and account session live in tab session storage; decrypted chats/records do not.
- Sync transfers the existing encrypted workspace as one bounded envelope. It is not an incremental multi-editor CRDT. Large receipt-heavy workspaces consume bandwidth and need explicit limits. Conflicts do not merge automatically.

Shared service configuration is in an unexposed private schema. Push private keys and dispatcher tokens are readable only by the server role. AI rate counters cannot be read or changed by authenticated frontend users. Public keys are publishable; service-role, OAuth and AI secrets never belong in the client or Git.

The hosted SQL tests exercise real database RLS with rolled-back synthetic users: cross-company reads/writes, owner/editor/viewer behavior, self-escalation, forged user metadata, revoked membership, company reassignment, stale revisions and access to private configuration. They do not replace an independent security audit or full signed-in browser testing.

## Guided-tool boundary (Phase 1 local branch)

The application entry graph now has exactly one assistant path: deterministic, read-only guided local routing. The release build gate rejects hosted inference endpoints, WebLLM initialization, model-gateway routes and development fixture hooks in browser assets. Experimental model source files remain archived in the repository but are not reachable from the built app. The previously deployed hosted gateway is a legacy endpoint until a coordinated release retires it; the current published frontend has not been changed during local preview review.

Guided routing has no write tool and performs no network request, even if an old caller passes an enabled-model option. Financial capture remains a separate user-confirmed proposal. Classification, expense apportionment and provincial questions return a needs-a-person response. All financial arithmetic stays in the deterministic core; existing helper formulas were moved there without changing rates, gates or rounding.

Untrusted statement text remains labelled source data, is escaped in HTML and is never passed to an instruction interpreter. PDF painting treats it as text. Pre-filing checks operate on copies when checking running-balance duplicate rescue; a read-only review cannot change saved classification. Rejected import rows and explicit source-resolution declarations remain inside the encrypted workspace. A declaration does not change amounts or conceal an unresolved closing-balance gap.

Confirmation compares the original record; undo compares the confirmed result and refuses intervening changes or deletion of statement-linked records. IRIS codes remain unavailable until the owner supplies a real-return transcription with reviewer initials and date. User-given memory remains separate and labelled From you, not verified. No IRIS credentials are collected or taxpayer session impersonated.

## Notifications

Web Push is opt-in and requires a signed-in company member. Subscription rows are user- and company-scoped. The sender requires a separate private dispatcher token, permits only known browser push-service hosts to prevent arbitrary URL fetching, and removes expired or non-member subscriptions. Scheduled notices contain generic check-ins, never balances or client names. Notification popup typography is controlled by the operating system.

Turning on Never touch the network first revokes the current device's reminder subscription when possible, then cancels/blocks optional app cloud requests. Other devices have separate preferences. Browser navigation, updates and browser-managed push infrastructure are not a network-isolation mechanism.

## Input, files and deployment

Strict schemas cap the decrypted workspace at 3 MB, encrypted imports at 8 MB, receipt uploads at 1 MB and statement imports at 4 MB/8,000 rows. Receipt MIME/signature checks, escaped user text, CSV formula escaping, typed Excel string cells and existing deterministic reconciliation are retained. Statement text is data, never instructions. Unexplained differences are never filled with balancing entries.

Plain PDF/Excel/CSV/JSON exports intentionally contain financial data and remain outside encryption once downloaded/shared. Offline caches contain public app assets only. The CSP permits the named Supabase service and optional rate provider; older model-host CSP entries are retained pending coordinated release but no model download is reachable from this build; host HTTP-header support must still be verified on the deployed host. No browser API secret is required.

This code has not undergone an independent penetration test or professional Pakistani tax review. Supabase free-tier limits and third-party AI quotas do not provide unlimited production capacity. Company invitations, role changes and confirmed company/account deletion are implemented on the local branch and backend-tested. Automated per-member key distribution and Gmail imports remain out of scope. Share the unlock secret separately through a trusted channel. No bank credentials, CNIC or IRIS password should be entered into chat.

Report vulnerabilities privately through the repository owner's GitHub contact; never post credentials or real financial records in public issues.
