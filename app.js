(() => {
  const SUD = 'SUD Life', root = document.getElementById('dash-root') || document.body;
  const $$ = (s, e = root) => [...e.querySelectorAll(s)];
  const nf = (a, b) => (v) => v.toLocaleString('en-IN', {minimumFractionDigits: a, maximumFractionDigits: b});
  const pc = (v) => String(+v.toFixed(Math.abs(v) < 1 ? 3 : 1));
  const sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') ;
  const F = {
    n2: nf(2, 2), n1: nf(1, 1), n0: nf(0, 0), n: nf(0, 4), p: (v) => pc(v) + '%', p2: (v) => v.toFixed(2) + '%',
    g: (v) => sg(v) + pc(Math.abs(v)) + '%', bps: (v) => sg(v) + nf(0, 0)(Math.abs(v)),
    d: (v) => sg(v) + nf(0, 2)(Math.abs(v)), x: (v) => nf(1, 1)(v) + 'x', t: (v) => v,
  };
  const fmt = (f, v) => (v == null || v === '' ? '–' : (F[f] || F.t)(v));
  const signed = { g: 1, bps: 1, d: 1 };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  // SUD Life's value, change and rank among private insurers for each headline metric.
  dash.calc('sud', {
    title: 'SUD Life position among private insurers',
    description: 'For each metric: the SUD Life value, its change, and its rank among the private insurers that report it (1 = best; ties share a rank).',
    inputs: ['nbp', 'ape', 'prem', 'pol', 'chan', 'agents', 'network', 'prodmix', 'protann', 'ats', 'fin', 'aum', 'pers', 'capital', 'csr', 'clind', 'griev'],
    fn: (nbp, ape, prem, pol, chan, agents, network, prodmix, protann, ats, fin, aum, pers, capital, csr, clind, griev) => {
      // [key, rows, value column, growth column, 1 = higher is better, prior-period column]
      const spec = [
        ['nbp', nbp, 'nbp27', 'nbp_g', 1], ['ind_nbp', nbp, 'ind27', 'ind_g', 1], ['grp_nbp', nbp, 'gr27', 'gr_g', 1],
        ['ind_ape', ape, 'ind27', 'ind_g', 1], ['tp', prem, 'tp27', 'tp_g', 1], ['pol', pol, 'tot27', 'tot_g', 1],
        ['banca', chan, 'ba27', 'ba_g', 1], ['agency', chan, 'ag27', 'ag_g', 1], ['broker', chan, 'br27', 'br_g', 1], ['direct', chan, 'di27', 'di_g', 1],
        ['agents', agents, 'ag27', 'ag_g', 1], ['branches', network, 'br27', null, 1, 'br26'],
        ['m_npar', prodmix, 'm_npar', null, 1], ['m_ulip', prodmix, 'm_ulip', null, 1], ['g_tot', prodmix, 'g_tot', null, 1], ['g_npar', prodmix, 'g_npar', null, 1],
        ['prot', protann, 'prot27', null, 1], ['ats', ats, 'nsp27', 'nsp_g', 1],
        ['pat', fin, 'pat27', null, 1, 'pat26'], ['comm', fin, 'comm27', null, -1, 'comm26'], ['opex', fin, 'opex27', null, -1, 'opex26'], ['eom', fin, 'eom27', null, -1, 'eom26'],
        ['aum', aum, 'total', null, 1],
        ['p13', pers, 'p13_27', 'p13_d', 1], ['p61', pers, 'p61_27', 'p61_d', 1], ['c13', pers, 'c13_27', 'c13_d', 1], ['c61', pers, 'c61_27', 'c61_d', 1],
        ['sol', capital, 'sol27', null, 1, 'sol26'], ['cap', capital, 'cap27', null, 1, 'cap26'],
        ['csr_i', csr, 'ind27', null, 1, 'ind26'], ['csr_g', csr, 'grp27', null, 1, 'grp26'],
        ['death', clind, 'a_death', null, 1], ['surr', clind, 'a_surr', null, -1], ['early', clind, 'early', null, -1],
        // Grievances: rank 1 = most complaints.
        ['gr_total', griev, 'total', null, 1], ['gr_pct', griev, 'pct', null, 1], ['gr_ubp', griev, 'ubp_sh', null, 1],
      ];
      return spec.map(([k, rows, col, growth, dir, prior]) => {
        const peers = rows.filter((r) => r.grp === 'Private' && r[col] != null);
        const s = peers.find((r) => r.insurer === 'SUD Life');
        if (!s) return { k, value: null, change: null, rank: null, of: peers.length };
        const rank = 1 + peers.filter((r) => dir * (r[col] - s[col]) > 0).length;
        const change = growth ? s[growth] : prior && s[prior] != null ? Math.round((s[col] - s[prior]) * 100) / 100 : null;
        // Rank is out of all private insurers; those not reporting the metric rank below. Exhibits covering only select insurers keep their own count.
        const all = nbp.filter((r) => r.grp === 'Private').length, partial = peers.length <= all / 2;
        return { k, value: s[col], change, rank, of: partial ? peers.length : all, partial };
      });
    },
  });

  let query = '', pin = false;
  // The filter box and the SUD Life first toggle apply to tables and charts alike.
  const pick = (rows) => {
    const out = query ? rows.filter((r) => r.insurer.toLowerCase().includes(query) || r.insurer === SUD || r.grp === 'Total') : rows;
    return pin ? [...out.filter((r) => r.insurer === SUD), ...out.filter((r) => r.insurer !== SUD)] : out;
  };
  const redraw = () => ['rows', 'bar', 'stack'].forEach((name) => dash.draw(name));
  const sort = {};
  const rowsOf = (id) => { const d = dash.data(id); return d.status === 'ok' ? d.data : null; };
  const status = (id) => { const s = dash.data(id).status; return s === 'error' || s === 'missing' ? 'This part failed to load.' : 'Loading…'; };
  const isSud = (r, fields) => fields.some((f) => typeof r[f] === 'string' && r[f].includes('SUD'));
  const mark = (e, src, field, where) => { e.dataset.source = src; e.dataset.field = field; if (where) e.dataset.where = where; return e; };

  // One number from one row: data-source, data-field, data-where="col=value", data-f.
  dash.draw('num', (e) => {
    const rows = rowsOf(e.dataset.source), [c, v] = (e.dataset.where || '').split('=');
    const r = rows && rows.find((x) => String(x[c]) === decodeURIComponent(v));
    e.textContent = r ? fmt(e.dataset.f, r[e.dataset.field]) : '—';
  });

  // SUD Life tile: value, rank among private insurers, change.
  dash.draw('tile', (e) => {
    const rows = rowsOf('sud'), r = rows && rows.find((x) => x.k === e.dataset.k), w = 'k=' + e.dataset.k;
    if (!r || r.value == null) { e.replaceChildren(el('span', 'v', '—')); return; }
    const out = [mark(el('span', 'v', fmt(e.dataset.f, r.value)), 'sud', 'value', w)];
    const s = el('span', 's'); s.append('Rank ', mark(el('b', '', String(r.rank)), 'sud', 'rank', w), ' of ', mark(el('span', '', String(r.of)), 'sud', 'of', w), r.partial ? ' insurers covered' : ' private');
    out.push(s);
    if (r.change != null) {
      const good = r.change * (e.dataset.inv ? -1 : 1);
      const c = el('span', 's'); c.append(mark(el('b', good > 0 ? 'up' : good < 0 ? 'dn' : '', F.d(r.change)), 'sud', 'change', w), e.dataset.u || '');
      out.push(c);
    }
    e.replaceChildren(...out);
  });

  // Table body: columns come from the <th data-field data-f> in the stored HTML.
  dash.draw('rows', (tb) => {
    const t = tb.closest('table'); if (!t) return;
    const id = t.dataset.source, ths = $$('th[data-field]', t), cols = ths.map((h) => h.dataset.field), keys = (t.dataset.rowKey || 'insurer').split(',');
    let rows = rowsOf(id);
    if (!rows) { const tr = el('tr'), td = el('td', 'msg', status(id)); td.colSpan = cols.length + 1; tr.append(td); tb.replaceChildren(tr); return; }
    const vals = cols.filter((c) => !keys.includes(c));
    rows = rows.filter((r) => vals.some((c) => r[c] != null));
    if (t.dataset.only) { const [c, v] = t.dataset.only.split('='); rows = rows.filter((r) => r[c] === v); }
    const s = sort[t.id];
    const top = (r) => (r.grp === 'Total' ? 2 : 1);
    rows = rows.map((r, i) => [r, i]).sort(([a, i], [b, j]) => {
      if (top(a) !== top(b)) return top(a) - top(b);
      if (!s || a.grp === 'Total') return i - j;
      const x = a[s.f], y = b[s.f];
      if (x == null || y == null) return (x == null) - (y == null) || i - j;
      return (typeof x === 'string' ? x.localeCompare(y) : x - y) * s.dir || i - j;
    }).map(([r]) => r);
    // Row numbers rank private insurers in the current sort order, before the filter and the SUD Life first toggle.
    const no = new Map(), numbered = !!t.querySelector('th.no');
    let pos = 0, lastV, lastN;
    rows.forEach((r) => {
      if (r.grp === 'Total' || r.grp === 'LIC') return;
      pos += 1;
      const v = s ? r[s.f] : null, n = v != null && v === lastV ? lastN : pos; // equal values share a number
      no.set(r, n); lastV = v; lastN = n;
    });
    if (query && cols.includes('insurer')) rows = rows.filter((r) => r.insurer.toLowerCase().includes(query) || r.insurer === SUD || r.grp === 'Total');
    if (pin) rows = [...rows.filter((r) => r.insurer === SUD), ...rows.filter((r) => r.insurer !== SUD)];
    tb.replaceChildren(...rows.map((r) => {
      const tr = el('tr', (isSud(r, cols) ? 'sud ' : '') + (r.grp === 'Total' ? 'tot' : ''));
      if (keys.length > 1) tr.dataset.key = keys.map((k) => encodeURIComponent(r[k])).join(',');
      if (numbered) tr.append(el('td', 'no', no.has(r) ? String(no.get(r)) : ''));
      ths.forEach((h) => {
        const f = h.dataset.f || 't', v = r[h.dataset.field], td = el('td', f === 't' ? 'tx' : '', fmt(f, v));
        if (signed[f] && v != null && !h.dataset.plain) {
          td.classList.add(v > 0 ? 'up' : v < 0 ? 'dn' : 'z');
          if (h.dataset.heat) td.style.background = `color-mix(in srgb, var(${v > 0 ? '--color-ok' : '--color-bad'}) ${Math.min(45, 6 + Math.abs(v) / 4)}%, transparent)`;
        }
        if (h.classList.contains('hl')) td.classList.add('hl');
        tr.append(td);
      });
      tr._x = ths.map((h) => r[h.dataset.field]);
      return tr;
    }));
  });

  const tip = (box) => {
    let t = box.querySelector('.tip'); if (!t) { t = el('div', 'tip'); t.hidden = true; box.append(t); }
    return {
      show(ev, lines) {
        t.replaceChildren(...lines.map((l, i) => el('div', i ? '' : 'th', l))); t.hidden = false;
        const b = box.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
        t.style.left = Math.max(0, Math.min(x + 12, b.width - t.offsetWidth - 4)) + 'px'; t.style.top = y + 14 + 'px';
      },
      hide() { t.hidden = true; },
    };
  };
  const opts = (e) => { const c = e.closest('.card'); return { sel: c && c.querySelector('select'), all: c && c.querySelector('input.lic') }; };

  // Ranked horizontal bars for one metric; the card's <select> picks "column|format".
  dash.draw('bar', (e) => {
    const id = e.dataset.source, { sel, all } = opts(e), [col, f] = (sel ? sel.value : e.dataset.metric).split('|');
    let rows = rowsOf(id);
    if (!rows) { e.replaceChildren(el('p', 'msg', status(id))); return; }
    rows = rows.filter((r) => r.grp !== 'Total' && r[col] != null && (r.grp !== 'LIC' || (all && all.checked)));
    const asc = e.dataset.asc || (sel && sel.selectedOptions[0].dataset.asc);
    rows.sort((a, b) => (asc ? a[col] - b[col] : b[col] - a[col]));
    const lo = Math.min(0, d3.min(rows, (r) => r[col])), hi = Math.max(0, d3.max(rows, (r) => r[col])), x = d3.scaleLinear([lo, hi || 1], [0, 100]);
    const box = el('div', 'bars'); box.setAttribute('role', 'img');
    box.setAttribute('aria-label', (sel ? sel.selectedOptions[0].textContent : e.dataset.label) + ' by insurer, ranked, SUD Life highlighted');
    const tt = tip(e), full = rows;
    pick(rows).forEach((r) => {
      const row = el('div', 'br' + (r.insurer === SUD ? ' sud' : '')), track = el('div', 'trk'), bar = el('i');
      const a = x(Math.min(0, r[col])), b = x(Math.max(0, r[col]));
      const rk = 1 + full.filter((o) => (asc ? o[col] < r[col] : o[col] > r[col])).length;
      bar.style.left = a + '%'; bar.style.width = Math.max(b - a, 0.4) + '%';
      track.append(bar);
      row.append(el('span', 'rk', String(rk)), el('span', 'nm', r.insurer), track, el('span', 'vl', fmt(f, r[col])));
      row.onmousemove = (ev) => tt.show(ev, [r.insurer, fmt(f, r[col]), 'Rank ' + rk + ' of ' + full.length]);
      row.onmouseleave = tt.hide;
      row._x = [rk, r.insurer, r[col]];
      box.append(row);
    });
    e.replaceChildren(box, e.querySelector('.tip') || el('div', 'tip'));
    e.querySelector('.tip').hidden = true;
  });

  // 100% stacked bars; data-fields lists the columns, shares are of their sum.
  dash.draw('stack', (e) => {
    const id = e.dataset.source, fields = e.dataset.fields.split(','), names = e.dataset.names.split(',');
    let rows = rowsOf(id);
    if (!rows) { e.replaceChildren(el('p', 'msg', status(id))); return; }
    rows = rows.filter((r) => r.insurer !== 'Others' && fields.some((c) => r[c] > 0));
    const box = el('div', 'bars'); box.setAttribute('role', 'img'); box.setAttribute('aria-label', e.dataset.label);
    const tt = tip(e);
    pick(rows).forEach((r) => {
      const tot = d3.sum(fields, (c) => Math.max(0, r[c] || 0));
      const row = el('div', 'br st' + (r.insurer === SUD ? ' sud' : '') + (r.grp === 'Total' ? ' tot' : '')), track = el('div', 'trk');
      fields.forEach((c, i) => {
        const sh = Math.max(0, r[c] || 0) / tot * 100; if (!sh) return;
        const seg = el('i', '', sh >= 9 ? Math.round(sh) + '%' : ''); seg.style.width = sh + '%'; seg.style.background = dash.colors[i % dash.colors.length];
        seg.onmousemove = (ev) => tt.show(ev, [r.insurer, names[i] + ': ' + pc(sh) + '%']); seg.onmouseleave = tt.hide;
        track.append(seg);
      });
      row._x = [r.insurer, ...fields.map((c) => Math.round(Math.max(0, r[c] || 0) / tot * 1000) / 10)];
      row.append(el('span', 'nm', r.insurer), track); box.append(row);
    });
    e.replaceChildren(box, e.querySelector('.tip') || el('div', 'tip'));
    e.querySelector('.tip').hidden = true;
  });

  // Controls: tabs, sorting, search, pin, metric pickers.
  const secs = $$('section.sec'), tabs = $$('.tabs button');
  let cur = 'nb';
  const show = (id, link) => {
    cur = id;
    secs.forEach((s) => { s.hidden = s.id !== id; });
    tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.t === id)));
    if (link) dash.setLink(id);
  };
  tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.t, true)));
  const h = location.hash.slice(1);
  show(secs.some((s) => s.id === h) ? h : 'nb');
  // Insurer tables open ranked on their main column: Total if there is one, else the first 6MFY27 column.
  $$('table[data-row-key=insurer]').forEach((t) => {
    const hs = $$('th[data-field]', t).filter((x) => x.dataset.f && x.dataset.f !== 'g');
    const main = hs.find((x) => /^Total( 6MFY27)?$/.test(x.textContent)) || hs.find((x) => x.textContent.includes('6MFY27')) || hs[0];
    if (main) { sort[t.id] = { f: main.dataset.field, dir: -1 }; main.setAttribute('aria-sort', 'descending'); }
  });
  $$('th[data-field]').forEach((th) => { th.tabIndex = 0; th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') th.click(); }); });
  $$('th[data-field]').forEach((th) => th.addEventListener('click', () => {
    const t = th.closest('table'), f = th.dataset.field, s = sort[t.id];
    const dir = s && s.f === f ? -s.dir : th.dataset.f && th.dataset.f !== 't' ? -1 : 1;
    sort[t.id] = { f, dir };
    $$('th', t).forEach((x) => x.removeAttribute('aria-sort'));
    th.setAttribute('aria-sort', dir > 0 ? 'ascending' : 'descending');
    dash.draw('rows');
  }));
  $$('input.q').forEach((i) => i.addEventListener('input', () => { query = i.value.trim().toLowerCase(); redraw(); }));
  $$('input.pin').forEach((i) => i.addEventListener('change', () => { pin = i.checked; redraw(); }));
  $$('.card select, .card input.lic').forEach((c) => c.addEventListener('change', () => dash.draw('bar')));
  $$('.lg i').forEach((s) => { s.style.background = dash.colors[+s.dataset.i % dash.colors.length]; });
  // Excel download: a minimal .xlsx (one sheet, stored zip) of what the card shows.
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (u) => { let c = -1; for (const b of u) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const zip = (files) => {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
    files.forEach(([name, text]) => {
      const n = enc.encode(name), d = enc.encode(text), c = crc(d), h = new DataView(new ArrayBuffer(30)), e = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true);
      h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(14, 0x21, true);
      e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, n.length, true); e.setUint32(42, off, true);
      parts.push(h.buffer, n, d); cen.push(e.buffer, n); off += 30 + n.length + d.length;
    });
    const size = cen.reduce((a, b) => a + b.byteLength, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...cen, end.buffer]);
  };
  const xesc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const colName = (i) => (i >= 26 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26));
  const xlsx = (rows) => {
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', P = 'http://schemas.openxmlformats.org/', O = P + 'officeDocument/2006/relationships';
    const sheet = rows.map((r, i) => '<row r="' + (i + 1) + '">' + r.map((v, j) => {
      const ref = colName(j) + (i + 1);
      if (v == null || v === '') return '';
      return typeof v === 'number' && isFinite(v) ? '<c r="' + ref + '"><v>' + v + '</v></c>' : '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xesc(v) + '</t></is></c>';
    }).join('') + '</row>').join('');
    return zip([
      ['[Content_Types].xml', X + '<Types xmlns="' + P + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="' + P + 'package/2006/relationships"><Relationship Id="rId1" Type="' + O + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', X + '<workbook xmlns="' + P + 'spreadsheetml/2006/main" xmlns:r="' + O + '"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + P + 'package/2006/relationships"><Relationship Id="rId1" Type="' + O + '/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
      ['xl/worksheets/sheet1.xml', X + '<worksheet xmlns="' + P + 'spreadsheetml/2006/main"><sheetData>' + sheet + '</sheetData></worksheet>'],
    ]);
  };
  const cardRows = (card) => {
    const t = card.querySelector('table'), ch = card.querySelector('.chart'), sel = card.querySelector('select');
    let head, body;
    if (t && t.dataset.cmp) {
      head = $$('thead th', t).map((h) => h.textContent);
      body = $$('tbody tr', t).filter((r) => r._x).map((r) => r._x);
    } else if (t) {
      head = $$('th[data-field]', t).map((h) => h.textContent + (/^[pg]$/.test(h.dataset.f || '') && !h.textContent.includes('%') ? ', %' : ''));
      body = $$('tbody tr', t).filter((r) => r._x).map((r) => r._x);
    } else if (ch) {
      head = ch.dataset.draw === 'bar' ? ['Rank', 'Insurer', sel ? sel.selectedOptions[0].textContent : 'Value'] : ['Insurer', ...ch.dataset.names.split(',').map((n) => n + ', %')];
      body = $$('.br', ch).filter((r) => r._x).map((r) => r._x);
    } else return null;
    const title = card.querySelector('h3').textContent;
    return { title, rows: [[title], ['Source: CompetitionTrack 6MFY27 by Finalytics (Nimeya Technologies)'], [], head, ...body] };
  };
  $$('button.xl').forEach((b) => b.addEventListener('click', async () => {
    const out = cardRows(b.closest('.card')); if (!out) return;
    const dl = await claude.use('downloads');
    if (!dl) { b.disabled = true; return; }
    try { await dl.save({ filename: out.title.replace(/[^\w\- ]+/g, '').trim().slice(0, 80) + '.xlsx', data: xlsx(out.rows) }); }
    catch (err) { if (err && err.code && !['declined', 'rate_limited'].includes(err.code)) b.disabled = true; }
  }));
  window.addEventListener('beforeprint', () => secs.forEach((s) => { s.hidden = false; }));
  window.addEventListener('afterprint', () => show(cur));
})();
