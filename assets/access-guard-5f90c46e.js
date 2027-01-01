// Access guard for PedsDentQE (iPhone app and website; no other file needed).
// Each time a signed-in person opens the app it reports this device to the server (startSession).
// The server decides: let in, ask for proof of the UT address, or lock the account for sharing.
// This file only shows what the server decided. It cannot grant access: roles are written by the
// server and by admins only (Firestore rules).
(function () {
  var URL_ = (window.ACCESS_GUARD && window.ACCESS_GUARD.url) || 'https://us-central1-peddent-qe.cloudfunctions.net/startSession';
  var DEVICE_KEY = 'pdqe_device_id', SENT_KEY = 'pdqe_verify_sent';
  var st = { uid: null, checking: false, key: null };

  function deviceId() {
    var id = null;
    try { id = localStorage.getItem(DEVICE_KEY); } catch (e) {}
    if (!id || !/^[A-Za-z0-9-]{8,64}$/.test(id)) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : 'd-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);
      try { localStorage.setItem(DEVICE_KEY, id); } catch (e) {}
    }
    return id;
  }
  function label() {
    var ua = navigator.userAgent || '', app = !!(window.Capacitor && window.Capacitor.nativePromise);
    var os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : 'Other';
    var br = app ? 'app' : /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'browser';
    return os + ' ' + br;
  }

  // The sign-in the Firebase SDK keeps in this browser (read only), with a usable ID token.
  function openStore(mode, fn) {
    return new Promise(function (resolve) {
      var req;
      try { req = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { resolve(null); return; }
      req.onerror = function () { resolve(null); };
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains('firebaseLocalStorage')) req.result.createObjectStore('firebaseLocalStorage', { keyPath: 'fbase_key' });
      };
      req.onsuccess = function () {
        var db = req.result, r;
        try { r = fn(db.transaction('firebaseLocalStorage', mode).objectStore('firebaseLocalStorage')); }
        catch (e) { db.close(); resolve(null); return; }
        r.onerror = function () { db.close(); resolve(null); };
        r.onsuccess = function () { db.close(); resolve(r.result); };
      };
    });
  }
  function session() {
    return openStore('readonly', function (s) { return s.getAll(); }).then(function (rows) {
      var row = null;
      (rows || []).forEach(function (x) { if (x && /^firebase:authUser:/.test(x.fbase_key || '') && x.value && x.value.uid) row = x; });
      if (!row || !row.value.stsTokenManager) return null;
      var u = row.value, t = u.stsTokenManager, key = row.fbase_key.split(':')[2];
      st.key = key; st.rowKey = row.fbase_key;
      if (t.accessToken && Number(t.expirationTime) - Date.now() > 5 * 60 * 1000) return { uid: u.uid, email: u.email, idToken: t.accessToken };
      return fetch('https://securetoken.googleapis.com/v1/token?key=' + key, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(t.refreshToken)
      }).then(function (r) { return r.json(); }).then(function (j) {
        return j.id_token ? { uid: u.uid, email: u.email, idToken: j.id_token } : null;
      }).catch(function () { return null; });
    });
  }
  function signOut() {
    try { localStorage.removeItem('peddent_session_id'); } catch (e) {}
    var done = function () { location.replace('/'); };
    if (!st.rowKey) { done(); return; }
    openStore('readwrite', function (s) { return s.delete(st.rowKey); }).then(done, done);
  }

  // ---- The cover (outside #root, so the web app never sees it) -------------------------------
  var CSS = '#pdqe-guard{position:fixed;inset:0;z-index:2147483000;background:#0b1220;color:#e5e7eb;display:flex;align-items:center;justify-content:center;padding:24px;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}' +
    '#pdqe-guard[hidden]{display:none}#pdqe-guard .g-card{max-width:420px;width:100%;text-align:center}' +
    '#pdqe-guard h1{font-size:22px;margin:0 0 10px;color:#fff}#pdqe-guard p{margin:0 0 14px;color:#cbd5e1}' +
    '#pdqe-guard .g-mail{color:#fff;font-weight:600;word-break:break-all}' +
    '#pdqe-guard button{display:block;width:100%;margin:10px 0 0;padding:13px 16px;border-radius:12px;border:1px solid #334155;background:transparent;color:#e5e7eb;font:inherit;font-weight:600}' +
    '#pdqe-guard button.g-main{background:#2563eb;border-color:#2563eb;color:#fff}#pdqe-guard button:disabled{opacity:.5}' +
    '#pdqe-guard .g-msg{min-height:22px;margin-top:12px;color:#fbbf24;font-size:14px}';
  function cover(kind, s) {
    var el = document.getElementById('pdqe-guard');
    if (!kind) { if (el) el.hidden = true; return; }
    if (!el) {
      var style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
      el = document.createElement('div'); el.id = 'pdqe-guard'; document.body.appendChild(el);
    }
    if (el.getAttribute('data-kind') !== kind) {
      el.setAttribute('data-kind', kind);
      el.innerHTML = kind === 'verify'
        ? '<div class="g-card"><h1>Confirm your email</h1>' +
          '<p>Your free access starts when you confirm your email address. We sent a link to</p><p class="g-mail"></p>' +
          '<p>Open that email, tap the link, then come back here. Check the junk folder if you do not see it.</p>' +
          '<button type="button" class="g-main" data-act="check">I tapped the link</button>' +
          '<button type="button" data-act="resend">Send the email again</button>' +
          '<button type="button" data-act="out">Sign out</button><div class="g-msg"></div></div>'
        : '<div class="g-card"><h1>This account is locked</h1>' +
          '<p>It was used on too many devices. An account is for one person: one phone and one computer, one at a time.</p>' +
          '<p class="g-how"></p><p class="g-when"></p>' +
          '<button type="button" class="g-main" data-act="out">Sign out</button></div>';
      el.addEventListener('click', onTap);
    }
    var m = el.querySelector('.g-mail'); if (m) m.textContent = (s && s.email) || '';
    var how = el.querySelector('.g-how'), when = el.querySelector('.g-when'), b = (s && s.lock) || {};
    if (how) how.textContent = !b.auto ? 'If this is a mistake, write to support@pedsdentqe.com from the account\'s email address.'
      : b.needPassword ? 'To get back in: we sent an email to ' + ((s && s.email) || 'your address') + '. Use its link to set a new password, then sign in again. Do not share the new password.'
      : 'Access comes back by itself. You do not need to write to anyone.';
    if (when) when.textContent = (b.auto && b.backAt && b.backAt > Date.now() + 60000)
      ? (b.needPassword ? 'After the new password is set, access returns ' : 'Access returns ') + new Date(b.backAt).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '.'
      : (b.auto && b.needPassword ? 'Access returns within 15 minutes of setting the new password.' : '');
    el.hidden = false;
  }
  function note(text) { var el = document.querySelector('#pdqe-guard .g-msg'); if (el) el.textContent = text || ''; }
  function onTap(e) {
    var b = e.target && e.target.closest && e.target.closest('button[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'out') signOut();
    if (act === 'check') { note('Checking…'); check(true); }
    if (act === 'resend') sendLink(true);
  }

  function sendLink(force) {
    return session().then(function (s) {
      if (!s) return;
      var last = 0; try { last = Number(localStorage.getItem(SENT_KEY + ':' + s.uid) || 0); } catch (e) {}
      if (!force && Date.now() - last < 10 * 60 * 1000) return;
      if (force && Date.now() - last < 60 * 1000) { note('The email was just sent. Give it a minute.'); return; }
      try { localStorage.setItem(SENT_KEY + ':' + s.uid, String(Date.now())); } catch (e) {}
      return fetch('https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=' + st.key, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestType: 'VERIFY_EMAIL', idToken: s.idToken })
      }).then(function (r) { note(r.ok ? (force ? 'Email sent.' : '') : 'The email could not be sent. Try again in a few minutes.'); })
        .catch(function () { note('The email could not be sent. Check your connection.'); });
    });
  }

  function check(asked) {
    if (st.checking) return; st.checking = true;
    session().then(function (s) {
      if (!s) { st.uid = null; cover(null); return; }
      st.uid = s.uid;
      return fetch(URL_, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: s.idToken, deviceId: deviceId(), label: label() })
      }).then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j || {} }; }); }).then(function (out) {
        if (out.status === 403 && out.body.error === 'BLOCKED') { s.lock = out.body; cover('locked', s); return; }
        if (out.body.need === 'VERIFY_EMAIL') {
          cover('verify', s);
          if (asked) note('Not confirmed yet. Open the email and tap the link first.'); else sendLink(false);
          return;
        }
        if (out.body.ok) {
          var wasCovered = document.getElementById('pdqe-guard') && !document.getElementById('pdqe-guard').hidden;
          cover(null);
          if (out.body.granted || wasCovered) location.reload();      // the app now reads the new role
        }
      });
    }).catch(function () { /* offline or server down: leave the app as it is */ })
      .then(function () { st.checking = false; });
  }

  // Check at start, and again whenever the signed-in person changes (sign-in, sign-out, other account).
  function watch() {
    session().then(function (s) {
      var uid = s ? s.uid : null;
      if (uid !== st.uid) { if (!uid) { st.uid = null; cover(null); } else check(false); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { check(false); });
  else check(false);
  setInterval(watch, 4000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(false); });
})();
