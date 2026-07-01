async function render() {
  const query = document.getElementById("search").value.toLowerCase();
  const tagFilter = document.getElementById("tagFilter").value;
  const all = await ambGetAll();

  document.getElementById("count").textContent = `${all.length} memories`;

  const tags = [...new Set(all.map((m) => m.projectTag))];
  const tagSelect = document.getElementById("tagFilter");
  const currentVal = tagSelect.value;
  tagSelect.innerHTML =
    `<option value="">All projects</option>` +
    tags.map((t) => `<option value="${t}">${t}</option>`).join("");
  tagSelect.value = currentVal;

  const filtered = all.filter((m) => {
    const matchesQuery = !query || (m.text + m.projectTag).toLowerCase().includes(query);
    const matchesTag = !tagFilter || m.projectTag === tagFilter;
    return matchesQuery && matchesTag;
  });

  const listEl = document.getElementById("list");
  listEl.innerHTML = filtered
    .sort((a, b) => (b.pinned - a.pinned) || (b.createdAt - a.createdAt))
    .map(
      (m) => `
    <div class="mem" data-id="${m.id}">
      <div class="meta">${m.projectTag} · ${m.sourcePlatform} · ${new Date(m.createdAt).toLocaleDateString()}</div>
      <div class="text">${escapeHtml(m.text)}</div>
      <div class="row">
        <button class="pinBtn ${m.pinned ? "pinned" : ""}" data-id="${m.id}">${m.pinned ? "★ pinned" : "☆ pin"}</button>
        <button class="delBtn" data-id="${m.id}">delete</button>
      </div>
    </div>`
    )
    .join("") || `<p style="color:#888;font-size:12px;text-align:center;margin-top:20px">No memories yet — save some from ChatGPT, Claude, or Gemini.</p>`;

  listEl.querySelectorAll(".pinBtn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      await ambTogglePin(btn.dataset.id);
      render();
    })
  );
  listEl.querySelectorAll(".delBtn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      await ambDeleteMemory(btn.dataset.id);
      render();
    })
  );
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.getElementById("search").addEventListener("input", render);
document.getElementById("tagFilter").addEventListener("change", render);

document.getElementById("exportBtn").addEventListener("click", async () => {
  const all = await ambGetAll();
  const blob = new Blob([JSON.stringify(all, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  chrome.downloads
    ? chrome.downloads.download({ url, filename: "ai-memory-bridge-export.json" })
    : window.open(url);
});

document.getElementById("importInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const text = await file.text();
  try {
    const imported = JSON.parse(text);
    const existing = await ambGetAll();
    const merged = [...imported, ...existing];
    await chrome.storage.local.set({ amb_memories_v1: merged });
    render();
  } catch (err) {
    alert("Invalid JSON file");
  }
});

render();
