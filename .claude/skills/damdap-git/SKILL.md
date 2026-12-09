---
name: damdap-git
description: "command to push it on github"
disable-model-invocation: true
---

```
git init
git add .
git status
git commit -m “$message”
git branch -M main
git push -u origin main

```

## Commit Message Generation Rules (Required)

### 1. Evidence: write only from the actual changes
- Before writing a message, always run:
  - `git status --short`
  - `git diff --staged --stat`
  - `git diff --staged`
- Use only the staged changes (`--staged`) as evidence. Never write from conversation context or guesses.
- If the diff is very long, read the `--stat` output first, then the diffs of the key files.
- Check recent history (`git log --oneline -10`) and follow the repository's existing tone and scope names.

### 2. Language
- Write the entire commit message (subject, body, footer) in English, even if the conversation, code comments, or file names are in another language.
- Use plain, simple English. Avoid slang and unexplained abbreviations.

### 3. Format: Conventional Commits
    <type>(<scope>): <subject>

    <body>

    <footer>

- Use exactly one of these types (lowercase):
  - feat: new feature / fix: bug fix / refactor: restructuring with no behavior change
  - docs: documentation only / test: tests only / chore: build, config, dependencies
  - style: formatting or whitespace only / perf: performance improvement / ci: CI configuration
- Scope is the changed module or folder name in lowercase-hyphen form (e.g. auth, saju-api, flutter-app). Omit it if the change spans several areas.
- Subject rules
  - Use the imperative mood, as if giving a command: "add", "fix", "remove" (not "added", "adds", "adding").
  - Start with a lowercase letter after the colon.
  - Keep it within 50 characters (hard limit: 72).
  - Do not end with a period.
  - Vague subjects are forbidden: "update files", "changes", "fix stuff", "wip", "misc".
- Body rules (may be omitted if the change is self-explanatory and 3 lines or fewer)
  - Leave one blank line between the subject and the body.
  - Explain WHY first, then WHAT changed.
  - Wrap lines at 72 characters and list items with `- `.
- Footer rules
  - For a breaking change, add `!` after the type/scope and write `BREAKING CHANGE: <description>` in the footer.
  - If there is a related issue, write `Refs: #<number>`.

### 4. One commit = one logical change
- If unrelated changes are mixed together, do not commit. Suggest how to split them and wait for the user's confirmation.

### 5. Safety: stop without committing in these cases
- There are no staged changes.
- Merge conflict markers (`<<<<<<<`, `>>>>>>>`) remain.
- The diff contains `.env`, `*.pem`, `*.key`, `credentials*`, or strings that look like API keys, tokens, or passwords.
  → Report the file and line number, then wait for the user's confirmation.
- Never put secrets, personal information, or internal server addresses in the message.

### 6. Passing the message: use a file, not -m
- Do not use `git commit -m "$message"`. `$`, quotes, backticks, and newlines inside the message break in the shell.
- Save the message to a temporary UTF-8 (no BOM) file, commit with `git commit -F <file>`, then delete the file.
  - PowerShell:
        $msgFile = Join-Path $env:TEMP "commit-msg.txt"
        [IO.File]::WriteAllText($msgFile, $message, (New-Object Text.UTF8Encoding $false))
        git commit -F $msgFile
        Remove-Item $msgFile
  - bash/WSL:
        msg_file="$(mktemp)"
        printf '%s\n' "$message" > "$msg_file"
        git commit -F "$msg_file"
        rm -f "$msg_file"

### 7. Report after committing
- Show the user the commit hash (`git log -1 --oneline`) and the full final message.
- Push only if the commit succeeded and none of the stop conditions in section 5 apply.

### Examples
    feat(saju-api): add birth-date based saju chart endpoint

    The result screen needs chart data computed on the backend so
    the app can display it immediately.
    - add POST /api/v1/saju/chart
    - move lunar/solar date conversion into a domain service
    - return 422 when input validation fails

    Refs: #12

    fix(auth): prevent token refresh loop on expired session

    