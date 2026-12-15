/* =========================================================
   Planner Umrah Mandiri — logika aplikasi
   By AliZulfa
   ========================================================= */
(function () {
  'use strict';

  const KEY = 'umrah-planner:v1';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const val = (x, ...a) => (typeof x === 'function' ? x(...a) : x);
  const DAY = 86400000;

  /* ---------------- State ---------------- */
  function defaultState() {
    return {
      version: 1,
      setupDone: false,
      trip: { nama: '', berangkat: '', durasi: 9, rute: 'jeddah' },
      adults: [
        { id: uid(), nama: '', gender: 'L', lansia: false },
        { id: uid(), nama: '', gender: 'P', lansia: false },
      ],
      bawaAnak: false,
      kids: [],
      checks: {},
      packed: {},
      counters: { tawaf: 0, sai: 0 },
    };
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? Object.assign(defaultState(), JSON.parse(raw)) : null;
    } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Gagal menyimpan data'); }
  }

  let state = load() || defaultState();
  let tab = 'dashboard';
  let filter = 'semua';

  /* ---------------- Ringkasan rombongan ---------------- */
  function kidsOf(s) { return s.bawaAnak ? s.kids : []; }

  function getCtx(s) {
    const adults = s.adults;
    const kids = kidsOf(s);
    const g = (k) => kids.filter((x) => AGE.group(x.usia) === k).length;
    return {
      pria: adults.filter((a) => a.gender === 'L').length,
      wanita: adults.filter((a) => a.gender === 'P').length,
      adults: adults.length,
      lansia: adults.filter((a) => a.lansia).length,
      kids: kids.length,
      bayi: g('bayi'), balita: g('balita'), anak: g('anak'), remaja: g('remaja'),
      boys: kids.filter((k) => k.gender === 'L').length,
      girls: kids.filter((k) => k.gender === 'P').length,
      total: adults.length + kids.length,
      days: Math.max(1, Number(s.trip.durasi) || 9),
      rute: s.trip.rute,
      kamar: Math.max(1, Math.ceil((adults.length + kids.filter((k) => Number(k.usia) >= 2).length) / 4)),
    };
  }

  function usiaText(u) { return Number(u) < 1 ? '< 1 th' : `${u} th`; }

  /* Semua orang dengan label tampilan */
  function people(s) {
    let pi = 0, wi = 0;
    const sorted = [...s.adults.filter((a) => a.gender === 'L'), ...s.adults.filter((a) => a.gender === 'P')];
    const adults = sorted.map((a) => {
      const n = a.gender === 'L' ? ++pi : ++wi;
      const def = a.gender === 'L' ? `Jamaah pria ${n}` : `Jamaah wanita ${n}`;
      return { ...a, isKid: false, label: a.nama.trim() || def };
    });
    const kids = kidsOf(s).map((k, i) => ({
      ...k, isKid: true,
      label: (k.nama.trim() || `Anak ${i + 1}`) + ` (${usiaText(k.usia)})`,
    }));
    return { adults, kids, all: [...adults, ...kids] };
  }

  /* ---------------- Tugas ---------------- */
  function buildTasks(s) {
    const c = getCtx(s);
    const ppl = people(s);
    const out = [];
    TASKS.forEach((t) => {
      if (t.when && !t.when(c)) return;
      if (t.per) {
        const list = t.per === 'all' ? ppl.all
          : t.per === 'adults' ? ppl.adults
          : t.per === 'kids' ? ppl.kids
          : t.per === 'lansia' ? ppl.adults.filter((a) => a.lansia) : [];
        list.forEach((p) => out.push({
          id: `${t.id}:${p.id}`, h: t.h, cat: p.isKid && t.cat === 'Dokumen' ? 'Dokumen' : t.cat,
          title: val(t.title, p, c), detail: val(t.detail, p, c), kid: p.isKid, rekom: t.rekom,
        }));
      } else {
        out.push({ id: t.id, h: t.h, cat: t.cat, title: val(t.title, c), detail: val(t.detail, c), rekom: t.rekom });
      }
    });
    return out;
  }

  function buildPacking(s) {
    const c = getCtx(s);
    return PACKING.filter((g) => !g.when || g.when(c)).map((g) => ({
      cat: g.cat, icon: g.icon,
      items: g.items.filter((it) => !it.when || it.when(c)).map((it) => ({
        id: it.id, name: it.name, note: it.note, qty: it.qty ? it.qty(c) : '',
      })),
    }));
  }

  /* ---------------- Tanggal ---------------- */
  function depDate() {
    if (!state.trip.berangkat) return null;
    const d = new Date(state.trip.berangkat + 'T00:00:00');
    return isNaN(d) ? null : d;
  }
  function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function fmt(d) { return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function dueInfo(h) {
    const dep = depDate();
    if (!dep) return null;
    const due = new Date(dep.getTime() - h * DAY);
    const diff = Math.round((due - today()) / DAY);
    let rel;
    if (diff < 0) rel = 'Segera / terlewat';
    else if (diff === 0) rel = 'Hari ini';
    else rel = `${diff} hari lagi`;
    return { due, diff, text: `${fmt(due)} · ${rel}` };
  }

  /* ---------------- Render utama ---------------- */
  function render() {
    $('#tripName').textContent = state.trip.nama.trim() || 'Umrah Mandiri';
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    const v = $('#view');
    if (tab === 'dashboard') v.innerHTML = viewDashboard();
    else if (tab === 'persiapan') v.innerHTML = viewPersiapan();
    else if (tab === 'packing') v.innerHTML = viewPacking();
    else v.innerHTML = viewManasik();
  }

  function pct(done, total) { return total ? Math.round((done / total) * 100) : 0; }

  function viewDashboard() {
    const c = getCtx(state);
    const tasks = buildTasks(state);
    const tDone = tasks.filter((t) => state.checks[t.id]).length;
    const items = buildPacking(state).flatMap((g) => g.items);
    const iDone = items.filter((i) => state.packed[i.id]).length;
    const dep = depDate();

    let hero;
    if (dep) {
      const d = Math.round((dep - today()) / DAY);
      const big = d > 0 ? `${d} <small>hari lagi</small>` : d === 0 ? 'Hari ini! <small>Bismillah</small>' : 'Sudah berangkat <small>🤲</small>';
      hero = `<div class="label">Keberangkatan</div><div class="big">${big}</div>
        <div class="meta">📅 ${fmt(dep)} · ${c.days} hari · ${c.rute === 'madinah' ? 'Madinah dulu' : 'Jeddah → Makkah'}</div>`;
    } else {
      hero = `<div class="label">Keberangkatan</div><div class="big" style="font-size:26px">Tanggal belum ditentukan</div>
        <div class="meta">Isi tanggal di menu ⋯ → Ubah data rombongan agar jadwal tugas muncul.</div>`;
    }

    const next = tasks.filter((t) => !state.checks[t.id]).sort((a, b) => b.h - a.h).slice(0, 4);

    const rombongan = [
      c.pria ? `🧔 ${c.pria} pria` : '',
      c.wanita ? `🧕 ${c.wanita} wanita` : '',
      c.lansia ? `🧓 ${c.lansia} lansia` : '',
      c.bayi ? `👶 ${c.bayi} bayi` : '',
      c.balita ? `🧸 ${c.balita} balita` : '',
      c.anak ? `🧒 ${c.anak} anak` : '',
      c.remaja ? `🧑 ${c.remaja} remaja` : '',
    ].filter(Boolean).map((x) => `<span class="chip">${x}</span>`).join('');

    return `
      <div class="card hero">${hero}</div>

      <div class="grid-2" style="margin-top:12px">
        <div class="card stat">
          <div class="num">${pct(tDone, tasks.length)}%</div>
          <div class="cap">Persiapan · ${tDone}/${tasks.length} tugas</div>
          <div class="bar"><i style="width:${pct(tDone, tasks.length)}%"></i></div>
        </div>
        <div class="card stat">
          <div class="num">${pct(iDone, items.length)}%</div>
          <div class="cap">Barang · ${iDone}/${items.length} siap</div>
          <div class="bar gold"><i style="width:${pct(iDone, items.length)}%"></i></div>
        </div>
      </div>

      <h2 class="section-title">Rombongan (${c.total} orang)</h2>
      <div class="card">
        <div class="chips">${rombongan}</div>
        <p class="small muted" style="margin:10px 0 0">Perkiraan ${c.kamar} kamar hotel · <a href="#" data-action="edit" style="color:var(--primary);font-weight:700">Ubah</a></p>
      </div>

      <h2 class="section-title">Tugas berikutnya</h2>
      <div class="card list">
        ${next.length ? next.map(taskRow).join('') : '<div class="empty">🎉 Semua tugas persiapan selesai!</div>'}
      </div>
      ${next.length ? '<p style="text-align:right;margin:8px 4px 0"><button class="btn ghost sm" data-goto="persiapan">Lihat semua tugas →</button></p>' : ''}

      <h2 class="section-title">⭐ Rekomendasi AliZulfa</h2>
      <div class="card">
        ${Object.values(REKOMENDASI).map((r, i) => `
          <div class="tip"><div class="ic">${r.icon}</div><div style="flex:1">
            <b>${esc(r.title)}</b><p>${esc(r.desc)}</p>
            ${rekomLinks(Object.keys(REKOMENDASI)[i])}
          </div></div>`).join('')}
      </div>

      <h2 class="section-title">Tentang Kami</h2>
      <div class="card about">
        <img src="assets/img/alizulfa-thumb.jpg" alt="AliZulfa di depan Ka'bah" loading="lazy">
        <div class="about-body">
          <b>AliZulfa</b>
          <p>Planner ini kami buat dari pengalaman umrah mandiri bersama anak-anak. Semoga membantu persiapan ibadah Anda dan keluarga.</p>
          <div class="rekom">
            <a href="https://www.instagram.com/ali_hudzaifi/" target="_blank" rel="noopener">📷 @ali_hudzaifi ↗</a>
            <a href="https://www.instagram.com/zulfadinillah/" target="_blank" rel="noopener">📷 @zulfadinillah ↗</a>
          </div>
        </div>
      </div>

      <h2 class="section-title">Khusus rombongan Anda</h2>
      <div class="card">
        ${buildTips(c).map(([ic, b, p]) => `<div class="tip"><div class="ic">${ic}</div><div><b>${esc(b)}</b><p>${esc(p)}</p></div></div>`).join('')}
      </div>`;
  }

  function taskRow(t) {
    const done = !!state.checks[t.id];
    const di = dueInfo(t.h);
    const late = di && di.diff < 0 && !done;
    return `
      <div class="row ${done ? 'done' : ''}">
        <input type="checkbox" class="check" data-task="${esc(t.id)}" ${done ? 'checked' : ''} aria-label="${esc(t.title)}">
        <div class="body">
          <div class="ttl">${esc(t.title)}</div>
          <div class="desc">${esc(t.detail)}</div>
          ${t.rekom ? rekomLinks(t.rekom, true) : ''}
          <div class="meta">
            <span class="tag ${esc(t.cat)}">${esc(t.cat)}</span>
            ${di ? `<span class="${late ? 'tag late' : ''}">📅 ${esc(di.text)}</span>` : ''}
          </div>
        </div>
      </div>`;
  }

  function rekomLinks(key, compact) {
    const r = REKOMENDASI[key];
    if (!r) return '';
    return `<div class="rekom ${compact ? 'compact' : ''}">
      ${compact ? '<span class="rekom-label">⭐ Rekomendasi kami:</span>' : ''}
      ${r.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}
    </div>`;
  }

  function viewPersiapan() {
    const tasks = buildTasks(state);
    const done = tasks.filter((t) => state.checks[t.id]).length;
    const shown = tasks.filter((t) => filter === 'semua' || (filter === 'belum' ? !state.checks[t.id] : state.checks[t.id]));

    const groups = PHASES.map((ph) => {
      const list = shown.filter((t) => t.h === ph.h);
      if (!list.length) return '';
      const all = tasks.filter((t) => t.h === ph.h);
      const d = all.filter((t) => state.checks[t.id]).length;
      const di = dueInfo(ph.h);
      return `
        <h2 class="section-title phase-head"><span>${ph.short} · ${ph.label}</span><span class="count">${d}/${all.length}</span></h2>
        ${di ? `<p class="small muted" style="margin:-6px 4px 8px">Target: ${fmt(di.due)}</p>` : ''}
        <div class="card list">${list.map(taskRow).join('')}</div>`;
    }).join('');

    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <h1 style="font-size:20px">Checklist persiapan</h1>
          <b style="color:var(--primary)">${pct(done, tasks.length)}%</b>
        </div>
        <p class="small muted" style="margin:4px 0 0">Disusun otomatis untuk ${getCtx(state).total} orang. Tugas per orang (paspor, vaksin, visa) dibuat untuk setiap anggota.</p>
        <div class="bar"><i style="width:${pct(done, tasks.length)}%"></i></div>
        <div class="chips" style="margin-top:14px">
          ${['semua', 'belum', 'selesai'].map((f) => `<button class="chip ${filter === f ? 'on' : ''}" data-filter="${f}">${f[0].toUpperCase() + f.slice(1)}</button>`).join('')}
        </div>
      </div>
      ${groups || '<div class="empty">Tidak ada tugas di filter ini.</div>'}`;
  }

  function viewPacking() {
    const groups = buildPacking(state);
    const items = groups.flatMap((g) => g.items);
    const done = items.filter((i) => state.packed[i.id]).length;
    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <h1 style="font-size:20px">Barang bawaan</h1>
          <b style="color:var(--gold)">${done}/${items.length}</b>
        </div>
        <p class="small muted" style="margin:4px 0 0">Jumlah sudah dihitung untuk rombongan Anda (${getCtx(state).days} hari).</p>
        <div class="bar gold"><i style="width:${pct(done, items.length)}%"></i></div>
      </div>
      ${groups.map((g) => `
        <h2 class="section-title">${g.icon} ${esc(g.cat)}</h2>
        <div class="card list">
          ${g.items.map((it) => {
            const on = !!state.packed[it.id];
            return `<div class="row ${on ? 'done' : ''}">
              <input type="checkbox" class="check" data-pack="${esc(it.id)}" ${on ? 'checked' : ''} aria-label="${esc(it.name)}">
              <div class="body"><div class="ttl">${esc(it.name)}</div>${it.note ? `<div class="desc">${esc(it.note)}</div>` : ''}</div>
              ${it.qty !== '' && it.qty !== undefined ? `<span class="qty">${esc(it.qty)}</span>` : ''}
            </div>`;
          }).join('')}
        </div>`).join('')}`;
  }

  function doaCard(key) {
    const d = DOA[key];
    if (!d) return '';
    return `<div class="doa"><h4>${esc(d.title)}</h4>
      <div class="arab" lang="ar">${esc(d.arab)}</div>
      <div class="latin">${esc(d.latin)}</div>
      <div class="arti">${esc(d.arti)}</div></div>`;
  }

  function counterCard(kind) {
    const n = state.counters[kind] || 0;
    const isTawaf = kind === 'tawaf';
    let pos;
    if (n >= 7) {
      pos = `<div class="pos finish">✅ Selesai 7 ${isTawaf ? 'putaran' : 'lintasan'}! ${isTawaf ? 'Lanjut shalat 2 rakaat & minum Zamzam.' : 'Lanjut tahallul.'}</div>`;
    } else if (isTawaf) {
      pos = `<div class="pos">Sedang putaran ke-${n + 1}${n < 3 ? ' · (raml bagi pria)' : ''}<br>Tekan saat kembali sejajar Hajar Aswad</div>`;
    } else {
      const from = n % 2 === 0 ? 'Safa' : 'Marwah';
      const to = n % 2 === 0 ? 'Marwah' : 'Safa';
      pos = `<div class="pos">Lintasan ke-${n + 1}: ${from} → ${to}<br>Tekan saat tiba di ${to}</div>`;
    }
    return `
      <div class="card counter">
        <h3>${isTawaf ? '🔄 Penghitung Tawaf' : "🚶 Penghitung Sa'i"}</h3>
        <div class="dial">${n}<small>/7</small></div>
        <div class="dots">${Array.from({ length: 7 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>
        ${pos}
        <div class="actions">
          <button class="btn" data-count="${kind}" data-delta="1" ${n >= 7 ? 'disabled' : ''}>+1 ${isTawaf ? 'Putaran' : 'Lintasan'}</button>
          <button class="btn ghost" data-count="${kind}" data-delta="-1" ${n <= 0 ? 'disabled' : ''} aria-label="Kurangi">↶</button>
          <button class="btn ghost" data-count="${kind}" data-delta="0" aria-label="Ulang">⟲</button>
        </div>
      </div>`;
  }

  function viewManasik() {
    const c = getCtx(state);
    const steps = MANASIK.map((s, i) => `
      <details class="card step" ${i === 0 ? 'open' : ''}>
        <summary><span class="ic">${s.icon}</span>${esc(s.title)}</summary>
        <ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        ${s.rute ? `<div class="note">✈️ ${esc(s.rute[c.rute] || s.rute.jeddah)}</div>` : ''}
        ${s.anak && (c.kids || (s.id === 'tawaf' && c.lansia)) ? `<div class="note">🧒 ${esc(s.anak)}</div>` : ''}
        ${s.doa.map(doaCard).join('')}
      </details>`).join('');

    return `
      <div class="card">
        <h1 style="font-size:20px">Panduan manasik umrah</h1>
        <p class="small muted" style="margin:4px 0 0">Urutan: ihram → niat → tawaf → shalat 2 rakaat → sa'i → tahallul.
        Bacaan disajikan sebagai panduan — verifikasi dengan ustadz / buku manasik resmi.</p>
      </div>

      <h2 class="section-title">Penghitung putaran</h2>
      <div class="grid-2 stack-sm">${counterCard('tawaf')}${counterCard('sai')}</div>

      <h2 class="section-title">Langkah demi langkah</h2>
      ${steps}

      <h2 class="section-title larangan-title">⚠️ Larangan selama ihram!</h2>
      <div class="card larangan">
        ${LARANGAN_IHRAM.map(([w, t]) => `<div><span class="tag lar-${w.toLowerCase()}">${w}</span><span>${esc(t)}</span></div>`).join('')}
      </div>`;
  }

  /* ---------------- Interaksi halaman ---------------- */
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.task) { state.checks[t.dataset.task] = t.checked; if (!t.checked) delete state.checks[t.dataset.task]; save(); render(); }
    if (t.dataset.pack) { state.packed[t.dataset.pack] = t.checked; if (!t.checked) delete state.packed[t.dataset.pack]; save(); render(); }
  });

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a');
    if (!t || t.closest('#wizard')) return;

    if (t.closest('#tabs') && t.dataset.tab) { tab = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
    if (t.dataset.goto) { tab = t.dataset.goto; render(); window.scrollTo(0, 0); return; }
    if (t.dataset.filter) { filter = t.dataset.filter; render(); return; }

    if (t.dataset.count) {
      const k = t.dataset.count, d = Number(t.dataset.delta);
      if (d === 0) {
        if (state.counters[k] && !confirm('Ulang penghitung dari 0?')) return;
        state.counters[k] = 0;
      } else {
        state.counters[k] = Math.min(7, Math.max(0, (state.counters[k] || 0) + d));
        if (d > 0 && navigator.vibrate) navigator.vibrate(state.counters[k] === 7 ? [60, 60, 60] : 30);
      }
      save(); render(); return;
    }

    if (t.id === 'menuBtn') { $('#dropdown').hidden = !$('#dropdown').hidden; return; }

    const action = t.dataset.action;
    if (action) {
      e.preventDefault();
      $('#dropdown').hidden = true;
      if (action === 'edit') openWizard();
      if (action === 'export') exportData();
      if (action === 'import') $('#importFile').click();
      if (action === 'reset') {
        if (confirm('Hapus semua data planner di browser ini? Tindakan ini tidak bisa dibatalkan.')) {
          localStorage.removeItem(KEY);
          state = defaultState();
          tab = 'dashboard';
          render();
          openWizard();
        }
      }
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.menu')) $('#dropdown').hidden = true;
  });

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'planner-umrah.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Data diekspor');
  }

  $('#importFile').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data || !Array.isArray(data.adults) || !data.trip) throw new Error('format');
        state = Object.assign(defaultState(), data, { setupDone: true });
        save(); render(); toast('Data berhasil diimpor');
      } catch (err) { toast('File tidak valid'); }
      e.target.value = '';
    };
    r.readAsText(f);
  });

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* =========================================================
     WIZARD — data rombongan
     ========================================================= */
  let draft = null;
  let step = 0;
  let wzError = '';
  const STEPS = 4;

  function openWizard() {
    draft = JSON.parse(JSON.stringify(state));
    step = 0;
    wzError = '';
    $('#wizard').hidden = false;
    document.body.style.overflow = 'hidden';
    renderWizard();
  }
  function closeWizard() {
    $('#wizard').hidden = true;
    document.body.style.overflow = '';
  }

  function stepper(key, n, min, max) {
    return `<div class="stepper">
      <button type="button" data-step-key="${key}" data-d="-1" ${n <= min ? 'disabled' : ''} aria-label="Kurangi">−</button>
      <output>${n}</output>
      <button type="button" data-step-key="${key}" data-d="1" ${n >= max ? 'disabled' : ''} aria-label="Tambah">+</button>
    </div>`;
  }

  function wzStep0() {
    const t = draft.trip;
    return `
      <figure class="photo-banner">
        <img src="assets/img/alizulfa.jpg" alt="AliZulfa saat umrah mandiri di depan Ka'bah">
        <figcaption>Dibuat oleh <b>AliZulfa</b>, dari pengalaman umrah mandiri bersama anak-anak.</figcaption>
      </figure>
      <h1>Assalamu'alaikum 👋</h1>
      <p class="lead">Isi data singkat perjalanan Anda. Planner akan menyusun checklist persiapan, barang bawaan, dan panduan yang sesuai dengan rombongan.</p>
      <label class="field"><span>Nama rombongan / keluarga <small class="muted">(opsional)</small></span>
        <input class="input" data-f="trip.nama" value="${esc(t.nama)}" placeholder="contoh: Keluarga AliZulfa">
        <small class="hint">Silakan diisi menggunakan inisial, contoh: <b>Keluarga AliZulfa</b></small></label>
      <div class="grid-2">
        <label class="field"><span>Tanggal berangkat</span>
          <input class="input" type="date" data-f="trip.berangkat" value="${esc(t.berangkat)}">
          <small class="hint">Boleh dikosongkan dulu</small></label>
        <label class="field"><span>Lama perjalanan (hari)</span>
          <input class="input" type="number" min="3" max="60" data-f="trip.durasi" value="${esc(t.durasi)}"></label>
      </div>
      <div class="field"><span>Rute kedatangan</span>
        <div class="options">
          <button type="button" class="opt ${t.rute === 'jeddah' ? 'on' : ''}" data-rute="jeddah"><span class="ic">🕋</span><span><b>Jeddah → langsung Makkah</b><small>Umrah dulu, lalu ke Madinah</small></span></button>
          <button type="button" class="opt ${t.rute === 'madinah' ? 'on' : ''}" data-rute="madinah"><span class="ic">🕌</span><span><b>Madinah dulu</b><small>Ziarah Madinah, lalu ihram ke Makkah</small></span></button>
        </div>
      </div>
      <div class="wz-credit">Planner Umrah by <b>AliZulfa</b><br>
        <a href="https://www.instagram.com/ali_hudzaifi/" target="_blank" rel="noopener">@ali_hudzaifi</a> ·
        <a href="https://www.instagram.com/zulfadinillah/" target="_blank" rel="noopener">@zulfadinillah</a></div>`;
  }

  function wzStep1() {
    const pria = draft.adults.filter((a) => a.gender === 'L');
    const wanita = draft.adults.filter((a) => a.gender === 'P');
    const row = (a, i) => `
      <div class="person">
        <div class="who">${a.gender === 'L' ? '🧔 Jamaah pria' : '🧕 Jamaah wanita'} ${i + 1}</div>
        <input class="input" data-adult="${a.id}" value="${esc(a.nama)}" placeholder="Nama (opsional)">
        <label class="toggle"><input type="checkbox" data-lansia="${a.id}" ${a.lansia ? 'checked' : ''}> Lansia 60+</label>
      </div>`;
    return `
      <h1>Berapa orang dewasa?</h1>
      <p class="lead">Termasuk Anda sendiri. Usia 18 tahun ke atas.</p>
      <div class="stepper-row"><div><b>🧔 Laki-laki</b><small>Butuh kain ihram</small></div>${stepper('pria', pria.length, 0, 30)}</div>
      <div class="stepper-row"><div><b>🧕 Perempuan</b><small>Butuh mukena</small></div>${stepper('wanita', wanita.length, 0, 30)}</div>
      ${wzError ? `<div class="error">${esc(wzError)}</div>` : ''}
      ${draft.adults.length ? `<h2 class="section-title">Detail jamaah</h2>
        <p class="small muted" style="margin:-4px 4px 10px">Tandai lansia agar planner menambahkan persiapan khusus (kursi roda, cek kesehatan, dll).</p>
        ${pria.map(row).join('')}${wanita.map(row).join('')}` : ''}`;
  }

  function wzStep2() {
    const kids = draft.kids;
    const ageOpts = (u) => Array.from({ length: 18 }, (_, i) =>
      `<option value="${i}" ${Number(u) === i ? 'selected' : ''}>${i === 0 ? '< 1 tahun' : i + ' tahun'}</option>`).join('');
    return `
      <h1>Membawa anak?</h1>
      <p class="lead">Anak di bawah 18 tahun. Persiapan bayi, balita, dan anak cukup berbeda — kami sesuaikan otomatis.</p>
      <div class="options" style="grid-template-columns:1fr 1fr">
        <button type="button" class="opt ${!draft.bawaAnak ? 'on' : ''}" data-anak="0"><span class="ic">🙅</span><span><b>Tidak</b><small>Dewasa saja</small></span></button>
        <button type="button" class="opt ${draft.bawaAnak ? 'on' : ''}" data-anak="1"><span class="ic">👨‍👩‍👧</span><span><b>Ya</b><small>Bawa anak</small></span></button>
      </div>
      ${draft.bawaAnak ? `
        <div class="stepper-row" style="margin-top:16px"><div><b>Jumlah anak</b></div>${stepper('kids', kids.length, 1, 15)}</div>
        <h2 class="section-title">Usia tiap anak</h2>
        ${kids.map((k, i) => `
          <div class="person kid">
            <div class="who">Anak ${i + 1} · ${AGE.label[AGE.group(k.usia)]}</div>
            <input class="input" data-kid-nama="${k.id}" value="${esc(k.nama)}" placeholder="Nama (opsional)">
            <select class="input" data-kid-usia="${k.id}" aria-label="Usia">${ageOpts(k.usia)}</select>
            <select class="input" data-kid-gender="${k.id}" aria-label="Jenis kelamin">
              <option value="L" ${k.gender === 'L' ? 'selected' : ''}>Laki-laki</option>
              <option value="P" ${k.gender === 'P' ? 'selected' : ''}>Perempuan</option>
            </select>
          </div>`).join('')}` : ''}`;
  }

  function wzStep3() {
    const c = getCtx(draft);
    const tasks = buildTasks(draft);
    const items = buildPacking(draft).flatMap((g) => g.items);
    const extra = [];
    extra.push(`Paspor, vaksin meningitis + ICV, dan visa untuk <b>${c.total} orang</b>`);
    extra.push(`Perkiraan <b>${c.kamar} kamar</b> hotel di Makkah & Madinah`);
    if (c.pria) extra.push(`<b>${c.pria * 2} set</b> kain ihram dewasa`);
    if (c.boys) extra.push(`<b>${c.boys * 2} set</b> kain ihram anak`);
    if (c.bayi) extra.push(`Tiket infant, bassinet, gendongan & ±${c.bayi * c.days * 6} popok untuk <b>${c.bayi} bayi</b>`);
    if (c.balita) extra.push(`Gendongan/hipseat & perlengkapan <b>${c.balita} balita</b>`);
    if (c.kids) extra.push(`Gelang identitas untuk <b>${c.kids} anak</b> + konsultasi titik kumpul`);
    if (c.lansia) extra.push(`Medical check-up & rencana kursi roda untuk <b>${c.lansia} lansia</b>`);
    return `
      <h1>Siap! Ini ringkasannya ✨</h1>
      <p class="lead">${esc(draft.trip.nama.trim() || 'Rombongan Anda')} · ${c.total} orang · ${c.days} hari${draft.trip.berangkat ? ' · berangkat ' + fmt(new Date(draft.trip.berangkat + 'T00:00:00')) : ''}</p>
      <div class="card">
        <div class="chips">
          ${c.pria ? `<span class="chip">🧔 ${c.pria} pria</span>` : ''}
          ${c.wanita ? `<span class="chip">🧕 ${c.wanita} wanita</span>` : ''}
          ${c.lansia ? `<span class="chip">🧓 ${c.lansia} lansia</span>` : ''}
          ${c.bayi ? `<span class="chip">👶 ${c.bayi} bayi</span>` : ''}
          ${c.balita ? `<span class="chip">🧸 ${c.balita} balita</span>` : ''}
          ${c.anak ? `<span class="chip">🧒 ${c.anak} anak</span>` : ''}
          ${c.remaja ? `<span class="chip">🧑 ${c.remaja} remaja</span>` : ''}
        </div>
      </div>
      <h2 class="section-title">Yang perlu disiapkan</h2>
      <div class="card">
        <ul class="summary-list">${extra.map((x) => `<li>${x}</li>`).join('')}</ul>
        <p class="small muted" style="margin:12px 0 0">Total <b>${tasks.length} tugas</b> persiapan dan <b>${items.length} jenis barang</b> bawaan.</p>
      </div>`;
  }

  function renderWizard() {
    const body = [wzStep0, wzStep1, wzStep2, wzStep3][step]();
    $('#wizard').innerHTML = `
      <div class="wz">
        <div class="wz-top">
          <div class="wz-progress">${Array.from({ length: STEPS }, (_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
          ${state.setupDone ? '<button type="button" class="wz-close" data-wz="close" aria-label="Tutup">✕</button>' : ''}
        </div>
        ${body}
      </div>
      <div class="wz-foot"><div class="in">
        ${step > 0 ? '<button type="button" class="btn ghost" data-wz="back">← Kembali</button>' : ''}
        <button type="button" class="btn" data-wz="next">${step === STEPS - 1 ? (state.setupDone ? 'Simpan perubahan' : 'Buat planner saya 🚀') : 'Lanjut →'}</button>
      </div></div>`;
  }

  function setAdultCount(gender, n) {
    const list = draft.adults.filter((a) => a.gender === gender);
    if (n > list.length) {
      for (let i = list.length; i < n; i++) draft.adults.push({ id: uid(), nama: '', gender, lansia: false });
    } else {
      const remove = list.slice(n).map((a) => a.id);
      draft.adults = draft.adults.filter((a) => !remove.includes(a.id));
    }
  }
  function setKidCount(n) {
    while (draft.kids.length < n) draft.kids.push({ id: uid(), nama: '', usia: 5, gender: 'L' });
    draft.kids.length = n;
  }

  const wz = $('#wizard');

  wz.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.f) {
      const k = t.dataset.f.split('.')[1];
      draft.trip[k] = k === 'durasi' ? t.value.replace(/\D/g, '') : t.value;
    }
    if (t.dataset.adult) { const a = draft.adults.find((x) => x.id === t.dataset.adult); if (a) a.nama = t.value; }
    if (t.dataset.kidNama) { const k = draft.kids.find((x) => x.id === t.dataset.kidNama); if (k) k.nama = t.value; }
  });

  wz.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.lansia) { const a = draft.adults.find((x) => x.id === t.dataset.lansia); if (a) a.lansia = t.checked; }
    if (t.dataset.kidUsia) { const k = draft.kids.find((x) => x.id === t.dataset.kidUsia); if (k) { k.usia = Number(t.value); renderWizard(); } }
    if (t.dataset.kidGender) { const k = draft.kids.find((x) => x.id === t.dataset.kidGender); if (k) k.gender = t.value; }
  });

  wz.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;

    if (t.dataset.rute) { draft.trip.rute = t.dataset.rute; renderWizard(); return; }
    if (t.dataset.anak !== undefined) {
      draft.bawaAnak = t.dataset.anak === '1';
      if (draft.bawaAnak && !draft.kids.length) setKidCount(1);
      renderWizard(); return;
    }
    if (t.dataset.stepKey) {
      const d = Number(t.dataset.d);
      const key = t.dataset.stepKey;
      if (key === 'pria' || key === 'wanita') {
        const g = key === 'pria' ? 'L' : 'P';
        setAdultCount(g, Math.max(0, draft.adults.filter((a) => a.gender === g).length + d));
        wzError = '';
      } else if (key === 'kids') {
        setKidCount(Math.min(15, Math.max(1, draft.kids.length + d)));
      }
      renderWizard(); return;
    }

    const act = t.dataset.wz;
    if (act === 'close') { closeWizard(); return; }
    if (act === 'back') { step = Math.max(0, step - 1); wzError = ''; renderWizard(); wz.scrollTo(0, 0); return; }
    if (act === 'next') {
      if (step === 1 && draft.adults.length === 0) {
        wzError = 'Minimal 1 orang dewasa — anak wajib didampingi orang dewasa.';
        renderWizard(); return;
      }
      if (step < STEPS - 1) { step++; wzError = ''; renderWizard(); wz.scrollTo(0, 0); return; }
      // selesai
      if (!draft.trip.durasi) draft.trip.durasi = 9;
      draft.setupDone = true;
      state = draft;
      save();
      closeWizard();
      tab = 'dashboard';
      render();
      window.scrollTo(0, 0);
      toast('Planner tersimpan ✅');
    }
  });

  /* ---------------- Start ---------------- */
  render();
  if (!state.setupDone) openWizard();
})();
