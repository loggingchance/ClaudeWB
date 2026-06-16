/**
 * GitHub.gs
 *
 * Creates GitHub issues for [CODE] tasks. Never merges, deploys, or pushes
 * code directly — issue creation is the only GitHub write operation in the
 * MVP.
 */

function routeCodeTask(task) {
  var config = getConfig();
  if (!config.githubToken) {
    updateTaskStatus(task.taskId, STATUS.NEEDS_APPROVAL, {
      'Error': 'GITHUB_TOKEN not configured',
      'Risk Level': RISK.LOW
    });
    sendNeedsApproval(task, 'Create a GitHub issue, but GITHUB_TOKEN is not configured.');
    return;
  }

  var repoInfo = resolveRepoForProject_(task.project, config);

  var issue = createGitHubIssue(task, repoInfo);

  updateTaskStatus(task.taskId, STATUS.COMPLETED, {
    'Risk Level': RISK.LOW,
    'GitHub Repo': repoInfo.owner + '/' + repoInfo.repo,
    'GitHub Issue URL': issue.html_url,
    'Result URL': issue.html_url
  });
  sendCompletedEmail(task, issue.html_url);
}

function resolveRepoForProject_(project, config) {
  var map = config.repoMap || {};
  if (project && map[project.toUpperCase()]) {
    return map[project.toUpperCase()];
  }
  if (map.DEFAULT) {
    return map.DEFAULT;
  }
  if (config.defaultGithubOwner && config.defaultGithubRepo) {
    return { owner: config.defaultGithubOwner, repo: config.defaultGithubRepo };
  }
  throw new Error('No repo mapping available for project "' + project + '" and no DEFAULT configured.');
}

function createGitHubIssue(task, repoInfo) {
  var config = getConfig();
  var title = 'Workbench Task: ' + task.taskId;
  var body = buildGitHubIssueBody_(task);

  var url = 'https://api.github.com/repos/' + repoInfo.owner + '/' + repoInfo.repo + '/issues';
  var response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + config.githubToken,
      Accept: 'application/vnd.github+json'
    },
    payload: JSON.stringify({ title: title, body: body }),
    muteHttpExceptions: true
  });

  var code = response.getResponseCode();
  var json = JSON.parse(response.getContentText() || '{}');

  if (code < 200 || code >= 300) {
    throw new Error('GitHub issue creation failed (' + code + '): ' + (json.message || response.getContentText()));
  }

  return json;
}

function buildGitHubIssueBody_(task) {
  return [
    '# Workbench Task: ' + task.taskId,
    '',
    '## Category',
    '',
    'CODE',
    '',
    '## User Instruction',
    '',
    task.instruction || '(none)',
    '',
    '## Links Found',
    '',
    (task.links && task.links.length) ? task.links.join('\n') : '(none)',
    '',
    '## Source Email',
    '',
    'From: ' + task.sender,
    'Received: ' + new Date().toString(),
    'Subject: ' + task.subject,
    '',
    '## Safety Notes',
    '',
    '- Do not merge to main without approval.',
    '- Do not deploy public changes without approval.',
    '- Do not add secrets to source code.',
    '- Ask questions if requirements are unclear.',
    '',
    '## Expected Output',
    '',
    'Create a branch and pull request if code changes are required. If the task is unclear, comment with questions.'
  ].join('\n');
}

/**
 * Used by Tests.gs to validate payload shape without making a network call.
 */
function buildGitHubIssuePayload(task, repoInfo) {
  return {
    url: 'https://api.github.com/repos/' + repoInfo.owner + '/' + repoInfo.repo + '/issues',
    title: 'Workbench Task: ' + task.taskId,
    body: buildGitHubIssueBody_(task)
  };
}
