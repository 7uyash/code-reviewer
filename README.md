# 🤖 AI PR Reviewer

**Zero-cost AI-powered Pull Request reviewer for your GitHub projects**

Automatically review GitHub Pull Requests using Microsoft's CodeReviewer model via Hugging Face's free Inference API. This GitHub Action runs on every PR and posts AI-generated code review comments directly to your pull requests.

![GitHub Actions](https://img.shields.io/badge/GitHub-Actions-blue)
![Node.js](https://img.shields.io/badge/Node.js-18-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Features

- 🚀 **Fully Automated** - Reviews every PR automatically via GitHub Actions
- 🆓 **100% Free** - Uses Hugging Face's free Inference API tier
- 🤖 **AI-Powered** - Powered by Microsoft's CodeReviewer model
- 📝 **Smart Diff Analysis** - Analyzes code changes and provides actionable feedback
- 💬 **PR Comments** - Posts formatted review comments directly on PRs
- 🔧 **Easy Setup** - Simple configuration, no infrastructure needed

## 🎯 How It Works

1. **Trigger**: Automatically runs when a PR is opened or updated
2. **Fetch**: Retrieves changed files and code diffs from GitHub
3. **Analyze**: Sends diff to Microsoft's CodeReviewer model via Hugging Face API
4. **Review**: AI generates code review suggestions and feedback
5. **Comment**: Posts formatted review as a comment on the PR

## 📋 Prerequisites

- Node.js 18+ (automatically set up in GitHub Actions)
- GitHub repository with Actions enabled
- Hugging Face account with API token (free tier works!)

## 🚀 Quick Start

### Step 1: Fork or Add to Your Repository

Copy this project into your repository or add it as a GitHub Action.

### Step 2: Get Your Hugging Face Token

1. Go to [Hugging Face Settings](https://huggingface.co/settings/tokens)
2. Create a new token (read access is sufficient)
3. Copy the token value

### Step 3: Configure GitHub Secrets

**Direct Link to Secrets Page:**
- Replace `OWNER` and `REPO` with your repository name:
  ```
  https://github.com/OWNER/REPO/settings/secrets/actions
  ```
- Or navigate manually: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

**Steps to Add:**

1. Go to your repository on GitHub
2. Click **Settings** (top navigation bar)
3. In the left sidebar, click **Secrets and variables** → **Actions**
4. Click **New repository secret** button
5. Fill in:
   - **Name**: `HF_TOKEN`
   - **Secret**: Paste your Hugging Face API token
6. Click **Add secret**

> **Important**: 
> - ❌ **No SSH keys needed** - This project uses API tokens only
> - ✅ `GITHUB_TOKEN` is automatically provided by GitHub Actions (no need to set it manually)
> - ✅ You only need to add `HF_TOKEN` as a GitHub Secret

### Step 4: That's It! 🎉

The AI reviewer will automatically run on every new PR. Check the Actions tab to see it in action!

## 🧪 Local Testing

To test locally before deploying:

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd code-reviewer
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file:

```env
GITHUB_TOKEN=your_github_personal_access_token
HF_TOKEN=your_huggingface_token
MODEL=microsoft/codereviewer
GITHUB_REPOSITORY=owner/repo
GITHUB_PR_NUMBER=123
```

### 3. Run Locally

```bash
npm start
```

This will review PR #123 in the specified repository.

## 📁 Project Structure

```
code-reviewer/
├── .github/
│   └── workflows/
│       └── review.yml          # GitHub Actions workflow
├── src/
│   ├── index.js                # Main entry point
│   ├── github.js               # GitHub API integration
│   └── huggingface.js          # Hugging Face API client
├── .env.example                # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## 🔧 Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GITHUB_TOKEN` | Yes | GitHub Personal Access Token (auto-provided in Actions) |
| `HF_TOKEN` | Yes | Hugging Face API Token |
| `MODEL` | No | Model name (default: `microsoft/codereviewer`) |

### GitHub Actions Variables

You can also set a repository variable `MODEL` to override the default model if needed.

## 📝 Example Review Output

The AI reviewer posts comments like this on PRs:

```markdown
🤖 **AI Code Review (powered by CodeReviewer Model)**

> 📊 Reviewed 3 of 5 changed files

## Review Summary

- Code structure looks good
- Consider adding error handling in the new function
- Minor performance optimization suggestion

## Detailed Feedback

The new authentication handler is well-structured. However, 
consider adding input validation and error handling for edge cases.
```

## 🛠️ How to Add to Another Repository

### Option 1: Copy the Workflow

1. Copy `.github/workflows/review.yml` to your repository
2. Copy the `src/` directory and `package.json` to your repository
3. Add `HF_TOKEN` secret to your repository settings
4. Done! The reviewer will run on your next PR

### Option 2: Use as a Reusable Action

You can package this as a reusable GitHub Action for easy distribution.

## ⚠️ Limitations

- **Free Tier Rate Limits**: Hugging Face free tier has rate limits. High-volume repos may hit limits.
- **Model Loading**: First request to the model may take longer (model cold start).
- **Diff Size**: Large PRs are truncated to ~3000 tokens to stay within API limits.
- **Response Time**: Free tier can be slower than paid tiers (usually 10-60 seconds).

## 🐛 Troubleshooting

### "Model is currently loading"

The model needs to "wake up" on the first request. Wait a few seconds and the PR will be updated automatically on the next push.

### "Rate limit exceeded"

You've hit Hugging Face's rate limits. Wait a few minutes or consider upgrading to a paid tier.

### "No reviewable diff found"

The PR may only contain deleted files or binary changes that can't be reviewed by the text-based model.

### Review comments not appearing

Check the GitHub Actions logs for errors. Ensure `HF_TOKEN` is set correctly.

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 📄 License

MIT License - feel free to use this in your own projects!

## 🙏 Acknowledgments

- **Microsoft** for the [CodeReviewer model](https://huggingface.co/microsoft/codereviewer)
- **Hugging Face** for providing free API access
- **GitHub** for Actions platform

## 📚 Resources

- [Hugging Face Inference API Docs](https://huggingface.co/docs/api-inference/index)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Microsoft CodeReviewer Model](https://huggingface.co/microsoft/codereviewer)

---

**Made with ❤️ for the open-source community**

