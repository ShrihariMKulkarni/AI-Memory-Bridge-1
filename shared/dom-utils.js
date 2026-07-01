// dom-utils.js
// Each platform renders its chat differently, so selectors live in one place
// per platform. When a site redesigns its UI, this is the only file that
// should need updating (plus the corresponding content-script entry below).

const AMB_SELECTORS = {
  chatgpt: {
    input: 'div#prompt-textarea, div[contenteditable="true"]',
    turns: 'div[data-message-author-role]',
    roleAttr: "data-message-author-role",
  },
  claude: {
    input: 'div.ProseMirror[contenteditable="true"]',
    turns: 'div[data-testid="user-message"], div.font-claude-message',
    roleAttr: null, // distinguished by testid/class instead, handled below
  },
  gemini: {
    input: 'div.ql-editor[contenteditable="true"]',
    turns: 'div.conversation-container',
    roleAttr: null,
  },
};

function ambSetInputText(inputEl, text) {
  if (!inputEl) return false;
  inputEl.focus();

  // contenteditable divs (all three platforms use these, not <textarea>)
  document.execCommand("insertText", false, text);

  // Fallback for browsers/sites where execCommand insertText is blocked:
  if (!inputEl.innerText || !inputEl.innerText.includes(text.slice(0, 10))) {
    inputEl.innerText = text;
    inputEl.dispatchEvent(new InputEvent("input", { bubbles: true, data: text }));
  }
  return true;
}

function ambGetLastExchangeText(platform) {
  const sel = AMB_SELECTORS[platform];
  if (!sel) return null;
  const turns = document.querySelectorAll(sel.turns);
  if (!turns.length) return null;
  // Grab the last 1-2 turns and concatenate their visible text.
  const lastTurns = Array.from(turns).slice(-2);
  return lastTurns.map((t) => t.innerText.trim()).join("\n\n").slice(0, 2000);
}

function ambGetInputEl(platform) {
  const sel = AMB_SELECTORS[platform];
  if (!sel) return null;
  return document.querySelector(sel.input);
}
