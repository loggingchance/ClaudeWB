# Project Tasks

Tracking for build-out of the workbench, separate from the per-instruction `Tasks` Google Sheet that the running system uses.

## MVP (this milestone)

- [x] Repo scaffold, README, CLAUDE.md, SECURITY.md, BUILD_SPEC.md
- [x] config.example.json / routing.example.json
- [x] Apps Script MVP: Gmail intake, task logging, routing, GitHub issue creation, Drive/Photo inventory
- [x] Templates for GitHub issues and emails
- [x] docs/ setup and operational guides
- [x] Placeholder cloud-workers/ and admin-dashboard/ READMEs
- [x] scripts/ validation helpers
- [x] AI-drafted Google Doc generation for [WRITE]/[REPORT]/[REVIEW], with text-based attachment extraction (PDF/Word/plain text via Drive conversion)

## Not started (post-MVP, see BUILD_SPEC.md)

- [ ] Execution of approved high-risk actions (currently logged only)
- [ ] Drive shortcuts/copy workflows
- [ ] Photo AI classification
- [ ] Cloud Run workers (drive-worker, rag-sync-worker)
- [ ] Admin dashboard web app

## Open questions for the user

- Dedicated Gmail address for the workbench inbox.
- Google account that should own the Apps Script project and task log.
- List of allowed sender email addresses.
- Should Drive inventories scan subfolders recursively by default, and what's the max file count per run?
- Should photo tasks include video files by default?
- CC behavior: reply only to sender, or also CC another address?
