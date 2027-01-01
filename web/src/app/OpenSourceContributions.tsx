import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { Card } from "@/components/Card";
import { Section } from "@/components/Section";
import fallback from "./contributions.snapshot.json";

const count = z.number().int().nonnegative();
const snapshotSchema = z.object({
  version: z.literal(4),
  date: z.iso.date(),
  repositories: z.record(z.string(), z.tuple([count, count, count])),
  stars: z.record(z.string(), count).optional(),
});

function getSnapshot() {
  try {
    const cache = readFileSync(
      join(process.cwd(), ".next/cache/contributions.json"),
      "utf8",
    );
    const snapshot = snapshotSchema.parse(JSON.parse(cache));
    return snapshot.date >= fallback.date
      ? snapshot
      : snapshotSchema.parse(fallback);
  } catch {
    return snapshotSchema.parse(fallback);
  }
}

const cards = [
  {
    id: "crowdsec",
    name: "CrowdSec",
    repos: ["crowdsecurity/crowdsec"],
    description:
      "Moteur collaboratif de détection et de prévention d’intrusions.",
    benchmarks: [
      {
        // PR #4955: recherche IP seule sur SQLite, de 33-35 ms a 0,1 ms.
        value: "−99 %",
        label: "de temps de recherche par IP",
      },
      {
        // PR #4954 : collecte de 0,67 à 0,16 s sur SQLite avec 1,57 million de décisions.
        value: "−75 %",
        label: "de temps de collecte des métriques",
      },
      {
        // PR #4958 : liste de 20 000 alertes générées sur SQLite, de 27,5 à 5,5 s.
        value: "5×",
        label: "plus rapide pour lister toutes les alertes",
      },
    ],
  },
  {
    id: "hydranos",
    name: "Hydranos",
    repos: ["Kheopsian/Hydranos"],
    description: "Client BitTorrent auto-hébergé en Rust.",
    benchmarks: [
      {
        // PR #142 : de 68,9 à 12,8 Mio de mémoire allouée.
        value: "−81 %",
        label: "de mémoire allouée",
      },
      {
        // PR #142: jeu de test local sur 100 torrents, hors cache inactif.
        value: "−68 %",
        label: "de RAM utilisée",
      },
      {
        // PR #301: secondes CPU par Go, en local avec 4 et 32 pairs.
        value: "−38 %",
        label: "de CPU en upload chiffré",
      },
      {
        // PR #299 : de 764 à 153 ms de CPU pour une liste limitée à 10 entrées sur 20 000 torrents.
        value: "Jusqu’à −80 %",
        label: "de CPU sur la liste des torrents",
      },
      {
        // PR #300 : −71 % en pause et −64 % en seeding.
        value: "Jusqu’à −71 %",
        label: "de CPU à l’ouverture des connexions chiffrées",
      },
    ],
  },
  {
    id: "crowdsec-web-ui",
    name: "CrowdSec Web UI",
    repos: ["TheDuffman85/crowdsec-web-ui"],
    description:
      "Interface web pour piloter CrowdSec, visualiser les alertes et les décisions et gérer les notifications.",
    scope:
      "Optimisations du tableau de bord, correctifs de plantages et de notifications.",
    benchmarks: [
      // PR #609: même test de charge pour les trois mesures.
      {
        value: "−65 %",
        label: "de mémoire au repos",
      },
      {
        value: "−46 %",
        label: "de mémoire au pic",
      },
      {
        value: "−80 %",
        label: "de temps au premier chargement du tableau de bord filtré",
      },
    ],
  },
  {
    id: "crowdsec-firewall-bouncer",
    name: "CrowdSec Firewall Bouncer",
    repos: ["crowdsecurity/cs-firewall-bouncer"],
    description: "Composant qui applique les décisions CrowdSec au pare-feu.",
    benchmarks: [
      {
        // PR #532: lecture de 200 000 éléments avec expiration sous WSL2.
        value: "Jusqu’à 6,6×",
        label: "plus rapide pour lire les listes nftables",
      },
      {
        // PR #531 : de 93 à 8,6 s de CPU.
        value: "−91 %",
        label: "de CPU pour le comptage des IP bloquées",
      },
      {
        // PR #531 : de 4,7 à 0,5 Go d’allocations cumulées.
        value: "−89 %",
        label: "d’allocations mémoire pour le comptage des IP bloquées",
      },
    ],
  },
  {
    id: "owntracks-android",
    name: "OwnTracks",
    repos: ["owntracks/android", "owntracks/recorder", "owntracks/frontend"],
    description:
      "Solution auto-hébergée de géolocalisation personnelle et de suivi des déplacements.",
    scope: "Optimisations du GPS, de la batterie, du stockage et de la carte.",
    benchmarks: [
      {
        // owntracks/recorder #600 (ouverte) : 125 à 8,5 s sur 205 685 positions générées sans tzname.
        value: "−93 %",
        label: "de temps de chargement de l’historique",
      },
      {
        // owntracks/frontend #176 (fermée sans fusion) : blocage cumulé de 25 s à moins de 0,05 s pour 30 543 positions sous Chromium.
        value: "−99,8 %",
        label: "de temps de blocage à l’affichage des positions",
      },
    ],
  },
] satisfies Contribution[];

type Contribution = {
  id: string;
  name: string;
  repos: [string, ...string[]];
  description: string;
  scope?: string;
  benchmarks: {
    value: string;
    label: string;
  }[];
};

const otherContributions = [
  { name: "Spicetify CLI", repo: "spicetify/cli" },
  { name: "pronotepy", repo: "bain3/pronotepy" },
  { name: "RSSHub", repo: "DIYgod/RSSHub" },
];

