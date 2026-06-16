# Architecture

## MVP (current)

```text
Dedicated Gmail inbox
        |
        v
Apps Script time-driven trigger (runInboxScan, every ~10 min)
        |
        v
GmailIntake.gs  -> allowed-sender check, tag parsing
        |
        v
TaskLog.gs      -> append row to 'Tasks' sheet
        |
        v
Router.gs       -> dispatch by category
        |
   -----+-----------------------------------------
   |          |              |              |
   v          v              v              v
GitHub.gs  DriveWorker.gs PhotoWorker.gs Router.gs (write/report/review: log only)
   |          |              |
   v          v              v
GitHub      new inventory   new inventory
issue       spreadsheet     spreadsheet
   |          |              |
   ------------+--------------
        |
        v
Emailer.gs -> status email back to the original sender
```

Every step writes back to the `Tasks` sheet (`TaskLog.gs`) so the sheet is a full audit trail, and to the `Run Log` sheet (`Code.gs: logRun`) for lower-level diagnostics.

## Later (post-MVP)

```text
Gmail / Apps Script Intake
        |
        v
Task Sheet / Queue
        |
        v
Cloud Run Worker (cloud-workers/*)
        |
        v
Google Drive / GitHub / other APIs
        |
        v
Task Sheet + Email Status
```

Apps Script remains the intake and routing layer; heavier or longer-running jobs (large Drive indexing, photo classification, RAG sync) move to Cloud Run workers that the Apps Script side calls into or that poll the Task Sheet directly. The `admin-dashboard` becomes a thin read/write UI over the same Task Sheet (or a database that replaces it).
