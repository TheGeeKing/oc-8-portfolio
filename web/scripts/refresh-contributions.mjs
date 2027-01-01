import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";

const cache = new URL("../.next/cache/", import.meta.url);
const target = new URL("contributions.json", cache);
const temporary = new URL(`contributions-${randomUUID()}.tmp`, cache);
const token = process.env.CONTRIBUTIONS_GITHUB_TOKEN;
const headers = {
  Accept: "application/vnd.github+json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

// An integration can be recorded by the upstream maintainer outside GitHub's merge button.
// D3X #10-14 are confirmed on the upstream default branch.
// The three coauthored PRs were opened by someone else, so the author search omits them.
// Spicetify CLI #1025, #1046, #1060: maintainers explicitly confirmed manual merges.
// Hydranos #154: squash landed as bf402fc; Spicetify #1189: same patch landed via #1199.
// EasyInstall #15: maintainer confirmed fix on dev.
const integrated = new Set([
  6567153865, 1034357254, 1057823918, 985808275, 993569411, 998573585,
  7338357618, 7338360229, 7338363903, 7338366342, 7338713398,
]);
const coauthored = [
  ["Kheopsian/Hydranos", 218],
  ["Kheopsian/Hydranos", 219],
  ["Valeriaberek/GitProjet", 3],
];

async function collectStars() {
  const fallback = JSON.parse(
    await readFile(
      new URL("../src/app/contributions.snapshot.json", import.meta.url),
      "utf8",
    ),
  );
  const stars = { ...fallback.stars };
  try {
    const previous = JSON.parse(await readFile(target, "utf8"));
    for (const repo of Object.keys(stars)) {
      if (Number.isInteger(previous.stars?.[repo]) && previous.stars[repo] >= 0)
        stars[repo] = previous.stars[repo];
    }
  } catch {
    /* No previous cached stars. */
  }
  const signal = AbortSignal.timeout(6000);
  await Promise.all(
    Object.keys(stars).map(async (repo) => {
      try {
        const response = await fetch("https://api.github.com/repos/" + repo, {
          headers,
          signal,
        });
        if (!response.ok) return;
        const result = await response.json();
        if (
          Number.isInteger(result.stargazers_count) &&
          result.stargazers_count >= 0
        )
          stars[repo] = result.stargazers_count;
      } catch {
        /* Keep the last known count. */
      }
    }),
  );
  return stars;
}

async function collect() {
  const seenPulls = new Set();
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
      seenPulls.add(`${repo.toLowerCase()}#${pr.number}`);
      const counts = repositories.get(repo) ?? [0, 0, 0];
      const merged =
        pr.pull_request.merged_at ||
        (pr.state === "closed" && integrated.has(pr.id));
      const index = merged ? 0 : pr.state === "open" ? 1 : 2;
      counts[index]++;
      repositories.set(repo, counts);
    }
  }

  for (const [repo, number] of coauthored) {
    if (seenPulls.has(repo.toLowerCase() + "#" + number)) continue;
    const counts = repositories.get(repo) ?? [0, 0, 0];
    counts[0]++;
    repositories.set(repo, counts);
  }

  return {
    version: 4,
    date: new Date().toISOString().slice(0, 10),
    repositories: Object.fromEntries(repositories),
    stars: await collectStars(),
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