const linkStyle =
  "rounded-sm font-semibold text-[#d7c3f2] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b995e5]";

function pullsUrl(repo: string) {
  return `https://github.com/${repo}/pulls?q=is%3Apr+author%3ATheGeeKing`;
}

type Counts = [number, number, number];

function sumCounts(counts: Counts[]): Counts {
  return counts.reduce(
    ([merged, open, closed], entry) => [
      merged + entry[0],
      open + entry[1],
      closed + entry[2],
    ],
    [0, 0, 0],
  );
}

const compactStars = new Intl.NumberFormat("fr-FR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function RepositoryStars({
  value,
  multiple = false,
}: {
  value?: number;
  multiple?: boolean;
}) {
  if (value === undefined) return null;
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-white/60"
      title={
        value.toLocaleString("fr-FR") +
        " étoiles GitHub" +
        (multiple ? " (total des dépôts)" : "")
      }
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5 shrink-0"
      >
        <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
      </svg>
      {compactStars.format(value)}
    </span>
  );
}

function ContributionCard({
  card,
  counts: [merged, open],
  stars,
}: {
  card: Contribution;
  counts: Counts;
  stars?: number;
}) {
  return (
    <article id={card.id} className="project-card scroll-mt-8">
      <Card className="p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-2xl font-semibold tracking-[-0.025em]">
              {card.name}
            </h3>
            <RepositoryStars value={stars} multiple={card.repos.length > 1} />
          </div>
          <p className="leading-6 text-white/70">{card.description}</p>
          <p className="text-sm text-white/65">
            {merged} PR fusionnée{merged > 1 ? "s" : ""} · {open} ouverte
            {open > 1 ? "s" : ""}
          </p>
        </div>
        <ul className="space-y-1">
          {card.benchmarks.map((benchmark) => (
            <li key={benchmark.label} className="leading-7">
              <strong className="text-xl whitespace-nowrap">
                {benchmark.value}
              </strong>{" "}
              {benchmark.label}
            </li>
          ))}
        </ul>
        {card.scope && (
          <p className="text-sm leading-6 text-white/65">{card.scope}</p>
        )}
        <div className="mt-auto text-sm">
          {card.repos.length === 1 ? (
            <a
              aria-label={`Voir mes PR sur ${card.name}`}
              className={linkStyle}
              href={pullsUrl(card.repos[0])}
              data-umami-event="link-click"
              data-umami-event-link={card.name}
            >
              Voir mes PR ↗
            </a>
          ) : (
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              <span className="text-white/70">Mes PR</span>
              {card.repos.map((repo) => {
                const name = repo.slice(repo.indexOf("/") + 1);
                const label = name.charAt(0).toUpperCase() + name.slice(1);
                return (
                  <a
                    key={repo}
                    aria-label={`Voir mes PR sur ${card.name} ${label}`}
                    className={linkStyle}
                    href={pullsUrl(repo)}
                    data-umami-event="link-click"
                    data-umami-event-link={repo}
                  >
                    {label} ↗
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </article>
  );
}

export function OpenSourceContributions() {
  const { date, repositories, stars } = getSnapshot();
  const starsByRepo = new Map(
    Object.entries({ ...fallback.stars, ...stars }).map(([repo, value]) => [
      repo.toLowerCase(),
      value,
    ]),
  );
  const starsForRepos = (repos: string[]) => {
    const values = repos.map((repo) => starsByRepo.get(repo.toLowerCase()));
    if (values.some((value) => value === undefined)) return undefined;
    return values.reduce<number>((total, value) => total + (value ?? 0), 0);
  };
  const countsByRepo = new Map(
    Object.entries(repositories).map(([repo, counts]) => [
      repo.toLowerCase(),
      counts,
    ]),
  );
  const [merged, open, closed] = sumCounts(Array.from(countsByRepo.values()));
  const contributions = cards.map((card) => ({
    card,
    stars: starsForRepos(card.repos),
    counts: sumCounts(
      card.repos.map(
        (repo) => countsByRepo.get(repo.toLowerCase()) ?? [0, 0, 0],
      ),
    ),
  }));
  const formattedDate = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(date));

  return (
    <section aria-labelledby="contributions-title" id="contributions">
      <Section title="Contributions open source" id="contributions-title" />
      <p className="mt-4 text-lg font-semibold">
        {merged} PR fusionnées · {open} ouvertes · {countsByRepo.size} projets
        open source
      </p>
      <p className="mt-1 mb-5 text-sm leading-6 text-white/65">
        {merged + open + closed} PR au total. Relevé du{" "}
        <time dateTime={date}>{formattedDate}</time>.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {contributions.slice(0, 2).map(({ card, counts, stars }) => (
          <ContributionCard
            key={card.id}
            card={card}
            counts={counts}
            stars={stars}
          />
        ))}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {contributions.slice(2).map(({ card, counts, stars }) => (
          <ContributionCard
            key={card.id}
            card={card}
            counts={counts}
            stars={stars}
          />
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <p className="text-white/65">Autres contributions fusionnées</p>
        {otherContributions.map(({ name, repo }) => (
          <span key={repo} className="inline-flex items-center gap-2">
            <a className={linkStyle} href={pullsUrl(repo)}>
              {name} ({countsByRepo.get(repo.toLowerCase())?.[0] ?? 0}) ↗
            </a>
            <RepositoryStars value={starsByRepo.get(repo.toLowerCase())} />
          </span>
        ))}
      </div>
    </section>
  );
}
