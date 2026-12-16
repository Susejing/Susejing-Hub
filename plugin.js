// Video/Mangas portadas AniList + packs Temas Susejing.

const BANNER =
  "https://raw.githubusercontent.com/Susejing/Susejing-Hub/main/banner.jpg";

const CATALOG = [
  { repo: "Susejing/AniJing", id: "anijing", name: "AniJing", category: "video" },
  { repo: "Susejing/DoramasJing", id: "doramasjing", name: "DoramasJing", category: "video" },
  { repo: "Susejing/Bilibili", id: "bilibili", name: "Bilibili", category: "video" },
  { repo: "Susejing/Xjing", id: "xjing", name: "Xjing", category: "video" },
  { repo: "Susejing/Tubekino", id: "tubekino", name: "Tubekino", category: "video" },
  { repo: "Susejing/Loop", id: "loop", name: "Loop", category: "video" },
  { repo: "Susejing/Facetrack", id: "facetrack", name: "FaceTrack", category: "video" },
  { repo: "Susejing/Susejing-Gallery", id: "susejing-gallery", name: "Gallery", category: "image" },
  { repo: "Susejing/Susejing-Themes", id: "susejing-themes", name: "Themes", category: "image" },
  { repo: "Susejing/kino-mangatrack", id: "mangatrack", name: "MangaTrack", category: "manga" },
  { repo: "Susejing/kino-anitrack", id: "anitrack", name: "AniTrack", category: "track" },
  { repo: "Susejing/kino-flixtrack", id: "flixtrack", name: "FlixTrack", category: "track" },
  { repo: "Susejing/kino-anifeed", id: "anifeed", name: "AniFeed", category: "track" },
];

const ANIJING = "Susejing/AniJing";
const MANGATRACK = "Susejing/kino-mangatrack";
const GALLERY = "Susejing/Susejing-Gallery";

const THEME_PACKS = [
  {
    id: "bg",
    repo: "Susejing/Susejing-Themes-BG",
    name: "Fondos",
    nameEn: "Backgrounds",
    blurb: "Ninja, NTE, Campo Dorado, Atardecer, Princesa, ZZZ",
    blurbEn: "Ninja, NTE, Golden Field, Sunset, Princess, ZZZ",
    preview: "https://raw.githubusercontent.com/Susejing/Susejing-Themes-BG/main/ninja-night.webp",
  },
  {
    id: "zzz",
    repo: "Susejing/Susejing-Themes-ZZZ",
    name: "ZZZ",
    nameEn: "ZZZ",
    blurb: "Jane, Nicole, Miyabi, Anby, Soukaku, Victoria…",
    blurbEn: "Jane, Nicole, Miyabi, Anby, Soukaku, Victoria…",
    preview: "https://raw.githubusercontent.com/Susejing/Susejing-Themes-ZZZ/main/jane-doe.webp",
  },
  {
    id: "zzz2",
    repo: "Susejing/Susejing-Themes-ZZZ-2",
    name: "ZZZ 2",
    nameEn: "ZZZ 2",
    blurb: "Gentle House, Belle, Bangboo, New Eridu…",
    blurbEn: "Gentle House, Belle, Bangboo, New Eridu…",
    preview: "https://raw.githubusercontent.com/Susejing/Susejing-Themes-ZZZ-2/main/gentle-house.webp",
  },
  {
    id: "dal",
    repo: "Susejing/Susejing-Themes-DAL",
    name: "Date A Live",
    nameEn: "Date A Live",
    blurb: "Kurumi, Miku y Majikoi",
    blurbEn: "Kurumi, Miku and Majikoi",
    preview: "https://raw.githubusercontent.com/Susejing/Susejing-Themes-DAL/main/kurumi-city.webp",
  },
  {
    id: "brand",
    repo: "Susejing/Susejing-Themes",
    name: "Marca Susejing",
    nameEn: "Susejing Brand",
    blurb: "Temas de marca (colores Susejing)",
    blurbEn: "Brand themes (Susejing colors)",
    preview: "https://raw.githubusercontent.com/Susejing/Susejing-Themes-BG/main/ninja-night.webp",
  },
];

