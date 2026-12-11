(() => {
  // Compare page: SUD Life against any insurers the reader picks, parameter by parameter.
  const SUD = 'SUD Life', root = document.getElementById('dash-root') || document.body;
  const $$ = (s, e = root) => [...e.querySelectorAll(s)];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const nf = (a, b) => (v) => v.toLocaleString('en-IN', { minimumFractionDigits: a, maximumFractionDigits: b });
  const pc = (v) => String(+v.toFixed(Math.abs(v) < 1 ? 3 : 1)), sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '');
  const F = { n2: nf(2, 2), n1: nf(1, 1), n0: nf(0, 0), p: (v) => pc(v) + '%', p2: (v) => v.toFixed(2) + '%', g: (v) => sg(v) + pc(Math.abs(v)) + '%', bps: (v) => sg(v) + nf(0, 0)(Math.abs(v)) + ' bps', d: (v) => sg(v) + nf(0, 0)(Math.abs(v)), x: (v) => nf(1, 1)(v) + 'x' };

  // Each channel's share of an insurer's retail NBP, 6MFY27.
  dash.calc('chanshare', {
    title: 'Channel share of retail NBP',
    description: 'Each channel as a percentage of the insurer’s individual NBP in 6MFY27 (channel NBP divided by total retail NBP).',
    inputs: ['chan'],
    fn: (chan) => chan.filter((r) => r.tot27 > 0).map((r) => {
      const share = (v) => (v == null ? null : Math.round(v / r.tot27 * 1000) / 10);
      return { insurer: r.insurer, grp: r.grp, ag_sh: share(r.ag27), ba_sh: share(r.ba27), br_sh: share(r.br27), di_sh: share(r.di27) };
    }),
  });

  // [section, parameter, dataset, column, format, 1 = higher is better / -1 = lower is better / 0 = neutral]
  const NB = 'New business', DI = 'Distribution', PR = 'Products', FI = 'Financials', RA = 'Key ratios', CL = 'Claims', GR = 'Grievances';
  const SECS = { nb: NB, dist: DI, prod: PR, fin: FI, ratio: RA, claims: CL, griev: GR };
  const P = [
    [NB, 'Total NBP, ₹ bn', 'nbp', 'nbp27', 'n2', 1], [NB, 'Total NBP growth', 'nbp', 'nbp_g', 'g', 1], [NB, 'Total NBP market share', 'nbp', 'nbp_ms27', 'p', 1],
    [NB, 'Retail NBP, ₹ bn', 'nbp', 'ind27', 'n2', 1], [NB, 'Retail NBP growth', 'nbp', 'ind_g', 'g', 1], [NB, 'Retail NBP market share', 'nbp', 'ind_ms27', 'p', 1],
    [NB, 'Group NBP, ₹ bn', 'nbp', 'gr27', 'n2', 1], [NB, 'Group NBP growth', 'nbp', 'gr_g', 'g', 1],
    [NB, 'Total APE, ₹ bn', 'ape', 'tot27', 'n2', 1], [NB, 'Total APE growth', 'ape', 'tot_g', 'g', 1],
    [NB, 'Retail APE, ₹ bn', 'ape', 'ind27', 'n2', 1], [NB, 'Retail APE growth', 'ape', 'ind_g', 'g', 1], [NB, 'Retail APE market share', 'ape', 'ind_ms27', 'p', 1],
    [NB, 'Total premium, ₹ bn', 'prem', 'tp27', 'n1', 1], [NB, 'Total premium growth', 'prem', 'tp_g', 'g', 1],
    [NB, 'First-year premium, ₹ bn', 'prem', 'fyp27', 'n1', 1], [NB, 'Renewal premium, ₹ bn', 'prem', 'rp27', 'n1', 1], [NB, 'Renewal premium growth', 'prem', 'rp_g', 'g', 1], [NB, 'Single premium, ₹ bn', 'prem', 'sp27', 'n1', 0],
    [NB, 'Individual policies issued', 'pol', 'tot27', 'n0', 1], [NB, 'Policies growth', 'pol', 'tot_g', 'g', 1],
    [NB, 'Total sum assured, ₹ bn', 'sa', 'tot27', 'n0', 1], [NB, 'Sum assured growth', 'sa', 'tot_g', 'g', 1], [NB, 'Retail sum assured multiple', 'sa', 'mult27', 'x', 0],
    [NB, 'Ticket size, non-single, ₹', 'ats', 'nsp27', 'n0', 1], [NB, 'Ticket size growth, non-single', 'ats', 'nsp_g', 'g', 1], [NB, 'Ticket size, single, ₹', 'ats', 'sp27', 'n0', 0],
    [NB, 'Share of NBP from policies above ₹1.25 lakh', 'ats', 'tick27', 'p', 0],
    [NB, 'New business margin', 'margins', 'nbm27', 'p', 1], [NB, 'Value of new business, ₹ bn', 'margins', 'vnb27', 'n1', 1], [NB, 'Embedded value, ₹ bn', 'margins', 'ev27', 'n2', 1],
    [DI, 'Banca retail NBP, ₹ bn', 'chan', 'ba27', 'n2', 1], [DI, 'Banca NBP growth', 'chan', 'ba_g', 'g', 1], [DI, 'Banca share of retail NBP', 'chanshare', 'ba_sh', 'p', 0],
    [DI, 'Agency retail NBP, ₹ bn', 'chan', 'ag27', 'n2', 1], [DI, 'Agency NBP growth', 'chan', 'ag_g', 'g', 1], [DI, 'Agency share of retail NBP', 'chanshare', 'ag_sh', 'p', 0],
    [DI, 'Broker retail NBP, ₹ bn', 'chan', 'br27', 'n2', 1], [DI, 'Broker NBP growth', 'chan', 'br_g', 'g', 1], [DI, 'Broker share of retail NBP', 'chanshare', 'br_sh', 'p', 0],
    [DI, 'Direct retail NBP, ₹ bn', 'chan', 'di27', 'n2', 1], [DI, 'Direct NBP growth', 'chan', 'di_g', 'g', 1], [DI, 'Direct share of retail NBP', 'chanshare', 'di_sh', 'p', 0],
    [DI, 'Other corporate agents NBP, ₹ bn', 'chan', 'co27', 'n2', 1],
    [DI, 'Individual agents', 'agents', 'ag27', 'n0', 1], [DI, 'Agent count change vs FY26', 'agents', 'ag_g', 'g', 1], [DI, 'Bank partners', 'agents', 'banks', 'n0', 1], [DI, 'Broker tie-ups', 'agents', 'brokers', 'n0', 1],
    [DI, 'Branches', 'network', 'br27', 'n0', 1], [DI, 'Employees', 'network', 'emp27', 'n0', 0], [DI, 'Employees added in Q2FY27', 'network', 'emp_add', 'd', 0],
    [PR, 'Par share of retail APE', 'prodmix', 'm_par', 'p', 0], [PR, 'Non-Par share of retail APE', 'prodmix', 'm_npar', 'p', 0], [PR, 'ULIP share of retail APE', 'prodmix', 'm_ulip', 'p', 0],
    [PR, 'Protection share of retail APE', 'prodmix', 'm_prot', 'p', 0], [PR, 'Annuity share of retail APE', 'prodmix', 'm_ann', 'p', 0],
    [PR, 'Par APE growth', 'prodmix', 'g_par', 'g', 1], [PR, 'Non-Par APE growth', 'prodmix', 'g_npar', 'g', 1], [PR, 'ULIP APE growth', 'prodmix', 'g_ulip', 'g', 1],
    [PR, 'Protection APE growth', 'prodmix', 'g_prot', 'g', 1], [PR, 'Annuity APE growth', 'prodmix', 'g_ann', 'g', 1],
    [PR, 'Retail protection APE, ₹ bn', 'protann', 'prot27', 'n2', 1], [PR, 'Retail annuity APE, ₹ bn', 'protann', 'anna27', 'n2', 1], [PR, 'Retail annuity premium, ₹ bn', 'protann', 'annp27', 'n2', 1],
    [FI, 'Profit after tax, ₹ bn', 'fin', 'pat27', 'n2', 1], [FI, 'Profit after tax, 6MFY26, ₹ bn', 'fin', 'pat26', 'n2', 1],
    [FI, 'FYP commission ratio', 'fin', 'comm27', 'p', -1], [FI, 'OPEX ratio', 'fin', 'opex27', 'p', -1], [FI, 'EOM ratio', 'fin', 'eom27', 'p', -1],
    [FI, 'AUM, ₹ bn', 'aum', 'total', 'n0', 1], [FI, 'Life fund AUM, ₹ bn', 'aum', 'life', 'n0', 0], [FI, 'Pension and group AUM, ₹ bn', 'aum', 'pga', 'n0', 0], [FI, 'Unit-linked AUM, ₹ bn', 'aum', 'ul', 'n0', 0],
    [RA, '13M persistency, premium', 'pers', 'p13_27', 'p', 1], [RA, '13M persistency change', 'pers', 'p13_d', 'bps', 1], [RA, '61M persistency, premium', 'pers', 'p61_27', 'p', 1], [RA, '61M persistency change', 'pers', 'p61_d', 'bps', 1],
    [RA, '13M persistency, policies', 'pers', 'c13_27', 'p', 1], [RA, '61M persistency, policies', 'pers', 'c61_27', 'p', 1],
    [RA, 'Solvency ratio', 'capital', 'sol27', 'p', 1], [RA, 'Solvency ratio, FY26', 'capital', 'sol26', 'p', 1], [RA, 'Issued capital, ₹ bn', 'capital', 'cap27', 'n2', 0],
    [CL, 'Claim settlement ratio, individual', 'csr', 'ind27', 'p', 1], [CL, 'Claim settlement ratio, group', 'csr', 'grp27', 'p', 1],
    [CL, 'Individual death claims paid, ₹ bn', 'clind', 'a_death', 'n2', 0], [CL, 'Individual death claims, number', 'clind', 'c_death', 'n0', 0],
    [CL, 'Individual maturity payouts, ₹ bn', 'clind', 'a_mat', 'n2', 0], [CL, 'Individual surrenders paid, ₹ bn', 'clind', 'a_surr', 'n2', 0],
    [CL, 'Individual claims within 3 years', 'clind', 'early', 'p', -1], [CL, 'Group death claims paid, ₹ bn', 'clgrp', 'a_death', 'n2', 0], [CL, 'Group claims within 3 years', 'clgrp', 'early', 'p', 0],
    [GR, 'Total grievances, Apr–Sep 2026', 'griev', 'total', 'n0', -1], [GR, 'Grievances as % of individual policies issued', 'griev', 'pct', 'p2', -1],
    [GR, 'Unfair business practices complaints', 'griev', 'ubp', 'n0', -1], [GR, 'Unfair business practices share of grievances', 'griev', 'ubp_sh', 'p', -1],
    [GR, 'Death claim complaints', 'griev', 'death', 'n0', -1], [GR, 'Policy servicing complaints', 'griev', 'servicing', 'n0', -1], [GR, 'Survival claim complaints', 'griev', 'survival', 'n0', -1],
  ];
  const SOURCES = [...new Set(P.map((p) => p[2]))];
  const PEERS = ['SBI Life', 'Canara HSBC Life', 'PNB MetLife', 'IndiaFirst Life'];
  const picked = new Set(PEERS);
  const rowsOf = (id) => { const d = dash.data(id); return d.status === 'ok' ? d.data : null; };
  const names = () => (rowsOf('nbp') || []).map((r) => r.insurer).filter((n) => n !== SUD);

  // The insurer checklist.
  dash.draw('inslist', (box) => {
    box.replaceChildren(...names().map((n) => {
      const lab = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = picked.has(n);
      cb.onchange = () => { if (cb.checked) picked.add(n); else picked.delete(n); dash.draw('cmp'); };
      lab.append(cb, ' ' + n); return lab;
    }));
  });

  // The comparison table: one column for SUD Life, one for each picked insurer.
  dash.draw('cmp', (t) => {
    const data = {};
    for (const id of SOURCES) { const rows = rowsOf(id); if (!rows) { t.replaceChildren(el('caption', 'msg', 'Loading…')); return; } data[id] = new Map(rows.map((r) => [r.insurer, r])); }
    const cols = [SUD, ...names().filter((n) => picked.has(n))];
    const on = new Set($$('input.csec').filter((c) => c.checked).map((c) => SECS[c.value]));
    const head = el('tr'); head.append(el('th', 'tx', 'Parameter'), ...cols.map((n) => el('th', n === SUD ? 'hl' : '', n)));
    const thead = el('thead'); thead.append(head);
    const body = el('tbody'); let last = null;
    P.filter((p) => on.has(p[0])).forEach(([sec, label, id, col, f, dir]) => {
      if (sec !== last) { const tr = el('tr', 'grp'), td = el('td', 'tx', sec); td.colSpan = cols.length + 1; tr.append(td); tr._x = [sec]; body.append(tr); last = sec; }
      const vals = cols.map((n) => { const r = data[id].get(n); return r ? r[col] : null; });
      const ranked = dir ? vals.filter((v, i) => v != null && !cols[i].includes('Total')) : [];
      const best = ranked.length > 1 ? (dir > 0 ? Math.max(...ranked) : Math.min(...ranked)) : null;
      const tr = el('tr'); tr.append(el('td', 'tx', label));
      vals.forEach((v, i) => {
        const td = el('td', (cols[i] === SUD ? 'hl ' : '') + (v != null && v === best && !cols[i].includes('Total') ? 'best' : ''), v == null ? '–' : F[f](v));
        if (v != null) { td.dataset.source = id; td.dataset.field = col; td.dataset.where = 'insurer=' + cols[i]; }
        tr.append(td);
      });
      tr._x = [label, ...vals]; body.append(tr);
    });
    if (!on.size) { const tr = el('tr'), td = el('td', 'msg', 'Tick at least one parameter group above.'); td.colSpan = cols.length + 1; tr.append(td); body.append(tr); }
    t.replaceChildren(thead, body);
  });

  // Controls.
  const secBoxes = $$('input.csec'), allBox = $$('input.call');
  allBox.forEach((a) => a.addEventListener('change', () => { secBoxes.forEach((c) => { c.checked = a.checked; }); dash.draw('cmp'); }));
  secBoxes.forEach((c) => c.addEventListener('change', () => { allBox.forEach((a) => { a.checked = secBoxes.every((x) => x.checked); }); dash.draw('cmp'); }));
  $$('button.cq').forEach((b) => b.addEventListener('click', () => {
    const q = b.dataset.q, nbp = rowsOf('nbp') || [], priv = nbp.filter((r) => r.grp === 'Private' && r.insurer !== SUD);
    picked.clear();
    if (q === 'peers') PEERS.forEach((n) => picked.add(n));
    if (q === 'top5') [...priv].sort((a, b) => b.nbp27 - a.nbp27).slice(0, 5).forEach((r) => picked.add(r.insurer));
    if (q === 'all') priv.forEach((r) => picked.add(r.insurer));
    if (q === 'agg') ['LIC', 'Private Total', 'Industry Total'].forEach((n) => picked.add(n));
    dash.draw('inslist'); dash.draw('cmp');
  }));
})();
