<!--
Reference template for [CODE] task GitHub issues.
The actual rendering logic lives in apps-script/GitHub.gs (buildGitHubIssueBody_).
Keep this file in sync if you change that function.
-->

# Workbench Task: {{task_id}}

## Category

CODE

## User Instruction

{{instruction_body}}

## Links Found

{{links}}

## Source Email

From: {{sender}}
Received: {{received_at}}
Subject: {{subject}}

## Safety Notes

- Do not merge to main without approval.
- Do not deploy public changes without approval.
- Do not add secrets to source code.
- Ask questions if requirements are unclear.

## Expected Output

Create a branch and pull request if code changes are required. If the task is unclear, comment with questions.
