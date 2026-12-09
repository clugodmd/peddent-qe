// Account deletion for the iPhone app. Talks to Firebase's public REST endpoints directly,
// because the live web bundle has no delete-account feature to call into.
(function () {
  var API_KEY = 'AIzaSyDwdTECSDnwLvlIyjBQsxCFv-Jns9UO10g';
  var PROJECT = 'peddent-qe';
  var AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:';
  var DOCS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/';
  var SUBCOLLECTIONS = ['progress', 'stats', 'sessions', 'tutorUsage', 'verification', 'emailSchedule', 'meta'];

  var $ = function (id) { return document.getElementById(id); };
  var form = $('f'), go = $('go'), msg = $('msg');

  function say(text, cls) { msg.textContent = text; msg.className = cls || ''; }
  function ready() {
    go.disabled = !($('email').value.trim() && $('pw').value && $('confirm').value.trim().toUpperCase() === 'DELETE');
  }
  ['email', 'pw', 'confirm'].forEach(function (id) { $(id).addEventListener('input', ready); });

  function authCall(method, body) {
    return fetch(AUTH + method + '?key=' + encodeURIComponent(API_KEY), {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j.error && j.error.message) || 'REQUEST_FAILED'); return j; }); });
  }
  function fs(path, method, token, body) {
    return fetch(DOCS + path, {
      method: method, headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
  }
  // Delete every document in one of the user's subcollections. Returns false if anything was refused.
  async function purge(uid, name, token) {
    var clean = true, pageToken = '';
    for (var page = 0; page < 50; page++) {
      var r = await fs('users/' + uid + '/' + name + '?pageSize=300&mask.fieldPaths=__name__' + (pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : ''), 'GET', token);
      if (!r.ok) return false;
      var j = await r.json(), docs = j.documents || [];
      for (var i = 0; i < docs.length; i++) {
        var rel = docs[i].name.split('/documents/')[1];
        var d = await fs(rel, 'DELETE', token);
        if (!d.ok) clean = false;
      }
      // Deleting shifts the listing, so only follow the page token when nothing could be removed.
      if (!docs.length) break;
      pageToken = clean ? '' : (j.nextPageToken || '');
      if (!clean && !pageToken) break;
    }
    return clean;
  }
  function wipeLocal() {
    try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
    try {
      if (indexedDB.databases) indexedDB.databases().then(function (dbs) { dbs.forEach(function (d) { if (d.name) indexedDB.deleteDatabase(d.name); }); });
      else ['firebaseLocalStorageDb', 'firebase-heartbeat-database', 'firebase-installations-database'].forEach(function (n) { indexedDB.deleteDatabase(n); });
    } catch (e) {}
  }
  var FRIENDLY = {
    INVALID_LOGIN_CREDENTIALS: 'That email and password do not match an account.',
    INVALID_PASSWORD: 'That email and password do not match an account.',
    EMAIL_NOT_FOUND: 'That email and password do not match an account.',
    INVALID_EMAIL: 'Enter a valid email address.',
    USER_DISABLED: 'This account is disabled. Email support@pedsdentqe.com.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many attempts. Wait a few minutes and try again.'
  };

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (go.disabled) return;
    go.disabled = true; say('Checking your sign-in…');
    try {
      var s = await authCall('signInWithPassword', { email: $('email').value.trim(), password: $('pw').value, returnSecureToken: true });
      var uid = s.localId, token = s.idToken, clean = true;
      say('Removing your study records…');
      for (var i = 0; i < SUBCOLLECTIONS.length; i++) { if (!(await purge(uid, SUBCOLLECTIONS[i], token))) clean = false; }
      var dir = await fs('userDirectory/' + uid, 'DELETE', token); if (!dir.ok) clean = false;
      if (clean) {
        var u = await fs('users/' + uid, 'DELETE', token); if (!u.ok) clean = false;
      }
      if (!clean) {
        // Something was refused by the database rules: replace the profile with an empty marker so
        // the remaining records can be purged by the administrator. No personal details are kept in it.
        await fs('users/' + uid, 'PATCH', token, { fields: {
          accountDeleted: { booleanValue: true },
          deletionRequestedAt: { timestampValue: new Date().toISOString() },
          accessRevoked: { booleanValue: true }
        } });
      }
      say('Deleting your sign-in…');
      await authCall('delete', { idToken: token });
      wipeLocal();
      form.querySelectorAll('input,button').forEach(function (el) { el.disabled = true; });
      say('Your account has been deleted.', 'ok');
      setTimeout(function () { location.replace('/'); }, 2200);
    } catch (err) {
      var code = String(err && err.message || '').split(' ')[0];
      say(FRIENDLY[code] || 'Something went wrong and your account was not deleted. Try again, or email support@pedsdentqe.com.', 'err');
      go.disabled = false;
    }
  });
})();
