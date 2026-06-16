/**
 * PhotoWorker.gs
 *
 * [PHOTO] task handling. Read-only inventory of images/videos in a Drive
 * folder, with suggested (not applied) year/month grouping. Never moves,
 * renames, or deletes originals, and does not run AI classification yet.
 */

var PHOTO_INVENTORY_HEADERS = [
  'File Name', 'File ID', 'URL', 'MIME Type', 'Extension', 'Parent Folder',
  'Size', 'Created Time', 'Modified Time', 'Year', 'Month', 'Likely Source',
  'Is Image', 'Is Video', 'Suggested Year-Month Folder',
  'Potential Duplicate Group', 'Review Status', 'Proposed Category', 'Notes'
];

function routePhotoTask(task) {
  var folderId = extractDriveFolderId_FromTask_(task);

  if (!folderId) {
    updateTaskStatus(task.taskId, STATUS.WAITING, {
      'Risk Level': RISK.LOW,
      'Error': 'No Drive folder link found in instruction.'
    });
    logRun({ level: 'INFO', message: task.taskId + ': PHOTO task has no folder link, left Waiting for clarification.' });
    return;
  }

  updateTaskStatus(task.taskId, STATUS.IN_PROGRESS, {
    'Drive Folder URL': 'https://drive.google.com/drive/folders/' + folderId,
    'Assigned Worker': 'PhotoWorker',
    'Risk Level': RISK.LOW
  });

  var sheetUrl = createPhotoInventory(folderId, task);

  updateTaskStatus(task.taskId, STATUS.COMPLETED, {
    'Result URL': sheetUrl
  });
  sendCompletedEmail(task, sheetUrl);
}

/**
 * Recursively inventories image/video files in a Drive folder into a new
 * spreadsheet and returns the spreadsheet URL. Originals are never
 * modified, moved, or deleted.
 */
function createPhotoInventory(folderId, task) {
  var folder = DriveApp.getFolderById(folderId);
  var ss = SpreadsheetApp.create('Photo Inventory - ' + task.taskId);
  var sheet = ss.getSheets()[0];
  sheet.setName('Inventory');
  sheet.appendRow(PHOTO_INVENTORY_HEADERS);
  sheet.setFrozenRows(1);

  var rows = [];
  var seenNames = {};
  walkFolderForMedia_(folder, folder.getName(), rows, seenNames);

  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, PHOTO_INVENTORY_HEADERS.length).setValues(rows);
  }

  return ss.getUrl();
}

function walkFolderForMedia_(folder, parentName, rows, seenNames) {
  var subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
    var sub = subfolders.next();
    walkFolderForMedia_(sub, folder.getName(), rows, seenNames);
  }

  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    var mimeType = file.getMimeType();
    if (isImageMime_(mimeType) || isVideoMime_(mimeType)) {
      rows.push(mediaFileToInventoryRow_(file, parentName, seenNames));
    }
  }
}

// Groups rows by lowercased filename so likely duplicates (same name in
// different folders) can be flagged for human review without comparing
// file contents.
function mediaFileToInventoryRow_(item, parentName, seenNames) {
  var name = item.getName();
  var extMatch = name.match(/\.([A-Za-z0-9]+)$/);
  var ext = extMatch ? extMatch[1].toLowerCase() : '';
  var mimeType = item.getMimeType();
  var created = item.getDateCreated();
  var year = created ? created.getFullYear() : '';
  var month = created ? (created.getMonth() + 1) : '';

  var size = '';
  try { size = item.getSize(); } catch (e) { size = ''; }

  var nameKey = name.toLowerCase();
  var duplicateGroup = '';
  if (seenNames[nameKey]) {
    duplicateGroup = 'group-' + nameKey;
  } else {
    seenNames[nameKey] = true;
  }

  return [
    name,
    item.getId(),
    item.getUrl(),
    mimeType,
    ext,
    parentName,
    size,
    created,
    item.getLastUpdated(),
    year,
    month,
    'Drive',
    isImageMime_(mimeType),
    isVideoMime_(mimeType),
    year && month ? (year + '-' + ('0' + month).slice(-2)) : '',
    duplicateGroup,
    'Unreviewed',
    '',
    ''
  ];
}
