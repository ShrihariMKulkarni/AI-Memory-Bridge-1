// storage.js
// Single source of truth for the memory schema.
// Memory shape:
// {
//   id: string,            // uuid
//   text: string,          // the pinned fact/snippet, ideally < 400 chars
//   projectTag: string,    // e.g. "ecotrace", "startup-bible" — user-defined, freeform
//   sourcePlatform: string,// "chatgpt" | "claude" | "gemini"
//   sourceUrl: string,     // link back to the original conversation
//   createdAt: number,     // epoch ms
//   pinned: boolean        // pinned memories always show first in the inject picker
// }

const AMB_STORAGE_KEY = "amb_memories_v1";

function ambUuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function ambGetAll() {
  const data = await chrome.storage.local.get(AMB_STORAGE_KEY);
  return data[AMB_STORAGE_KEY] || [];
}

async function ambSaveMemory({ text, projectTag, sourcePlatform, sourceUrl }) {
  const memories = await ambGetAll();
  const memory = {
    id: ambUuid(),
    text: text.trim(),
    projectTag: (projectTag || "general").trim().toLowerCase(),
    sourcePlatform,
    sourceUrl,
    createdAt: Date.now(),
    pinned: false,
  };
  memories.unshift(memory);
  await chrome.storage.local.set({ [AMB_STORAGE_KEY]: memories });
  return memory;
}

async function ambDeleteMemory(id) {
  const memories = await ambGetAll();
  const filtered = memories.filter((m) => m.id !== id);
  await chrome.storage.local.set({ [AMB_STORAGE_KEY]: filtered });
}

async function ambTogglePin(id) {
  const memories = await ambGetAll();
  const target = memories.find((m) => m.id === id);
  if (target) target.pinned = !target.pinned;
  await chrome.storage.local.set({ [AMB_STORAGE_KEY]: memories });
}

// Very simple relevance search for the MVP: keyword overlap + recency + pin boost.
// Swap this for an embeddings call later without touching anything else.
async function ambSearchRelevant(query, limit = 5) {
  const memories = await ambGetAll();
  const terms = query
    .toLowerCase()
    .split(/\W+/)
    .filter((t) => t.length > 2);

  const scored = memories.map((m) => {
    const haystack = (m.text + " " + m.projectTag).toLowerCase();
    let score = 0;
    for (const t of terms) if (haystack.includes(t)) score += 2;
    if (m.pinned) score += 5;
    score += Math.max(0, 3 - (Date.now() - m.createdAt) / (1000 * 60 * 60 * 24 * 7)); // recency, decays over ~3 weeks
    return { memory: m, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.memory);
}

async function ambGetProjectTags() {
  const memories = await ambGetAll();
  return [...new Set(memories.map((m) => m.projectTag))];
}
