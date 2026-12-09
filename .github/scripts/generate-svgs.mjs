import fs from "node:fs";
import path from "node:path";

const USERNAME = process.env.GITHUB_USERNAME || "THEabhikmaitra";
const TOKEN = process.env.GITHUB_TOKEN;
const OUT_DIR = path.resolve(process.cwd(), "dist");

if (!TOKEN) {
  throw new Error("GITHUB_TOKEN is required");
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function fetchStats() {
  const query = `
    query($login: String!) {
      user(login: $login) {
        name
        login
        createdAt
        followers { totalCount }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
          totalCount
          nodes {
            name
            stargazerCount
            languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
        repositoriesContributedTo(first: 1, contributionTypes: [COMMIT, PULL_REQUEST, ISSUE]) {
          totalCount
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": "profile-svg-generator",
    },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });

  if (!res.ok) {
    throw new Error(`GraphQL HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors) {
    throw new Error(JSON.stringify(json.errors));
  }
  return json.data.user;
}

function renderHeroSvg(user) {
  const cc = user.contributionsCollection;
  const totalContrib = cc.contributionCalendar?.totalContributions || 0;
  const repoCount = user.repositories?.totalCount || 0;
  const memberSince = (user.createdAt || "2016").slice(0, 4);

  return `<svg width="860" height="196" viewBox="0 0 860 196" fill="none" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">
  <defs>
    <linearGradient id="heroBg" x1="0" y1="0" x2="860" y2="196" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B1120" />
      <stop offset="55%" stop-color="#111827" />
      <stop offset="100%" stop-color="#1E1B4B" />
    </linearGradient>
    <linearGradient id="accentLine" x1="0" y1="0" x2="460" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38BDF8" />
      <stop offset="55%" stop-color="#818CF8" />
      <stop offset="100%" stop-color="#34D399" />
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="859" height="195" rx="14" fill="url(#heroBg)" stroke="#334155" />
  <circle cx="810" cy="36" r="110" fill="#38BDF8" fill-opacity="0.06" />
  <circle cx="720" cy="170" r="85" fill="#818CF8" fill-opacity="0.07" />

  <!-- Top availability badge -->
  <g transform="translate(28, 24)">
    <rect x="0" y="0" width="292" height="24" rx="12" fill="#0F172A" stroke="#1E293B" />
    <circle cx="14" cy="12" r="4" fill="#34D399" />
    <text x="25" y="16" fill="#A7F3D0" font-size="11" font-weight="600">OPEN FOR GROWTH · PRODUCT · AI SEARCH ROLES</text>
  </g>

  <!-- Main identity -->
  <text x="28" y="84" fill="#F8FAFC" font-size="30" font-weight="800" letter-spacing="0.4">ABHIK MAITRA</text>
  <rect x="28" y="94" width="230" height="3" rx="1.5" fill="url(#accentLine)" />
  <text x="28" y="120" fill="#CBD5E1" font-size="14" font-weight="600">SEO · AEO · GEO · LLMO Architect | AI &amp; Product Growth Leader | Founder @ ZELMU</text>
  <text x="28" y="144" fill="#94A3B8" font-size="12">11+ Years · 300+ Web Builds · 14+ Android Apps · 2,000+ Investor / BD Network · India · UAE · UK · Europe · USA</text>

  <!-- Bottom tags -->
  <g transform="translate(28, 159)">
    <rect x="0" y="0" width="86" height="22" rx="6" fill="#1E293B" /><text x="43" y="15" fill="#7DD3FC" font-size="11" font-weight="600" text-anchor="middle">15x Traffic</text>
    <rect x="94" y="0" width="82" height="22" rx="6" fill="#1E293B" /><text x="135" y="15" fill="#6EE7B7" font-size="11" font-weight="600" text-anchor="middle">7x Leads</text>
    <rect x="184" y="0" width="110" height="22" rx="6" fill="#1E293B" /><text x="239" y="15" fill="#C4B5FD" font-size="11" font-weight="600" text-anchor="middle">26 Agentic Gates</text>
    <rect x="302" y="0" width="118" height="22" rx="6" fill="#1E293B" /><text x="361" y="15" fill="#FDE68A" font-size="11" font-weight="600" text-anchor="middle">MIT Open Source</text>
  </g>

  <!-- Right KPI card -->
  <g transform="translate(658, 24)">
    <rect x="0" y="0" width="174" height="148" rx="10" fill="#0F172A" fill-opacity="0.88" stroke="#334155" />
    <text x="16" y="25" fill="#38BDF8" font-size="11" font-weight="700" letter-spacing="0.8">LIVE TELEMETRY</text>
    <text x="16" y="54" fill="#94A3B8" font-size="11">Contributions (1y)</text>
    <text x="158" y="54" fill="#F8FAFC" font-size="14" font-weight="800" text-anchor="end">${escapeXml(String(totalContrib))}</text>
    <text x="16" y="82" fill="#94A3B8" font-size="11">Owned Repos</text>
    <text x="158" y="82" fill="#F8FAFC" font-size="14" font-weight="800" text-anchor="end">${escapeXml(String(repoCount))}</text>
    <text x="16" y="110" fill="#94A3B8" font-size="11">On GitHub Since</text>
    <text x="158" y="110" fill="#34D399" font-size="14" font-weight="800" text-anchor="end">${escapeXml(memberSince)}</text>
    <text x="16" y="135" fill="#64748B" font-size="10">Updated daily via GH Actions</text>
  </g>
</svg>`;
}

