chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "amb-save-selection",
    title: "Save selection to AI Memory Bridge",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "amb-save-selection" || !info.selectionText) return;

  const platform = tab.url.includes("chatgpt.com") || tab.url.includes("chat.openai.com")
    ? "chatgpt"
    : tab.url.includes("claude.ai")
    ? "claude"
    : tab.url.includes("gemini.google.com")
    ? "gemini"
    : "other";

  const data = await chrome.storage.local.get("amb_memories_v1");
  const memories = data.amb_memories_v1 || [];
  memories.unshift({
    id: crypto.randomUUID(),
    text: info.selectionText.trim(),
    projectTag: "general",
    sourcePlatform: platform,
    sourceUrl: tab.url,
    createdAt: Date.now(),
    pinned: false,
  });
  await chrome.storage.local.set({ amb_memories_v1: memories });

  chrome.action.setBadgeText({ text: "✓", tabId: tab.id });
  setTimeout(() => chrome.action.setBadgeText({ text: "", tabId: tab.id }), 1500);
});
