# Little Wins: GitHub Actions practice project

A tiny browser-based task list and a real CI/CD pipeline. It uses Node.js built-ins, so there are no runtime or development dependencies to install.

## Run it locally

Requirements: Node.js 20 or newer.

```bash
npm ci
npm test
npm run build
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000>. Add, complete, filter, and delete tasks; your list is saved in browser storage.

## What the workflow teaches

Open [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) and follow a run in the **Actions** tab:

- **Events:** `push`, `pull_request`, and `workflow_dispatch` decide when the workflow starts.
- **Jobs and runners:** `test-and-build` and `deploy` run on GitHub-hosted Ubuntu machines.
- **Steps and actions:** `checkout`, `setup-node`, and Pages actions are reusable actions; `npm test` and `npm run build` are shell commands.
- **Matrix:** tests and builds run on Node 20 and 22 in parallel.
- **Artifacts:** the build output from Node 20 is uploaded as a Pages artifact and passed to deployment.
- **Dependencies and conditions:** `needs` waits for successful CI; `if` prevents pull requests and non-`main` branches from deploying.
- **Permissions and environment:** permissions are limited by job; deployment uses the `github-pages` environment.
- **Concurrency:** a newer run for the same ref can cancel an older run.

### Enable GitHub Pages

After you push the repository to GitHub, open **Settings → Pages** and set the build/deployment source to **GitHub Actions**. The first successful push to `main` will deploy the site. No deploy token or secret is required for this Pages setup.

## Guided practice

Try these one at a time, then inspect the run in **Actions**:

1. Change the test command or add a test in `test/tasks.test.js`; push and see CI pass or fail.
2. Create a feature branch, change the page title, push the branch, and open a pull request. Confirm CI runs but deployment does not.
3. Add a job that runs only for pull requests, then use `needs` to make another job wait for it.
4. Add a `workflow_dispatch` input and use it in a step. Run it from the Actions tab or with `gh workflow run`.
5. Add a non-secret repository variable in **Settings → Secrets and variables → Actions → Variables** and read it with `${{ vars.NAME }}`.
6. Add a secret there and reference it as `${{ secrets.NAME }}`. Never print secrets in logs; use secrets only in the step that needs them.
7. Experiment with a `schedule` trigger, a job artifact, or a release workflow. Check the Actions documentation before using third-party actions, and pin actions to full commit SHAs for stronger supply-chain security.
8. Protect `main` with a ruleset or branch protection rule and require the pull-request status check before merging.

## GitHub CLI (`gh`) practice

Install the GitHub CLI, then authenticate once:

```bash
gh auth login
gh auth status
```

From this project directory, create and push a GitHub repository (choose `--public` or `--private`):

```bash
gh repo create actions-practice-task-list --public --source=. --remote=origin --push
gh repo view --web
```

If Git reports that this directory has not been initialized yet, run `git init -b main`, then `git add .`, `git commit -m "Create Actions practice project"`, and repeat the repository-create command.

Practice the pull-request workflow:

```bash
git switch -c practice/change-heading
# Edit src/index.html
git add src/index.html
git commit -m "Update the page heading"
git push -u origin practice/change-heading
gh pr create --fill
gh pr checks
gh pr view --web
gh pr merge --squash --delete-branch
```

Explore workflow runs and trigger one manually:

```bash
gh workflow list
gh workflow view ci-cd.yml
gh workflow run ci-cd.yml --ref main
gh run list
gh run watch <run-id>
gh run view <run-id> --log
```

Other useful commands to explore:

```bash
gh issue create
gh issue list
gh release create v1.0.0 --generate-notes
gh secret set EXAMPLE_SECRET
gh variable set EXAMPLE_NAME --body "practice"
```

`gh secret set` reads the value securely from your terminal. Use a throwaway practice value, never a real credential. Actions secrets and variables are configured for the GitHub repository; local changes do not create them.
