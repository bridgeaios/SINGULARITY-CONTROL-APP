import { Octokit } from "octokit";

// GitHub Least-Privilege Controller
const githubToken =
  process.env.GITHUB_TOKEN || process.env.UPSTREAM_GIT_REMOTE_TOKEN || "";
export const octokitClient = githubToken
  ? new Octokit({ auth: githubToken })
  : null;
export { githubToken };
