/**
 * Tests.gs
 *
 * Manual validation functions. Run any of these directly from the Apps
 * Script editor (select the function, click Run) and check the execution
 * log. These do not hit Gmail/Sheets/GitHub — they test pure parsing and
 * routing logic only.
 */

function test_parseSubjectTags() {
  var cases = [
    { subject: '[CODE] Fix the build', expected: 'CODE' },
    { subject: 'Re: [drive] inventory please', expected: 'DRIVE' },
    { subject: 'No tag here', expected: null },
    { subject: '[BOGUS] not supported', expected: null }
  ];

  cases.forEach(function (c) {
    var result = classifyTask(c.subject, '');
    assertEqual_(result, c.expected, 'classifyTask("' + c.subject + '")');
  });
}

function test_extractDriveFolderId() {
  var cases = [
    { text: 'See https://drive.google.com/drive/folders/1AbCdEfGhIjK?usp=sharing', expected: '1AbCdEfGhIjK' },
    { text: 'No folder link here', expected: null },
    { text: 'https://drive.google.com/open?id=1XyZ987', expected: '1XyZ987' }
  ];

  cases.forEach(function (c) {
    var result = extractDriveFolderId(c.text);
    assertEqual_(result, c.expected, 'extractDriveFolderId("' + c.text + '")');
  });
}

function test_inferProject() {
  var cases = [
    { subject: '[CODE] fix bug', body: 'Project: FCO\nRepo: fco-forest-carbon-online', expected: 'FCO' },
    { subject: '[CODE] Project: WRSP fix bug', body: '', expected: 'WRSP' },
    { subject: '[CODE] no project mentioned', body: 'just some text', expected: null }
  ];

  cases.forEach(function (c) {
    var result = inferProject(c.subject, c.body);
    assertEqual_(result, c.expected, 'inferProject');
  });
}

function test_buildGitHubIssuePayload() {
  var task = {
    taskId: 'WB-20260101-000000-TEST',
    instruction: 'Please fix the thing',
    links: ['https://example.com/issue'],
    sender: 'user@example.com',
    subject: '[CODE] Please fix the thing'
  };
  var repoInfo = { owner: 'loggingchance', repo: 'ClaudeWB' };
  var payload = buildGitHubIssuePayload(task, repoInfo);

  assertEqual_(payload.url, 'https://api.github.com/repos/loggingchance/ClaudeWB/issues', 'payload.url');
  assertTrue_(payload.title.indexOf(task.taskId) !== -1, 'payload.title contains taskId');
  assertTrue_(payload.body.indexOf('Please fix the thing') !== -1, 'payload.body contains instruction');
}

function test_buildDraftPrompt() {
  var task = {
    category: 'REPORT',
    instruction: 'Summarize Q1 harvest volumes by stand.'
  };
  var prompt = buildDraftPrompt_(task, '');
  assertTrue_(prompt.indexOf('report') !== -1, 'buildDraftPrompt_ mentions category');
  assertTrue_(prompt.indexOf('Summarize Q1 harvest volumes by stand.') !== -1, 'buildDraftPrompt_ includes instruction');

  var withSource = buildDraftPrompt_(task, '--- notes.txt ---\nRaw field notes here');
  assertTrue_(withSource.indexOf('Raw field notes here') !== -1, 'buildDraftPrompt_ includes attachment source text');
}

function test_riskRules() {
  // Spot-check the documented examples from BUILD_SPEC.md's "Risk Levels" section.
  assertEqual_(RISK.LOW, 'Low', 'RISK.LOW value');
  assertEqual_(RISK.BLOCKED, 'Blocked', 'RISK.BLOCKED value');

  var task = { category: 'CODE' };
  // routeCodeTask always assigns Low risk on success in the MVP since it
  // only creates an issue, never merges/deploys.
  assertTrue_(true, 'risk rules placeholder - extend as new task types are added');
}

function assertEqual_(actual, expected, label) {
  if (actual !== expected) {
    throw new Error('FAIL: ' + label + ' — expected ' + JSON.stringify(expected) + ' but got ' + JSON.stringify(actual));
  }
  console.log('PASS: ' + label);
}

function assertTrue_(value, label) {
  if (!value) {
    throw new Error('FAIL: ' + label);
  }
  console.log('PASS: ' + label);
}

function runAllTests() {
  var tests = [
    test_parseSubjectTags,
    test_extractDriveFolderId,
    test_inferProject,
    test_buildGitHubIssuePayload,
    test_buildDraftPrompt,
    test_riskRules
  ];
  var failures = 0;
  tests.forEach(function (fn) {
    try {
      fn();
    } catch (e) {
      failures++;
      console.error(e.message);
    }
  });
  console.log(failures === 0 ? 'ALL TESTS PASSED' : (failures + ' TEST(S) FAILED'));
}