function isEsLang() {
  try {
    return String(kino.lang || "es").toLowerCase().startsWith("es");
  } catch (_) {
    return true;
  }
}

function isInstalled(installed, repo) {
  if (!installed || typeof installed !== "object") return false;
  if (installed[repo] === true) return true;
  const short = repo.split("/").pop() || "";
  for (const k of Object.keys(installed)) {
    if (installed[k] !== true) continue;
    if (k === repo || k === short) return true;
    if (String(k).toLowerCase() === repo.toLowerCase()) return true;
  }
  return false;
}

function openPlugin(repo, installed) {
  if (isInstalled(installed, repo)) {
    return { go: { plugin: { repo: repo } } };
  }
  return { go: { installPlugin: { repo: repo } } };
}

function iconUrl(repo) {
  return "https://raw.githubusercontent.com/" + repo + "/HEAD/icon.png";
}

async function fetchAniList(type, perPage) {
  const query =
    "query ($type: MediaType, $perPage: Int) { Page(page: 1, perPage: $perPage) { media(type: $type, sort: TRENDING_DESC) { id title { romaji english } coverImage { large } } } }";
  try {
    const r = await kino.fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: query,
        variables: { type: type, perPage: perPage || 12 },
      }),
      timeoutMs: 10000,
    });
    if (!r || !r.ok || !r.body) return [];
    const data = typeof r.body === "string" ? JSON.parse(r.body) : r.body;
    const list =
      data &&
      data.data &&
      data.data.Page &&
      Array.isArray(data.data.Page.media)
        ? data.data.Page.media
        : [];
    return list
      .filter(function (m) {
        return m && m.coverImage && m.coverImage.large;
      })
      .map(function (m) {
        const t =
          (m.title && (m.title.english || m.title.romaji)) || "#" + m.id;
        return {
          id: String(m.id),
          title: t,
          image: m.coverImage.large,
        };
      });
  } catch (_) {
    return [];
  }
}

function pluginTile(p, installed, isEs) {
  const on = isInstalled(installed, p.repo);
  return {
    type: "Card",
    key: "card_" + p.id,
    variant: "plain",
    flush: true,
    onTap: openPlugin(p.repo, installed),
    children: [
      {
        type: "Column",
        key: "tile_" + p.id,
        gap: 4,
        crossAxisAlignment: "center",
        children: [
          {
            type: "Stack",
            key: "stack_" + p.id,
            w: 88,
            h: 88,
            children: [
              {
                type: "Image",
                key: "icon_" + p.id,
                url: iconUrl(p.repo),
                w: 88,
                h: 88,
                radius: "large",
                fit: "cover",
                ...(on ? {} : { opacity: 0.55 }),
                fallback: {
                  type: "Stack",
                  background: "surfaceVariant",
                  children: [
                    {
                      type: "Text",
                      text: (p.name || "?")[0],
                      style: "h2",
                      textAlign: "center",
                    },
                  ],
                },
              },
            ],
          },
          {
            type: "Text",
            key: "name_" + p.id,
            text: p.name,
            style: "caption",
            textAlign: "center",
            maxLines: 1,
            ...(on ? {} : { color: "muted" }),
          },
          {
            type: "Text",
            key: "st_" + p.id,
            text: on ? (isEs ? "Listo" : "Ready") : isEs ? "Falta" : "Missing",
            style: "caption",
            textAlign: "center",
            color: on ? "primary" : "muted",
            maxLines: 1,
          },
        ],
      },
    ],
  };
}

function sectionGrid(key, titleEs, titleEn, plugins, installed, isEs) {
  if (!plugins.length) return null;
  const tiles = plugins.map(function (p) {
    return pluginTile(p, installed, isEs);
  });
  return {
    type: "Column",
    key: "sec_" + key,
    gap: 10,
    children: [
      {
        type: "Text",
        text: isEs ? titleEs : titleEn,
        style: "h3",
      },
      {
        type: "GridView",
        key: "grid_" + key,
        columns: { compact: 3, medium: 4, expanded: 5 },
        gap: 12,
        children: tiles,
      },
    ],
  };
}

