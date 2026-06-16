/**
 * Code.gs
 *
 * Entry points. runInboxScan (in GmailIntake.gs) is the main loop and
 * should be wired to a time-driven trigger. This file holds setup/teardown
 * helpers for that trigger and a shared run logger.
 */

function setupTrigger() {
  removeExistingTriggers_('runInboxScan');
  ScriptApp.newTrigger('runInboxScan')
    .timeBased()
    .everyMinutes(10)
    .create();
  logRun({ level: 'INFO', message: 'Trigger created for runInboxScan (every 10 minutes).' });
}

function removeTrigger() {
  removeExistingTriggers_('runInboxScan');
  logRun({ level: 'INFO', message: 'Trigger removed for runInboxScan.' });
}

function removeExistingTriggers_(functionName) {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === functionName) {
      ScriptApp.deleteTrigger(trigger);
    }
  });
}

/**
 * Lightweight structured logging to both the Apps Script console and a
 * 'Run Log' sheet tab, so failures are visible without opening Stackdriver.
 * Never pass secrets to this function.
 */
function logRun(event) {
  var level = event.level || 'INFO';
  var message = event.message || '';
  console.log('[' + level + '] ' + message);

  try {
    var config = getConfig();
    if (!config.taskSpreadsheetId) return;
    var ss = SpreadsheetApp.openById(config.taskSpreadsheetId);
    var sheet = ss.getSheetByName('Run Log');
    if (!sheet) {
      sheet = ss.insertSheet('Run Log');
      sheet.appendRow(['Timestamp', 'Level', 'Message']);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), level, message]);
  } catch (e) {
    // Logging must never throw and break the calling function.
    console.error('logRun failed: ' + e.message);
  }
}
