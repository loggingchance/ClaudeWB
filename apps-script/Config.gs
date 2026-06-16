/**
 * Config.gs
 *
 * Central place for reading Script Properties and defining constants.
 * No secrets are hard-coded here. Real values come from
 * Project Settings > Script Properties in the Apps Script editor.
 * See config/config.example.json for the full list of expected properties.
 */

var SUPPORTED_TAGS = ['CODE', 'DRIVE', 'PHOTO', 'WRITE', 'REPORT', 'REVIEW', 'APPROVE', 'REJECT', 'STATUS'];

var TASK_SHEET_NAME = 'Tasks';

var TASK_SHEET_HEADERS = [
  'Task ID', 'Received At', 'Sender', 'Subject', 'Category', 'Project',
  'Instruction', 'Links', 'Status', 'Risk Level', 'Needs Approval',
  'Approval Token', 'Assigned Worker', 'GitHub Repo', 'GitHub Issue URL',
  'Drive Folder URL', 'Result URL', 'Error', 'Last Updated', 'Completed At'
];

var STATUS = {
  NEW: 'New',
  ACCEPTED: 'Accepted',
  ROUTED: 'Routed',
  NEEDS_APPROVAL: 'Needs Approval',
  WAITING: 'Waiting',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  REJECTED: 'Rejected',
  IGNORED: 'Ignored',
  CANCELLED: 'Cancelled'
};

var RISK = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  BLOCKED: 'Blocked'
};

/**
 * Reads all config from Script Properties, with sane defaults where it is
 * safe to have one. Required values that are missing are returned as null
 * so callers can fail loudly instead of silently using a wrong default.
 */
function getConfig() {
  var props = PropertiesService.getScriptProperties();

  var allowedSendersRaw = props.getProperty('ALLOWED_SENDERS') || '';
  var allowedSenders = allowedSendersRaw
    .split(',')
    .map(function (s) { return s.trim().toLowerCase(); })
    .filter(function (s) { return s.length > 0; });

  var repoMapRaw = props.getProperty('REPO_MAP_JSON');
  var repoMap = {};
  if (repoMapRaw) {
    try {
      repoMap = JSON.parse(repoMapRaw);
    } catch (e) {
      logRun({ level: 'ERROR', message: 'REPO_MAP_JSON is not valid JSON: ' + e.message });
      repoMap = {};
    }
  }

  return {
    allowedSenders: allowedSenders,
    taskSpreadsheetId: props.getProperty('TASK_SPREADSHEET_ID') || null,
    githubToken: props.getProperty('GITHUB_TOKEN') || null,
    defaultGithubOwner: props.getProperty('DEFAULT_GITHUB_OWNER') || null,
    defaultGithubRepo: props.getProperty('DEFAULT_GITHUB_REPO') || null,
    repoMap: repoMap,
    processedLabel: props.getProperty('PROCESSED_LABEL') || 'Workbench/Processed',
    failedLabel: props.getProperty('FAILED_LABEL') || 'Workbench/Failed',
    needsApprovalLabel: props.getProperty('NEEDS_APPROVAL_LABEL') || 'Workbench/NeedsApproval',
    ignoredLabel: props.getProperty('IGNORED_LABEL') || 'Workbench/Ignored',
    doneLabel: props.getProperty('DONE_LABEL') || 'Workbench/Done',
    timezone: props.getProperty('TIMEZONE') || Session.getScriptTimeZone() || 'America/New_York',
    maxEmailsPerRun: parseInt(props.getProperty('MAX_EMAILS_PER_RUN') || '20', 10),
    anthropicApiKey: props.getProperty('ANTHROPIC_API_KEY') || null,
    anthropicModel: props.getProperty('ANTHROPIC_MODEL') || 'claude-sonnet-4-6',
    draftsFolderId: props.getProperty('DRAFTS_FOLDER_ID') || null
  };
}

/**
 * Returns true if every property required for basic operation is present.
 * Used by Tests.gs / manual checks, and to fail fast in runInboxScan.
 */
function configIsComplete(config) {
  return !!(config.taskSpreadsheetId && config.allowedSenders.length > 0);
}
