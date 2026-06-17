
/* ── DOM refs ── */
const searchInput   = document.getElementById('search-input');
const searchBtn     = document.getElementById('search-btn');
const clearBtn      = document.getElementById('clear-btn');
const sugPanel      = document.getElementById('suggestions-panel');
const resultArea    = document.getElementById('result-area');
const statQuery     = document.getElementById('stat-query');
const statSearches  = document.getElementById('stat-searches');

/* ── State ── */
let totalSearches    = 0;
let activeSugIdx     = -1;
let sugItems         = [];
let debounceTimer    = null;

/* ═══════════════════════════════════════════
   Suggestion panel
═══════════════════════════════════════════ */
function openSuggestions()  { sugPanel.classList.add('open'); }
function closeSuggestions() {
  sugPanel.classList.remove('open');
  activeSugIdx = -1;
  sugItems = [];
}

function highlightPrefix(word, prefix) {
  if (!prefix) return esc(word);
  const i = word.toLowerCase().indexOf(prefix.toLowerCase());
  if (i === -1) return esc(word);
  return esc(word.slice(0, i))
    + `<mark>${esc(word.slice(i, i + prefix.length))}</mark>`
    + esc(word.slice(i + prefix.length));
}

function renderSuggestions(prefix, prefixHits, corrections) {
  let html = '';

  if (prefixHits.length) {
    html += `<div class="sug-section-label">💡 Suggestions</div>`;
    prefixHits.forEach(({ word }) => {
      html += `<div class="sug-item" role="option" data-word="${escAttr(word)}" tabindex="-1">
        <span class="sug-word">${highlightPrefix(word, prefix)}</span>
        <span class="sug-badge sug-prefix">prefix match</span>
      </div>`;
    });
  }

  if (corrections.length) {
    html += `<div class="sug-section-label">🔤 Did you mean?</div>`;
    corrections.forEach(({ word, distance }) => {
      html += `<div class="sug-item" role="option" data-word="${escAttr(word)}" tabindex="-1">
        <span class="sug-word">${esc(word)}</span>
        <span class="sug-badge sug-correct">edit dist: ${distance}</span>
      </div>`;
    });
  }

  if (!html) { closeSuggestions(); return; }
  sugPanel.innerHTML = html;
  openSuggestions();

  sugItems = sugPanel.querySelectorAll('.sug-item');
  sugItems.forEach(el => {
    el.addEventListener('mousedown', e => { e.preventDefault(); pickSuggestion(el.dataset.word); });
  });
}

function navigateSug(dir) {
  if (!sugItems.length) return;
  activeSugIdx = Math.max(-1, Math.min(sugItems.length - 1, activeSugIdx + dir));
  sugItems.forEach((el, i) => el.classList.toggle('active', i === activeSugIdx));
  if (activeSugIdx >= 0) searchInput.value = sugItems[activeSugIdx].dataset.word;
}

function pickSuggestion(word) {
  searchInput.value = word;
  clearBtn.style.display = 'flex';
  closeSuggestions();
  doSearch(word);
}

/* ── Quick-word chips ── */
document.querySelectorAll('.quick-chip').forEach(btn => {
  btn.addEventListener('click', () => {
    const word = btn.dataset.word;
    searchInput.value = word;
    clearBtn.style.display = 'flex';
    doSearch(word);
  });
});

/* ══════════════════════════════════════════
   Input events
══════════════════════════════════════════ */
searchInput.addEventListener('input', () => {
  const val = searchInput.value.trim();
  clearBtn.style.display = val ? 'flex' : 'none';
  clearTimeout(debounceTimer);
  if (!val) { closeSuggestions(); return; }

  debounceTimer = setTimeout(() => {
    const trie = window.appTrie;
    const prefixHits = trie.getWordsWithPrefix(val, 6);
    let corrections = [];
    if (!trie.search(val) && val.length >= 3) {
      corrections = findSpellingCorrections(trie, val, 2, 5)
        .filter(c => !prefixHits.find(p => p.word === c.word));
    }
    renderSuggestions(val, prefixHits, corrections);
  }, 120);
});

