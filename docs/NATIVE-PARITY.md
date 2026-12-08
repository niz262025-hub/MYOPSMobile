# Native parity checklist

The preview uses synthetic data and is available only in development. Production-facing modules remain Coming Soon. The independent preview scope is COMPLETE and frozen at this checklist revision. Hosted certification and device verification remain PENDING.

| Module | Implemented in the development preview | Remaining local functionality | Requires certification or an approved contract |
| --- | --- | --- | --- |
| OpsFinance | Transactions, opening balances, trial balance, profit and loss, balance sheet, ledger and cash statement balance; Account and date-range statement, bank-account add/rename, sample reconciliation, CSV saved locally; CSV export for trial balance, profit and loss, balance sheet and general ledger; frozen Web implements CSV only | None for the requested sample CSV formats | Tenant-scoped accounts and statement reconciliations, authorized posting/report APIs and export |
| OpsPS | Trip drafts, budget and lifecycle, synthetic order packing with item-level completion; Trip variant selection and stock check, sample order queue, packing and dispatch with tracking; Two trip catalogs, three independent orders, editable product and variant details, synthetic image selection and preview-only publication, packing and dispatch controls | No further local image or publication controls identified for this scope | Tenant-bound order, payment, dispatch and Storage execution |
| OpsHR | Employee create/edit, directory search and filters, synthetic leave, attendance and net payroll; Read-only staff selection, sample employment letter, payroll breakdown and document metadata; Four read-only letter templates and Contract/Policy/Letter metadata previews | No writable Web contract for these demo screens | Employee tenant and role enforcement. Leave, payroll and letters are demo screens on the verified Web candidate, so writable APIs require a separate verified contract |
| OpsRental | Property, lease, payment and ticket previews, document metadata, simulated upload/download and removal, quota display and upload interruption recovery; Pending document relationship editing, save fixed synthetic text locally, property and tenancy dashboard summaries; Fixed TXT, PNG, JPEG and PDF fixture selection and app-private saving; binary signatures covered by local tests | Arbitrary file selection and private object transfer require an approved live workflow | Authorized private bytes transfer, server quota and idempotency, tenant-scoped financial and lease records |
| OpsFlow | Product CRUD preview without delete, search, archive, stock adjustments and movement history; Category and supplier selection, sample purchase and sale stock movements, movement type filters and stock summary; Multi-product purchase and sale documents, all-or-nothing stock validation, document history and average-cost inventory valuation, sample tax and discount, partial receipts, invoice and cash-payment records, and full sale return | Supplier returns are outside the verified Web contract | Company-scoped document gateway, atomic inventory/ledger writes and operational reporting |
| Shared Central mobile | Existing Central PKCE and secure session storage, language preference, module gating, local preflight and stale-response rejection preparation; Reusable accessible choice and input controls and four-language copy for new operation panels; Localized the new controls and common older draft actions; retained accessible selected states and section headings | Complete for the independent preview. Legacy headings, feedback, fixture captions, statuses, and known validation messages localized across English, Malay, Simplified Chinese and Tamil. User-entered values and wire identifiers remain intact | Verified module session exchange, bound scope, entitlement and trial status, session expiry/revocation and global logout on a device. Authoritative refresh and retry belong to certified transport |

Source references are the frozen OpsFinance transaction and reports screens, OpsPSMobileR1 TripRepository and OrderRepository, OPSHR employee directory and demo payroll, OPSRENTAL rental write/document routes, and OpsFlow ProductsSetup and DataContext. No preview adds a server endpoint or attaches a live transport.

## Verification evidence

| Checkpoint | New local test results | Cumulative distinct local results | GitHub CI |
| --- | --- | --- | --- |
| `5244f11` | Five targeted tests, plus TypeScript, lint and diff checks | 42 | Skipped |
| `b80648c` | Four targeted tests, plus TypeScript, lint and diff checks | 46 | Skipped |
| `d4d7581` | Five targeted tests, plus TypeScript, lint and diff checks | 51 | Skipped |
| Frozen localization revision | Three new tests and one affected existing localization test passed. TypeScript, lint and diff checks passed | 54 | Skipped |

The affected test retest adds evidence for this revision without adding to the cumulative count. Historical hosted and CI evidence is retained at its original scope.

Physical device verification is separate and still required for the app-private CSV/file writes, accessibility, and phone/tablet interactions. Hosted API execution, private document transfer, server-authorized posting and dispatch, and tenant-bound access remain disabled pending certification. Stage 2 stays on HOLD until Stage 1 LOCK.


## Zero-cost device verification — PENDING

The current Linux executor has no Android SDK tools, Android emulator or Xcode. No physical device or simulator test was executed.

1. Check out the candidate from PR #13 on an existing authorized workstation. Use Node and the checked-in lockfile with `npm ci`. Set `EXPO_PUBLIC_MYOPS_AUTH_BASE_URL` to the existing staging origin from `eas.json`. Use guest browsing and development fixtures. Keep live module execution disabled throughout this verification.
2. Android, on a workstation with an existing Android SDK and authorized emulator or USB device: use `adb devices` to confirm the intended target, then `npx expo run:android --device`. This is a local debug build. Check both a narrow phone and tablet-sized viewport where available.
3. iOS, on an existing authorized Mac with Xcode and simulator: use `xcrun simctl list devices booted` to identify the target, then `npx expo run:ios --device` and select that simulator. Physical iOS remains PENDING unless an existing authorized signing setup can install locally at no additional cost.
4. On each available platform, exercise TalkBack or VoiceOver reading order, selected controls, input labels and announced errors in all four languages. Rotate or resize where supported. Check OpsPS image selection and publication per product, OpsFlow receipt/refund/payment boundaries, and app-private sample export and file writes. Use synthetic data only. Record device model, OS, candidate SHA, scenario and observed outcome. Mark each unexecuted platform or case PENDING. Do not use EAS Build or submit to an app store.

## Dependencies remaining at freeze

- Physical Android and iOS verification, including accessibility, file saving and printing or export UI where applicable: **PENDING**.
- Hosted API integration, tenant-bound session exchange, server authorization and entitlement enforcement: **PENDING**.
- Private document transfer and commercial activation: **PENDING**.
- Stage 2 hosted certification: **HOLD** until Stage 1 LOCK. Stage 3 and full Web parity are not locked.
