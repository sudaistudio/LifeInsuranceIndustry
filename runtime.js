// Stand-alone runtime for the dashboard: data comes from data.js, drawings rerun on change.
(() => {
  const calcs = {}, draws = {};
  const run = (name) => document.querySelectorAll('[data-draw="' + name + '"]').forEach((e) => { if (!e.closest('[hidden]')) draws[name](e); });
  const runAll = () => Object.keys(draws).forEach(run);
  window.dash = {
    colors: ['#4C78A8', '#F58518', '#54A24B', '#B279A2', '#E45756', '#9D755D'],
    data(id) {
      if (calcs[id]) return { status: 'ok', data: calcs[id].fn(...calcs[id].inputs.map((i) => window.DATA[i])) };
      return window.DATA[id] ? { status: 'ok', data: window.DATA[id] } : { status: 'missing', data: [] };
    },
    calc(id, o) { calcs[id] = o; },
    draw(name, fn) { if (fn) draws[name] = fn; else run(name); },
    onData(fn) { fn(); },
    setLink(name) { history.replaceState(null, '', '#' + name); },
    params() { return {}; },
  };
  window.claude = { use: async (name) => (name !== 'downloads' ? null : {
    save: async ({ filename, data }) => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.download = filename;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); return { status: 'saved' };
    } }) };
  window.addEventListener('DOMContentLoaded', () => {
    runAll();
    document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => setTimeout(runAll)));
    window.addEventListener('beforeprint', () => setTimeout(runAll));
  });
})();
