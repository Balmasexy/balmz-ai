import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("customer dashboard does not resolve or pass an administrator role", () => {
  const page = source("app/dashboard/page.tsx");
  assert.doesNotMatch(page, /isAdminUser|isAdmin=/);
  assert.match(page, /getCurrentSubscription/);
});

test("main client workplace contains no privileged navigation", () => {
  const workplace = source("app/dashboard/client-workplace.tsx");
  assert.doesNotMatch(workplace, /isAdmin|\/admin|Super Admin|Admin terminal|Deployment workplace/);
  assert.match(workplace, /QuickChatHelper placement="sidebar"/);
});

test("customer plugin directory excludes admin routes and role controls", () => {
  const plugins = source("app/dashboard/plugins/plugin-workspace.tsx");
  const page = source("app/dashboard/plugins/page.tsx");
  assert.doesNotMatch(plugins, /isAdmin|\/admin|access: "admin"/);
  assert.doesNotMatch(page, /isAdminUser|isAdmin=/);
});

test("customer settings and ChartGPT do not expose admin navigation", () => {
  const settings = source("app/dashboard/settings/settings-workspace.tsx");
  const charts = source("app/dashboard/charts/chartgpt-workspace.tsx");
  const campaign = source("app/dashboard/campaign-studio/page.tsx");
  const aiTools = source("app/dashboard/ai-tools/ai-tools-workspace.tsx");
  assert.doesNotMatch(settings, /isAdmin|\/admin|Super Admin/);
  assert.doesNotMatch(charts, /isAdmin|\/admin|Super Admin/);
  assert.doesNotMatch(campaign, /isAdmin|\/admin|Super Admin/);
  assert.doesNotMatch(aiTools, /isAdmin|\/admin|Super Admin/);
});

test("super-admin route remains separately protected on the server", () => {
  const adminPage = source("app/admin/page.tsx");
  assert.match(adminPage, /getAdminSession\(\)/);
  assert.match(adminPage, /if \(!session\) redirect\("\/dashboard"\)/);
});
