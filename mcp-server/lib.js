// Pure helpers for the Jira/Xray MCP server (no network, no side effects) so they can be unit-tested.

const ISSUE_KEY_RE = /^[A-Z][A-Z0-9_]*-\d+$/;
const SEARCH_FIELDS = "summary,description,status,issuetype,priority,assignee,labels";

/** "cloud" | "server". JIRA_DEPLOYMENT wins; otherwise guess from the base URL. */
export function resolveDeployment(env = process.env) {
  const explicit = (env.JIRA_DEPLOYMENT || "").trim().toLowerCase();
  if (explicit === "cloud" || explicit === "server") return explicit;
  return /\.atlassian\.net(\/|$)/i.test(env.JIRA_BASE_URL || "") ? "cloud" : "server";
}

/** Jira Cloud uses REST v3 (ADF descriptions); Server/Data Center only has v2. */
export function apiBase(baseUrl, deployment) {
  const root = String(baseUrl || "").replace(/\/+$/, "");
  return `${root}/rest/api/${deployment === "cloud" ? "3" : "2"}`;
}

/** Escape a value for use inside a double-quoted JQL string literal. */
export function escapeJql(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function assertIssueKey(key) {
  if (typeof key !== "string" || !ISSUE_KEY_RE.test(key)) {
    throw new Error(`Invalid issue key: ${JSON.stringify(key)} (expected e.g. PROJ-123)`);
  }
  return key;
}

export function buildJql({ jql, project, issue_type }, defaultProject = "") {
  if (jql) return jql;
  const parts = [];
  if (project) parts.push(`project = "${escapeJql(project)}"`);
  if (issue_type) parts.push(`issuetype = "${escapeJql(issue_type)}"`);
  if (parts.length) return parts.join(" AND ");
  if (!defaultProject) throw new Error("No jql, project or issue_type given and JIRA_PROJECT_KEY is not set.");
  return `project = "${escapeJql(defaultProject)}"`;
}

export function buildEpicChildrenJql(epicKey) {
  const key = escapeJql(assertIssueKey(epicKey));
  return `"Epic Link" = "${key}" OR parent = "${key}" ORDER BY rank ASC`;
}

/**
 * Fetch up to `max` issues, following pagination.
 * `get(url, params)` must resolve to the parsed response body.
 * Cloud: /search/jql with nextPageToken. Server/DC: /search with startAt.
 * Returns { issues, truncated } where truncated means more results exist than were returned.
 */
export async function searchAll({ get, base, deployment, jql, max = 20 }) {
  const limit = Math.max(1, Math.floor(Number(max) || 20));
  const issues = [];
  let truncated = false;

  if (deployment === "cloud") {
    const seen = new Set();
    let token;
    for (;;) {
      const params = { jql, maxResults: Math.min(100, limit - issues.length), fields: SEARCH_FIELDS };
      if (token) params.nextPageToken = token;
      const body = await get(`${base}/search/jql`, params);
      const page = body.issues || [];
      issues.push(...page);
      const next = body.nextPageToken;
      // Guard against a missing, empty or repeated token (isLast is unreliable on this endpoint).
      if (!next || seen.has(next) || page.length === 0) break;
      if (issues.length >= limit) { truncated = true; break; }
      seen.add(next);
      token = next;
    }
  } else {
    let startAt = 0;
    for (;;) {
      const body = await get(`${base}/search`, {
        jql, startAt, maxResults: Math.min(100, limit - issues.length), fields: SEARCH_FIELDS
      });
      const page = body.issues || [];
      issues.push(...page);
      startAt += page.length;
      const total = typeof body.total === "number" ? body.total : null;
      if (page.length === 0 || (total !== null && startAt >= total)) break;
      if (issues.length >= limit) { truncated = total === null ? true : total > issues.length; break; }
    }
  }

  return { issues: issues.slice(0, limit), truncated };
}

/** Atlassian Document Format (v3) → text; v2 descriptions are already strings. */
export function extractText(node) {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (node.type === "text") return node.text || "";
  if (Array.isArray(node.content)) return node.content.map(extractText).join("");
  return "";
}
