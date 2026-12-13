const $ = (id) => document.getElementById(id);
let user = null, registerMode = false;

async function api(url, opt = {}) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opt });
  const data = await res.json().catch(() => ({ error: 'Server error. Check that Apache and MySQL are running.' }));
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
function say(text, isError) { const m = $('msg'); m.textContent = text; m.className = 'msg' + (isError ? ' error' : ''); }

/* ---------- QR generating ---------- */
function render() {
  const value = $('text').value.trim();
  $('qrcode').innerHTML = '';
  const has = value !== '';
  $('qrFrame').hidden = !has;
  $('empty').hidden = has;
  $('download').disabled = !has;
  $('save').disabled = !has;
  if (!has) return;
  const size = parseInt($('size').value, 10);
  try {
    new QRCode($('qrcode'), { text: value, width: size, height: size,
      colorDark: $('fg').value, colorLight: $('bg').value,
      correctLevel: QRCode.CorrectLevel[$('level').value] });
    $('qrFrame').style.background = $('bg').value;
  } catch (e) {
    $('qrFrame').hidden = true; $('empty').hidden = false; $('save').disabled = $('download').disabled = true;
    $('empty').textContent = 'That text is too long for a QR code. Shorten it or lower the error correction.';
  }
}
function downloadPng() {
  const c = $('qrcode').querySelector('canvas'); if (!c) return;
  const pad = 16, out = document.createElement('canvas');
  out.width = c.width + pad * 2; out.height = c.height + pad * 2;
  const ctx = out.getContext('2d'); ctx.fillStyle = $('bg').value; ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(c, pad, pad);
  const a = document.createElement('a'); a.download = 'qr-code.png'; a.href = out.toDataURL('image/png'); a.click();
}

/* ---------- Saved list (database) ---------- */
async function save() {
  if (!user) return openAuth(false);
  try {
    await api('api/qr.php', { method: 'POST', body: JSON.stringify({
      label: $('label').value, content: $('text').value, size: $('size').value,
      error_level: $('level').value, fg_color: $('fg').value, bg_color: $('bg').value }) });
    say('Saved to your account.'); loadList();
  } catch (e) { say(e.message, true); }
}
async function loadList() {
  const ul = $('savedList'); ul.innerHTML = '';
  if (!user) { $('savedEmpty').hidden = false; $('savedEmpty').textContent = 'Log in to save and reload your QR codes.'; return; }
  try {
    const { items } = await api('api/qr.php');
    $('savedEmpty').hidden = items.length > 0;
    $('savedEmpty').textContent = 'Nothing saved yet. Generate a code and choose "Save to my account".';
    items.forEach((it) => {
      const li = document.createElement('li');
      li.innerHTML = '<div class="info"><strong></strong><small></small></div><div class="actions"><button class="secondary" data-a="load">Load</button><button class="secondary" data-a="del">Delete</button></div>';
      li.querySelector('strong').textContent = it.label;
      li.querySelector('small').textContent = it.content + ' · ' + it.created_at;
      li.querySelector('[data-a=load]').onclick = () => {
        $('label').value = it.label; $('text').value = it.content; $('size').value = it.size;
        $('level').value = it.error_level; $('fg').value = it.fg_color; $('bg').value = it.bg_color;
        render(); window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      li.querySelector('[data-a=del]').onclick = async () => {
        if (!confirm('Delete "' + it.label + '"?')) return;
        await api('api/qr.php?id=' + it.id, { method: 'DELETE' }); loadList();
      };
      ul.appendChild(li);
    });
  } catch (e) { say(e.message, true); }
}

/* ---------- Auth ---------- */
function drawAuth() {
  const area = $('authArea'); area.innerHTML = '';
  const mk = (t, cls, fn) => { const b = document.createElement('button'); b.textContent = t; b.className = cls; b.onclick = fn; area.appendChild(b); };
  if (user) {
    const s = document.createElement('span'); s.textContent = 'Hi, ' + user.username; area.appendChild(s);
    mk('Log out', 'secondary', async () => { await api('api/auth.php?action=logout'); user = null; drawAuth(); loadList(); });
  } else {
    mk('Log in', 'secondary', () => openAuth(false));
    mk('Register', 'primary', () => openAuth(true));
  }
}
function openAuth(reg) {
  registerMode = reg;
  $('authTitle').textContent = reg ? 'Create account' : 'Log in';
  $('authSubmit').textContent = reg ? 'Register' : 'Log in';
  $('authSwitch').textContent = reg ? 'Have an account? Log in' : 'No account? Register';
  $('nameField').hidden = !reg; $('aName').required = reg;
  $('aPass').autocomplete = reg ? 'new-password' : 'current-password';
  $('authMsg').textContent = ''; $('authDialog').showModal();
}
$('authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const payload = { username: $('aName').value, email: $('aEmail').value, password: $('aPass').value };
    const d = await api('api/auth.php?action=' + (registerMode ? 'register' : 'login'), { method: 'POST', body: JSON.stringify(payload) });
    user = d.user; $('authDialog').close(); $('authForm').reset(); drawAuth(); loadList();
  } catch (err) { $('authMsg').textContent = err.message; $('authMsg').className = 'msg error'; }
});
$('authCancel').onclick = () => $('authDialog').close();
$('authSwitch').onclick = () => openAuth(!registerMode);

/* ---------- Start ---------- */
['text', 'size', 'level', 'fg', 'bg'].forEach((id) => $(id).addEventListener('input', () => { $('empty').textContent = 'Your QR code will appear here.'; say(''); render(); }));
$('save').onclick = save; $('download').onclick = downloadPng;
(async () => {
  try { user = (await api('api/auth.php?action=me')).user; } catch (e) { say(e.message, true); }
  drawAuth(); loadList(); render();
})();