function computeRank(commits, prs, issues, stars) {
  const score = commits * 0.4 + prs * 2 + issues * 1.5 + stars * 3;
  if (score >= 800) return { label: "S", pct: 0.92 };
  if (score >= 400) return { label: "A+", pct: 0.85 };
  if (score >= 200) return { label: "A", pct: 0.78 };
  if (score >= 80) return { label: "B+", pct: 0.68 };
  return { label: "B", pct: 0.56 };
}

function renderStatsSvg(user) {
  const cc = user.contributionsCollection;
  const totalCommits =
    (cc.totalCommitContributions || 0) + (cc.restrictedContributionsCount || 0);
  const totalPrs = cc.totalPullRequestContributions || 0;
  const totalIssues = cc.totalIssueContributions || 0;
  const contributedTo = user.repositoriesContributedTo?.totalCount || 0;
  const totalStars = (user.repositories?.nodes || []).reduce(
    (s, r) => s + (r.stargazerCount || 0),
    0
  );

  const rank = computeRank(totalCommits, totalPrs, totalIssues, totalStars);
  const radius = 38;
  const circum = 2 * Math.PI * radius;
  const dashOffset = (circum * (1 - rank.pct)).toFixed(1);
  const displayName = escapeXml(user.name || user.login);

  const items = [
    ["Total Stars", totalStars, "#FBBF24"],
    ["Commits (1y)", totalCommits, "#38BDF8"],
    ["Total PRs", totalPrs, "#34D399"],
    ["Total Issues", totalIssues, "#A78BFA"],
    ["Contributed to", contributedTo, "#FB7185"],
  ];

  const rowsXml = items
    .map(
      ([label, val, dot], i) => `
      <g transform="translate(24, ${56 + i * 24})">
        <circle cx="5" cy="-4" r="3.5" fill="${dot}" />
        <text x="16" y="0" fill="#A9B1D6" font-size="13" font-weight="600">${escapeXml(label)}:</text>
        <text x="215" y="0" fill="#C0CAF5" font-size="13" font-weight="700" text-anchor="end">${escapeXml(String(val))}</text>
      </g>`
    )
    .join("");

  return `<svg width="450" height="190" viewBox="0 0 450 190" fill="none" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">
  <rect x="0.5" y="0.5" width="449" height="189" rx="10" fill="#1A1B27" stroke="#30364D" />
  <text x="24" y="32" fill="#70A5FD" font-size="16" font-weight="700">${displayName}'s GitHub Stats</text>
  ${rowsXml}
  <g transform="translate(362, 102)">
    <circle cx="0" cy="0" r="${radius}" stroke="#292E42" stroke-width="6" fill="none" />
    <circle cx="0" cy="0" r="${radius}" stroke="#70A5FD" stroke-width="6" stroke-linecap="round" fill="none"
      stroke-dasharray="${circum.toFixed(1)}" stroke-dashoffset="${dashOffset}" transform="rotate(-90)" />
    <text x="0" y="7" fill="#C0CAF5" font-size="22" font-weight="800" text-anchor="middle">${rank.label}</text>
  </g>
</svg>`;
}

