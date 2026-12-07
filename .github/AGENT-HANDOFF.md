# Codex and Claude Code on pull requests

GitHub is the shared record for the implementation brief, build results, review findings, and revisions.

To reproduce the GitHub CI checks locally, run `npm ci`, `npm test`, and `npm --ignore-scripts run build` on Node.js 24.

## Enable the handoff

1. Connect `zeroTwoishan/portfolio` in [Codex code review settings](https://chatgpt.com/codex/cloud/settings/code-review). Start with reviews requested on demand so you can wait for CI and decide which revisions need another pass. Native Codex review uses your Codex access. The separate Codex GitHub Action uses an OpenAI API key. [Codex GitHub review setup](https://learn.chatgpt.com/docs/third-party/github)
2. Install the [Claude GitHub App](https://github.com/apps/claude) for this repository. From Claude Code signed in to an eligible Claude subscription, run `claude setup-token`. Save the token as the repository Actions secret `CLAUDE_CODE_OAUTH_TOKEN`. This workflow uses Claude subscription usage. [Claude Code GitHub Actions setup](https://code.claude.com/docs/en/github-actions#manual-setup)
3. Merge the setup PR when ready. The Claude comment workflow requires its definition on the default branch. [GitHub comment event behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#issue_comment)

## Review a change

1. Have Claude Code implement the agreed brief on a feature branch and open a draft PR into `main`.
2. Wait for **Portfolio CI / Test and build**. Add the Vercel preview URL when one is available, especially for visual changes. When the PR is ready, comment `@codex review`. If you want this Codex chat to review a change using our design discussions, share the PR link in the chat.
3. After Codex posts, comment `@claude Address the latest Codex review on this PR. Verify each finding and summarize your fixes here.` Claude reads the review in GitHub and posts its response there. New commits rerun CI.
4. Once CI passes, use `@codex review` again if another review is needed. Escalate unresolved findings to Ishan after three rounds. Ishan reviews the result and merges.

Only the repository owner can trigger Claude on an open feature PR from this repository. The action includes comments from Ishan, Codex, and Claude in its context. Each request has a 12-turn cap and a 15-minute timeout. Agent comments cannot trigger a revision. After enabling the integrations, use a small same-repository PR to verify that Codex posts a review, Claude replies and pushes to the PR branch, and CI runs on the updated head.
