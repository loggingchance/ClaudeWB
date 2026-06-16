/**
 * WritingWorker.gs
 *
 * [WRITE]/[REPORT]/[REVIEW] task handling. Reads the instruction plus any
 * text-based email attachments (PDF, Word, plain text), asks Claude to
 * draft the requested document, and writes the result into a new, private
 * Google Doc. The doc is never shared or published automatically — its
 * link is only ever emailed back to the original sender for human review.
 */

var SUPPORTED_ATTACHMENT_MIME_TYPES = [
  'text/plain',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

var MAX_ATTACHMENT_BYTES = 15 * 1024 * 1024; // 15MB practical ceiling for a single Gmail attachment

function routeWritingTask(task) {
  var config = getConfig();

  if (!config.anthropicApiKey) {
    updateTaskStatus(task.taskId, STATUS.NEEDS_APPROVAL, {
      'Error': 'ANTHROPIC_API_KEY not configured',
      'Risk Level': RISK.LOW
    });
    sendNeedsApproval(task, 'Generate a ' + task.category + ' draft, but ANTHROPIC_API_KEY is not configured.');
    return;
  }

  updateTaskStatus(task.taskId, STATUS.IN_PROGRESS, {
    'Assigned Worker': 'WritingWorker',
    'Risk Level': RISK.LOW
  });

  var sourceText = extractAttachmentText_(task.attachments || []);
  var draftText = generateDraft_(task, sourceText, config);
  var docUrl = createDraftDoc_(task, draftText, config);

  updateTaskStatus(task.taskId, STATUS.COMPLETED, {
    'Result URL': docUrl
  });
  sendCompletedEmail(task, docUrl);
}

/**
 * Reads supported attachments into plain text. Unsupported types or
 * oversized files are skipped (logged, not an error) rather than failing
 * the whole task.
 */
function extractAttachmentText_(attachments) {
  var sections = [];

  attachments.forEach(function (blob) {
    var mimeType = blob.getContentType();
    var name = blob.getName();

    if (SUPPORTED_ATTACHMENT_MIME_TYPES.indexOf(mimeType) === -1) {
      logRun({ level: 'WARN', message: 'Skipping unsupported attachment type: ' + name + ' (' + mimeType + ')' });
      return;
    }
    if (blob.getBytes().length > MAX_ATTACHMENT_BYTES) {
      logRun({ level: 'WARN', message: 'Skipping oversized attachment: ' + name });
      return;
    }

    try {
      var text = (mimeType === 'text/plain')
        ? blob.getDataAsString()
        : extractTextViaDriveConversion_(blob);
      sections.push('--- ' + name + ' ---\n' + text);
    } catch (e) {
      logRun({ level: 'ERROR', message: 'Failed to extract text from ' + name + ': ' + e.message });
    }
  });

  return sections.join('\n\n');
}

/**
 * Uploads a PDF/Word blob to Drive with Google's built-in format
 * conversion (OCR for PDFs), reads the resulting Google Doc as plain
 * text, then deletes the temporary converted file. The original email
 * attachment itself is never stored anywhere.
 */
function extractTextViaDriveConversion_(blob) {
  var token = ScriptApp.getOAuthToken();
  var boundary = '-------workbench' + new Date().getTime();
  var metadata = { name: blob.getName(), mimeType: 'application/vnd.google-apps.document' };

  var metaPart = '--' + boundary + '\r\n' +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) + '\r\n';
  var dataPartHeader = '--' + boundary + '\r\n' +
    'Content-Type: ' + blob.getContentType() + '\r\n\r\n';
  var closing = '\r\n--' + boundary + '--';

  var payload = Utilities.newBlob(metaPart).getBytes()
    .concat(Utilities.newBlob(dataPartHeader).getBytes())
    .concat(blob.getBytes())
    .concat(Utilities.newBlob(closing).getBytes());

  var response = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'post',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'multipart/related; boundary="' + boundary + '"'
    },
    payload: payload,
    muteHttpExceptions: true
  });

  var json = JSON.parse(response.getContentText() || '{}');
  if (!json.id) {
    throw new Error('Drive conversion failed: ' + response.getContentText());
  }

  try {
    return DocumentApp.openById(json.id).getBody().getText();
  } finally {
    DriveApp.getFileById(json.id).setTrashed(true);
  }
}

function generateDraft_(task, sourceText, config) {
  var prompt = buildDraftPrompt_(task, sourceText);

  var response = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'x-api-key': config.anthropicApiKey,
      'anthropic-version': '2023-06-01'
    },
    payload: JSON.stringify({
      model: config.anthropicModel,
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }]
    }),
    muteHttpExceptions: true
  });

  var code = response.getResponseCode();
  var json = JSON.parse(response.getContentText() || '{}');

  if (code < 200 || code >= 300) {
    throw new Error('Claude API call failed (' + code + '): ' + (json.error ? json.error.message : response.getContentText()));
  }

  return (json.content && json.content[0] && json.content[0].text) || '';
}

function buildDraftPrompt_(task, sourceText) {
  var lines = [
    'You are drafting a ' + task.category.toLowerCase() + ' for internal human review. ' +
      'Write a complete first-pass draft based on the instruction below. ' +
      'Do not include meta-commentary about being an AI or about the drafting process; write the document itself.',
    '',
    'Instruction:',
    task.instruction || '(none provided)'
  ];

  if (sourceText) {
    lines.push('', 'Source material from email attachments:', sourceText);
  }

  return lines.join('\n');
}

/**
 * Creates a new, private Google Doc containing the draft and returns its
 * URL. Never shared or published — sharing/publishing is a human decision.
 */
function createDraftDoc_(task, draftText, config) {
  var doc = DocumentApp.create(task.category + ' Draft - ' + task.taskId);
  doc.getBody().setText(draftText);
  doc.saveAndClose();

  if (config.draftsFolderId) {
    try {
      var file = DriveApp.getFileById(doc.getId());
      DriveApp.getFolderById(config.draftsFolderId).addFile(file);
      DriveApp.getRootFolder().removeFile(file);
    } catch (e) {
      logRun({ level: 'WARN', message: 'Could not move draft into DRAFTS_FOLDER_ID: ' + e.message });
    }
  }

  return doc.getUrl();
}
