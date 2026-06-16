/**
 * DriveWorker.gs
 *
 * [DRIVE] task handling. Read-only against the user's Drive: lists files
 * recursively and writes the results into a new inventory spreadsheet.
 * Never moves, renames, deletes, or changes permissions on anything.
 */

var DRIVE_INVENTORY_HEADERS = [
  'File Name', 'File ID', 'MIME Type', 'URL', 'Parent Folder',
  'Created Time', 'Modified Time', 'Size', 'Owner', 'Extension',
  'Is Folder', 'Is Image', 'Is Video', 'Is Document', 'Is Spreadsheet',
  'Is Presentation', 'Is PDF'
];

function routeDriveTask(task) {
  var folderId = extractDriveFolderId_FromTask_(task);

  if (!folderId) {
    updateTaskStatus(task.taskId, STATUS.WAITING, {
      'Risk Level': RISK.LOW,
      'Error': 'No Drive folder link found in instruction.'
    });
    logRun({ level: 'INFO', message: task.taskId + ': DRIVE task has no folder link, left Waiting for clarification.' });
    return;
  }

  updateTaskStatus(task.taskId, STATUS.IN_PROGRESS, {
    'Drive Folder URL': 'https://drive.google.com/drive/folders/' + folderId,
    'Assigned Worker': 'DriveWorker',
    'Risk Level': RISK.LOW
  });

  var sheetUrl = inventoryDriveFolder(folderId, task);

  updateTaskStatus(task.taskId, STATUS.COMPLETED, {
    'Result URL': sheetUrl
  });
  sendCompletedEmail(task, sheetUrl);
}

function extractDriveFolderId_FromTask_(task) {
  for (var i = 0; i < (task.links || []).length; i++) {
    var id = extractDriveFolderId(task.links[i]);
    if (id) return id;
  }
  return extractDriveFolderId(task.instruction);
}

/**
 * Recursively inventories a Drive folder into a new spreadsheet and
 * returns the spreadsheet URL. Does not modify anything in the folder.
 */
function inventoryDriveFolder(folderId, task) {
  var folder = DriveApp.getFolderById(folderId);
  var ss = SpreadsheetApp.create('Drive Inventory - ' + task.taskId);
  var sheet = ss.getSheets()[0];
  sheet.setName('Inventory');
  sheet.appendRow(DRIVE_INVENTORY_HEADERS);
  sheet.setFrozenRows(1);

  var rows = [];
  walkFolder_(folder, folder.getName(), rows);

  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, DRIVE_INVENTORY_HEADERS.length).setValues(rows);
  }

  return ss.getUrl();
}

function walkFolder_(folder, parentName, rows) {
  rows.push(fileToInventoryRow_(folder, parentName, true));

  var subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
    var sub = subfolders.next();
    walkFolder_(sub, folder.getName(), rows);
  }

  var files = folder.getFiles();
  while (files.hasNext()) {
    rows.push(fileToInventoryRow_(files.next(), folder.getName(), false));
  }
}

function fileToInventoryRow_(item, parentName, isFolder) {
  var mimeType = isFolder ? 'application/vnd.google-apps.folder' : item.getMimeType();
  var name = item.getName();
  var extMatch = name.match(/\.([A-Za-z0-9]+)$/);
  var ext = extMatch ? extMatch[1].toLowerCase() : '';

  var owner = '';
  try {
    owner = item.getOwner() ? item.getOwner().getEmail() : '';
  } catch (e) {
    owner = '';
  }

  var size = '';
  if (!isFolder) {
    try { size = item.getSize(); } catch (e) { size = ''; }
  }

  return [
    name,
    item.getId(),
    mimeType,
    item.getUrl(),
    parentName,
    item.getDateCreated(),
    item.getLastUpdated(),
    size,
    owner,
    ext,
    isFolder,
    isImageMime_(mimeType),
    isVideoMime_(mimeType),
    isDocumentMime_(mimeType),
    mimeType === 'application/vnd.google-apps.spreadsheet',
    mimeType === 'application/vnd.google-apps.presentation',
    mimeType === 'application/pdf'
  ];
}

function isImageMime_(mimeType) {
  return /^image\//.test(mimeType);
}

function isVideoMime_(mimeType) {
  return /^video\//.test(mimeType);
}

function isDocumentMime_(mimeType) {
  return mimeType === 'application/vnd.google-apps.document' ||
    mimeType === 'application/msword' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
}
