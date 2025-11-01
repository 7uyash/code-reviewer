import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createGitHubClient, fetchPRDiff, postPRComment, getPRInfo } from './github.js';
import { reviewWithCodeReviewer } from './huggingface.js';

// Load environment variables
dotenv.config();

// Get directory path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Parse GitHub event data
 */
function parseGitHubEvent() {
  // In GitHub Actions, event data is available via GITHUB_EVENT_PATH
  const eventPath = process.env.GITHUB_EVENT_PATH;
  
  if (eventPath) {
    try {
      const eventData = JSON.parse(readFileSync(eventPath, 'utf8'));
      return eventData;
    } catch (error) {
      console.error('❌ Failed to parse GitHub event:', error.message);
      return null;
    }
  }

  // For local testing, allow manual override
  const repo = process.env.GITHUB_REPOSITORY;
  const prNumber = process.env.GITHUB_PR_NUMBER;
  
  if (repo && prNumber) {
    const [owner, repoName] = repo.split('/');
    return {
      pull_request: {
        number: parseInt(prNumber, 10),
      },
      repository: {
        owner: { login: owner },
        name: repoName,
      },
    };
  }

  return null;
}

/**
 * Main function to run the AI code review
 */
async function main() {
  try {
    console.log('🚀 Starting AI PR Reviewer...\n');

    // Get required environment variables
    const githubToken = process.env.GITHUB_TOKEN;
    const hfToken = process.env.HF_TOKEN;
    const model = process.env.MODEL || 'microsoft/codereviewer';

    if (!githubToken) {
      throw new Error('GITHUB_TOKEN environment variable is required');
    }

    if (!hfToken) {
      throw new Error('HF_TOKEN environment variable is required');
    }

    // Parse GitHub event to get PR information
    const event = parseGitHubEvent();
    
    if (!event || !event.pull_request) {
      throw new Error('Could not parse GitHub event. Make sure this is running in GitHub Actions or set GITHUB_REPOSITORY and GITHUB_PR_NUMBER for local testing.');
    }

    const pullNumber = event.pull_request.number;
    const owner = event.repository.owner.login;
    const repo = event.repository.name;

    console.log(`📋 Reviewing PR #${pullNumber} in ${owner}/${repo}\n`);

    // Initialize GitHub client
    const octokit = createGitHubClient(githubToken);

    // Get PR info
    const prInfo = await getPRInfo(octokit, owner, repo, pullNumber);
    console.log(`📝 PR Title: ${prInfo.title}\n`);

    // Fetch PR diff
    const { diff, filesCount, totalFiles } = await fetchPRDiff(octokit, owner, repo, pullNumber);

    if (!diff || diff.trim().length === 0) {
      console.log('⚠️  No diff content found. PR may contain only deleted files or binary changes.');
      await postPRComment(
        octokit,
        owner,
        repo,
        pullNumber,
        '🤖 **AI Code Review (powered by CodeReviewer Model)**\n\n⚠️ No reviewable diff found. This PR may only contain deleted files or binary changes.'
      );
      process.exit(0);
    }

    // Send to Hugging Face for review
    let reviewText;
    try {
      reviewText = await reviewWithCodeReviewer(diff, model, hfToken);
    } catch (error) {
      console.error('❌ Failed to get AI review:', error.message);
      
      // Post error message to PR
      const errorComment = `🤖 **AI Code Review (powered by CodeReviewer Model)**\n\n❌ **Error**: ${error.message}\n\nPlease retry this check later, or review manually.`;
      await postPRComment(octokit, owner, repo, pullNumber, errorComment);
      process.exit(1);
    }

    // Format the review comment
    const commentBody = formatReviewComment(reviewText, filesCount, totalFiles);

    // Post comment to PR
    await postPRComment(octokit, owner, repo, pullNumber, commentBody);

    console.log('\n✅ AI code review completed successfully!');
  } catch (error) {
    console.error('\n❌ Fatal error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

/**
 * Format the review comment with proper markdown
 */
function formatReviewComment(reviewText, filesReviewed, totalFiles) {
  const header = '🤖 **AI Code Review (powered by CodeReviewer Model)**';
  
  let summary = '';
  if (filesReviewed < totalFiles) {
    summary = `\n> 📊 Reviewed ${filesReviewed} of ${totalFiles} changed files (limited by diff size)\n`;
  }

  // Try to extract summary if the model provides structured output
  const reviewContent = formatReviewContent(reviewText);

  return `${header}${summary}\n\n${reviewContent}`;
}

/**
 * Format the review content for better readability
 */
function formatReviewContent(reviewText) {
  // If the review text already looks well-formatted, use it as-is
  if (reviewText.includes('##') || reviewText.includes('###') || reviewText.includes('-')) {
    return reviewText;
  }

  // Otherwise, wrap it in a code block or format it nicely
  // Split by newlines and ensure proper formatting
  const lines = reviewText.split('\n');
  const formatted = lines
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n');

  return formatted || reviewText;
}

// Run main function
main();