function featureCard(key, title, subtitle, repo, installed, isEs) {
  const on = isInstalled(installed, repo);
  return {
    type: "Card",
    key: key,
    onTap: openPlugin(repo, installed),
    children: [
      {
        type: "Row",
        padding: 12,
        gap: 12,
        crossAxisAlignment: "center",
        children: [
          {
            type: "Image",
            key: key + "_ic",
            url: iconUrl(repo),
            w: 64,
            h: 64,
            radius: "large",
            fit: "cover",
          },
          {
            type: "Column",
            gap: 4,
            weight: 1,
            children: [
              { type: "Text", text: title, style: "h3" },
              {
                type: "Text",
                text: subtitle,
                style: "caption",
                color: "muted",
                maxLines: 2,
              },
            ],
          },
          {
            type: "ElevatedButton",
            key: key + "_btn",
            labelText: on
              ? isEs
                ? "Abrir"
                : "Open"
              : isEs
                ? "Instalar"
                : "Install",
            labelTextEn: on ? "Open" : "Install",
            onPressed: openPlugin(repo, installed),
          },
        ],
      },
    ],
  };
}

function coverRail(key, titleEs, titleEn, items, targetRepo, installed, isEs) {
  if (!items || !items.length) {
    return {
      type: "Column",
      key: key + "_empty",
      gap: 8,
      children: [
        {
          type: "Text",
          text: isEs ? titleEs : titleEn,
          style: "h3",
        },
        {
          type: "Text",
          text: isEs
            ? "No se pudieron cargar portadas. Abre el plugin para explorar."
            : "Could not load covers. Open the plugin to browse.",
          style: "caption",
          color: "muted",
        },
      ],
    };
  }
  const posters = items.slice(0, 12).map(function (it) {
    return {
      type: "Card",
      key: key + "_p_" + it.id,
      variant: "plain",
      flush: true,
      onTap: openPlugin(targetRepo, installed),
      children: [
        {
          type: "Column",
          gap: 4,
          crossAxisAlignment: "center",
          children: [
            {
              type: "Image",
              key: key + "_img_" + it.id,
              url: it.image,
              w: 100,
              h: 140,
              radius: "medium",
              fit: "cover",
              alt: it.title,
            },
            {
              type: "Text",
              text: it.title,
              style: "caption",
              textAlign: "center",
              maxLines: 2,
            },
          ],
        },
      ],
    };
  });
  return {
    type: "Column",
    key: key,
    gap: 10,
    children: [
      {
        type: "Text",
        text: isEs ? titleEs : titleEn,
        style: "h3",
      },
      {
        type: "GridView",
        key: key + "_grid",
        columns: { compact: 3, medium: 4, expanded: 6 },
        gap: 10,
        children: posters,
      },
    ],
  };
}

