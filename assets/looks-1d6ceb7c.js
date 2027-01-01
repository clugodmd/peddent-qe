// Color choices: Warm paper, Soft sky, Evening, or the original colors. Made by themes/build.cjs from themes/looks.src.js.
// Loads before the app draws, so the page never flashes in the wrong colors. The choice stays on this device.
(function () {
  var LOOKS = [["paper","Warm paper","#f7f2e9","#3a7566",1],["sky","Soft sky","#eef4f8","#37719f",1],["dusk","Evening","#2a2732","#8a5a6c",0]];                       // [id, name, page color, accent, light]
  var KEY = 'pdqe_look', root = document.documentElement, now, bar;
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function darkOff() { try { return JSON.parse(read('peddent_settings') || '{}').darkMode === false; } catch (e) { return false; } }
  function known(id) { return LOOKS.filter(function (l) { return l[0] === id; })[0]; }
  function first() {
    var c = read(KEY); if (c === 'original' || known(c)) return c;
    return darkOff() ? 'original' : 'paper';    // someone who had turned Dark Mode off keeps what they chose
  }
  function bars(l) {
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = l ? l[2] : '#0f172a';
    var style = (l ? l[4] : !root.classList.contains('dark')) ? 'LIGHT' : 'DARK'; if (style === bar) return;   // clock and battery on the iPhone
    try { window.Capacitor.Plugins.SystemBars.setStyle({ style: style }); bar = style; } catch (e) {}
  }
  function apply(id) {
    now = id; var l = known(id);
    if (l) { root.setAttribute('data-look', id); root.classList.add('dark'); }
    else { root.removeAttribute('data-look'); root.classList.toggle('dark', !darkOff()); }
    bars(l);
  }
  function choose(id) { try { localStorage.setItem(KEY, id); } catch (e) {} apply(id); mark(); }
  function mark() { [].forEach.call(document.querySelectorAll('.lk button'), function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-look-id') === now)); }); }

  function draw() {
    if (!/^#\/settings/.test(location.hash) || document.querySelector('.lk')) return;
    var h = [].filter.call(document.querySelectorAll('#root h2'), function (x) { return x.textContent === 'Display Settings'; })[0]; if (!h) return;
    var row = h.nextElementSibling; if (row && /Dark Mode/.test(row.textContent)) row.setAttribute('data-lk-dark', '');   // only the original colors have a dark and a light version
    var d = document.createElement('div'); d.className = 'lk';
    d.innerHTML = '<p id="lk-t">Colors</p><div role="radiogroup" aria-labelledby="lk-t">' + LOOKS.concat([['original', 'Original', '#0f172a', '#2563eb']]).map(function (l) {
      return '<button type="button" role="radio" data-look-id="' + l[0] + '"><i style="background:linear-gradient(135deg,' + l[2] + ' 50%,' + l[3] + ' 50%)"></i>' + l[1] + '</button>';
    }).join('') + '</div>';
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) choose(b.getAttribute('data-look-id')); });
    h.insertAdjacentElement('afterend', d); mark();
  }

  apply(first());
  // The app sets or removes "dark" itself when it starts; the three looks are built on its dark version.
  new MutationObserver(function () { if (known(now) && !root.classList.contains('dark')) root.classList.add('dark'); bars(known(now)); }).observe(root, { attributes: true, attributeFilter: ['class'] });
  function start() {
    bars(known(now)); draw(); var queued = false;
    new MutationObserver(function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; draw(); }); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
