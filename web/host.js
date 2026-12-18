// The fixed bridge between the page and the wasm UI.
const token = new URLSearchParams(location.search).get('t');
const $ = id => document.getElementById(id);
const enc = new TextEncoder(), dec = new TextDecoder();
let wasm, seq = 0, timer, poll;
const cstr = p => { const b = new Uint8Array(wasm.memory.buffer); let e = p; while (b[e]) e++; return dec.decode(b.subarray(p, e)); };

function decorate() {
  for (const t of document.querySelectorAll('time')) t.textContent = new Date(t.dataset.ts * 1000).toLocaleString();
  const q = $('q').value;
  let re;
  const words = (q.match(/"[^"]+"|[^\s"]+/g) || []).map(w => w.replace(/"/g, ''));
  try { re = words.length && new RegExp(words.map(w => '(?:' + w + ')').join('|'), 'gi'); } catch { return; }
  if (!re) return;
  for (const el of document.querySelectorAll('.snip, h2')) {
    const text = el.textContent, out = [];
    let last = 0;
    for (const m of text.matchAll(re)) {
      if (!m[0]) continue;
      const mark = document.createElement('mark');
      mark.textContent = m[0];
      out.push(text.slice(last, m.index), mark);
      last = m.index + m[0].length;
    }
    if (out.length) el.replaceChildren(...out, text.slice(last));
  }
}

const api = (path, params = '', body) => fetch('/api/' + path + '?t=' + token + params, body && { method: 'POST', body: JSON.stringify(body) });

async function search() {
  const mine = ++seq;
  $('status').textContent = 'Searching…';
  const res = await api('search', '&q=' + encodeURIComponent($('q').value) + '&inst=' + encodeURIComponent($('inst').value) + '&vis=' + $('vis').value);
  const bytes = enc.encode(await res.text() + '\0');
  if (mine !== seq) return;   // a newer search is already running
  const p = Number(wasm.alloc_export(BigInt(bytes.length)));
  new Uint8Array(wasm.memory.buffer).set(bytes, p);
  wasm.render(BigInt(p));
}

const env = {
  ui_set: (id, html) => { $(cstr(id)).innerHTML = cstr(html); },
  ui_done: indexing => { decorate(); clearTimeout(poll); if (indexing) poll = setTimeout(search, 3000); },
};
const nop = () => 0;
const wasi = new Proxy({}, { get: () => nop });

$('q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 300); });
async function instances() {
  const list = await (await api('instances')).json();
  const chosen = $('inst').value;
  $('inst').replaceChildren(new Option('All instances', ''), ...list.map(i => new Option(i.url, i.url)));
  $('inst').value = list.some(i => i.url === chosen) ? chosen : '';
  $('list').replaceChildren(...list.map(i => {
    const li = document.createElement('li'), name = document.createElement('code'), what = document.createElement('span'), rm = document.createElement('button');
    name.textContent = i.url;
    what.textContent = i.admin ? 'admin token' : i.owners ? i.owners + ' owner keys' : 'public pages only';
    rm.textContent = 'Remove';
    rm.onclick = async () => { await api('remove', '', { url: i.url }); await instances(); setTimeout(search, 500); };
    li.append(name, what, rm);
    return li;
  }));
}

$('inst').addEventListener('change', search);
$('vis').addEventListener('change', search);
$('manage').addEventListener('click', () => { $('panel').hidden = !$('panel').hidden; });
$('add').addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const out = await (await api('add', '', { url: f.get('url'), admin: f.get('admin'), keys: f.get('keys') })).json();
  if (out.error) { $('status').textContent = out.error; return; }
  e.target.reset();
  await instances();
  setTimeout(search, 500);
});
$('refresh').addEventListener('click', async () => { await api('sync'); setTimeout(search, 500); });
function closeViewer() { $('viewer').hidden = true; $('frame').src = 'about:blank'; }
$('vclose').addEventListener('click', closeViewer);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeViewer(); });

function copyText(value) {
  const a = document.createElement('textarea');
  a.value = value; ($('reset').open ? $('reset') : document.body).appendChild(a); a.select();
  const ok = document.execCommand('copy');
  a.remove();
  return ok;
}

let target;
function askReset(inst, id) {
  target = { url: inst, id };
  $('rtext').textContent = 'Reset the password of ' + id + ' on ' + inst + '? The old password stops working for everyone who has it. A script that publishes this page with the old password will set it back.';
  $('rpass').hidden = $('rcopy').hidden = true;
  $('rdo').hidden = false;
  $('rclose').textContent = 'Cancel';
  $('reset').showModal();
}
$('rdo').addEventListener('click', async () => {
  $('rdo').hidden = true;
  const out = await (await api('reset', '', target)).json();
  $('rtext').textContent = out.error ? 'Not reset: ' + out.error : 'New password for ' + target.id + '. It is shown only now: copy it before closing.';
  $('rpass').textContent = out.password;
  $('rpass').hidden = $('rcopy').hidden = !!out.error;
  $('rclose').textContent = 'Close';
});
$('rcopy').addEventListener('click', () => { $('rcopy').textContent = copyText($('rpass').textContent) ? 'Copied' : 'Select and Ctrl+C'; });
$('reset').addEventListener('close', () => { $('rpass').textContent = ''; $('rcopy').textContent = 'Copy password'; });
$('rclose').addEventListener('click', () => $('reset').close());

document.addEventListener('click', async e => {
  const d = e.target.dataset || {};
  if (d.act === 'reset') { askReset(d.inst, d.id); return; }
  if (d.act === 'preview') {
    const out = await (await api('preview', '&inst=' + encodeURIComponent(d.inst) + '&id=' + encodeURIComponent(d.id))).json();
    $('vtitle').textContent = d.inst + ' · ' + d.id;
    $('frame').src = out.src;
    $('viewer').hidden = false;
    return;
  }
  const open = e.target.dataset && e.target.dataset.open;
  if (open) { api('open', '&u=' + encodeURIComponent(open)); return; }
  const text = e.target.dataset && e.target.dataset.copy;
  if (!text) return;
  const a = document.createElement('textarea'), label = e.target.textContent;
  a.value = text; document.body.appendChild(a); a.select();
  e.target.textContent = document.execCommand('copy') ? 'Copied' : 'Select and Ctrl+C';
  a.remove();
  setTimeout(() => { e.target.textContent = label; }, 1500);
});

(async () => {
  const bin = await (await fetch('/app.wasm')).arrayBuffer();
  wasm = (await WebAssembly.instantiate(bin, { env, wasi_snapshot_preview1: wasi })).instance.exports;
  wasm._initialize?.();
  $('q').value = new URLSearchParams(location.search).get('q') || '';
  await instances();
  search();
})().catch(e => { $('status').textContent = 'Could not start the UI: ' + e; });
