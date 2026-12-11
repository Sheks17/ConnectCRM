# Contributing to ConnectCRM

Follow the simple architecture and coding standards in [AGENTS.md](AGENTS.md). Implement and test one feature at a time.

## Review, commit, and push manually

No commits or pushes are performed automatically. If this folder is not yet a Git repository, run the following from the project root:

```sh
git init -b main
```

Set your identity for this repository, replacing both placeholders. Use an email associated with your GitHub account (or your GitHub-provided private email) if you want GitHub to associate your commits with that account.

```sh
git config user.name "Your Name"
git config user.email "your-email@example.com"
git config --get user.name
git config --get user.email
```

Review and stage the files yourself. Check that local passwords and generated folders are excluded before committing:

```sh 
git status --short
git add .
git diff --cached --stat
git diff --cached
git commit -m "feat: add customer management"
```

Create an empty GitHub repository, replace the URL below, then push:

```sh
git remote add origin https://github.com/YOUR_USERNAME/ConnectCRM.git
git push -u origin main
```

If you already have an `origin` remote, inspect it with `git remote -v` instead of adding it again. Git records the configured author name and email when you **commit**; pushing uploads those commits using your authenticated account. Do not rewrite existing attribution to conceal AI involvement.


