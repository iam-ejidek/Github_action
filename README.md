# Little Wins: GitHub Actions practice project

A tiny browser-based task list for learning GitHub Actions and the GitHub CLI. The workflow file is intentionally empty so you can build it yourself. The project uses Node.js built-ins, so there are no runtime or development dependencies to install.

## Run it locally

Requirements: Node.js 20 or newer.

```bash
npm ci
npm test
npm run build
python3 -m http.server 8000 --directory dist
```

Open <http://localhost:8000>. Add, complete, filter, and delete tasks; your list is saved in browser storage.

## Learn to design a workflow from a project

Don't start by copying a workflow. First answer: **what should happen, on which code, and what should it produce?** A CI workflow validates a change; a CD workflow publishes a validated result. Add one small piece, push it, and inspect the Actions run before moving on.

### The project-inspection routine (reusable for other repositories)

1. **Identify the stack.** Look for manifests and lockfiles (`package.json`, `pyproject.toml`, `go.mod`, etc.), runtime/tool version files, and project documentation.
2. **Find the real verification commands.** Read package scripts and test/build configuration. Run the same commands locally. Don't guess commands from the language alone.
3. **Find the deployable output.** Is it a container image, executable, package, or static directory? Find its build command and output path.
4. **Choose events.** Usually run checks on pull requests and pushes to the main branch. Add manual or scheduled triggers only when they solve a real need.
5. **Draw the dependency graph.** Checks must pass before publishing. Separate jobs only when they need different permissions, environments, runners, or clear independent work.
6. **List each job's steps.** A typical job checks out code, installs the runtime, installs dependencies, runs checks, and builds. Deployment consumes the build output.
7. **Choose permissions and secrets.** Start with minimum permissions. Add a secret only when a specific command needs it; never print it.
8. **Run, inspect, and refine.** Read failed step logs, fix the cause, and repeat. Add matrices, caching, artifacts, concurrency, and environments when you understand the simpler pipeline.

For this repository, the evidence you should discover is:

| Question | Where to look | Finding |
| --- | --- | --- |
| What runtime is needed? | `package.json` → `engines` | Node.js 20 or newer |
| How are dependencies installed? | `package-lock.json` | `npm ci` |
| How are tests run? | `package.json` → `scripts` | `npm test` |
| How is the site built? | `package.json` → `scripts` | `npm run build` |
| What directory is published? | `scripts/build.js` | `dist/` |
| What should deployment target? | The project goal | GitHub Pages |

### Hands-on lessons

Edit [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) yourself. It is intentionally blank. Finish each lesson and inspect the workflow before continuing.

1. **Make a workflow start.** Add a readable workflow name and triggers for pushes to `main`, pull requests, and manual runs. Push a small change and find the run in the Actions tab. Learn `name`, `on`, and event filters.
2. **Create your first job.** Add one job with a descriptive ID and `runs-on: ubuntu-latest`. Add a step using `actions/checkout` so the runner gets your files. Learn `jobs`, `runs-on`, `steps`, and `uses`.
3. **Install the right runtime.** Add a step using `actions/setup-node`, select a Node version supported by `package.json`, and enable npm caching. Learn `with` inputs and why the lockfile matters.
4. **Make CI useful.** Add separate steps for `npm ci`, `npm test`, and `npm run build`. Run `npm test` locally first. Deliberately break a test once, observe the failed step, then fix it. Learn `run` and fail-fast step behavior.
5. **Test more than one runtime.** Convert the Node version to a matrix (for example 20 and 22). Read the run summary and compare the parallel jobs. Learn `strategy.matrix`; only add versions your project supports.
6. **Add deployment last.** Confirm Pages is configured for **GitHub Actions** in repository Settings. Add a build artifact step for `dist/`, then a deployment job that waits for CI with `needs`. Give only that deployment job the Pages and OIDC permissions it needs. Restrict deployment to pushes to `main`, not pull requests. Learn artifacts, `needs`, job-level `if`, `environment`, and permissions.
7. **Make it reliable.** Add concurrency to avoid overlapping deployments. Review action versions, job logs, and permissions. Optionally require the CI check in branch protection before merging.

At every stage, ask yourself: **What starts this? Where does it run? What files does it need? Which command does the work? What proves success?** That reasoning transfers to other languages and hosting providers.

### Enable GitHub Pages

After you push the repository to GitHub, open **Settings → Pages** and set the build/deployment source to **GitHub Actions**. Deployment will work after you complete lesson 6. This Pages setup does not require a deploy token or secret.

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
