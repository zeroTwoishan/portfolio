# Codex and Claude Code on pull requests

GitHub is the shared record for the implementation brief, build results, review findings, and revisions. Start each agent in the app where you selected its model. GitHub Actions runs the build and tests.

To reproduce the GitHub CI checks locally, run `npm ci`, `npm test`, and `npm --ignore-scripts run build` on Node.js 24.

## Review a change

1. In Claude Code, ask Claude to implement the agreed brief on a feature branch and open a draft PR into `main`. Include the acceptance criteria, test results, and a Vercel preview or screenshots for visual changes.
2. When **Portfolio CI / Test and build** passes, send the PR link to the Codex chat and ask for a review. Ask Codex to post its findings on GitHub under **Codex review**.
3. Send the same PR link to Claude Code and ask it to read and address the Codex review. Claude verifies the findings, pushes any fixes to the PR branch, and summarizes the result in GitHub. New commits rerun CI.
4. Request another pass in the Codex chat if needed after CI passes. Escalate unresolved findings to Ishan after three rounds. Ishan reviews the result and merges.
