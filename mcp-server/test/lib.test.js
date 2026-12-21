import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveDeployment, apiBase, escapeJql, assertIssueKey,
  buildJql, buildEpicChildrenJql, searchAll, extractText,
} from "../lib.js";

test("resolveDeployment: explicit value wins, otherwise guessed from URL", () => {
  assert.equal(resolveDeployment({ JIRA_DEPLOYMENT: "server", JIRA_BASE_URL: "https://a.atlassian.net" }), "server");
  assert.equal(resolveDeployment({ JIRA_DEPLOYMENT: "CLOUD", JIRA_BASE_URL: "https://jira.corp.local" }), "cloud");
  assert.equal(resolveDeployment({ JIRA_BASE_URL: "https://a.atlassian.net" }), "cloud");
  assert.equal(resolveDeployment({ JIRA_BASE_URL: "https://jira.corp.local" }), "server");
  assert.equal(resolveDeployment({ JIRA_DEPLOYMENT: "bogus", JIRA_BASE_URL: "https://a.atlassian.net/" }), "cloud");
  assert.equal(resolveDeployment({}), "server");
});

test("apiBase: v3 for cloud, v2 for server, trailing slash trimmed", () => {
  assert.equal(apiBase("https://a.atlassian.net/", "cloud"), "https://a.atlassian.net/rest/api/3");
  assert.equal(apiBase("https://jira.corp.local", "server"), "https://jira.corp.local/rest/api/2");
});

test("escapeJql neutralises quotes and backslashes", () => {
  assert.equal(escapeJql('a" OR project = "X'), 'a\\" OR project = \\"X');
  assert.equal(escapeJql("a\\b"), "a\\\\b");
  const jql = buildJql({ project: 'P" OR 1=1 --', issue_type: "Story" });
  assert.equal(jql, 'project = "P\\" OR 1=1 --" AND issuetype = "Story"');
});

test("assertIssueKey / buildEpicChildrenJql reject injection", () => {
  assert.equal(assertIssueKey("PROJ-123"), "PROJ-123");
  for (const bad of ['PROJ-1" OR 1=1', "proj-1", "PROJ", "", null, "PROJ-1 ORDER BY x"]) {
    assert.throws(() => assertIssueKey(bad), /Invalid issue key/);
  }
  assert.throws(() => buildEpicChildrenJql('X-1" OR "a"="a'), /Invalid issue key/);
  assert.match(buildEpicChildrenJql("PROJ-10"), /"Epic Link" = "PROJ-10" OR parent = "PROJ-10"/);
});

test("buildJql: jql wins, falls back to default project, errors when nothing", () => {
  assert.equal(buildJql({ jql: "status = Done" }, "P"), "status = Done");
  assert.equal(buildJql({}, "DEF"), 'project = "DEF"');
  assert.throws(() => buildJql({}, ""), /JIRA_PROJECT_KEY/);
});

const mk = (n, from = 0) => Array.from({ length: n }, (_, i) => ({ key: `P-${from + i + 1}` }));

test("searchAll cloud: follows nextPageToken, uses /search/jql", async () => {
  const calls = [];
  const pages = {
    "": { issues: mk(2), nextPageToken: "t1" },
    t1: { issues: mk(2, 2), nextPageToken: "t2" },
    t2: { issues: mk(1, 4) },
  };
  const get = async (url, params) => { calls.push({ url, params }); return pages[params.nextPageToken || ""]; };
  const r = await searchAll({ get, base: "https://x/rest/api/3", deployment: "cloud", jql: "q", max: 50 });
  assert.equal(r.issues.length, 5);
  assert.equal(r.truncated, false);
  assert.ok(calls.every((c) => c.url === "https://x/rest/api/3/search/jql"));
  assert.equal(calls.length, 3);
});

test("searchAll cloud: reports truncation at max", async () => {
  const get = async (_u, p) => (p.nextPageToken ? { issues: mk(2, 2), nextPageToken: "t2" } : { issues: mk(2), nextPageToken: "t1" });
  const r = await searchAll({ get, base: "b", deployment: "cloud", jql: "q", max: 4 });
  assert.equal(r.issues.length, 4);
  assert.equal(r.truncated, true);
});

test("searchAll cloud: a repeated token cannot loop forever", async () => {
  let n = 0;
  const get = async () => { n++; return { issues: mk(1, n), nextPageToken: "same" }; };
  const r = await searchAll({ get, base: "b", deployment: "cloud", jql: "q", max: 100 });
  assert.ok(n <= 3, `expected a bounded number of calls, got ${n}`);
  assert.ok(r.issues.length >= 1);
});

test("searchAll server: pages with startAt on /search", async () => {
  const calls = [];
  const all = mk(5);
  const get = async (url, p) => { calls.push({ url, p }); return { total: 5, issues: all.slice(p.startAt, p.startAt + 2) }; };
  const small = async (url, p) => get(url, { ...p, maxResults: 2 });
  const r = await searchAll({ get: small, base: "https://x/rest/api/2", deployment: "server", jql: "q", max: 50 });
  assert.equal(r.issues.length, 5);
  assert.equal(r.truncated, false);
  assert.ok(calls.every((c) => c.url === "https://x/rest/api/2/search"));
  assert.deepEqual(calls.map((c) => c.p.startAt), [0, 2, 4]);
});

test("searchAll server: truncated when total exceeds max", async () => {
  const get = async (_u, p) => ({ total: 10, issues: mk(p.maxResults, p.startAt) });
  const r = await searchAll({ get, base: "b", deployment: "server", jql: "q", max: 3 });
  assert.equal(r.issues.length, 3);
  assert.equal(r.truncated, true);
});

test("extractText handles v2 strings and v3 ADF", () => {
  assert.equal(extractText("plain"), "plain");
  assert.equal(extractText({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "hi" }] }] }), "hi");
  assert.equal(extractText(null), "");
});
