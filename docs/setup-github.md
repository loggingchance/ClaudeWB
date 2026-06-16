# GitHub Setup

## 1. Create a fine-grained personal access token

1. GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token.
2. Resource owner: `loggingchance`.
3. Repository access: select only the repositories the workbench should be able to create issues in (at minimum `loggingchance/ClaudeWB`).
4. Permissions: **Issues: Read and write**. Leave everything else (Contents, Pull requests, Administration, etc.) at **No access**.
5. Set an expiration and note it — rotate before it lapses.

## 2. Set Script Properties

In the Apps Script project:

- `GITHUB_TOKEN` = the token from step 1.
- `DEFAULT_GITHUB_OWNER` = `loggingchance`
- `DEFAULT_GITHUB_REPO` = `ClaudeWB`
- `REPO_MAP_JSON` = a JSON string mapping project tags to repos, e.g.:

  ```json
  {"DEFAULT": {"owner": "loggingchance", "repo": "ClaudeWB"}}
  ```

  See `config/routing.example.json` for the human-readable version of this map.

## 3. Add project mappings as needed

If you want `[CODE]` emails with `Project: SOMENAME` routed to a different repo, add an entry to `REPO_MAP_JSON`:

```json
{
  "DEFAULT": { "owner": "loggingchance", "repo": "ClaudeWB" },
  "SOMENAME": { "owner": "loggingchance", "repo": "somename-repo" }
}
```

The match is case-insensitive against the `Project:` value found in the email.

## 4. Test issue creation

Send yourself a `[CODE]` test email (see the manual test checklist in `BUILD_SPEC.md`) and confirm an issue appears in the target repo with the expected title and body.
