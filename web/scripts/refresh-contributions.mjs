import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";

const cache = new URL("../.next/cache/", import.meta.url);
const target = new URL("contributions.json", cache);
const temporary = new URL(`contributions-${randomUUID()}.tmp`, cache);
const token = process.env.CONTRIBUTIONS_GITHUB_TOKEN;
const headers = {
  Accept: "application/vnd.github+json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function collect() {
  const repositories = new Map();
  const seen = new Set();
  const signal = AbortSignal.timeout(8000);
  let total;

  for (let page = 1; total === undefined || seen.size < total; page++) {
    const url = new URL("https://api.github.com/search/issues");
    url.search = new URLSearchParams({
      q: "author:TheGeeKing is:pr is:public -user:TheGeeKing",
      sort: "created",
      order: "asc",
      per_page: "100",
      page: String(page),
    }).toString();
    const response = await fetch(url, { headers, signal });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);

    const result = await response.json();
    total ??= result.total_count;
    if (
      result.incomplete_results !== false ||
      !Number.isInteger(total) ||
      total > 1000 ||
      result.total_count !== total ||
      result.items?.length !== Math.min(100, total - seen.size)
    ) {
      throw new Error("incomplete GitHub search");
    }

    for (const pr of result.items) {
      const repo = pr.repository_url?.match(
        /^https:\/\/api\.github\.com\/repos\/([^/]+\/[^/]+)$/,
      )?.[1];
      if (
        !repo ||
        !Number.isInteger(pr.id) ||
        seen.has(pr.id) ||
        !pr.pull_request ||
        !Object.hasOwn(pr.pull_request, "merged_at") ||
        !["open", "closed"].includes(pr.state)
      ) {
        throw new Error("unexpected GitHub search result");
      }

      seen.add(pr.id);
      const counts = repositories.get(repo) ?? [0, 0, 0];
      const index = pr.pull_request.merged_at ? 0 : pr.state === "open" ? 1 : 2;
      counts[index]++;
      repositories.set(repo, counts);
    }
  }

  return {
    date: new Date().toISOString().slice(0, 10),
    repositories: Object.fromEntries(repositories),
  };
}

try {
  const snapshot = await collect();
  await mkdir(cache, { recursive: true });
  await writeFile(temporary, JSON.stringify(snapshot));
  await rename(temporary, target);
  console.log(`GitHub contributions refreshed (${snapshot.date}).`);
} catch (error) {
  await rm(temporary, { force: true }).catch(() => {});
  console.warn(
    `Using the saved GitHub contributions snapshot: ${error.message}`,
  );
}
