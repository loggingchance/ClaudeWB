/**
 * GmailIntake.gs
 *
 * Scans the inbox for unread, unlabeled instruction emails and turns them
 * into task objects. Does not interpret or execute anything in the email
 * body beyond extracting structured fields (tag, project, links).
 */

function runInboxScan() {
  var config = getConfig();
  if (!configIsComplete(config)) {
    logRun({ level: 'ERROR', message: 'Config incomplete (TASK_SPREADSHEET_ID or ALLOWED_SENDERS missing). Aborting scan.' });
    return;
  }

  ensureLabelsExist_(config);
  processApprovalMessages();

  var query = 'is:unread -label:' + labelQueryName_(config.processedLabel) +
    ' -label:' + labelQueryName_(config.failedLabel) +
    ' -label:' + labelQueryName_(config.ignoredLabel);

  var threads = GmailApp.search(query, 0, config.maxEmailsPerRun);
  var processed = 0;

  for (var t = 0; t < threads.length; t++) {
    var messages = threads[t].getMessages();
    for (var m = 0; m < messages.length; m++) {
      var message = messages[m];
      if (!message.isUnread()) continue;
      if (processed >= config.maxEmailsPerRun) break;

      // Approval/rejection replies are handled separately above; skip here
      // so they are not double-logged as new tasks.
      if (/^\s*\[(APPROVE|REJECT)\]/i.test(message.getSubject())) {
        message.markRead();
        continue;
      }

      try {
        processInstructionMessage(message);
      } catch (e) {
        logRun({ level: 'ERROR', message: 'processInstructionMessage failed: ' + e.message });
      }
      processed++;
    }
  }
}

function processInstructionMessage(message) {
  var config = getConfig();
  var sender = extractEmailAddress_(message.getFrom());

  if (!isAllowedSender(sender)) {
    GmailApp.getUserLabelByName(config.ignoredLabel) || GmailApp.createLabel(config.ignoredLabel);
    message.getThread().addLabel(GmailApp.getUserLabelByName(config.ignoredLabel));
    message.markRead();
    logRun({ level: 'INFO', message: 'Ignored message from unauthorized sender: ' + sender });
    return;
  }

  var task = parseInstructionEmail(message);
  task.taskId = generateTaskId();
  task.sender = sender;

  if (!task.category) {
    task.category = 'Unclassified';
    task.status = STATUS.NEW;
    task.riskLevel = RISK.LOW;
    createTaskRecord(task);
    sendUnclassifiedReply(task);
    labelAndMarkRead_(message, config.processedLabel);
    return;
  }

  task.status = STATUS.ACCEPTED;
  createTaskRecord(task);
  sendAcknowledgment(task);

  try {
    routeTask(task);
  } catch (e) {
    updateTaskStatus(task.taskId, STATUS.FAILED, { 'Error': e.message });
    sendFailedEmail(task, e.message);
    labelAndMarkRead_(message, config.failedLabel);
    logRun({ level: 'ERROR', message: 'routeTask failed for ' + task.taskId + ': ' + e.message });
    return;
  }

  labelAndMarkRead_(message, config.processedLabel);
}

/**
 * Extracts structured fields from a message without executing anything
 * found in the body.
 */
function parseInstructionEmail(message) {
  var subject = message.getSubject() || '';
  var body = message.getPlainBody() || '';

  return {
    subject: subject,
    instruction: body.trim(),
    category: classifyTask(subject, body),
    project: inferProject(subject, body),
    links: extractLinks(body),
    attachments: message.getAttachments({ includeInlineImages: false })
  };
}

/**
 * Returns the first recognized tag found in the subject, or null.
 */
function classifyTask(subject, body) {
  var match = subject.match(/\[([A-Za-z]+)\]/);
  if (match && SUPPORTED_TAGS.indexOf(match[1].toUpperCase()) !== -1) {
    return match[1].toUpperCase();
  }
  return null;
}

function isAllowedSender(sender) {
  var config = getConfig();
  if (!sender) return false;
  return config.allowedSenders.indexOf(sender.toLowerCase()) !== -1;
}

/**
 * Looks for a "Project: NAME" line in the subject or body. Falls back to
 * null if none is found.
 */
function inferProject(subject, body) {
  var combined = subject + '\n' + body;
  var match = combined.match(/Project:\s*([A-Za-z0-9_\-]+)/i);
  return match ? match[1].trim() : null;
}

/**
 * Extracts http(s) URLs from free text.
 */
function extractLinks(text) {
  if (!text) return [];
  var matches = text.match(/https?:\/\/[^\s)>\]]+/g);
  return matches ? matches : [];
}

/**
 * Extracts a Google Drive folder ID from a folder URL, or returns null.
 */
function extractDriveFolderId(text) {
  if (!text) return null;
  var match = text.match(/drive\.google\.com\/drive\/folders\/([A-Za-z0-9_-]+)/);
  if (match) return match[1];
  match = text.match(/[?&]id=([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
}

function extractEmailAddress_(fromHeader) {
  var match = fromHeader.match(/<([^>]+)>/);
  return (match ? match[1] : fromHeader).trim().toLowerCase();
}

function labelQueryName_(label) {
  return '"' + label + '"';
}

function labelAndMarkRead_(message, labelName) {
  var label = GmailApp.getUserLabelByName(labelName) || GmailApp.createLabel(labelName);
  message.getThread().addLabel(label);
  message.markRead();
}

function ensureLabelsExist_(config) {
  [config.processedLabel, config.failedLabel, config.needsApprovalLabel, config.ignoredLabel, config.doneLabel]
    .forEach(function (name) {
      if (!GmailApp.getUserLabelByName(name)) {
        GmailApp.createLabel(name);
      }
    });
}