searchInput.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown')  { e.preventDefault(); navigateSug(1); }
  else if (e.key === 'ArrowUp')   { e.preventDefault(); navigateSug(-1); }
  else if (e.key === 'Enter') {
    e.preventDefault();
    if (activeSugIdx >= 0 && sugItems[activeSugIdx]) {
      pickSuggestion(sugItems[activeSugIdx].dataset.word);
    } else {
      const v = searchInput.value.trim();
      if (v) doSearch(v);
    }
  } else if (e.key === 'Escape') closeSuggestions();
});

searchInput.addEventListener('blur', () => setTimeout(closeSuggestions, 180));
searchBtn.addEventListener('click', () => { const v = searchInput.value.trim(); if (v) doSearch(v); });

clearBtn.addEventListener('click', () => {
  searchInput.value = '';
  clearBtn.style.display = 'none';
  closeSuggestions();
  resultArea.innerHTML = '';
  searchInput.focus();
});

// Press "/" to focus search anywhere on page
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== searchInput) {
    e.preventDefault(); searchInput.focus(); searchInput.select();
  }
});

/* ══════════════════════════════════════════
   API lookup
══════════════════════════════════════════ */
async function fetchDefinition(word) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* ══════════════════════════════════════════
   Main search
══════════════════════════════════════════ */
async function doSearch(rawWord) {
  const word = rawWord.trim().toLowerCase();
  if (!word) return;

  closeSuggestions();
  totalSearches++;
  statSearches.textContent = totalSearches;

  // Trie lookup
  const inTrie  = window.appTrie.search(word);
  const t0      = performance.now();

  // Show loader
  resultArea.innerHTML = `
    <div class="loading-wrap">
      <div class="spinner"></div>
      <span>Looking up <strong>${esc(word)}</strong>… hold tight! 🌿</span>
    </div>`;

  let data = null, apiErr = null;
  try { data = await fetchDefinition(word); }
  catch (e) { apiErr = e.message; }

  const elapsed = (performance.now() - t0).toFixed(0);
  statQuery.textContent = elapsed + ' ms';

  if (data && Array.isArray(data) && data.length > 0) {
    resultArea.innerHTML = buildDefCard(data[0], word, inTrie, elapsed);
    attachCardEvents(data[0]);
  } else {
    const corr = findSpellingCorrections(window.appTrie, word, 3, 6);
    resultArea.innerHTML = buildNotFound(word, corr);
    attachNotFoundEvents();
  }

  // Scroll result into view
  resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ══════════════════════════════════════════
   Build Definition Card
══════════════════════════════════════════ */
function buildDefCard(entry, query, inTrie, elapsed) {
  const word     = entry.word || query;
  const phonetics = entry.phonetics || [];
  const meanings  = entry.meanings  || [];
  const phonetic  = (phonetics.find(p => p.text) || {}).text || '';
  const audioUrl  = (phonetics.find(p => p.audio && p.audio.startsWith('http')) || {}).audio || '';
  const srcUrl    = (entry.sourceUrls || [])[0] || '';

  let meaningsHtml = '';
  meanings.forEach((m, mi) => {
    if (mi > 0) meaningsHtml += `<hr class="meaning-divider">`;
    const pos  = m.partOfSpeech || 'other';
    const defs = (m.definitions || []).slice(0, 5);
    const syns = (m.synonyms || []).slice(0, 6);
    const ants = (m.antonyms || []).slice(0, 6);

    const posEmoji = { noun:'🏷️', verb:'⚡', adjective:'🎨', adverb:'🚀' }[pos] || '📌';
    const posClass = { noun:'pos-noun', verb:'pos-verb', adjective:'pos-adjective', adverb:'pos-adverb' }[pos] || 'pos-default';

    meaningsHtml += `
      <div class="meaning">
        <span class="pos-label ${posClass}">${posEmoji} ${esc(pos)}</span>
        <ul class="defs">`;

    defs.forEach((d, di) => {
      meaningsHtml += `
          <li class="def-row">
            <span class="def-num-badge">${di + 1}</span>
            <div class="def-text-wrap">
              <p class="def-text">${esc(d.definition || '')}</p>
              ${d.example ? `<p class="def-example">"${esc(d.example)}"</p>` : ''}
            </div>
          </li>`;
    });

    meaningsHtml += `</ul>`;

    if (syns.length) meaningsHtml += `
      <div class="word-chips-row">
        <span class="chips-label">Synonyms →</span>
        ${syns.map(s => `<span class="syn-chip" data-word="${escAttr(s)}">${esc(s)}</span>`).join('')}
      </div>`;

    if (ants.length) meaningsHtml += `
      <div class="word-chips-row">
        <span class="chips-label">Antonyms →</span>
        ${ants.map(a => `<span class="ant-chip" data-word="${escAttr(a)}">${esc(a)}</span>`).join('')}
      </div>`;

    meaningsHtml += `</div>`;
  });

  const audioBtn = audioUrl
    ? `<button class="audio-btn" id="audio-btn" title="Hear pronunciation" aria-label="Play pronunciation">🔊</button>`
    : '';

  return `
    <div class="def-card">
      <div class="def-top">
        <div class="def-word-area">
          <div class="def-word">${esc(word)}</div>
          ${phonetic ? `<div class="def-phonetic">${esc(phonetic)}</div>` : ''}
          <div class="def-meta">
            <span class="def-meta-tag tag-time">⚡ ${elapsed}ms</span>
            ${inTrie ? `<span class="def-meta-tag tag-trie">✅ In Trie</span>` : ''}
            <span class="def-meta-tag tag-api">🌐 API</span>
          </div>
          ${srcUrl ? `<p class="def-src">Source: <a href="${escAttr(srcUrl)}" target="_blank" rel="noopener">${esc(srcUrl)}</a></p>` : ''}
        </div>
        ${audioBtn}
      </div>
      <div class="def-body">
        <div class="meanings">
          ${meaningsHtml || '<p style="color:var(--text2);font-weight:600">Hmm, no definitions found for this one.</p>'}
        </div>
      </div>
    </div>`;
}

function attachCardEvents(entry) {
  const audioBtn = document.getElementById('audio-btn');
  if (audioBtn) {
    const audioUrl = ((entry.phonetics || []).find(p => p.audio && p.audio.startsWith('http')) || {}).audio;
    if (audioUrl) {
      audioBtn.addEventListener('click', () => {
        new Audio(audioUrl).play().catch(() => {});
        audioBtn.style.transform = 'scale(0.88)';
        setTimeout(() => audioBtn.style.transform = '', 200);
      });
    }
  }
  resultArea.querySelectorAll('.syn-chip, .ant-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const w = chip.dataset.word;
      if (w) { searchInput.value = w; clearBtn.style.display = 'flex'; doSearch(w); }
    });
  });
}

