/**
 * Router.gs
 *
 * Dispatches an accepted task to the worker for its category. Workers for
 * [WRITE]/[REPORT]/[REVIEW] are intentionally minimal in the MVP — they log
 * the task and stop, per BUILD_SPEC.md.
 */

function routeTask(task) {
  switch (task.category) {
    case 'CODE':
      return routeCodeTask(task);
    case 'DRIVE':
      return routeDriveTask(task);
    case 'PHOTO':
      return routePhotoTask(task);
    case 'WRITE':
    case 'REPORT':
    case 'REVIEW':
      return routeWritingTask(task);
    default:
      updateTaskStatus(task.taskId, STATUS.FAILED, { 'Error': 'No router for category ' + task.category });
      throw new Error('No router for category ' + task.category);
  }
}

function routeWritingTask(task) {
  // MVP: log only, per BUILD_SPEC.md "Writing Worker MVP". No drafts are
  // generated automatically and nothing is published.
  updateTaskStatus(task.taskId, STATUS.WAITING, {
    'Assigned Worker': 'human-review',
    'Risk Level': RISK.LOW
  });
  logRun({ level: 'INFO', message: task.taskId + ': writing task logged for human review (' + task.category + ')' });
}
