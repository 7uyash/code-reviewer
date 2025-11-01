import { Octokit } from '@octokit/rest';

/**
 * Initialize GitHub API client
 */
export function createGitHubClient(token) {
  if (!token) {
    throw new Error('GITHUB_TOKEN is required');
  }
  return new Octokit({ auth: token });
}

/**
 * Fetch PR information and changed files
 */
export async function fetchPRDiff(octokit, owner, repo, pullNumber) {
  try {
    console.log(`📥 Fetching PR #${pullNumber} files from ${owner}/${repo}...`);
    
    // Fetch PR files with pagination
    const { data: files } = await octokit.rest.pulls.listFiles({
      owner,
      repo,
      pull_number: pullNumber,
      per_page: 100,
    });

    console.log(`✅ Found ${files.length} changed file(s)`);

    // Concatenate all diffs into one text block
    // Limit to ~3000 tokens to avoid exceeding model limits
    const maxDiffLength = 8000; // Approximate character limit for ~3k tokens
    let combinedDiff = '';
    let filesIncluded = 0;

    for (const file of files) {
      // Skip deleted files (no patch content)
      if (!file.patch) {
        console.log(`⏭️  Skipping deleted file: ${file.filename}`);
        continue;
      }

      const fileDiff = `\n## File: ${file.filename}\n\`\`\`diff\n${file.patch}\n\`\`\`\n`;
      
      if (combinedDiff.length + fileDiff.length > maxDiffLength) {
        console.log(`⚠️  Reached diff length limit after ${filesIncluded} files`);
        break;
      }

      combinedDiff += fileDiff;
      filesIncluded++;
    }

    console.log(`📝 Combined diff contains ${filesIncluded} files (${combinedDiff.length} chars)`);
    
    return {
      diff: combinedDiff,
      filesCount: filesIncluded,
      totalFiles: files.length,
    };
  } catch (error) {
    console.error('❌ Error fetching PR diff:', error.message);
    throw new Error(`Failed to fetch PR diff: ${error.message}`);
  }
}

/**
 * Post a comment on a GitHub PR
 */
export async function postPRComment(octokit, owner, repo, issueNumber, commentBody) {
  try {
    console.log(`💬 Posting comment to PR #${issueNumber}...`);
    
    const { data } = await octokit.rest.issues.createComment({
      owner,
      repo,
      issue_number: issueNumber,
      body: commentBody,
    });

    console.log(`✅ Comment posted successfully: ${data.html_url}`);
    return data;
  } catch (error) {
    console.error('❌ Error posting PR comment:', error.message);
    throw new Error(`Failed to post PR comment: ${error.message}`);
  }
}

/**
 * Get PR information (title, number, etc.)
 */
export async function getPRInfo(octokit, owner, repo, pullNumber) {
  try {
    const { data } = await octokit.rest.pulls.get({
      owner,
      repo,
      pull_number: pullNumber,
    });
    return data;
  } catch (error) {
    console.error('❌ Error fetching PR info:', error.message);
    throw new Error(`Failed to fetch PR info: ${error.message}`);
  }
}

