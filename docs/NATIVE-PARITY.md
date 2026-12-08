# Native parity checklist

The preview uses synthetic data and is available only in development. Production-facing modules remain Coming Soon. A workflow marked prepared has a local implementation or mapping, as specified below. Hosted certification is separate.

| Module | Implemented in the development preview | Remaining local functionality | Requires certification or an approved contract |
| --- | --- | --- | --- |
| OpsFinance | Transactions, opening balances, trial balance, profit and loss, balance sheet, ledger and cash statement balance | Statement date and account selection, bank-account management, reconciliation workspace and document/report export interface | Tenant-scoped accounts and statement reconciliations, authorized posting/report APIs and export |
| OpsPS | Trip drafts, budget and lifecycle, synthetic order packing with item-level completion | Trip products and variants, stock checks, order queue and shipping screens | Tenant-bound order, payment, dispatch and Storage execution |
| OpsHR | Employee create/edit, directory search and filters, synthetic leave, attendance and net payroll | Read-only staff, letters, payroll detail and documents previews | Employee tenant and role enforcement. Leave, payroll and letters are demo screens on the verified Web candidate, so writable APIs require a separate verified contract |
| OpsRental | Property, lease, payment and ticket previews, document metadata, simulated upload/download and removal, quota display and upload interruption recovery | File selection and save interaction for synthetic fixtures, relationship editing and broader dashboard summaries | Authorized private bytes transfer, server quota and idempotency, tenant-scoped financial and lease records |
| OpsFlow | Product CRUD preview without delete, search, archive, stock adjustments and movement history | Category and supplier selection, movement filtering, purchases, sales and inventory reports | Company-scoped document gateway, atomic inventory/ledger writes and operational reporting |
| Shared Central mobile | Existing Central PKCE and secure session storage, language preference, module gating, local preflight and stale-response rejection preparation | Complete legacy preview string localization, further accessibility and device checks. Paging requires a verified Web contract | Verified module session exchange, bound scope, entitlement and trial status, session expiry/revocation and global logout on a device. Authoritative refresh and retry belong to certified transport |

Source references are the frozen OpsFinance transaction and reports screens, OpsPSMobileR1 TripRepository and OrderRepository, OPSHR employee directory and demo payroll, OPSRENTAL rental write/document routes, and OpsFlow ProductsSetup and DataContext. No preview adds a server endpoint or attaches a live transport.

Local evidence and GitHub CI are tracked separately. Existing 32 local results retained. This change uses targeted local tests, TypeScript, lint and diff checks. GitHub Actions is skipped while the billing restriction is in effect.