function buildHome(state, installed, isEs) {
  let installedCount = 0;
  for (const p of CATALOG) {
    if (isInstalled(installed, p.repo)) installedCount++;
  }

  const videoPlugins = CATALOG.filter(function (p) {
    return p.category === "video" && p.id !== "anijing";
  });
  const style = CATALOG.filter(function (p) {
    return p.category === "image";
  });
  const track = CATALOG.filter(function (p) {
    return p.category === "track";
  });

  const animeCovers = (state && state.animeCovers) || [];
  const mangaCovers = (state && state.mangaCovers) || [];
  const loadingCovers = state && state.loadingCovers === true;

  const children = [
    {
      type: "Image",
      key: "banner",
      url: BANNER,
      aspect: "1:1",
      radius: "large",
      fit: "cover",
      alt: "Susejing",
    },
    {
      type: "Text",
      text: isEs ? "Ecosistema Susejing" : "Susejing ecosystem",
      style: "title",
    },
    {
      type: "Text",
      text: isEs
        ? "Instalados " + installedCount + " de " + CATALOG.length + "."
        : installedCount + " of " + CATALOG.length + " installed.",
      style: "body",
      color: "muted",
    },
    {
      type: "heroCard",
      key: "heroHub",
      title: isEs ? "Accesos rápidos" : "Quick access",
      text: isEs
        ? "Mangas → MangaTrack. Gallery → galería. Video → AniJing."
        : "Manga → MangaTrack. Gallery → gallery. Video → AniJing.",
      image: BANNER,
      buttons: [
        {
          type: "ElevatedButton",
          key: "goManga",
          labelText: isEs ? "Mangas" : "Manga",
          labelTextEn: "Manga",
          icon: "menu_book",
          onPressed: openPlugin(MANGATRACK, installed),
        },
        {
          type: "ElevatedButton",
          key: "goGallery",
          labelText: "Gallery",
          labelTextEn: "Gallery",
          icon: "photo_library",
          onPressed: openPlugin(GALLERY, installed),
        },
      ],
    },
    {
      type: "Text",
      text: isEs ? "Video" : "Video",
      style: "h2",
    },
    featureCard(
      "feat_anijing",
      "AniJing",
      isEs
        ? "Anime en español. Toca una portada o abre el catálogo."
        : "Anime in Spanish. Tap a cover or open the catalog.",
      ANIJING,
      installed,
      isEs
    ),
  ];

  if (loadingCovers && !animeCovers.length) {
    children.push({
      type: "Skeleton",
      key: "sk_anime",
      shape: "block",
      height: 160,
    });
  } else {
    children.push(
      coverRail(
        "rail_anime",
        isEs ? "En tendencia (abre AniJing)" : "Trending (opens AniJing)",
        "Trending (opens AniJing)",
        animeCovers,
        ANIJING,
        installed,
        isEs
      )
    );
  }

  const v = sectionGrid(
    "video",
    isEs ? "Más video" : "More video",
    "More video",
    videoPlugins,
    installed,
    isEs
  );
  if (v) children.push(v);

  children.push({
    type: "Text",
    text: isEs ? "Mangas" : "Manga",
    style: "h2",
  });
  children.push(
    featureCard(
      "feat_manga",
      "MangaTrack",
      isEs
        ? "Lectura en español. Portadas de muestra; al tocar se abre MangaTrack."
        : "Reading in Spanish. Sample covers; tap opens MangaTrack.",
      MANGATRACK,
      installed,
      isEs
    )
  );

  if (loadingCovers && !mangaCovers.length) {
    children.push({
      type: "Skeleton",
      key: "sk_manga",
      shape: "block",
      height: 160,
    });
  } else {
    children.push(
      coverRail(
        "rail_manga",
        isEs ? "En tendencia (abre MangaTrack)" : "Trending (opens MangaTrack)",
        "Trending (opens MangaTrack)",
        mangaCovers,
        MANGATRACK,
        installed,
        isEs
      )
    );
  }

  children.push({ type: "Text", text: isEs ? "Temas Susejing" : "Susejing Themes", style: "h2" });
  children.push({
    type: "Text",
    text: isEs
      ? "Packs oficiales. Instala y elige el tema en Kino → Apariencia."
      : "Official packs. Install and pick the theme in Kino → Appearance.",
    style: "caption",
    color: "muted",
  });
  THEME_PACKS.forEach(function (pack) {
    var on = isInstalled(installed, pack.repo);
    children.push({
      type: "Card",
      key: "theme_" + pack.id,
      onTap: openPlugin(pack.repo, installed),
      children: [
        {
          type: "Column",
          gap: 8,
          padding: 12,
          children: [
            {
              type: "Image",
              key: "theme_img_" + pack.id,
              url: pack.preview,
              aspect: "16:9",
              radius: "large",
              fit: "cover",
              alt: pack.name,
            },
            {
              type: "Text",
              text: isEs ? pack.name : pack.nameEn,
              style: "h3",
            },
            {
              type: "Text",
              text: isEs ? pack.blurb : pack.blurbEn,
              style: "caption",
              color: "muted",
              maxLines: 2,
            },
            {
              type: "ElevatedButton",
              key: "theme_btn_" + pack.id,
              labelText: on
                ? isEs
                  ? "Abrir pack"
                  : "Open pack"
                : isEs
                  ? "Instalar y usar"
                  : "Install & use",
              labelTextEn: on ? "Open pack" : "Install & use",
              icon: on ? "open_in_new" : "download",
              onPressed: openPlugin(pack.repo, installed),
            },
          ],
        },
      ],
    });
  });

  const s = sectionGrid("style", "Estilo", "Style", style, installed, isEs);
  const t = sectionGrid("track", "Tracking", "Tracking", track, installed, isEs);
  if (s) children.push(s);
  if (t) children.push(t);

  children.push({
    type: "Text",
    text: isEs
      ? "Portadas vía AniList (tendencia). Los temas se aplican desde Kino → Apariencia tras instalar el pack."
      : "Covers via AniList (trending). Themes apply from Kino → Appearance after installing the pack.",
    style: "caption",
    color: "muted",
  });

  return children;
}

