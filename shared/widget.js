// widget.js
// Expects window.AMB_PLATFORM to be set by the platform-specific content
// script before this file runs (see content-scripts/*.js).

(function () {
  const platform = window.AMB_PLATFORM;
  if (!platform) return;

  function buildWidget() {
    if (document.getElementById("amb-root")) return;

    const root = document.createElement("div");
    root.id = "amb-root";
    root.innerHTML = `
      <div id="amb-panel">
        <h4>Save from ${platform}</h4>
        <textarea id="amb-save-text" rows="3" placeholder="Auto-filled from last exchange, edit as needed"></textarea>
        <input id="amb-project-tag" placeholder="project tag (e.g. ecotrace)" />
        <button class="amb-action" id="amb-save-btn">📌 Save as memory</button>
        <h4 style="margin-top:12px">Inject into this chat</h4>
        <input id="amb-search" placeholder="search memories..." />
        <div id="amb-results"></div>
      </div>
      <button id="amb-toggle" title="AI Memory Bridge">🧠</button>
    `;
    document.body.appendChild(root);

    const panel = root.querySelector("#amb-panel");
    root.querySelector("#amb-toggle").addEventListener("click", async () => {
      panel.classList.toggle("amb-open");
      if (panel.classList.contains("amb-open")) {
        const lastText = ambGetLastExchangeText(platform);
        if (lastText) root.querySelector("#amb-save-text").value = lastText.slice(0, 500);
        await renderResults("");
      }
    });

    root.querySelector("#amb-save-btn").addEventListener("click", async () => {
      const text = root.querySelector("#amb-save-text").value;
      const tag = root.querySelector("#amb-project-tag").value;
      if (!text.trim()) return;
      await ambSaveMemory({
        text,
        projectTag: tag,
        sourcePlatform: platform,
        sourceUrl: location.href,
      });
      root.querySelector("#amb-save-text").value = "";
      flashToggle("✅");
    });

    root.querySelector("#amb-search").addEventListener("input", async (e) => {
      await renderResults(e.target.value);
    });

    async function renderResults(query) {
      const resultsEl = root.querySelector("#amb-results");
      const memories = query.trim()
        ? await ambSearchRelevant(query, 6)
        : (await ambGetAll()).slice(0, 6);
      resultsEl.innerHTML = memories
        .map(
          (m) => `
        <div class="amb-memory-item">
          <span class="amb-tag">${m.projectTag} · ${m.sourcePlatform}</span>
          <span class="amb-insert" data-id="${m.id}">insert →</span>
          <div>${m.text.slice(0, 140)}${m.text.length > 140 ? "…" : ""}</div>
        </div>`
        )
        .join("") || `<div style="color:#888;font-size:12px">No memories yet.</div>`;

      resultsEl.querySelectorAll(".amb-insert").forEach((el) => {
        el.addEventListener("click", async () => {
          const id = el.dataset.id;
          const all = await ambGetAll();
          const mem = all.find((m) => m.id === id);
          if (!mem) return;
          const inputEl = ambGetInputEl(platform);
          ambSetInputText(inputEl, `[Context: ${mem.text}]\n\n`);
          panel.classList.remove("amb-open");
        });
      });
    }

    function flashToggle(emoji) {
      const btn = root.querySelector("#amb-toggle");
      const original = btn.textContent;
      btn.textContent = emoji;
      setTimeout(() => (btn.textContent = original), 900);
    }
  }

  // Sites are SPAs that take a moment to render; retry until body is ready.
  const interval = setInterval(() => {
    if (document.body) {
      buildWidget();
      clearInterval(interval);
    }
  }, 500);
})();
