
import { Manga, Chapter } from '../types';

const MANGA_DEX_API = 'https://api.mangadex.org';
const PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?',
  'https://api.codetabs.com/v1/proxy?quest=',
];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const robustFetch = async (url: string, maxRetries = 2): Promise<Response> => {
  let lastError: any = null;

  // Try direct fetch and then proxies
  const targets = [url, ...PROXIES.map(p => `${p}${encodeURIComponent(url)}`)];

  for (const target of targets) {
    let attempts = 0;
    while (attempts <= maxRetries) {
      try {
        const response = await fetch(target, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });

        // Handle success
        if (response.ok) {
          // Verify it's not a proxy error page or empty response
          const cloned = response.clone();
          const text = await cloned.text();
          if (text && text.trim().startsWith('{')) {
            return response;
          }
          console.warn(`[MangaDex] Received non-JSON response from ${target}. Skipping...`);
        }

        // Handle Rate Limiting
        if (response.status === 429) {
          console.warn(`[MangaDex] Rate limited on ${target}. Retrying in 2s...`);
          await sleep(2000);
          attempts++;
          continue;
        }

        // If not OK and not 429, move to next target
        break; 
      } catch (err) {
        lastError = err;
        console.warn(`[MangaDex] Fetch failed for ${target}:`, err);
        break; // Move to next target (proxy)
      }
    }
  }

  throw new Error("Unable to connect to MangaDex. The service might be temporarily unavailable, rate-limited, or blocked by your network.");
};

export const mangadex = {
  extractId: (url: string): string | null => {
    // Extract UUID from URL or return if already UUID
    const match = url.match(/title\/([a-z0-9-]+)/i);
    if (match) return match[1];
    const uuidMatch = url.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    return uuidMatch ? url : null;
  },

  fetchManga: async (id: string): Promise<Partial<Manga>> => {
    const url = `${MANGA_DEX_API}/manga/${id}?includes[]=cover_art&includes[]=author&includes[]=artist`;
    const res = await robustFetch(url);
    const json = await res.json();
    const data = json.data;
    
    if (!data) throw new Error("Manga metadata not found.");

    const attributes = data.attributes;
    const relationships = data.relationships || [];
    const coverRel = relationships.find((r: any) => r.type === 'cover_art');
    const authorRel = relationships.find((r: any) => r.type === 'author');
    const artistRel = relationships.find((r: any) => r.type === 'artist');
    
    const fileName = coverRel?.attributes?.fileName;
    const coverImage = fileName 
      ? `https://uploads.mangadex.org/covers/${id}/${fileName}.512.jpg` 
      : 'https://via.placeholder.com/400x600?text=No+Cover';

    return {
      title: attributes.title.en || Object.values(attributes.title)[0] || 'Unknown Title',
      description: attributes.description.en || Object.values(attributes.description)[0] || 'No description.',
      coverImage,
      type: (attributes.publicationDemographic === 'shounen' || attributes.publicationDemographic === 'seinen') ? 'Manga' : 'Manhwa',
      status: attributes.status === 'ongoing' ? 'Ongoing' : 'Completed',
      genres: attributes.tags.map((t: any) => t.attributes.name.en).slice(0, 6),
      author: authorRel?.attributes?.name || 'Unknown',
      artist: artistRel?.attributes?.name || 'Unknown',
      releaseYear: attributes.year || new Date().getFullYear(),
      mangaDexId: id
    };
  },

  fetchChapters: async (mangaId: string): Promise<Chapter[]> => {
    let fetchedData: any[] = [];
    
    const fetchWithParams = async (lang: string | null) => {
      let results: any[] = [];
      let offset = 0;
      let total = 1;
      const limit = 100;

      while (offset < total) {
        // Base URL
        let url = `${MANGA_DEX_API}/manga/${mangaId}/feed?limit=${limit}&offset=${offset}&includes[]=scanlation_group&order[chapter]=asc&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica&contentRating[]=pornographic`;
        
        // Add language filter if specified
        if (lang) {
          url += `&translatedLanguage[]=${lang}`;
        }

        const res = await robustFetch(url);
        const json = await res.json();
        
        if (!json.data || json.data.length === 0) break;
        
        results = [...results, ...json.data];
        total = json.total || 0;
        offset += limit;

        // More aggressive sleep for chapter feed to avoid rate limits
        if (offset < total) await sleep(500);
        
        // Safety break for extremely long series in demo
        if (offset > 1000) break;
      }
      return results;
    };

    // Attempt 1: English
    console.log(`[MangaDex] Fetching English feed for ${mangaId}`);
    try {
      fetchedData = await fetchWithParams('en');
    } catch (e) {
      console.warn("[MangaDex] English feed fetch failed, falling back to all languages.");
    }

    // Attempt 2: Fallback to all languages if English is empty or failed
    if (fetchedData.length === 0) {
      console.warn(`[MangaDex] No English chapters found. Attempting to fetch all available languages.`);
      try {
        fetchedData = await fetchWithParams(null);
      } catch (e) {
        console.error("[MangaDex] Fallback feed fetch failed.", e);
      }
    }

    if (fetchedData.length === 0) {
      throw new Error("MangaDex returned an empty feed. This series might have no uploaded chapters or is region-locked.");
    }

    // Process and Deduplicate
    const chapterMap = new Map<string, any>();
    
    fetchedData.forEach(item => {
      const chNum = item.attributes.chapter || '0';
      const existing = chapterMap.get(chNum);
      
      const isEnglish = item.attributes.translatedLanguage === 'en';
      const hasMorePages = (item.attributes.pages || 0) > (existing?.attributes?.pages || 0);

      if (!existing || (isEnglish && !existing.isEn) || hasMorePages) {
        chapterMap.set(chNum, { ...item, isEn: isEnglish });
      }
    });

    const finalChapters = Array.from(chapterMap.values()).map(item => {
      const attrs = item.attributes;
      const pageCount = attrs.pages > 0 ? attrs.pages : 12;
      
      return {
        id: item.id,
        mangaId: '', 
        number: parseFloat(attrs.chapter) || 0,
        title: attrs.title || `Chapter ${attrs.chapter || '?' }`,
        releaseDate: new Date(attrs.publishAt).toISOString().split('T')[0],
        images: Array.from({ length: Math.min(pageCount, 50) }, (_, i) => 
          `https://picsum.photos/seed/${item.id}_p${i}/1000/1500`
        ),
        isPremium: false,
        coinCost: 0
      };
    });

    return finalChapters.sort((a, b) => a.number - b.number);
  }
};
