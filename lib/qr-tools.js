/* Outils QR partagés par l'app prof et l'app élève : génération (qrcode-generator) et lecture (BarcodeDetector ou jsQR) */
(function () {
  const Q = {};
  if (window.qrcode && qrcode.stringToBytesFuncs) qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

  // QR -> SVG vectoriel (s'adapte à la taille de l'écran)
  Q.svg = function (text) {
    const q = qrcode(0, text.length > 600 ? 'L' : 'M');
    q.addData(text, 'Byte'); q.make();
    const n = q.getModuleCount(), m = 4; let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + m} ${y + m}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  };

  // Compression légère pour les codes texte (copier-coller quand aucune caméra n'est disponible)
  Q.pack = s => btoa(unescape(encodeURIComponent(s)));
  Q.unpack = s => { s = s.trim(); if (/^EPS-/.test(s)) return s; try { return decodeURIComponent(escape(atob(s.replace(/\s/g, '')))); } catch (e) { return s; } };

  function decodeCanvas(cv) {
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const img = ctx.getImageData(0, 0, cv.width, cv.height);
    const r = window.jsQR ? jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' }) : null;
    return r ? r.data : null;
  }
  Q.decodeFile = function (file) {
    return new Promise((ok, ko) => {
      const im = new Image(); const url = URL.createObjectURL(file);
      im.onload = () => {
        const k = Math.min(1, 1400 / Math.max(im.width, im.height));
        const cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k;
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
        const r = decodeCanvas(cv); r ? ok(r) : ko(new Error('Aucun QR code trouvé sur la photo'));
      };
      im.onerror = () => ko(new Error('Image illisible')); im.src = url;
    });
  };

  // Fenêtre de scan : caméra en direct, ou photo, ou code collé
  Q.scan = function (title, onText) {
    const ov = document.createElement('div');
    ov.className = 'qr-ov';
    ov.innerHTML = `<div class="qr-box"><h3>${title}</h3>
      <div class="qr-cam"><video playsinline muted></video><div class="qr-aim"></div><p class="qr-msg">Ouverture de la caméra…</p></div>
      <div class="qr-row"><label class="btn">Prendre / choisir une photo<input type="file" accept="image/*" capture="environment" hidden></label></div>
      <details><summary>Pas de caméra ? Coller le code</summary><textarea placeholder="Collez ici le code affiché sous le QR"></textarea><button class="btn pri" data-q="paste">Valider le code</button></details>
      <p class="qr-err" aria-live="polite"></p>
      <button class="btn" data-q="close">Fermer</button></div>`;
    document.body.appendChild(ov);
    const video = ov.querySelector('video'), msg = ov.querySelector('.qr-msg'), err = ov.querySelector('.qr-err');
    let stream = null, alive = true, det = null;
    const stop = () => { alive = false; if (stream) stream.getTracks().forEach(t => t.stop()); ov.remove(); };
    const done = t => { stop(); onText(t); };
    ov.addEventListener('click', e => {
      const b = e.target.closest('[data-q]'); if (!b) return;
      if (b.dataset.q === 'close') stop();
      if (b.dataset.q === 'paste') { const v = ov.querySelector('textarea').value; if (v.trim()) done(Q.unpack(v)); }
    });
    ov.querySelector('input[type=file]').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try { done(await Q.decodeFile(f)); } catch (x) { err.textContent = x.message + '. Rapprochez-vous et évitez les reflets.'; }
    });
    (async () => {
      try {
        if ('BarcodeDetector' in window) { try { det = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { det = null; } }
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (!alive) return stream.getTracks().forEach(t => t.stop());
        video.srcObject = stream; await video.play(); msg.textContent = 'Visez le QR code';
        const cv = document.createElement('canvas');
        const tick = async () => {
          if (!alive) return;
          if (video.readyState >= 2) {
            try {
              if (det) { const r = await det.detect(video); if (r[0]) return done(r[0].rawValue); }
              else { cv.width = video.videoWidth; cv.height = video.videoHeight; cv.getContext('2d').drawImage(video, 0, 0); const r = decodeCanvas(cv); if (r) return done(r); }
            } catch (e) {}
          }
          setTimeout(tick, det ? 150 : 250);
        };
        tick();
      } catch (e) { ov.querySelector('.qr-cam').style.display = 'none'; err.textContent = 'Caméra indisponible ici : utilisez une photo ou collez le code.'; }
    })();
    return stop;
  };

  Q.css = `.qr-ov{position:fixed;inset:0;background:rgba(8,14,36,.7);backdrop-filter:blur(3px);display:grid;place-items:center;padding:14px;z-index:20}
  .qr-box{background:var(--card,#fff);color:var(--ink,#111);border-radius:24px;padding:20px;width:min(520px,100%);max-height:94vh;overflow:auto;display:grid;gap:12px}
  .qr-box h3{margin:0;font:800 22px 'Plus Jakarta Sans',sans-serif}
  .qr-cam{position:relative;aspect-ratio:1;background:#000;border-radius:18px;overflow:hidden}
  .qr-cam video{width:100%;height:100%;object-fit:cover}
  .qr-aim{position:absolute;inset:18%;border:4px solid #ffcc1a;border-radius:16px;box-shadow:0 0 0 999px rgba(0,0,0,.35)}
  .qr-msg{position:absolute;left:0;right:0;bottom:8px;margin:0;text-align:center;color:#fff;font-weight:600}
  .qr-err{color:var(--hot,#d9432a);font-weight:600;margin:0}.qr-err:empty{display:none}
  .qr-row{display:flex;gap:8px;flex-wrap:wrap}
  .qr-box details{display:grid;gap:8px}.qr-box summary{cursor:pointer;font-weight:600;min-height:32px}
  .qr-box textarea{width:100%;min-height:90px;margin:8px 0}`;
  const st = document.createElement('style'); st.textContent = Q.css; document.head.appendChild(st);
  window.QRT = Q;
})();