/* ══════════════════════════════════════════
   Not-Found card
══════════════════════════════════════════ */
function buildNotFound(word, corrections) {
  const msgs = [
    `Oops! We couldn't find "<strong>${esc(word)}</strong>" anywhere. 😅`,
    `Hmm, "<strong>${esc(word)}</strong>" doesn't ring a bell. 🤔`,
    `We searched high and low — no luck with "<strong>${esc(word)}</strong>". 🔍`,
  ];
  const msg = msgs[Math.floor(Math.random() * msgs.length)];
  return `
    <div class="not-found">
      <span class="not-found-icon">🧐</span>
      <h3>${msg}</h3>
      <p>${corrections.length
        ? `Maybe you meant one of these? (ranked by how close they are!)`
        : `Double-check your spelling or try a different word.`}</p>
      ${corrections.length ? `
        <div class="correction-chips" id="correction-chips">
          ${corrections.map(c => `
            <button class="corr-chip" data-word="${escAttr(c.word)}">
              ${esc(c.word)} <small style="opacity:0.65">(${c.distance} edit${c.distance > 1 ? 's' : ''})</small>
            </button>`).join('')}
        </div>` : ''}
    </div>`;
}

function attachNotFoundEvents() {
  document.querySelectorAll('#correction-chips .corr-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const w = chip.dataset.word;
      if (w) { searchInput.value = w; clearBtn.style.display = 'flex'; doSearch(w); }
    });
  });
}

/* ══════════════════════════════════════════
   Helpers
══════════════════════════════════════════ */
function esc(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function escAttr(s) { return esc(s); }

/* ── Auto-focus search ── */
searchInput.focus();
