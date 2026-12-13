const { addonBuilder, serveHTTP } = require("stremio-addon-sdk");
const CACHE_MAX_AGE = 24 * 60 * 60;

const builder = new addonBuilder({
  id: "org.iptv-org.stremio",
  version: "1.0.0",
  name: "IPTV-org",
  description: "Canales IPTV públicos de todo el mundo, impulsado por iptv-org",
  resources: ["catalog", "stream", "meta"],
  types: ["tv"],
  catalogs: [
    {
      id: "iptv-categories", type: "tv", name: "IPTV por Categoría",
      extra: [{ name: "genre", isRequired: true, options: ["news", "movies", "sports", "entertainment", "kids", "music", "documentary", "animation", "comedy", "cooking", "culture", "education", "family", "lifestyle", "outdoor", "religious", "science", "series", "shop", "travel", "weather"] }]
    },
    {
      id: "iptv-countries", type: "tv", name: "IPTV por País",
      extra: [{ name: "genre", isRequired: true, options: ["us", "uk", "es", "fr", "de", "it", "ca", "au", "br", "mx", "ar", "in", "jp", "kr", "cn", "ru", "tr", "nl", "se", "no", "dk", "fi", "pl", "pt", "gr", "eg", "za", "ng", "int"] }]
    },
    {
      id: "iptv-languages", type: "tv", name: "IPTV por Idioma",
      extra: [{ name: "genre", isRequired: true, options: ["eng", "spa", "fra", "deu", "ita", "por", "rus", "ara", "zho", "jpn", "kor", "hin", "tur", "nld", "pol", "swe", "ukr"] }]
    }
  ]
});

let channelData = [];
let isDataLoaded = false;

async function loadData() {
  try {
    console.log("📡 Cargando datos de IPTV-org...");
    const [channelsRes, streamsRes, logosRes, feedsRes] = await Promise.all([
      fetch("https://iptv-org.github.io/api/channels.json"),
      fetch("https://iptv-org.github.io/api/streams.json"),
      fetch("https://iptv-org.github.io/api/logos.json"),
      fetch("https://iptv-org.github.io/api/feeds.json")
    ]);
    const channels = await channelsRes.json();
    const streams = await streamsRes.json();
    const logos = await logosRes.json();
    const feeds = await feedsRes.json();
    
    const logoMap = new Map();
    for (const logo of logos) if (logo.in_use && !logoMap.has(logo.channel)) logoMap.set(logo.channel, logo.url);
    
    const channelLanguages = new Map();
    for (const feed of feeds) if (feed.languages && feed.languages.length > 0) channelLanguages.set(feed.channel, feed.languages);
    
    const channelMap = new Map();
    for (const ch of channels) {
      channelMap.set(ch.id, { ...ch, streams: [], poster: logoMap.get(ch.id) || "https://via.placeholder.com/300x300.png?text=TV", languages: channelLanguages.get(ch.id) || [] });
    }
    for (const stream of streams) {
      if (channelMap.has(stream.channel)) channelMap.get(stream.channel).streams.push(stream);
    }
    channelData = Array.from(channelMap.values());
    isDataLoaded = true;
    console.log(`✅ Éxito: Se cargaron ${channelData.length} canales.`);
  } catch (error) {
    console.error("❌ Error al cargar los datos de IPTV-org:", error);
  }
}
loadData();

builder.defineCatalogHandler(async ({ type, id, extra }) => {
  if (!isDataLoaded) return { metas: [], cacheMaxAge: 60 };
  const genre = extra.genre ? extra.genre.toLowerCase() : null;
  let filtered = channelData;
  if (id === "iptv-categories") filtered = channelData.filter(ch => ch.categories && ch.categories.includes(genre));
  else if (id === "iptv-countries") filtered = channelData.filter(ch => ch.country && ch.country.toLowerCase() === genre);
  else if (id === "iptv-languages") filtered = channelData.filter(ch => ch.languages && ch.languages.includes(genre));

  return { metas: filtered.slice(0, 500).map(ch => ({ id: `iptv:${ch.id}`, type: "tv", name: ch.name, poster: ch.poster, posterShape: "square", description: ch.network || "Canal IPTV", genres: ch.categories || [] })), cacheMaxAge: CACHE_MAX_AGE };
});

builder.defineMetaHandler(async ({ type, id }) => {
  if (!isDataLoaded || type !== "tv") return { meta: null };
  const channel = channelData.find(ch => ch.id === id.replace("iptv:", ""));
  if (!channel) return { meta: null };
  return { meta: { id: `iptv:${channel.id}`, type: "tv", name: channel.name, poster: channel.poster, posterShape: "square", description: channel.network || "Canal IPTV", genres: channel.categories || [], releaseInfo: channel.launched || "", website: channel.website || "" }, cacheMaxAge: CACHE_MAX_AGE };
});

builder.defineStreamHandler(async ({ type, id }) => {
  if (!isDataLoaded || type !== "tv") return { streams: [] };
  const channel = channelData.find(ch => ch.id === id.replace("iptv:", ""));
  if (!channel || !channel.streams || channel.streams.length === 0) return { streams: [] };
  return { streams: channel.streams.map(s => ({ url: s.url, title: `${s.title} ${s.quality ? `(${s.quality})` : ''} ${s.labels?.length ? `[${s.labels.join(', ')}]` : ''}`, behaviorHints: { notWebReady: true } })), cacheMaxAge: CACHE_MAX_AGE };
});

const PORT = process.env.PORT || 7000;
serveHTTP(builder.getInterface(), { port: PORT });
console.log(`🚀 Addon IPTV-org escuchando en el puerto ${PORT}`);