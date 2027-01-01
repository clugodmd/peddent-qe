// Practice starts right away (Chris, 12/30/2026). One self-contained file, layered on the web build.
//   1. Home: a "Start practice questions" button at the top, and every subject row starts that subject.
//   2. Quiz tab, Quick Quiz, "Start a Quiz": open on a question. "Change subject" opens the settings;
//      choosing a subject there starts it.
//   3. Review Questions: a question asks for an answer first. The right answer and the explanation
//      show after the tap. "Practice" at the top starts a real quiz on the chosen subject.
//   4. Cards: a chosen subject gives cards of that subject only.
//   5. Quiz and Cards: 20, 50, 100 or all questions of the subject (all is the default).
// It presses the web app's own controls, so progress is saved the normal way. Nothing here grants access.
(function () {
  var want = null;          // subject to start next: 'all' or a subject name
  var settings = false;     // the person asked for the quiz settings
  var started = null;       // subject of the quiz on screen
  var force = null, none = false;    // subject for a filtered quiz; none: the filter had no question in it
  var only = null, missed = false;   // a quiz on chosen questions only (the badge card: missed questions)
  var route = null, busy = false, quizSeen = false, since = 0;
  var html = document.documentElement;

  var CSS =
    '.ps-go{display:block;width:100%;min-height:56px;margin:0 0 1.5rem;padding:14px 16px;border:0;border-radius:.75rem;background:#16a34a;color:#fff;font-size:18px;font-weight:700;text-align:center}' +
    '.ps-go:active{background:#15803d}' +
    '.ps-hint{margin:-.5rem 0 .75rem;font-size:14px;color:#94a3b8}' +
    '[data-ps-topic]{cursor:pointer;min-height:44px;padding:6px 0}' +
    '[data-ps-topic]:active{opacity:.6}' +
    '[data-ps-topic] span.text-gray-400::after{content:" \\203A";color:#60a5fa;font-weight:700}' +
    '.ps-link{display:block;width:100%;min-height:44px;margin-top:.5rem;padding:10px;border:0;background:none;color:#60a5fa;font-size:16px;font-weight:600;text-align:center}' +
    '.ps-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 .75rem;color:#cbd5e1;font-size:14px}' +
    '.ps-bar .ps-sub,.ps-pick{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #475569;border-radius:.75rem;background:#1e293b;color:#f8fafc;font-weight:600;text-align:left}' +
    '.ps-bar .ps-sub{flex:0 1 auto;min-width:0;padding:8px 14px}.ps-bar .ps-sub::after,.ps-pick::after{content:"";flex:none;width:8px;height:8px;margin-top:-4px;border:solid #60a5fa;border-width:0 2px 2px 0;transform:rotate(45deg)}' +
    '.ps-pick{width:100%;min-height:52px;margin:0 0 1.5rem;padding:12px 16px;font-size:17px}.ps-note{margin:0 0 .75rem;font-size:14px;color:#cbd5e1}' +
    '.ps-bar button:not(.ps-sub){flex:none;min-height:44px;padding:8px 0 8px 12px;border:0;background:none;color:#60a5fa;font-size:15px;font-weight:600}' +
    '.ps-count{margin:0 0 1.5rem}.ps-count p{margin:0 0 .75rem;font-size:14px;font-weight:600;color:#cbd5e1}' +
    '.ps-count div{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}' +
    '.ps-count button{min-height:44px;padding:8px 4px;border:0;border-radius:.5rem;background:#334155;color:#cbd5e1;font-size:16px;font-weight:600}' +
    '.ps-count button[aria-pressed=true]{background:#2563eb;color:#fff}' +
    // The web app's Start button names a fixed number; show the chosen one in its place.
    '[data-ps-start]{font-size:0!important;line-height:0!important}[data-ps-start]::after{content:attr(data-ps-start);display:block;font-size:18px;line-height:28px}' +
    'html[data-ps-starting] #root .max-w-4xl{visibility:hidden}' +
    // Review: the web app's answer panel stays hidden until the person has answered.
    'html[data-ps-review] #root .border-t.border-navy-700.p-4:not([data-ps-done])>*:not(.ps-ask){display:none}' +
    '[data-ps-done]>.mb-6:not(.ps-ask){display:none}' +
    '.ps-ask{margin-bottom:1rem}.ps-ask p{margin:0 0 .5rem;font-size:14px;font-weight:600;color:#cbd5e1}' +
    '.ps-ask button{display:block;width:100%;min-height:44px;margin:0 0 .5rem;padding:12px;border:1px solid #475569;border-radius:.5rem;background:#334155;color:#fff;font-size:16px;font-weight:600;text-align:left}' +
    '.ps-ask button:disabled{opacity:1}' +
    '.ps-ask button.ok{background:#14532d;border-color:#22c55e}.ps-ask button.no{background:#7f1d1d;border-color:#ef4444}' +
    '.ps-ask small{display:block;font-size:13px;color:#94a3b8}';
  var style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);

  function path() { return location.hash.replace(/^#/, '').split('?')[0] || '/'; }
  function text(el) { return (el.textContent || '').trim(); }
  function heading(name) { var h = document.querySelectorAll('#root h2'), i; for (i = 0; i < h.length; i++) if (text(h[i]) === name) return h[i]; return null; }
  function button(re) { var b = document.querySelectorAll('#root button'), i; for (i = 0; i < b.length; i++) if (!b[i].disabled && re.test(text(b[i]))) return b[i]; return null; }
  function make(tag, cls, words) { var e = document.createElement(tag); if (tag === 'button') e.type = 'button'; e.className = cls; if (words) e.textContent = words; return e; }
  function inDemo() { try { return sessionStorage.getItem('peddent_demo') === 'true'; } catch (e) { return false; } }

  // Start a quiz on a subject, or open the quiz settings (topic null).
  window.psPractice = function (topic, ids) {
    // On the settings screen, start from there: the chosen filter stays.
    if (!ids && path() === '/quiz' && heading('Quiz Settings')) { only = null; settings = false; press(topic); } else openQuiz(topic, ids);
  };
  function openQuiz(topic, ids) {
    only = ids || null;
    want = topic; settings = topic === null;
    if (path() !== '/quiz') { location.hash = '#/quiz'; return; }
    // Already in a quiz: leave the screen first, so the web app makes a new one.
    html.setAttribute('data-ps-starting', ''); location.hash = '#/';
    setTimeout(function () { want = topic; settings = topic === null; location.hash = '#/quiz'; setTimeout(uncover, 1500); }, 80);
  }
  function uncover() { html.removeAttribute('data-ps-starting'); }

  function press(topic) {
    if (busy) return; busy = true; html.setAttribute('data-ps-starting', '');
    var sel = document.querySelector('#root select'), known = false, i;
    if (sel) for (i = 0; i < sel.options.length; i++) if (sel.options[i].value === topic) known = true;
    // With a filter on, the web app has no subject menu. The Start click below then picks the subject itself.
    force = !sel && topic !== 'all' ? topic : null;
    if (!known && !force) topic = 'all';
    if (sel && sel.value !== topic) {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(sel, topic);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    // One moment for the web app to take the subject in, then its own Start button.
    setTimeout(function () {
      var b = button(/^Start Quiz/); started = topic; want = null; if (b) b.click();
      // Still on the settings: the web app said that the filter has no questions. Stay there.
      setTimeout(function () { busy = false; if (heading('Quiz Settings')) { settings = true; force = null; } uncover(); run(); }, 30);
    }, 50);
  }

  function quiz() {
    if (inDemo()) { uncover(); return; }        // the free demo starts by itself
    if (heading('Quiz Settings')) {
      var menu = window.psSubjects && document.querySelector('#root select');
      // The subject list takes the place of the small Topic menu (still there for the web app, out of sight).
      if (menu && menu.parentElement.style.display !== 'none') {
        if (!document.querySelector('#root .ps-pick')) menu.parentElement.insertAdjacentElement('beforebegin', picker());
        menu.parentElement.style.display = 'none';
      }
      counter(heading('Quiz Settings'), /^Start Quiz/, 'Start Quiz', 'questions');
      if (settings) { uncover(); return; }
      if (busy || quizSeen) return;
      html.setAttribute('data-ps-starting', '');
      // The subject list arrives a moment after the screen; wait for it (at most 1.5 seconds).
      var list = document.querySelector('#root select');
      if (!since) since = Date.now();
      if ((!list || list.options.length < 2) && Date.now() - since < 1500) { setTimeout(schedule, 40); return; }
      press(want || 'all');
      return;
    }
    var h3 = document.querySelector('#root h3'), box = h3 && h3.closest('.max-w-4xl');
    if (!box || !/Question \d+ of/.test(box.textContent)) return;
    quizSeen = true; uncover();
    if (!box.querySelector('.ps-bar')) {
      var bar = make('div', 'ps-bar'), b = make('button', '', 'Number and filters');
      var name = !started || started === 'all' ? 'All subjects' : started, sub = make('button', 'ps-sub', name), note = barText(box);
      sub.setAttribute('aria-label', name + '. Change subject'); sub.addEventListener('click', function () { subjects(name); });
      bar.appendChild(sub); bar.appendChild(b);
      b.addEventListener('click', function () { openQuiz(null); });
      if (note !== name) box.insertBefore(make('p', 'ps-note', note), box.firstChild);
      box.insertBefore(bar, box.firstChild);
    }
  }

  // When every question of a subject is answered, the subject starts again (see below). Say so.
  function barText(box) {
    if (!started || started === 'all') return 'All subjects';
    if (missed) return started + ': missed questions';
    if (none) return 'No ' + started + ' questions match that filter. These are all of them.';
    if (again) return started + ': you answered every question, so they start again.';
    var s = box.querySelectorAll('span'), i;
    for (i = 0; i < s.length; i++) if (text(s[i]) === started) return started;
    return 'You answered every ' + started + ' question. These are from other subjects.';
  }

  // The list of all subjects (badges.js draws it). Without it, the quiz settings still have a subject menu.
  function subjects(now) { if (window.psSubjects) window.psSubjects(now); else openQuiz(null); }
  function picker() { var b = make('button', 'ps-pick', 'Choose a subject'); b.addEventListener('click', function () { subjects(); }); return b; }

  function home() {
    var top = document.querySelector('#root .bg-gradient-to-r.rounded-xl');
    if (top && !document.querySelector('#root .ps-go')) {
      var go = make('button', 'ps-go', 'Start practice questions');
      go.addEventListener('click', function () { openQuiz('all'); });
      top.insertAdjacentElement('afterend', go);
      go.insertAdjacentElement('afterend', picker());
    }
    var h = heading('Top Topics'), card = h && h.parentElement, list = card && card.querySelector('.space-y-3'), i;
    if (!list) return;
    for (i = 0; i < list.children.length; i++) {
      var row = list.children[i], badge = row.querySelector('.flex > :first-child');
      if (badge && row.getAttribute('data-ps-topic') !== text(badge)) {
        row.setAttribute('data-ps-topic', text(badge)); row.setAttribute('role', 'button'); row.setAttribute('tabindex', '0');
        row.setAttribute('aria-label', 'Practice ' + text(badge));
      }
    }
    if (!card.querySelector('.ps-hint')) h.insertAdjacentElement('afterend', make('p', 'ps-hint', 'Tap a subject to practice it.'));
    if (!card.querySelector('.ps-link')) {
      var all = make('button', 'ps-link', 'See all subjects');
      all.addEventListener('click', function () { subjects(); });
      card.appendChild(all);
    }
  }

  function review() {
    var sel = document.querySelector('#root select'); if (!sel) return;
    var go = document.querySelector('#root .ps-go');
    if (!go) {
      go = make('button', 'ps-go');
      go.addEventListener('click', function () { openQuiz(document.querySelector('#root select').value); });
      sel.insertAdjacentElement('afterend', go);
    }
    var label = sel.value === 'all' ? 'Practice all subjects' : 'Practice ' + sel.value;
    if (go.textContent !== label) go.textContent = label;
    var p = document.querySelectorAll('#root .border-t.border-navy-700.p-4'), i;
    for (i = 0; i < p.length; i++) if (!p[i].querySelector('.ps-ask')) ask(p[i]);
  }
  function ask(panel) {
    var opts = panel.querySelectorAll('.space-y-2 > div'), box = make('div', 'ps-ask'), right = -1, all = [], i;
    if (!opts.length) { panel.setAttribute('data-ps-done', ''); return; }
    box.appendChild(make('p', '', 'Choose your answer:'));
    for (i = 0; i < opts.length; i++) {
      if (/ ✓$/.test(text(opts[i]))) right = i;
      var b = make('button', '', text(opts[i]).replace(/ ✓$/, '')); all.push(b); box.appendChild(b);
      b.addEventListener('click', pick.bind(null, i));
    }
    function pick(n) {
      all.forEach(function (x, k) { x.disabled = true; if (k === right) { x.className = 'ok'; x.textContent += ' ✓'; } else if (k === n) { x.className = 'no'; x.textContent += ' ✗'; } });
      panel.setAttribute('data-ps-done', '');
    }
    box.appendChild(make('small', '', 'Answers in this list do not change your score. Use the green Practice button to save your progress.'));
    panel.insertBefore(box, panel.firstChild);
  }

  function run() {
    var now = path();
    if (now !== route) {
      if (now !== '/quiz') { quizSeen = false; since = 0; started = null; if (now !== '/') uncover(); if (route === '/quiz') settings = false; }
      route = now; html.toggleAttribute('data-ps-review', now === '/review');
    }
    if (now === '/quiz') quiz(); else if (now === '/') home(); else if (now === '/review') review();
    else if (now === '/flashcards') { var f = heading('Start Flashcard Session'); if (f) counter(f, /^Start Flashcards/, 'Start Flashcards', 'cards'); }
  }

  // Subject rows on Home, by tap or keyboard. Choosing a subject in the quiz settings starts it.
  function topicOf(e) { var r = e.target && e.target.closest && e.target.closest('[data-ps-topic]'); return r && r.getAttribute('data-ps-topic'); }
  document.addEventListener('click', function (e) { var t = topicOf(e); if (t) openQuiz(t); });
  document.addEventListener('keydown', function (e) { var t = (e.key === 'Enter' || e.key === ' ') && topicOf(e); if (t) { e.preventDefault(); openQuiz(t); } });
  document.addEventListener('change', function (e) {
    if (busy || path() !== '/quiz' || !e.target || e.target.tagName !== 'SELECT' || !heading('Quiz Settings')) return;
    var t = e.target.value; setTimeout(function () { settings = false; press(t); }, 0);
  });

  // How many questions: 20, 50, 100 or all. The choice is kept on the device.
  var KEY = 'ps_how_many';
  function howMany() { var n; try { n = +localStorage.getItem(KEY); } catch (e) {} return n === 20 || n === 50 || n === 100 ? n : Infinity; }
  function counter(title, re, words, unit) {
    var box = title.parentElement.querySelector('.ps-count'), start = button(re), n = howMany();
    if (!box) {
      box = make('div', 'ps-count'); box.appendChild(make('p', '', 'How many ' + unit + '?'));
      var row = make('div', ''); box.appendChild(row);
      [20, 50, 100, 0].forEach(function (k) {
        var b = make('button', '', k ? String(k) : 'All'); b.setAttribute('data-n', k); row.appendChild(b);
        b.addEventListener('click', function () { try { localStorage.setItem(KEY, k); } catch (e) {} counter(title, re, words, unit); });
      });
      title.insertAdjacentElement('afterend', box);
    }
    box.querySelectorAll('button').forEach(function (b) { var on = String(+b.getAttribute('data-n') || Infinity) === String(n); if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', on); });
    var label = words + (n === Infinity ? ' (all ' + unit + ')' : ' (up to ' + n + ' ' + unit + ')');
    if (start && start.getAttribute('data-ps-start') !== label) { start.setAttribute('data-ps-start', label); start.setAttribute('aria-label', label); }
  }

  // The web app always cuts its list to 20 questions or 30 cards. For Cards it cuts before it looks at the
  // subject, and in a finished subject the quiz took other subjects. While its Start button is being handled
  // (one moment, always undone), that cut gives the chosen number from the chosen subject instead.
  // If the web app ever makes its list another way, nothing matches and it works as before.
  var again = false;
  function isBank(a) { return a.length && a[0] && a[0].topic && a[0].question; }
  function answered() { var d = {}; try { d = JSON.parse(localStorage.getItem('peddent_progress_v3')) || {}; } catch (e) {} return function (q) { return !!(d[q.id] && d[q.id].attempts); }; }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#root button'), cards = path() === '/flashcards';
    if (!b || !(cards ? /^Start Flashcards/ : /^Start Quiz/).test(text(b)) || !(cards || path() === '/quiz')) return;
    var sel = document.querySelector('#root select'), topic = sel ? sel.value : force, cut = cards ? 30 : 20, n = howMany(), done = answered();
    var A = Array.prototype, slice = A.slice, filter = A.filter, bank = [];
    var forced = !cards && !sel && !!force; if (!cards) { force = null; none = false; }
    var pick = cards ? null : only; only = null; if (!cards) missed = !!pick;
    again = false;
    function patchedFilter() { if (this.length > bank.length && isBank(this)) bank = this; return filter.apply(this, arguments); }
    function patchedSlice(from, to) {
      if (from !== 0 || to !== cut || !(isBank(this) || (forced && !this.length && bank.length))) return slice.apply(this, arguments);
      if (this.length > bank.length) bank = this;
      var list = this;
      if (pick) { var chosen = filter.call(bank, function (q) { return pick[q.id]; }); if (chosen.length) return mix(chosen); }
      if (topic && topic !== 'all') {
        var own = function (q) { return q.topic === topic; };
        list = filter.call(this, own);
        if (!list.length) { list = mix(filter.call(bank, own)); none = forced && list.length > 0; }
        if (!list.length) list = this;
        again = !cards && !forced && filter.call(list, done).length === list.length;
      } else if (topic && !cards && this.length <= cut && n > cut) {
        // All subjects: the web app's own pick (more from weak subjects) first, then the other unanswered questions.
        var have = {}, over = filter.call(list, done).length === list.length;   // over: all questions answered
        list.forEach(function (q) { have[q.id] = 1; });
        list = list.concat(mix(filter.call(bank, function (q) { return !have[q.id] && (over || !done(q)); })));
      }
      return slice.call(list, 0, n);
    }
    function undo() { if (A.slice === patchedSlice) A.slice = slice; if (A.filter === patchedFilter) A.filter = filter; window.removeEventListener('click', undo); }
    A.slice = patchedSlice; A.filter = patchedFilter;
    window.addEventListener('click', undo); setTimeout(undo, 0);
  }, true);

  var queued = false;
  function schedule() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; run(); }); }
  function start() { run(); new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  window.addEventListener('hashchange', schedule);
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
