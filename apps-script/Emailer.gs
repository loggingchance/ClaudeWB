/**
 * Emailer.gs
 *
 * All outbound email goes through this file so safety rules stay in one place:
 * the workbench only ever emails the original sender (the user), never third
 * parties, and never sends without going through one of these functions.
 */

function sendAcknowledgment(task) {
  var subject = '[ACK] ' + task.taskId + ' received';
  var body = [
    'Your instruction was received and logged.',
    '',
    'Task ID: ' + task.taskId,
    'Category: ' + task.category,
    'Status: ' + task.status,
    '',
    'You will receive another email when this task is routed, needs approval, or completes.'
  ].join('\n');
  sendStatusEmail_(task.sender, subject, body);
}

function sendUnclassifiedReply(task) {
  var subject = 'Please resend with a recognized tag';
  var body = [
    'Your message subject did not include a recognized tag.',
    '',
    'Supported tags: ' + SUPPORTED_TAGS.map(function (t) { return '[' + t + ']'; }).join(', '),
    '',
    'Please resend your instruction with one of these tags at the start of the subject line.'
  ].join('\n');
  sendStatusEmail_(task.sender, subject, body);
}

function sendNeedsApproval(task, actionSummary) {
  var subject = '[APPROVAL REQUIRED] ' + task.taskId + ' ' + (task.category || '');
  var body = [
    'This task is ready for approval.',
    '',
    'Task ID: ' + task.taskId,
    'Requested action: ' + actionSummary,
    'Risk level: ' + task.riskLevel,
    'Estimated scope: ' + (task.scope || 'n/a'),
    'Result preview: ' + (task.resultUrl || 'n/a'),
    '',
    'Reply with:',
    '[APPROVE] ' + task.taskId,
    '',
    'or',
    '',
    '[REJECT] ' + task.taskId
  ].join('\n');
  sendStatusEmail_(task.sender, subject, body);
}

function sendCompletedEmail(task, resultUrl) {
  var subject = '[DONE] ' + task.taskId + ' completed';
  var body = [
    'Task ID: ' + task.taskId,
    'Category: ' + task.category,
    'Result: ' + (resultUrl || 'n/a')
  ].join('\n');
  sendStatusEmail_(task.sender, subject, body);
}

function sendFailedEmail(task, errorMessage) {
  var subject = '[FAILED] ' + task.taskId;
  var body = [
    'Task ID: ' + task.taskId,
    'Category: ' + task.category,
    'Error: ' + errorMessage
  ].join('\n');
  sendStatusEmail_(task.sender, subject, body);
}

function sendApprovalAck_(taskId, sender, decision) {
  var subject = '[' + decision.toUpperCase() + ' RECEIVED] ' + taskId;
  var body = 'Recorded ' + decision + ' for task ' + taskId + '. Execution of approved actions is not yet automated in this version; a human will follow up.';
  sendStatusEmail_(sender, subject, body);
}

/**
 * Single choke point for all outbound mail. Only ever sends to the
 * sender of the original instruction email (i.e. the user), never to
 * arbitrary addresses found in email bodies.
 */
function sendStatusEmail_(toAddress, subject, body) {
  if (!toAddress) {
    logRun({ level: 'ERROR', message: 'sendStatusEmail_ called with no recipient' });
    return;
  }
  GmailApp.sendEmail(toAddress, subject, body);
}
