# Security

This project handles email instructions, GitHub tokens, and access to a Google account's Gmail, Drive, and Sheets. Treat it as sensitive infrastructure even though it is private and single-user.

## Principles

- Use a dedicated Google account for the workbench where possible, separate from personal email.
- Share only the specific Drive folders the workbench needs to operate on — do not grant it access to an entire Drive.
- Use a least-privilege, fine-grained GitHub token (issue creation in specific repos only — no admin, no merge, no delete scopes).
- Keep all secrets in Apps Script `PropertiesService` (or local `.env` files for any future cloud workers). Never commit secrets to source control.
- Do not log secrets. Logs (`Run Log`, `Approval Log`, console output) must never contain tokens, full credential values, or raw API keys.
- Do not expose private Drive URLs publicly. Inventory sheets and emails should only go to the user or explicitly allowed senders.
- Do not process instructions from senders not present in `ALLOWED_SENDERS`. Unauthorized messages are labeled `Workbench/Ignored` and never reveal system internals in any reply.
- Review all high-risk and blocked actions manually before they are implemented or executed (see `docs/safety-model.md`).
- Prefer shortcuts and copies over moves when working with Drive files.
- Never delete files automatically. No version of this system should add a delete capability without a separate, explicit, human-reviewed change.

## If you suspect a secret has leaked

1. Rotate the credential immediately (GitHub token, Google OAuth client, etc.).
2. Remove it from git history if it was committed (`git filter-repo` or BFG — ask before running).
3. Check `Run Log` / `Approval Log` tabs for any other leaked values and clear them.
