/**
 * TaskLog.gs
 *
 * Reads and writes the 'Tasks' tab of the task register spreadsheet.
 * This sheet is the de facto admin dashboard for the MVP.
 */

function getTaskSheet_() {
  var config = getConfig();
  if (!config.taskSpreadsheetId) {
    throw new Error('TASK_SPREADSHEET_ID is not configured.');
  }
  var ss = SpreadsheetApp.openById(config.taskSpreadsheetId);
  var sheet = ss.getSheetByName(TASK_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(TASK_SHEET_NAME);
    sheet.appendRow(TASK_SHEET_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Generates a sortable task ID: WB-YYYYMMDD-HHMMSS-XXXX
 */
function generateTaskId() {
  var now = new Date();
  var tz = getConfig().timezone;
  var stamp = Utilities.formatDate(now, tz, 'yyyyMMdd-HHmmss');
  var rand = Utilities.getUuid().replace(/-/g, '').substring(0, 4).toUpperCase();
  return 'WB-' + stamp + '-' + rand;
}

/**
 * Appends a new row for a task object and returns the same object
 * with taskId / row metadata attached.
 */
function createTaskRecord(task) {
  var sheet = getTaskSheet_();
  var now = new Date();
  var tz = getConfig().timezone;
  var nowStr = Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm:ss');

  var row = [
    task.taskId,
    nowStr,
    task.sender || '',
    task.subject || '',
    task.category || 'Unclassified',
    task.project || '',
    task.instruction || '',
    (task.links || []).join(', '),
    task.status || STATUS.NEW,
    task.riskLevel || RISK.LOW,
    task.needsApproval ? 'Yes' : 'No',
    task.approvalToken || '',
    task.assignedWorker || '',
    task.githubRepo || '',
    task.githubIssueUrl || '',
    task.driveFolderUrl || '',
    task.resultUrl || '',
    task.error || '',
    nowStr,
    ''
  ];

  sheet.appendRow(row);
  task.rowNumber = sheet.getLastRow();
  return task;
}

/**
 * Finds the row number for a given Task ID. Returns -1 if not found.
 */
function findTaskRow_(taskId) {
  var sheet = getTaskSheet_();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === taskId) {
      return i + 1; // 1-indexed sheet row
    }
  }
  return -1;
}

/**
 * Updates status and/or other fields for an existing task by Task ID.
 * fields is an object whose keys match TASK_SHEET_HEADERS names, e.g.
 * { 'GitHub Issue URL': '...', 'Error': '...' }
 */
function updateTaskStatus(taskId, status, fields) {
  var sheet = getTaskSheet_();
  var rowNum = findTaskRow_(taskId);
  if (rowNum === -1) {
    logRun({ level: 'ERROR', message: 'updateTaskStatus: task not found: ' + taskId });
    return false;
  }

  var headers = TASK_SHEET_HEADERS;
  var statusCol = headers.indexOf('Status') + 1;
  var lastUpdatedCol = headers.indexOf('Last Updated') + 1;
  var completedAtCol = headers.indexOf('Completed At') + 1;

  var tz = getConfig().timezone;
  var nowStr = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');

  if (status) {
    sheet.getRange(rowNum, statusCol).setValue(status);
    if (status === STATUS.COMPLETED) {
      sheet.getRange(rowNum, completedAtCol).setValue(nowStr);
    }
  }
  sheet.getRange(rowNum, lastUpdatedCol).setValue(nowStr);

  if (fields) {
    Object.keys(fields).forEach(function (key) {
      var col = headers.indexOf(key) + 1;
      if (col > 0) {
        sheet.getRange(rowNum, col).setValue(fields[key]);
      } else {
        logRun({ level: 'WARN', message: 'updateTaskStatus: unknown field "' + key + '"' });
      }
    });
  }

  return true;
}
