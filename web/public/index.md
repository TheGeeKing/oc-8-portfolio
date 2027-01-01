---
title: Marc-Antoine Mouttet | Developpeur Full-Stack & DevOps
description: Developpeur full-stack et DevOps a Montpellier. Je partage mes projets autour de React, Next.js, TypeScript, Python, Docker et DevOps.
---

# Marc-Antoine Mouttet

Developpeur full-stack et DevOps. Je concois et developpe des applications web avec une attention particuliere portee a la maintenabilite, a l'experience utilisateur et a l'infrastructure.

Je travaille principalement avec React, Next.js, TypeScript et Node.js, du frontend au backend, en passant par le deploiement et l'administration de services. En parallele de mes etudes, je developpe et heberge mes propres projets autour du self-hosting, du DevOps et des architectures web modernes.

## Competences

- TypeScript: maitrise
- Python: maitrise
- React: maitrise
- Next.js: maitrise
- Docker: maitrise
- Tailwind CSS: application

Voir le detail des competences: [/skills](/skills)

## Contributions open source

Les résultats ci-dessous proviennent des benchmarks documentés dans mes pull requests. Ils comparent le code avant et après modification dans les conditions indiquées ; ce ne sont pas des gains universels garantis en production.

### CrowdSec

[Moteur collaboratif de détection et de prévention d'intrusions](https://github.com/crowdsecurity/crowdsec/pulls?q=is%3Apr+author%3ATheGeeKing). Optimisation du moteur de recherche et de la maintenance des données SQLite, PostgreSQL et MySQL.

- [Recherche de décisions par IP, PR #4955](https://github.com/crowdsecurity/crowdsec/pull/4955), fusionnée : sur SQLite, 1,57 million de décisions générées dont 200 000 actives, 8 clients. Temps CPU par recherche de 46,9 à 0,6 ms (−99 %), latence médiane de 45,8 à 1 ms (−98 %), débit de 169 à 6 194 recherches/s. L'index existant est utilisé en énumérant les débuts de réseaux susceptibles de contenir l'IP.
- [Collecte des métriques Prometheus, PR #4954](https://github.com/crowdsecurity/crowdsec/pull/4954), fusionnée : 0,67 à 0,16 s (−75 %), médiane de six mesures sur une copie de la même base SQLite. Index composite sur la décision associée à une alerte et son origine ; migration du schéma incluse.
- [Nettoyage périodique des alertes, PR #4956](https://github.com/crowdsecurity/crowdsec/pull/4956), fusionnée : 1 141 à 109 ms de temps CPU (−90 %) pendant deux nettoyages sans suppression, sur SQLite avec 50 000 alertes et 300 000 événements. Lors du nettoyage effectif, 828 à 375 ms. Recherche du dernier ID et accès indexé aux éléments orphelins.
- [Pagination des alertes, PR #4958](https://github.com/crowdsecurity/crowdsec/pull/4958), fusionnée : sur SQLite avec 20 000 alertes générées, la liste complète passe de 27,5 à 5,5 s (5× plus rapide). Pagination par identifiant au lieu d'OFFSET ; requêtes adaptées à PostgreSQL. Certaines recherches très sélectives sous PostgreSQL peuvent être plus lentes, comme documenté dans la PR.
- [Recherche d'alertes par IP, PR #4957](https://github.com/crowdsecurity/crowdsec/pull/4957), fusionnée : sur SQLite, 50 000 alertes générées, récupération d'une alerte de 467 à 1 ms et de 5 000 alertes de 500 à 51 ms. Cette optimisation complète celle de la recherche de décisions par IP ; elle n'est pas comptée comme un gain indépendant sur la carte.

### Hydranos

[Client BitTorrent auto-hébergé en Rust](https://github.com/Kheopsian/Hydranos/pulls?q=is%3Apr+author%3ATheGeeKing). PR fusionnées :

- [PR #142](https://github.com/Kheopsian/Hydranos/pull/142) : tâches d'annonce lancées à la demande au lieu de milliers de workers permanents. Sur un jeu local de 100 torrents, mémoire allouée jemalloc de 68,9 à 12,8 Mio (−81 %) et mémoire active hors cache de fichiers inactif de 83,4 à 26,4 Mio (−68 %).
- [PR #301](https://github.com/Kheopsian/Hydranos/pull/301) : réduction des copies et du coût du chiffrement en upload. CPU de 6,0 à 3,7 s/Go avec 4 pairs rapides (−38 %), et de 5,0 à 3,1 s/Go avec 32 pairs limités ; torrent en cache, Docker, réseau loopback.
- [PR #299](https://github.com/Kheopsian/Hydranos/pull/299) : sérialisation directe des lignes de torrents. Sur 20 000 torrents, la liste limitée à 10 entrées passe de 764 à 153 ms CPU (−80 %) et la liste complète de 719 à 225 ms (−69 %).
- [PR #300](https://github.com/Kheopsian/Hydranos/pull/300) : ouverture des connexions chiffrées, jusqu'à −71 % CPU par connexion (torrent en pause) et −64 % en seeding. Test Docker avec 20 000 torrents et 500 connexions/s.

### CrowdSec Web UI

[Interface web de gestion de CrowdSec](https://github.com/TheDuffman85/crowdsec-web-ui/pulls?q=is%3Apr+author%3ATheGeeKing).

- [PR #609](https://github.com/TheDuffman85/crowdsec-web-ui/pull/609), fusionnée : test Docker de 300 000 alertes et 300 000 décisions, mémoire PSS cumulée du conteneur au repos de 3 263 à 1 129 Mo (−65 %), au pic de 3 514 à 1 907 Mo (−46 %). Premier tableau de bord filtré après synchronisation, de 57 à 11,3 s (−80 %). Optimisation des processus auxiliaires, du cache SQLite, des données du tableau de bord et de l'import initial.
- Autres PR fusionnées : correction de plantages, fiabilité des notifications, requêtes concurrentes du tableau de bord et résilience de la synchronisation.

### CrowdSec Firewall Bouncer

[Composant qui applique les décisions CrowdSec au pare-feu](https://github.com/crowdsecurity/cs-firewall-bouncer/pulls?q=is%3Apr+author%3ATheGeeKing). Mesures sur des PR ouvertes :

- [PR #532](https://github.com/crowdsecurity/cs-firewall-bouncer/pull/532) : lecture des listes nftables jusqu'à 6,6× plus rapide sur 200 000 éléments avec expiration, sous WSL2, grâce à l'augmentation du tampon de réception netlink.
- [PR #531](https://github.com/crowdsecurity/cs-firewall-bouncer/pull/531) : comptage des IP bloquées, de 93 à 8,6 s de CPU (−91 %) et de 4,7 à 0,5 Go d'allocations mémoire cumulées (−89 %) ; évite de relire la totalité des ensembles à chaque collecte de métriques.

### OwnTracks

Solution auto-hébergée de suivi des déplacements. Contributions sur [Android](https://github.com/owntracks/android/pulls?q=is%3Apr+author%3ATheGeeKing), [Recorder](https://github.com/owntracks/recorder/pulls?q=is%3Apr+author%3ATheGeeKing) et [Frontend](https://github.com/owntracks/frontend/pulls?q=is%3Apr+author%3ATheGeeKing).

- [−93 % de temps de chargement de l'historique](https://github.com/owntracks/recorder/pull/600), PR ouverte sur Recorder : de 125 à 8,5 s sur 205 685 positions générées sans `tzname`.
- [−99,8 % de temps de blocage à l'affichage des positions](https://github.com/owntracks/frontend/pull/176), PR fermée sans fusion sur Frontend : de 25 s cumulées à moins de 0,05 s pour 30 543 positions sous Chromium.

### Autres contributions fusionnées

- [Spicetify CLI](https://github.com/spicetify/cli/pulls?q=is%3Apr+author%3ATheGeeKing) : mises à jour de la correspondance des classes CSS de Spotify, compatibilité des thèmes et des extensions, configuration et intégration du marketplace. [PR #1046](https://github.com/spicetify/cli/pull/1046) : remappage de 183 classes CSS et fusion manuelle confirmée par le mainteneur.
- [PronotePy](https://github.com/bain3/pronotepy/pulls?q=is%3Apr+author%3ATheGeeKing) : typage, refactorisation et améliorations de l'API Python.
- [RSSHub](https://github.com/DIYgod/RSSHub/pulls?q=is%3Apr+author%3ATheGeeKing).

## Projets personnels

- [RustTask](https://github.com/TheGeeKing/RustTask) — gestionnaire de tâches Windows natif, écrit en Rust avec Win32, conçu pour s’ouvrir instantanément.
- [RustSniffer](https://github.com/TheGeeKing/RustSniffer) — visualiseur multiplateforme de l’espace disque en Rust. Jusqu’à 3,4× plus rapide que WinDirStat et 29× plus rapide que SpaceSniffer.
- [Hearth](https://github.com/TheGeeKing/hearth) — client de messagerie Matrix pour Windows, Linux et Android, avec chiffrement de bout en bout, appels audio et vidéo, GIFs, stickers et emojis personnalisés.
- [ScamGuard](https://github.com/TheGeeKing/ScamGuard) — bot Discord auto-hébergé qui repère les arnaques en analysant les messages, l’activité des comptes et les empreintes perceptuelles des images.
- [Projet L2](https://projet-l2.home.mma.dev): site avec 3 jeux de cartes en ligne, realise en plusieurs phases de rush de 4 jours.
- Tam mais en mieux: application mobile pour voir les horaires des transports en commun de Montpellier.
- [New York City Bikes](https://nyc-bike-stats.mma.dev): optimisation de performance avec une base de donnees de plus de 25 millions de lignes.
- Control My Spotify: site pour que n'importe qui puisse ajouter des morceaux a ma queue Spotify.
- [TinyCRUD](https://tinycrud.dev): alternative a crudcrud.com pour disposer rapidement d'une API REST de prototypage.
- No Thank You: retro-ingenierie sur une application mobile trop lente au demarrage afin de developper mon propre frontend.
- [Manhunt Plus](https://github.com/TheGeeKing/manhunt-plus): fork d'un plugin Minecraft ameliore.
- [Bun Chat](https://chat.mma.dev): chat en temps reel avec Bun et Socket.IO.
- [Shell](https://shell.mma.dev): environnement containerise pour executer des commandes shell en ligne.
- [EDF Tempo Bot](https://t.me/tempo_edf_week): bot qui notifie les previsions EDF Tempo.
- [umontpellier-ical-api](https://github.com/TheGeeKing/umontpellier-ical-api): API indexant l'emploi du temps de l'Universite de Montpellier.
- [TautulliPython2Trakt](https://github.com/TheGeeKing/TautulliPython2Trakt): script de synchronisation Tautulli vers Trakt.tv.
- [Help meeee](https://old.mma.dev/help_me/): projet pour ameliorer la qualite d'enseignement des eleves.
- [File-Encrypter](https://github.com/TheGeeKing/File-Encrypter): outil pour dechiffrer, modifier et chiffrer un fichier.
- [Global-Goals-Grinder](https://github.com/TheGeeKing/Global-Goals-Grinder): automatisation de visionnage de publicites pour faire des donations aux Global Goals.
- [Discord-RPC-Maker](https://github.com/TheGeeKing/Discord-RPC-Maker): interface de personnalisation d'activite Discord.
- [Minecraft-Server-Maker](https://github.com/TheGeeKing/Minecraft-Server-Maker): interface pour creer un serveur Minecraft.
- [Lock-pressed-keys](https://github.com/TheGeeKing/Lock-pressed-keys): outil pour verrouiller des touches en position enfoncee.

## Projets OpenClassrooms

- [Bookie](https://github.com/TheGeeKing/oc-2-bookie): page d'accueil d'une agence de voyage.
- [Portfolio - Sophie Bluel](https://github.com/TheGeeKing/oc-3-architecte): page web dynamique.
- [Photographe - Nina Carducci](https://github.com/TheGeeKing/oc-4-photographe): debug et optimisation d'un site de photographe.
- [Kasa](https://github.com/TheGeeKing/oc-5-immobilier): application web de location immobiliere.
- [Mon Vieux Grimoire](https://github.com/TheGeeKing/oc-6-livres): back-end d'un site de notation de livres.

## Liens

- [GitHub](https://github.com/TheGeeKing)
- [LinkedIn](https://www.linkedin.com/in/mma--/)
- [CV](/CV_MOUTTET_Marc-Antoine.pdf)

```json
{
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "url": "https://mma.dev",
  "name": "Marc-Antoine Mouttet | Developpeur Full-Stack & DevOps",
  "description": "Developpeur full-stack et DevOps a Montpellier. Je partage mes projets autour de React, Next.js, TypeScript, Python, Docker et DevOps.",
  "inLanguage": "fr-FR",
  "mainEntity": {
    "@type": "Person",
    "name": "Marc-Antoine Mouttet",
    "url": "https://mma.dev",
    "jobTitle": "Developpeur Full-Stack & DevOps",
    "sameAs": [
      "https://github.com/TheGeeKing",
      "https://www.linkedin.com/in/mma--/"
    ]
  }
}
```
