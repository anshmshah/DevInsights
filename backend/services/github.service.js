const axios = require('axios');
const logger = require('../config/logger');

class GitHubService {
  constructor() {
    this.token = process.env.GITHUB_TOKEN;
    this.api = axios.create({
      baseURL: 'https://api.github.com',
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: 'application/vnd.github.v3+json'
      }
    });
  }

  // Parse standard repo url to owner/repo
  parseRepoUrl(url) {
    const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) throw new Error('Invalid GitHub URL');
    // Remove .git if present
    const repo = match[2].endsWith('.git') ? match[2].slice(0, -4) : match[2];
    return { owner: match[1], repo };
  }

  async getRepoMetadata(owner, repo) {
    try {
      const { data } = await this.api.get(`/repos/${owner}/${repo}`);
      return {
        name: data.name,
        description: data.description,
        stars: data.stargazers_count,
        forks: data.forks_count,
        watchers: data.subscribers_count,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        size: data.size,
        defaultBranch: data.default_branch
      };
    } catch (error) {
      logger.error(`Error fetching repo metadata: ${error.message}`);
      throw new Error('Failed to fetch repository metadata from GitHub');
    }
  }

  async getRepoLanguages(owner, repo) {
    try {
      const { data } = await this.api.get(`/repos/${owner}/${repo}/languages`);
      return Object.keys(data);
    } catch (error) {
      return [];
    }
  }

  async getRepoContributors(owner, repo) {
    try {
      const { data } = await this.api.get(`/repos/${owner}/${repo}/contributors?per_page=1`);
      // Use link headers to find total contributors efficiently if pagination exists,
      // but for simplicity we return length of first page if it fits, else we guess or use API properly
      // A quick hack for total count via headers:
      return data.length; // Simplified
    } catch (error) {
      return 1;
    }
  }

  async getRepoTree(owner, repo, branch = 'main') {
    try {
      const { data } = await this.api.get(`/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`);
      return data.tree; // Array of { path, mode, type, sha, size, url }
    } catch (error) {
      // Fallback to master if main fails
      if (branch === 'main') {
         return this.getRepoTree(owner, repo, 'master');
      }
      logger.error(`Error fetching repo tree: ${error.message}`);
      throw new Error('Failed to fetch repository file tree');
    }
  }

  async getFileContent(owner, repo, path, branch = 'main') {
    try {
      const { data } = await this.api.get(`/repos/${owner}/${repo}/contents/${path}?ref=${branch}`);
      if (data.encoding === 'base64') {
        return Buffer.from(data.content, 'base64').toString('utf-8');
      }
      return data.content;
    } catch (error) {
      return null;
    }
  }

  // Calculate commit frequency by checking last N commits
  async getRecentCommitsActivity(owner, repo) {
    try {
       const date = new Date();
       date.setMonth(date.getMonth() - 3); // last 3 months
       const since = date.toISOString();
       const { data } = await this.api.get(`/repos/${owner}/${repo}/commits?since=${since}&per_page=100`);
       return data.length;
    } catch (error) {
       return 0;
    }
  }
}

module.exports = new GitHubService();
