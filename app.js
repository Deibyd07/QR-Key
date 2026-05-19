(function () {
  'use strict';

  // ── DOM REFS ──────────────────────────────────────────────
  const urlInput      = document.getElementById('url-input');
  const charCountEl   = document.getElementById('char-count');
  const badgeEl       = document.getElementById('complexity-badge');
  const shortTipEl    = document.getElementById('short-tip');
  const generateBtn   = document.getElementById('generate-btn');
  const errorMsgEl    = document.getElementById('error-msg');
  const emptyStateEl  = document.getElementById('empty-state');
  const resultStateEl = document.getElementById('result-state');
  const qrMainCanvas  = document.getElementById('qr-main');
  const qrPreviewCanvas = document.getElementById('qr-preview');
  const versionInfoEl = document.getElementById('version-info');
  const dlPngBtn      = document.getElementById('dl-png');
  const dlSvgBtn      = document.getElementById('dl-svg');

  // ── STATE ─────────────────────────────────────────────────
  const state = { url: '', svgContent: '', version: 0 };

  // ── QR OPTIONS BASE ──────────────────────────────────────
  const QR_OPTS = {
    errorCorrectionLevel: 'L',
    margin: 1,
    color: { dark: '#000000', light: '#ffffff' },
  };

  // ── LIVE COMPLEXITY FEEDBACK ─────────────────────────────
  urlInput.addEventListener('input', onInput);

  function onInput() {
    const len = urlInput.value.trim().length;

    charCountEl.textContent = len;
    charCountEl.classList.remove('warn', 'over');

    badgeEl.classList.add('hidden');
  }

  // ── GENERATE ─────────────────────────────────────────────
  generateBtn.addEventListener('click', handleGenerate);
  urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleGenerate(); });

  async function handleGenerate() {
    const url = urlInput.value.trim();

    clearError();

    if (!isValidUrl(url)) {
      showError('Ingresa un enlace o texto para generar el QR.');
      return;
    }

    generateBtn.disabled = true;

    try {
      state.url = cleanUrl(normalizeUrl(url));

      // Muestra la URL limpia si cambió
      renderCleanedNote(url, state.url);

      // Large display canvas
      await QRCode.toCanvas(qrMainCanvas, state.url, { ...QR_OPTS, width: 300 });

      // 3 cm preview at 96 dpi = 113 px
      await QRCode.toCanvas(qrPreviewCanvas, state.url, { ...QR_OPTS, width: 113 });

      // Derive QR version from raw module count
      state.version = await detectVersion(state.url);
      renderVersionInfo(state.version);

      // Build SVG for download
      state.svgContent = await buildSvg(state.url);

      showResult();
    } catch (err) {
      showError('Error al generar el QR: ' + (err.message || err));
    } finally {
      generateBtn.disabled = false;
    }
  }

  // ── VERSION DETECTION ─────────────────────────────────────
  // Generate with scale=1 margin=0 → canvas.width === module count
  async function detectVersion(url) {
    const tmp = document.createElement('canvas');
    await QRCode.toCanvas(tmp, url, {
      errorCorrectionLevel: 'L',
      margin: 0,
      scale: 1,
      color: { dark: '#000000', light: '#ffffff' },
    });
    return Math.round((tmp.width - 17) / 4);
  }

  // ── VERSION INFO RENDER ───────────────────────────────────
  function renderVersionInfo(version) {
    const modules = 4 * version + 17;
    let dotClass, verdict;

    if (version <= 5) {
      dotClass = 'ok';
      verdict  = 'Óptimo para impresión pequeña';
    } else if (version <= 10) {
      dotClass = 'warn';
      verdict  = 'Aceptable, puede funcionar';
    } else {
      dotClass = 'bad';
      verdict  = 'Demasiado denso para llavero';
    }

    versionInfoEl.innerHTML =
      `<span class="v-dot ${dotClass}"></span>` +
      `Versión QR ${version} — ${modules}×${modules} módulos` +
      `&nbsp;<span class="v-verdict ${dotClass}">${verdict}</span>`;
  }

  // ── SVG BUILDER ───────────────────────────────────────────
  async function buildSvg(url) {
    const raw = await QRCode.toString(url, {
      type: 'svg',
      ...QR_OPTS,
      width: 100,
    });

    // Ensure viewBox="0 0 100 100" is present
    if (/viewBox/.test(raw)) {
      return raw.replace(/viewBox="[^"]*"/, 'viewBox="0 0 100 100"');
    }
    return raw.replace('<svg ', '<svg viewBox="0 0 100 100" ');
  }

  // ── CLEANED URL NOTE ─────────────────────────────────────
  function renderCleanedNote(original, cleaned) {
    let noteEl = document.getElementById('cleaned-note');
    const normalizedOriginal = normalizeUrl(original.trim());

    if (cleaned !== normalizedOriginal) {
      if (!noteEl) {
        noteEl = document.createElement('div');
        noteEl.id = 'cleaned-note';
        noteEl.className = 'cleaned-note';
        errorMsgEl.parentNode.insertBefore(noteEl, errorMsgEl.nextSibling);
      }
      noteEl.textContent = `✦ Parámetros de rastreo eliminados → ${cleaned}`;
      noteEl.style.display = 'block';
    } else if (noteEl) {
      noteEl.style.display = 'none';
    }
  }

  // ── SHOW RESULT ───────────────────────────────────────────
  function showResult() {
    emptyStateEl.classList.add('hidden');
    resultStateEl.classList.remove('hidden');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        resultStateEl.classList.add('visible');
        // En móvil hace scroll al resultado para que el QR quede visible
        resultStateEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
    );
  }

  // ── ERROR HELPERS ─────────────────────────────────────────
  function showError(msg) {
    errorMsgEl.textContent = '⚠  ' + msg;
    errorMsgEl.classList.remove('hidden');
  }

  function clearError() {
    errorMsgEl.classList.add('hidden');
    errorMsgEl.textContent = '';
  }

  // ── NORMALIZER + CLEANER + VALIDATOR ────────────────────
  function normalizeUrl(str) {
    if (/^[a-z][a-z0-9+\-.]*:\/\//i.test(str)) return str;
    return 'https://' + str;
  }

  // Elimina parámetros de rastreo que no afectan el destino.
  const TRACKING_PARAMS = new Set([
    'usp', 'utm_source', 'utm_medium', 'utm_campaign',
    'utm_term', 'utm_content', 'utm_id',
    'fbclid', 'gclid', 'dclid', 'gbraid', 'wbraid',
    '_ga', '_gl', 'mc_cid', 'mc_eid',
  ]);

  function cleanUrl(url) {
    try {
      const u = new URL(url);
      const keys = [...u.searchParams.keys()].filter(k => TRACKING_PARAMS.has(k));
      keys.forEach(k => u.searchParams.delete(k));
      // Si no quedan parámetros, quita el ? también
      return u.toString();
    } catch {
      return url;
    }
  }

  function isValidUrl(str) {
    return str.trim().length > 0;
  }

  // ── iOS DETECTION ────────────────────────────────────────
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  // ── DOWNLOAD PNG (354×354 = 3 cm @ 300 DPI) ──────────────
  dlPngBtn.addEventListener('click', async () => {
    if (!state.url) return;

    // En iOS hay que abrir la ventana ANTES del await (gesto síncrono)
    const iosWin = isIOS ? window.open('', '_blank') : null;

    const tmp = document.createElement('canvas');
    await QRCode.toCanvas(tmp, state.url, { ...QR_OPTS, width: 354 });

    const out = document.createElement('canvas');
    out.width = 354;
    out.height = 354;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 354, 354);
    ctx.drawImage(tmp, 0, 0);

    const dataUrl = out.toDataURL('image/png');

    if (isIOS && iosWin) {
      iosWin.document.write(
        '<style>body{margin:0;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;gap:16px}' +
        'img{max-width:90vw;max-height:80vh}p{color:#fff;font-family:sans-serif;font-size:14px;text-align:center;padding:0 16px}</style>' +
        `<img src="${dataUrl}">` +
        '<p>Mantén presionada la imagen y elige "Guardar imagen"</p>'
      );
    } else {
      const a = document.createElement('a');
      a.download = 'qr-llavero.png';
      a.href = dataUrl;
      a.click();
    }
  });

  // ── DOWNLOAD SVG ──────────────────────────────────────────
  dlSvgBtn.addEventListener('click', () => {
    if (!state.svgContent) return;

    const blob = new Blob([state.svgContent], { type: 'image/svg+xml' });
    const blobUrl = URL.createObjectURL(blob);

    if (isIOS) {
      // En iOS, window.open en click síncrono sí funciona
      window.open(blobUrl, '_blank');
    } else {
      const a = document.createElement('a');
      a.download = 'qr-llavero.svg';
      a.href = blobUrl;
      a.click();
      URL.revokeObjectURL(blobUrl);
    }
  });

})();
