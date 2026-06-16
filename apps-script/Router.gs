/**
 * Router.gs
 *
 * Dispatches an accepted task to the worker for its category.
 * routeWritingTask (for [WRITE]/[REPORT]/[REVIEW]) lives in WritingWorker.gs.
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
