const DB_DEFAULT_FILE = 'logo_prompt_database_combined_10000.csv';
    const FALLBACK_STYLE2 = 'rusty_grunge_logo_prompt_database_5000.csv';
    const FALLBACK_STYLE1 = 'logo_prompt_database_5000.csv';
    const FALLBACK_BATCH1 = 'batch_01_first_500.csv';
    const IDB_NAME = 'LogoPromptFactoryDB';
    const IDB_STORE_ITEMS = 'prompts';
    const IDB_STORE_IMAGES = 'images';
    let dbInstance = null;

    let fullDataset = [];
    let filteredDataset = [];
    let currentPage = 1;
    let pageSize = 20;

    // DOM Elements
    const $ = id => document.getElementById(id);
    const toastEl = $('toastMessage');
    const toastText = $('toastText');

    // UI Toast
    function showToast(msg) {
      toastText.textContent = msg;
      toastEl.classList.add('show');
      setTimeout(() => toastEl.classList.remove('show'), 2200);
    }

    // CSV Parser with quote and CRLF handling
    function parseCSV(text) {
      const rows = [];
      let entry = [];
      let cell = '';
      let insideQuote = false;

      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const nextChar = text[i + 1];

        if (char === '"' && insideQuote && nextChar === '"') {
          cell += '"';
          i++;
        } else if (char === '"') {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          entry.push(cell);
          cell = '';
        } else if ((char === '\r' || char === '\n') && !insideQuote) {
          if (char === '\r' && nextChar === '\n') i++;
          entry.push(cell);
          if (entry.some(c => c.trim() !== '')) rows.push(entry);
          entry = [];
          cell = '';
        } else {
          cell += char;
        }
      }
      if (cell.length > 0 || entry.length > 0) {
        entry.push(cell);
        rows.push(entry);
      }

      if (rows.length === 0) return [];
      const headers = rows.shift().map(h => h.replace(/^\uFEFF/, '').trim());
      return rows.map(r => {
        const item = {};
        headers.forEach((h, idx) => {
          item[h] = r[idx] !== undefined ? r[idx] : '';
        });
        return item;
      });
    }

    // Escape CSV cell
    function csvCell(v) {
      v = String(v ?? '');
      return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }

    // CSV Builder with UTF-8 BOM
    function buildCSV(items, cols) {
      const headers = cols.join(',');
      const rows = items.map(item => cols.map(c => csvCell(item[c])).join(','));
      return '\ufeff' + [headers, ...rows].join('\r\n');
    }

    // Download CSV
    function triggerDownload(filename, content) {
      const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    // INDEXEDDB SETUP FOR PERSISTENCE
    function initIndexedDB() {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open(IDB_NAME, 2);
        req.onupgradeneeded = e => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE_ITEMS)) {
            db.createObjectStore(IDB_STORE_ITEMS, { keyPath: 'prompt_id' });
          }
          if (!db.objectStoreNames.contains(IDB_STORE_IMAGES)) {
            db.createObjectStore(IDB_STORE_IMAGES, { keyPath: 'prompt_id' });
          }
        };
        req.onsuccess = e => {
          dbInstance = e.target.result;
          resolve(dbInstance);
        };
        req.onerror = e => reject(e);
      });
    }

    // Save individual item to IndexedDB
    async function persistItem(item) {
      if (!dbInstance) return;
      return new Promise(resolve => {
        const tx = dbInstance.transaction(IDB_STORE_ITEMS, 'readwrite');
        const store = tx.objectStore(IDB_STORE_ITEMS);
        store.put(item);
        tx.oncomplete = () => {
          $('syncText').textContent = 'Saved just now';
          resolve();
        };
      });
    }

    // Save image blob to IndexedDB
    async function saveImageBlob(promptId, dataUrl) {
      if (!dbInstance) return;
      return new Promise(resolve => {
        const tx = dbInstance.transaction(IDB_STORE_IMAGES, 'readwrite');
        const store = tx.objectStore(IDB_STORE_IMAGES);
        store.put({ prompt_id: promptId, dataUrl: dataUrl });
        tx.oncomplete = () => resolve();
      });
    }

    // Load image blob from IndexedDB
    async function getImageBlob(promptId) {
      if (!dbInstance) return null;
      return new Promise(resolve => {
        const tx = dbInstance.transaction(IDB_STORE_IMAGES, 'readonly');
        const store = tx.objectStore(IDB_STORE_IMAGES);
        const req = store.get(promptId);
        req.onsuccess = () => resolve(req.result ? req.result.dataUrl : null);
        req.onerror = () => resolve(null);
      });
    }

    // Bulk load saved items from IndexedDB
    async function getAllPersistedItems() {
      if (!dbInstance) return [];
      return new Promise(resolve => {
        const tx = dbInstance.transaction(IDB_STORE_ITEMS, 'readonly');
        const store = tx.objectStore(IDB_STORE_ITEMS);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    }

    // Populate filter dropdowns
    function populateDropdown(elId, key) {
      const el = $(elId);
      const defaultOpt = el.options[0];
      el.innerHTML = '';
      el.appendChild(defaultOpt);
      const uniqueVals = [...new Set(fullDataset.map(r => r[key]).filter(Boolean))].sort();
      uniqueVals.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        el.appendChild(opt);
      });
    }

    function initFilters() {
      populateDropdown('filterStyleFamily', 'style_family');
      populateDropdown('filterBatch', 'batch_id');
      populateDropdown('filterIndustry', 'industry');
      populateDropdown('filterStyle', 'style');
      populateDropdown('filterPalette', 'palette');
    }

    // Update Statistics Bar
    function updateStats() {
      $('statTotal').textContent = fullDataset.length.toLocaleString();
      $('statFiltered').textContent = filteredDataset.length.toLocaleString();
      $('statPass').textContent = fullDataset.filter(r => r.curation_status === 'PASS').length.toLocaleString();
      $('statVector').textContent = fullDataset.filter(r => r.vector_status === 'QA_PASS').length.toLocaleString();
      $('statIp').textContent = fullDataset.filter(r => r.ip_review_status === 'PASS').length.toLocaleString();
      if ($('headerPromptCount')) {
        $('headerPromptCount').textContent = `${fullDataset.length.toLocaleString()} Prompts • Dual Style`;
      }
    }

    // Filter Application
    function applyFilters() {
      const q = $('searchInput').value.toLowerCase().trim();
      const fam = $('filterStyleFamily').value;
      const b = $('filterBatch').value;
      const ind = $('filterIndustry').value;
      const sty = $('filterStyle').value;
      const pal = $('filterPalette').value;
      const gen = $('filterGen').value;
      const cur = $('filterCur').value;
      const vec = $('filterVec').value;
      const ip = $('filterIp').value;

      // Sync active tab styling
      document.querySelectorAll('.style-tab-btn').forEach(btn => {
        if ((btn.dataset.styleFamily || '') === fam) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      filteredDataset = fullDataset.filter(r => {
        const matchesFamily = !fam || r.style_family === fam;

        const matchesQuery = !q || [
          r.prompt_id, r.brand_name, r.industry, r.style, r.style_family,
          r.symbol_concept, r.palette, r.prompt_en, r.keywords,
          r.microstock_title, r.microstock_title_short, r.description
        ].join(' ').toLowerCase().includes(q);

        const matchesBatch = !b || r.batch_id === b;
        const matchesInd = !ind || r.industry === ind;
        const matchesSty = !sty || r.style === sty;
        const matchesPal = !pal || r.palette === pal;
        const matchesGen = !gen || r.generation_status === gen;
        const matchesCur = !cur || r.curation_status === cur;
        const matchesVec = !vec || r.vector_status === vec;
        const matchesIp = !ip || r.ip_review_status === ip;

        return matchesFamily && matchesQuery && matchesBatch && matchesInd && matchesSty &&
               matchesPal && matchesGen && matchesCur && matchesVec && matchesIp;
      });

      currentPage = 1;
      renderCards();
      updateStats();
    }

    function escapeHtml(str) {
      return String(str ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[c]));
    }

    function renderKeywordBadges(keywordsStr) {
      if (!keywordsStr) return '';
      const kwList = keywordsStr.split(',').map(s => s.trim()).filter(Boolean);
      const top10 = kwList.slice(0, 10);
      const rest = kwList.slice(10);
      
      let html = '<div class="kw-cloud">';
      top10.forEach((kw, idx) => {
        html += `<span class="kw-tag top10" title="Keyword Utama #${idx + 1} (Pengaruh Tertinggi)">⭐ ${escapeHtml(kw)}</span>`;
      });
      rest.forEach((kw, idx) => {
        html += `<span class="kw-tag" title="Keyword #${idx + 11}">${escapeHtml(kw)}</span>`;
      });
      html += '</div>';
      return html;
    }

    // Render Cards in Virtual Pagination (Robust & Defensive)
    async function renderCards() {
      const container = $('cardsContainer');
      if (!container) return;

      if (!Array.isArray(filteredDataset)) {
        filteredDataset = [];
      }

      const totalItems = filteredDataset.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
      currentPage = Math.min(Math.max(1, currentPage), totalPages);

      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = Math.min(startIndex + pageSize, totalItems);
      const pageItems = totalItems > 0 ? filteredDataset.slice(startIndex, endIndex) : [];

      if (pageItems.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">&#128269;</div>
            <h3 style="font-size: 16px; margin-bottom: 6px;">No Prompts Matched Your Criteria</h3>
            <p style="font-size: 13px; color: var(--text-muted); max-width: 400px; margin: 0 auto;">
              Try loosening your search query or resetting filters in the left sidebar to view the database.
            </p>
          </div>
        `;
      } else {
        container.innerHTML = pageItems.map(r => {
          const isStyle1 = (r.style_family && r.style_family.includes('Style 1')) || (r.style_family === 'Style 1: Vintage Badge & Emblem');
          const familyBadge = isStyle1
            ? `<span class="badge-family-1" title="Style 1: Vintage Heraldic / Americana Badge Container">🏷️ Style 1: Badge &amp; Emblem</span>`
            : `<span class="badge-family-2" title="Style 2: Minimalist Standalone Icon + Wordmark (No Badge/Frame)">⚡ Style 2: Icon + Wordmark</span>`;

          return `
          <article class="card" data-id="${r.prompt_id}">
            <div class="card-header">
              <div>
                <div class="card-id-batch">
                  <span class="card-id">${escapeHtml(r.prompt_id)}</span>
                  <span>${escapeHtml(r.batch_id)}</span>
                  ${familyBadge}
                </div>
                <div class="card-brand">${escapeHtml(r.brand_name)}</div>
                <div class="card-industry">${escapeHtml(r.industry)}</div>
              </div>
              <button class="btn btn-sm btn-primary" data-action="copy" data-id="${r.prompt_id}">
                Salin Prompt
              </button>
            </div>

            <div class="tag-chips">
              <span class="chip chip-accent">${escapeHtml(r.style)}</span>
              <span class="chip">${escapeHtml(r.symbol_code)}</span>
              <span class="chip">${escapeHtml(r.palette_code)}</span>
              <span class="chip">${escapeHtml(r.composition_code)}</span>
              <span class="chip">${escapeHtml(r.detail_code)}</span>
            </div>

            <div class="prompt-box" data-action="copy-box" data-id="${r.prompt_id}" title="Klik untuk langsung menyalin teks prompt ini">
              <div class="prompt-text">${escapeHtml(r.prompt_en)}</div>
            </div>

            <div class="card-buttons">
              <button class="btn btn-sm" data-action="neg" data-id="${r.prompt_id}">Salin Negative</button>
              <button class="btn btn-sm" data-action="both" data-id="${r.prompt_id}">Salin Keduanya</button>
              <button class="btn btn-sm" data-action="inspect" data-id="${r.prompt_id}">🔍 Buka / Edit</button>
            </div>

            <!-- IMAGE DROPZONE & PREVIEW -->
            <div class="image-dropzone" data-action="upload-zone" data-id="${r.prompt_id}">
              <img class="image-preview-thumb" id="img-preview-${r.prompt_id}" alt="Generated Logo Preview">
              <span class="dropzone-label" id="img-label-${r.prompt_id}">
                Click or Drop Local Image / URL Preview
              </span>
              <input type="file" class="dropzone-file-input" accept="image/*" data-id="${r.prompt_id}">
            </div>

            <!-- STATUS MATRIX -->
            <div class="status-matrix">
              <div class="status-item">
                <label>Generation</label>
                <select class="status-select val-${r.generation_status}" data-id="${r.prompt_id}" data-key="generation_status">
                  <option value="NOT_STARTED" ${r.generation_status==='NOT_STARTED'?'selected':''}>NOT_STARTED</option>
                  <option value="GENERATED" ${r.generation_status==='GENERATED'?'selected':''}>GENERATED</option>
                  <option value="REGENERATE" ${r.generation_status==='REGENERATE'?'selected':''}>REGENERATE</option>
                </select>
              </div>
              <div class="status-item">
                <label>Curation</label>
                <select class="status-select val-${r.curation_status}" data-id="${r.prompt_id}" data-key="curation_status">
                  <option value="PENDING" ${r.curation_status==='PENDING'?'selected':''}>PENDING</option>
                  <option value="PASS" ${r.curation_status==='PASS'?'selected':''}>PASS</option>
                  <option value="REJECT" ${r.curation_status==='REJECT'?'selected':''}>REJECT</option>
                  <option value="REVIEW" ${r.curation_status==='REVIEW'?'selected':''}>REVIEW</option>
                </select>
              </div>
              <div class="status-item">
                <label>Vector QA</label>
                <select class="status-select val-${r.vector_status}" data-id="${r.prompt_id}" data-key="vector_status">
                  <option value="NOT_STARTED" ${r.vector_status==='NOT_STARTED'?'selected':''}>NOT_STARTED</option>
                  <option value="REDRAWN" ${r.vector_status==='REDRAWN'?'selected':''}>REDRAWN</option>
                  <option value="CLEANED" ${r.vector_status==='CLEANED'?'selected':''}>CLEANED</option>
                  <option value="QA_PASS" ${r.vector_status==='QA_PASS'?'selected':''}>QA_PASS</option>
                </select>
              </div>
              <div class="status-item">
                <label>IP Review</label>
                <select class="status-select val-${r.ip_review_status}" data-id="${r.prompt_id}" data-key="ip_review_status">
                  <option value="PENDING" ${r.ip_review_status==='PENDING'?'selected':''}>PENDING</option>
                  <option value="PASS" ${r.ip_review_status==='PASS'?'selected':''}>PASS</option>
                  <option value="REVIEW" ${r.ip_review_status==='REVIEW'?'selected':''}>REVIEW</option>
                  <option value="REJECT" ${r.ip_review_status==='REJECT'?'selected':''}>REJECT</option>
                </select>
              </div>
            </div>

            <!-- COLLAPSIBLE METADATA & MICROSTOCK SEO -->
            <details class="metadata-drawer">
              <summary>
                <div class="drawer-summary-title">
                  <span>📦 Metadata &amp; Microstock SEO</span>
                  <span class="drawer-badge-pill">Adobe Stock &bull; Freepik &bull; Shutterstock</span>
                </div>
                <span style="font-size: 11px; color: var(--text-dim);">&#9662; Buka Panel</span>
              </summary>
              
              <div class="microstock-container">
                <!-- 1. FULL TITLE -->
                <div class="meta-block">
                  <div class="meta-block-header">
                    <label class="meta-label">
                      <span>Title (Standard / Shutterstock / Freepik)</span>
                      <span class="char-counter">${(r.microstock_title || '').length} karakter</span>
                    </label>
                    <button class="btn btn-xs btn-outline" data-action="copy-title" data-id="${r.prompt_id}">📋 Salin Title</button>
                  </div>
                  <div class="meta-field-readonly">${escapeHtml(r.microstock_title || '')}</div>
                </div>

                <!-- 2. SHORT TITLE (ADOBE STOCK <= 70 CHARS) -->
                <div class="meta-block">
                  <div class="meta-block-header">
                    <label class="meta-label">
                      <span>Opsi Lebih Pendek (Batas Adobe Stock 70 Karakter)</span>
                      <span class="char-counter ${(r.microstock_title_short || '').length <= 70 ? 'char-safe' : 'char-warn'}">
                        ${(r.microstock_title_short || '').length}/70 Karakter ${(r.microstock_title_short || '').length <= 70 ? '✓ Aman' : '⚠ Melebihi Batas'}
                      </span>
                    </label>
                    <button class="btn btn-xs btn-outline" data-action="copy-short-title" data-id="${r.prompt_id}">📋 Salin Short Title</button>
                  </div>
                  <div class="meta-field-readonly" style="font-weight: 500;">${escapeHtml(r.microstock_title_short || '')}</div>
                </div>

                <!-- 3. COMMERCIAL DESCRIPTION -->
                <div class="meta-block">
                  <div class="meta-block-header">
                    <label class="meta-label">
                      <span>Description (Komersial &amp; Detail Vektor)</span>
                    </label>
                    <button class="btn btn-xs btn-outline" data-action="copy-desc" data-id="${r.prompt_id}">📋 Salin Deskripsi</button>
                  </div>
                  <textarea class="meta-textarea" data-id="${r.prompt_id}" data-key="description">${escapeHtml(r.description || '')}</textarea>
                </div>

                <!-- 4. KEYWORDS (PRIORITAS URUT DARI YANG PALING PENTING) -->
                <div class="meta-block">
                  <div class="meta-block-header">
                    <label class="meta-label">
                      <span>Keywords (Urut Prioritas · ${(r.keywords || '').split(',').filter(s => s.trim()).length} Tags)</span>
                      <span class="top10-indicator">⭐ 10 Pertama Paling Berpengaruh</span>
                    </label>
                    <div class="meta-header-btns">
                      <button class="btn btn-xs btn-accent" data-action="copy-top10" data-id="${r.prompt_id}">⭐ Salin 10 Utama</button>
                      <button class="btn btn-xs btn-outline" data-action="copy-keywords" data-id="${r.prompt_id}">📋 Salin Semua (CSV)</button>
                    </div>
                  </div>
                  ${renderKeywordBadges(r.keywords)}
                  <textarea class="meta-textarea" style="margin-top: 6px; min-height: 44px;" data-id="${r.prompt_id}" data-key="keywords">${escapeHtml(r.keywords || '')}</textarea>
                </div>

                <!-- 5. ALL-IN-ONE QUICK ACTION -->
                <div class="meta-actions-bar">
                  <button class="btn btn-sm btn-primary" data-action="copy-all-micro" data-id="${r.prompt_id}">
                    ✨ Salin Paket Lengkap Microstock (Title, Short, Desc, Keywords)
                  </button>
                  <button class="btn btn-sm btn-outline" data-action="copy-filename" data-id="${r.prompt_id}">
                    📁 Salin Nama File (${escapeHtml(r.suggested_filename)}.eps)
                  </button>
                </div>

                <!-- 6. TIPS OPTIMASI MICROSTOCK & ILLUSTRATOR -->
                <div class="tips-optimasi-box">
                  <div class="tips-title">💡 Panduan Produksi Illustrator &amp; Microstock:</div>
                  <ul>
                    <li><strong>Kebersihan Vektor (Auto-Trace):</strong> Prompt disetting flat 2D solid tanpa bintik grunge/noise/speckles. Di Illustrator, gunakan <em>Window &rarr; Image Trace (Preset: Silhouettes / Black &amp; White Logo, Threshold ~128) &rarr; Expand</em> untuk hasil kurva mulus tanpa serpihan titik kotor.</li>
                    <li><strong>Teks &amp; Font Asli:</strong> AI menghasilkan banner placeholder terisolasi (misal: "BRAND NAME"). Di Illustrator, gunakan <em>Direct Selection Tool (A)</em> untuk menghapus teks AI, lalu gunakan <em>Type Tool (T)</em> atau <em>Type on a Path</em> dengan font vektor asli agar teks bisa diedit oleh pembeli template.</li>
                    <li><strong>Template Universal:</strong> Desain memakai placeholder universal ("BRAND NAME", "SLOGAN HERE") sehingga langsung siap dipasarkan sebagai Logo Template.</li>
                    <li><strong>Keyword 10 pertama paling berpengaruh:</strong> Konsep utama (industri, objek visual, logo, badge, template) ditaruh di awal.</li>
                    <li><strong>Bebas Merek &amp; Kata Menyesatkan:</strong> Keyword bersih dari merek rekaan dan tahun agar mematuhi aturan platform.</li>
                  </ul>
                </div>

                <!-- 7. PRODUCTION & LEGAL CLEARANCE -->
                <div class="meta-block" style="margin-top: 4px;">
                  <label class="meta-label"><span>Similarity &amp; Legal Clearance Notes</span></label>
                  <textarea class="meta-textarea" data-id="${r.prompt_id}" data-key="similarity_notes" placeholder="Catatan clearance kemiripan atau trademark...">${escapeHtml(r.similarity_notes || '')}</textarea>
                </div>
              </div>
            </details>
          </article>
        `;
      }).join('');

        // Load preview images (from IndexedDB or URL)
        for (const item of pageItems) {
          const imgEl = $(`img-preview-${item.prompt_id}`);
          const labelEl = $(`img-label-${item.prompt_id}`);
          if (imgEl) {
            const blobData = await getImageBlob(item.prompt_id);
            if (blobData) {
              imgEl.src = blobData;
              imgEl.style.display = 'block';
              labelEl.textContent = 'Uploaded Local Preview';
            } else if (item.source_image && /^https?:\/\//i.test(item.source_image)) {
              imgEl.src = item.source_image;
              imgEl.style.display = 'block';
              labelEl.textContent = 'Remote URL Preview';
            }
          }
        }
      }

      // Pagination Controls
      $('paginationInfo').textContent = filteredDataset.length > 0 
        ? `Showing ${(startIndex + 1).toLocaleString()} - ${endIndex.toLocaleString()} of ${filteredDataset.length.toLocaleString()} prompts`
        : '0 results';
      $('pageCurrentIndicator').textContent = `Page ${currentPage} / ${totalPages}`;
      $('btnPrevPage').disabled = currentPage <= 1;
      $('btnNextPage').disabled = currentPage >= totalPages;
    }

    // BULLETPROOF CLIPBOARD UTILITY WITH MULTI-LAYER FALLBACK & BUTTON ANIMATION
    async function copyToClipboard(text, btnElement, feedbackMsg = 'Prompt tersalin ke clipboard!') {
      if (!text) {
        showToast('Teks kosong atau tidak ditemukan');
        return false;
      }

      let success = false;

      // Method 1: Modern Async Clipboard API (for secure contexts / localhost)
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          success = true;
        } catch (err) {
          console.warn('navigator.clipboard failed, falling back to execCommand:', err);
        }
      }

      // Method 2: Hidden Textarea execCommand Fallback (works everywhere: file://, HTTP, LAN, WebViews)
      if (!success) {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '0';
          ta.style.left = '0';
          ta.style.width = '2em';
          ta.style.height = '2em';
          ta.style.padding = '0';
          ta.style.border = 'none';
          ta.style.outline = 'none';
          ta.style.boxShadow = 'none';
          ta.style.background = 'transparent';
          ta.style.opacity = '0';
          ta.style.zIndex = '-9999';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ta.setSelectionRange(0, text.length);
          success = document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (err) {
          console.error('execCommand copy fallback failed:', err);
        }
      }

      // Direct Visual Feedback on the Button
      if (btnElement) {
        const origHtml = btnElement.getAttribute('data-orig-html') || btnElement.innerHTML;
        if (!btnElement.hasAttribute('data-orig-html')) {
          btnElement.setAttribute('data-orig-html', origHtml);
        }
        btnElement.style.transition = 'all 0.2s ease';
        btnElement.style.background = '#10b981';
        btnElement.style.borderColor = '#10b981';
        btnElement.style.color = '#ffffff';
        btnElement.innerHTML = `✓ Tersalin!`;
        setTimeout(() => {
          btnElement.innerHTML = origHtml;
          btnElement.style.background = '';
          btnElement.style.borderColor = '';
          btnElement.style.color = '';
        }, 1800);
      }

      showToast(success ? `✓ ${feedbackMsg}` : 'Gagal menyalin otomatis, silakan salin manual.');
      return success;
    }

    // Inspect Single Prompt Modal
    function openInspectModal(item) {
      $('modalTitle').textContent = `[${item.prompt_id}] ${item.brand_name} (${item.industry})`;
      $('modalDesc').textContent = 'Anda dapat menyalin langsung teks di bawah atau mengklik tombol Salin:';
      $('batchButtonsRow').style.display = 'none';
      $('modalBatchContent').value = `${item.prompt_en}\n\nNEGATIVE PROMPT:\n${item.negative_prompt}`;
      $('batchModal').classList.add('active');
      setTimeout(() => {
        $('modalBatchContent').focus();
        $('modalBatchContent').select();
      }, 100);
    }

    // EVENT LISTENERS FOR CARDS
    $('cardsContainer').addEventListener('click', async e => {
      // 1. Button click
      const btn = e.target.closest('button');
      if (btn && btn.dataset.action && btn.dataset.id) {
        const id = btn.dataset.id;
        const item = fullDataset.find(r => r.prompt_id === id);
        if (!item) return;

        if (btn.dataset.action === 'copy') {
          await copyToClipboard(item.prompt_en, btn, `Prompt [${id}] tersalin!`);
        } else if (btn.dataset.action === 'neg') {
          await copyToClipboard(item.negative_prompt, btn, `Negative prompt [${id}] tersalin!`);
        } else if (btn.dataset.action === 'both') {
          await copyToClipboard(`${item.prompt_en}\n\nNEGATIVE PROMPT:\n${item.negative_prompt}`, btn, `Prompt & Negative [${id}] tersalin!`);
        } else if (btn.dataset.action === 'inspect') {
          openInspectModal(item);
        } else if (btn.dataset.action === 'copy-title') {
          await copyToClipboard(item.microstock_title || '', btn, `Title [${id}] tersalin!`);
        } else if (btn.dataset.action === 'copy-short-title') {
          await copyToClipboard(item.microstock_title_short || '', btn, `Short Title [${id}] tersalin!`);
        } else if (btn.dataset.action === 'copy-desc') {
          await copyToClipboard(item.description || '', btn, `Deskripsi [${id}] tersalin!`);
        } else if (btn.dataset.action === 'copy-keywords') {
          await copyToClipboard(item.keywords || '', btn, `Keywords [${id}] tersalin!`);
        } else if (btn.dataset.action === 'copy-top10') {
          const top10 = (item.keywords || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 10).join(', ');
          await copyToClipboard(top10, btn, `Top 10 Keywords [${id}] tersalin!`);
        } else if (btn.dataset.action === 'copy-all-micro') {
          const bundle = `Title:\n${item.microstock_title || ''}\n\nOpsi Lebih Pendek (Batas Adobe Stock 70 Karakter):\n${item.microstock_title_short || ''}\n\nDescription:\n${item.description || ''}\n\nKeywords (Urut Prioritas):\n${item.keywords || ''}`;
          await copyToClipboard(bundle, btn, `Paket Lengkap Microstock [${id}] tersalin!`);
        } else if (btn.dataset.action === 'copy-filename') {
          await copyToClipboard(`${item.suggested_filename}.eps`, btn, `Nama file [${id}] tersalin!`);
        }
        return;
      }

      // 2. Click directly on the Prompt Box to copy
      const promptBox = e.target.closest('.prompt-box');
      if (promptBox && promptBox.dataset.id) {
        const id = promptBox.dataset.id;
        const item = fullDataset.find(r => r.prompt_id === id);
        if (item) {
          promptBox.classList.add('copied');
          setTimeout(() => promptBox.classList.remove('copied'), 1500);
          await copyToClipboard(item.prompt_en, null, `Prompt [${id}] tersalin!`);
        }
        return;
      }

      // 3. Check dropzone click
      const dropzone = e.target.closest('.image-dropzone');
      if (dropzone && e.target.tagName !== 'INPUT') {
        const input = dropzone.querySelector('input[type="file"]');
        if (input) input.click();
      }
    });

    // File input changes for local image upload
    $('cardsContainer').addEventListener('change', async e => {
      const el = e.target;
      if (el.type === 'file' && el.dataset.id) {
        const file = el.files[0];
        if (!file) return;
        const promptId = el.dataset.id;
        const reader = new FileReader();
        reader.onload = async event => {
          const dataUrl = event.target.result;
          await saveImageBlob(promptId, dataUrl);
          const img = $(`img-preview-${promptId}`);
          const label = $(`img-label-${promptId}`);
          if (img) {
            img.src = dataUrl;
            img.style.display = 'block';
          }
          if (label) label.textContent = 'Uploaded Local Preview';
          const item = fullDataset.find(r => r.prompt_id === promptId);
          if (item) {
            item.source_image = file.name;
            await persistItem(item);
          }
          showToast(`Attached image to ${promptId}`);
        };
        reader.readAsDataURL(file);
        return;
      }

      // Status selector change
      if (el.classList.contains('status-select') && el.dataset.id) {
        const promptId = el.dataset.id;
        const key = el.dataset.key;
        const item = fullDataset.find(r => r.prompt_id === promptId);
        if (item) {
          item[key] = el.value;
          el.className = `status-select val-${el.value}`;
          await persistItem(item);
          updateStats();
        }
      }
    });

    // Drag and Drop support for image dropzone
    $('cardsContainer').addEventListener('dragover', e => {
      const zone = e.target.closest('.image-dropzone');
      if (zone) {
        e.preventDefault();
        zone.style.borderColor = 'var(--primary)';
      }
    });
    $('cardsContainer').addEventListener('dragleave', e => {
      const zone = e.target.closest('.image-dropzone');
      if (zone) {
        zone.style.borderColor = 'var(--surface-border)';
      }
    });
    $('cardsContainer').addEventListener('drop', e => {
      const zone = e.target.closest('.image-dropzone');
      if (zone) {
        e.preventDefault();
        zone.style.borderColor = 'var(--surface-border)';
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
          const promptId = zone.dataset.id;
          const reader = new FileReader();
          reader.onload = async evt => {
            const dataUrl = evt.target.result;
            await saveImageBlob(promptId, dataUrl);
            const img = $(`img-preview-${promptId}`);
            const label = $(`img-label-${promptId}`);
            if (img) {
              img.src = dataUrl;
              img.style.display = 'block';
            }
            if (label) label.textContent = 'Dropped Local Preview';
            const item = fullDataset.find(r => r.prompt_id === promptId);
            if (item) {
              item.source_image = files[0].name;
              await persistItem(item);
            }
            showToast(`Attached image to ${promptId}`);
          };
          reader.readAsDataURL(files[0]);
        }
      }
    });

    // Textarea input changes (Metadata auto-save)
    let autoSaveTimer = null;
    $('cardsContainer').addEventListener('input', e => {
      const el = e.target;
      if (el.tagName === 'TEXTAREA' && el.dataset.id && el.dataset.key) {
        const promptId = el.dataset.id;
        const key = el.dataset.key;
        const item = fullDataset.find(r => r.prompt_id === promptId);
        if (item) {
          item[key] = el.value;
          clearTimeout(autoSaveTimer);
          $('syncText').textContent = 'Saving...';
          autoSaveTimer = setTimeout(async () => {
            await persistItem(item);
          }, 400);
        }
      }
    });

    // SEARCH & FILTERS
    let debounceTimer;
    $('searchInput').addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(applyFilters, 180);
    });

    // Tab Switcher for Style Family
    const switchTabsEl = $('styleSwitchTabs');
    if (switchTabsEl) {
      switchTabsEl.addEventListener('click', e => {
        const btn = e.target.closest('.style-tab-btn');
        if (!btn) return;
        const targetFamily = btn.dataset.styleFamily || '';
        $('filterStyleFamily').value = targetFamily;
        applyFilters();
      });
    }

    ['filterStyleFamily', 'filterBatch', 'filterIndustry', 'filterStyle', 'filterPalette',
     'filterGen', 'filterCur', 'filterVec', 'filterIp'].forEach(id => {
      $(id).addEventListener('change', applyFilters);
    });

    $('btnResetFilters').addEventListener('click', () => {
      $('searchInput').value = '';
      ['filterStyleFamily', 'filterBatch', 'filterIndustry', 'filterStyle', 'filterPalette',
       'filterGen', 'filterCur', 'filterVec', 'filterIp'].forEach(id => {
        $(id).value = '';
      });
      applyFilters();
      showToast('Filters reset');
    });

    // PAGINATION
    $('btnPrevPage').addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderCards();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    $('btnNextPage').addEventListener('click', () => {
      const totalPages = Math.ceil(filteredDataset.length / pageSize);
      if (currentPage < totalPages) {
        currentPage++;
        renderCards();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    $('selectPageSize').addEventListener('change', e => {
      pageSize = parseInt(e.target.value, 10);
      currentPage = 1;
      renderCards();
    });

    // EXPORTS
    const ALL_COLS = [
      'prompt_id', 'batch_id', 'style_family', 'industry_code', 'industry', 'style_code', 'style',
      'symbol_code', 'symbol_concept', 'palette_code', 'palette',
      'composition_code', 'composition', 'detail_code', 'detail_level',
      'brand_name', 'brand_name_note', 'prompt_en', 'negative_prompt',
      'source_image', 'illustrator_master', 'generation_status', 'curation_status',
      'vector_status', 'ip_review_status', 'metadata_status', 'marketplace_status',
      'similarity_notes', 'keywords', 'description', 'suggested_filename', 'notes',
      'microstock_title', 'microstock_title_short'
    ];

    function exportMicrostockCSV(dataset, filename) {
      const mapped = dataset.map(r => ({
        Filename: `${r.suggested_filename}.eps`,
        Title: r.microstock_title || '',
        Title_Short_Adobe: r.microstock_title_short || '',
        Description: r.description || '',
        Keywords: r.keywords || '',
        Category: r.industry || ''
      }));
      const cols = ['Filename', 'Title', 'Title_Short_Adobe', 'Description', 'Keywords', 'Category'];
      const headers = cols.join(',');
      const rows = mapped.map(item => cols.map(c => csvCell(item[c])).join(','));
      const csvStr = '\ufeff' + [headers, ...rows].join('\r\n');
      triggerDownload(filename, csvStr);
    }

    $('btnExportMicrostockFiltered').addEventListener('click', () => {
      exportMicrostockCSV(filteredDataset, `microstock_metadata_filtered_${filteredDataset.length}.csv`);
      showToast(`Exported ${filteredDataset.length} items to Microstock CSV!`);
    });

    $('btnExportMicrostockAll').addEventListener('click', () => {
      exportMicrostockCSV(fullDataset, `microstock_metadata_all_5000.csv`);
      showToast(`Exported all ${fullDataset.length.toLocaleString()} items to Microstock CSV!`);
    });

    $('btnExportFiltered').addEventListener('click', () => {
      const csvStr = buildCSV(filteredDataset, ALL_COLS);
      triggerDownload(`logo_prompts_filtered_${filteredDataset.length}.csv`, csvStr);
      showToast(`Exported ${filteredDataset.length} filtered items`);
    });

    $('btnExportAll').addEventListener('click', () => {
      const csvStr = buildCSV(fullDataset, ALL_COLS);
      triggerDownload('logo_prompt_database_5000_export.csv', csvStr);
      showToast('Exported full 5,000 database');
    });

    $('btnExportMeta').addEventListener('click', () => {
      const metaCols = [
        'prompt_id', 'brand_name', 'industry', 'style', 'symbol_concept',
        'palette', 'microstock_title', 'microstock_title_short',
        'keywords', 'description', 'suggested_filename',
        'curation_status', 'vector_status', 'ip_review_status'
      ];
      const csvStr = buildCSV(fullDataset, metaCols);
      triggerDownload('logo_metadata_export.csv', csvStr);
      showToast('Exported metadata CSV');
    });

    // ILLUSTRATOR ASSET PACK MANIFEST EXPORT
    $('btnAiPack').addEventListener('click', () => {
      const approvedItems = fullDataset.filter(r => r.curation_status === 'PASS');
      const targetItems = approvedItems.length > 0 ? approvedItems : fullDataset.slice(0, 50);

      const manifest = {
        project: "Logo Prompt Factory 5,000",
        totalItems: targetItems.length,
        items: targetItems.map(item => ({
          prompt_id: item.prompt_id,
          brand_name: item.brand_name,
          industry: item.industry,
          style: item.style,
          symbol_concept: item.symbol_concept,
          suggested_ai_filename: `${item.suggested_filename}.ai`,
          keywords: item.keywords,
          description: item.description,
          vector_qa_criteria: [
            "Pure vector paths (zero raster brushes)",
            "Closed paths & merged overlapping shapes (Pathfinder Unite)",
            "Monochrome silhouette test verified",
            "16px icon legibility verified"
          ]
        }))
      };

      const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'illustrator_production_manifest.json';
      a.click();
      showToast(`Generated Illustrator pack manifest (${targetItems.length} items)`);
    });

    // SUB-BATCH MODAL
    function openSubBatchModal(count) {
      $('modalTitle').textContent = `Flow AI Sub-Batch Copier (${count} Prompts)`;
      $('modalDesc').textContent = 'Pilih jumlah sub-batch untuk disalin langsung ke Flow AI / Midjourney / Stable Diffusion:';
      $('batchButtonsRow').style.display = 'flex';
      const slice = filteredDataset.slice(0, count);
      const formatted = slice.map((r, i) => 
        `# [${r.prompt_id}] ${r.brand_name} (${r.industry} · ${r.style})\nPROMPT:\n${r.prompt_en}\n\nNEGATIVE:\n${r.negative_prompt}`
      ).join('\n\n' + '='.repeat(60) + '\n\n');

      $('modalBatchContent').value = formatted;
      $('batchModal').classList.add('active');
    }

    $('btnBatchExport').addEventListener('click', () => openSubBatchModal(25));
    $('btnCopyQuick25').addEventListener('click', async () => {
      const slice = filteredDataset.slice(0, 25);
      const formatted = slice.map(r => `[${r.prompt_id}] ${r.prompt_en}\nNEGATIVE: ${r.negative_prompt}`).join('\n\n---\n\n');
      await copyToClipboard(formatted, $('btnCopyQuick25'), '25 prompt sub-batch tersalin!');
    });

    $('btnCloseModal').addEventListener('click', () => $('batchModal').classList.remove('active'));
    $('btnCopyModalClipboard').addEventListener('click', async () => {
      await copyToClipboard($('modalBatchContent').value, $('btnCopyModalClipboard'), 'Semua teks di modal tersalin!');
    });

    // MICROSTOCK TIPS MODAL LISTENERS
    $('btnMicrostockTipsModal').addEventListener('click', () => {
      $('microstockGuideModal').classList.add('active');
    });
    $('btnCloseMicrostockModal').addEventListener('click', () => {
      $('microstockGuideModal').classList.remove('active');
    });
    $('btnUnderstandMicrostock').addEventListener('click', () => {
      $('microstockGuideModal').classList.remove('active');
    });

    // Quick size buttons inside modal
    document.querySelectorAll('[data-batch-size]').forEach(btn => {
      btn.addEventListener('click', e => {
        const size = parseInt(e.target.dataset.batchSize, 10);
        openSubBatchModal(size);
      });
    });

    // THEME TOGGLE
    let currentTheme = localStorage.getItem('lpf_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);

    $('themeToggle').addEventListener('click', () => {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', currentTheme);
      localStorage.setItem('lpf_theme', currentTheme);
      showToast(`Switched to ${currentTheme} mode`);
    });

    // MANUAL CSV IMPORT
    $('fileCsvInput').addEventListener('change', async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = parseCSV(text);
        if (parsed.length === 0) throw new Error('No valid records found in CSV');
        fullDataset = parsed;
        initFilters();
        applyFilters();
        showToast(`Imported ${parsed.length.toLocaleString()} prompts successfully!`);
      } catch (err) {
        alert('CSV Import error: ' + err.message);
      }
    });

    // DATASET LOADER & SWITCHER
    async function loadDataset(filename) {
      try {
        showToast(`Memuat ${filename}...`);
        let res = await fetch(filename);
        if (!res.ok) {
          if (filename !== DB_DEFAULT_FILE) {
            res = await fetch(DB_DEFAULT_FILE);
          } else {
            res = await fetch(FALLBACK_STYLE2);
          }
        }
        if (!res.ok) res = await fetch(FALLBACK_STYLE1);
        if (!res.ok) throw new Error('Status ' + res.status);

        const rawCSV = await res.text();
        fullDataset = parseCSV(rawCSV);

        // Merge any persisted modifications from IndexedDB
        const savedEdits = await getAllPersistedItems();
        if (savedEdits && savedEdits.length > 0) {
          const editMap = new Map(savedEdits.map(x => [x.prompt_id, x]));
          fullDataset = fullDataset.map(r => {
            const edit = editMap.get(r.prompt_id);
            return edit ? { ...r, ...edit } : r;
          });
        }

        if ($('selectDataset')) {
          $('selectDataset').value = filename;
        }

        initFilters();
        applyFilters();
        showToast(`Berhasil memuat ${fullDataset.length.toLocaleString()} prompt!`);
      } catch (err) {
        console.warn('Could not auto-fetch CSV via HTTP:', err);
        $('cardsContainer').innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">&#128194;</div>
            <h3 style="font-size: 18px; margin-bottom: 8px;">Run Local Web Server or Import CSV</h3>
            <p style="font-size: 13px; color: var(--text-muted); max-width: 500px; margin: 0 auto 16px;">
              Because modern browsers block <code>fetch()</code> on <code>file:///</code> paths for security, please run the local server or click <strong>Import New CSV</strong> in the left sidebar to load <code>${filename}</code>.
            </p>
            <div style="display: flex; justify-content: center; gap: 8px;">
              <button class="btn btn-primary" onclick="$('fileCsvInput').click()">Select CSV File</button>
            </div>
          </div>
        `;
        updateStats();
      }
    }

    if ($('selectDataset')) {
      $('selectDataset').addEventListener('change', e => {
        loadDataset(e.target.value);
      });
    }

    // INITIALIZATION & DATABASE LOADER
    (async function init() {
      await initIndexedDB();
      await loadDataset(DB_DEFAULT_FILE);
    })();
