<!-- Reference template. Actual logic: apps-script/Emailer.gs sendNeedsApproval() -->

Subject: [APPROVAL REQUIRED] {{task_id}} {{short_description}}

This task is ready for approval.

Task ID: {{task_id}}
Requested action: {{action_summary}}
Risk level: {{risk_level}}
Estimated scope: {{scope}}
Result preview: {{preview_link}}

Reply with:
[APPROVE] {{task_id}}

or

[REJECT] {{task_id}}