function buildMine(installed, isEs) {
  let installedCount = 0;
  for (const p of CATALOG) {
    if (isInstalled(installed, p.repo)) installedCount++;
  }
  const tiles = CATALOG.map(function (p) {
    return pluginTile(p, installed, isEs);
  });
  return [
    {
      type: "Text",
      text: isEs ? "Mis plugins" : "My plugins",
      style: "title",
    },
    {
      type: "Text",
      text: isEs
        ? "Instalados " +
          installedCount +
          " de " +
          CATALOG.length +
          ". Toca un icono para abrir o instalar."
        : installedCount +
          " of " +
          CATALOG.length +
          " installed. Tap an icon to open or install.",
      style: "body",
      color: "muted",
    },
    {
      type: "GridView",
      key: "mineGrid",
      columns: { compact: 3, medium: 4, expanded: 5 },
      gap: 14,
      children: tiles,
    },
  ];
}

function buildScreen(state, installed) {
  const isEs = isEsLang();
  const tab = state && state.tab === "mine" ? "mine" : "home";
  const bodyChildren = [
    {
      type: "TabBar",
      key: "hubTabs",
      divider: false,
      value: tab,
      onChanged: "hubTab",
      tabs: [
        {
          value: "home",
          label: isEs ? "Inicio" : "Home",
          labelEn: "Home",
        },
        {
          value: "mine",
          label: isEs ? "Mis plugins" : "My plugins",
          labelEn: "My plugins",
        },
      ],
    },
  ].concat(
    tab === "mine" ? buildMine(installed, isEs) : buildHome(state, installed, isEs)
  );

  return {
    type: "Scaffold",
    appBar: {
      type: "AppBar",
      mergeWithKinoBar: true,
      dense: true,
      title: "Susejing Hub",
      leading: {
        type: "IconButton",
        icon: "close",
        labelText: isEs ? "Cerrar" : "Close",
        labelTextEn: "Close",
        onPressed: { close: true },
      },
    },
    body: {
      type: "SingleChildScrollView",
      children: [
        {
          type: "Column",
          padding: 16,
          gap: 12,
          children: bodyChildren,
        },
      ],
    },
  };
}

async function loadCoversIntoState(state) {
  const next = Object.assign({}, state || {});
  if (next.animeCovers && next.mangaCovers && !next.loadingCovers) {
    return next;
  }
  next.loadingCovers = true;
  const pair = await Promise.all([
    fetchAniList("ANIME", 12),
    fetchAniList("MANGA", 12),
  ]);
  next.animeCovers = pair[0];
  next.mangaCovers = pair[1];
  next.loadingCovers = false;
  return next;
}

export async function screen(ctx) {
  const installed = (ctx && ctx.installed) || null;
  let state = (ctx && ctx.state) || {};
  state = await loadCoversIntoState(state);
  return buildScreen(
    Object.assign({ tab: state.tab || "home" }, state),
    installed
  );
}

export async function screenEvent(ctx) {
  const name = ctx && ctx.name;
  let state = (ctx && ctx.state) || {};
  const installed = (ctx && ctx.installed) || null;

  if (name === "hubTab") {
    const raw = ctx && (ctx.value != null ? ctx.value : ctx.arg);
    const tab = raw === "mine" ? "mine" : "home";
    state = await loadCoversIntoState(Object.assign({}, state, { tab: tab }));
    return {
      state: state,
      screen: buildScreen(state, installed),
    };
  }

  if (name === "open" || name === "state") {
    state = await loadCoversIntoState(
      Object.assign({}, state, {
        tab: state.tab === "mine" ? "mine" : "home",
      })
    );
    return {
      state: state,
      screen: buildScreen(state, installed),
    };
  }

  return null;
}
