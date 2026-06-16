/**
 * Approval.gs
 *
 * Handles [APPROVE]/[REJECT] reply emails. In the MVP, approval/rejection
 * is only logged — no approved action is automatically executed. A human
 * must follow up to actually perform the high-risk action.
 */

function processApprovalMessages() {
  var config = getConfig();
  var threads = GmailApp.search('is:unread subject:[APPROVE] OR subject:[REJECT]', 0, config.maxEmailsPerRun);

  for (var t = 0; t < threads.length; t++) {
    var messages = threads[t].getMessages();
    for (var m = 0; m < messages.length; m++) {
      var message = messages[m];
      if (!message.isUnread()) continue;

      var sender = extractEmailAddress_(message.getFrom());
      if (!isAllowedSender(sender)) {
        message.markRead();
        continue;
      }

      var subject = message.getSubject();
      var approveMatch = subject.match(/^\s*\[APPROVE\]\s*(WB-[0-9A-Za-z-]+)/i);
      var rejectMatch = subject.match(/^\s*\[REJECT\]\s*(WB-[0-9A-Za-z-]+)/i);

      if (approveMatch) {
        handleApprovalDecision_(approveMatch[1], sender, 'approved');
      } else if (rejectMatch) {
        handleApprovalDecision_(rejectMatch[1], sender, 'rejected');
      }

      message.markRead();
    }
  }
}

function handleApprovalDecision_(taskId, sender, decision) {
  var status = decision === 'approved' ? STATUS.WAITING : STATUS.REJECTED;
  var note = decision === 'approved'
    ? 'Approved by ' + sender + '. Execution is not yet automated; awaiting manual follow-up.'
    : 'Rejected by ' + sender + '.';

  var updated = updateTaskStatus(taskId, status, { 'Error': decision === 'rejected' ? note : '' });
  if (!updated) {
    logRun({ level: 'WARN', message: 'Approval reply for unknown task ' + taskId });
    return;
  }

  logApproval_(taskId, sender, decision);
  sendApprovalAck_(taskId, sender, decision);
}

function logApproval_(taskId, sender, decision) {
  var config = getConfig();
  var ss = SpreadsheetApp.openById(config.taskSpreadsheetId);
  var sheet = ss.getSheetByName('Approval Log');
  if (!sheet) {
    sheet = ss.insertSheet('Approval Log');
    sheet.appendRow(['Task ID', 'Decision', 'Decided By', 'Decided At']);
    sheet.setFrozenRows(1);
  }
  var tz = config.timezone;
  sheet.appendRow([taskId, decision, sender, Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss')]);
}