function renderTopLangsSvg(user) {
  const totals = new Map();
  for (const repo of user.repositories?.nodes || []) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      const cur = totals.get(name) || { size: 0, color: edge.node.color || "#38BDF8" };
      cur.size += edge.size || 0;
      totals.set(name, cur);
    }
  }

  const sorted = [...totals.entries()]
    .sort((a, b) => b[1].size - a[1].size)
    .slice(0, 6);
  const grandTotal = sorted.reduce((s, [, v]) => s + v.size, 0) || 1;

  let curX = 0;
  const barWidth = 382;
  const segments = sorted
    .map(([, info]) => {
      const w = Math.max(2, (info.size / grandTotal) * barWidth);
      const rect = `<rect x="${curX.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="8" fill="${escapeXml(info.color)}" />`;
      curX += w;
      return rect;
    })
    .join("");

  const legend = sorted
    .map(([name, info], idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 24 + col * 200;
      const y = 84 + row * 24;
      const pct = ((info.size / grandTotal) * 100).toFixed(1);
      return `
      <g transform="translate(${x}, ${y})">
        <circle cx="5" cy="-4" r="4" fill="${escapeXml(info.color)}" />
        <text x="15" y="0" fill="#C0CAF5" font-size="12" font-weight="600">${escapeXml(name)}</text>
        <text x="176" y="0" fill="#A9B1D6" font-size="12" text-anchor="end">${pct}%</text>
      </g>`;
    })
    .join("");

  return `<svg width="430" height="160" viewBox="0 0 430 160" fill="none" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">
  <rect x="0.5" y="0.5" width="429" height="159" rx="10" fill="#1A1B27" stroke="#30364D" />
  <text x="24" y="32" fill="#70A5FD" font-size="15" font-weight="700">Most Used Languages</text>
  <clipPath id="barClip"><rect x="0" y="0" width="${barWidth}" height="8" rx="4" /></clipPath>
  <g transform="translate(24, 48)" clip-path="url(#barClip)">
    ${segments}
  </g>
  ${legend}
</svg>`;
}

function buildSmoothPath(pts) {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const mx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${mx} ${p0.y.toFixed(1)}, ${mx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function renderActivityGraphSvg(user) {
  const days = (user.contributionsCollection?.contributionCalendar?.weeks || [])
    .flatMap((w) => w.contributionDays || [])
    .slice(-31);

  const w = 860;
  const h = 230;
  const padL = 46;
  const padR = 24;
  const padT = 46;
  const padB = 34;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;
  const maxVal = Math.max(4, ...days.map((d) => d.contributionCount || 0));

  const pts = days.map((d, i) => {
    const x = padL + (i / Math.max(1, days.length - 1)) * chartW;
    const y = padT + chartH - ((d.contributionCount || 0) / maxVal) * chartH;
    return { x, y, count: d.contributionCount || 0, date: d.date };
  });

  const linePath = buildSmoothPath(pts);
  const areaPath =
    pts.length > 0
      ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + chartH).toFixed(1)} Z`
      : "";

  const yTicks = [0, Math.round(maxVal / 2), maxVal].map((v) => {
    const y = padT + chartH - (v / maxVal) * chartH;
    return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#292E42" stroke-dasharray="3 3" />
      <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" fill="#787C99" font-size="11" text-anchor="end">${v}</text>`;
  });

  const xLabels = pts
    .filter((_, i) => i === 0 || i % 6 === 0 || i === pts.length - 1)
    .map(
      (p) =>
        `<text x="${p.x.toFixed(1)}" y="${h - 10}" fill="#787C99" font-size="10" text-anchor="middle">${escapeXml(p.date.slice(5))}</text>`
    );

  const dots = pts.map(
    (p) =>
      `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="#38BDF8" stroke="#1A1B27" stroke-width="1.5" />`
  );

  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Helvetica, Arial, sans-serif">
  <defs>
    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.0" />
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="10" fill="#1A1B27" stroke="#30364D" />
  <text x="24" y="28" fill="#70A5FD" font-size="15" font-weight="700">${escapeXml(USERNAME)}'s Contribution Graph (Last 31 Days)</text>
  ${yTicks.join("")}
  ${areaPath ? `<path d="${areaPath}" fill="url(#areaGrad)" />` : ""}
  ${linePath ? `<path d="${linePath}" stroke="#38BDF8" stroke-width="2.5" fill="none" />` : ""}
  ${dots.join("")}
  ${xLabels.join("")}
</svg>`;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const user = await fetchStats();
  fs.writeFileSync(path.join(OUT_DIR, "hero.svg"), renderHeroSvg(user), "utf8");
  fs.writeFileSync(path.join(OUT_DIR, "stats.svg"), renderStatsSvg(user), "utf8");
  fs.writeFileSync(path.join(OUT_DIR, "top-langs.svg"), renderTopLangsSvg(user), "utf8");
  fs.writeFileSync(path.join(OUT_DIR, "activity-graph.svg"), renderActivityGraphSvg(user), "utf8");
  console.log("Generated hero.svg, stats.svg, top-langs.svg, activity-graph.svg");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
