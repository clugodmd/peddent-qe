// Real clinical pictures for the image-based questions (1440-1459).
// The web app stores a picture name on these questions but has no code that shows it, so the iPhone
// app adds the picture under the question text wherever that question appears (quiz, exam, review...).
// Captions never name the diagnosis: several of these questions ask for it.
(function () {
  var NOTE = ' Illustrative published case, not this patient. Image: ';
  var PICS = {
    aot: { src: '/images/cases/q_aot.png', cap: 'Panoramic radiograph (arrow: unerupted canine).' + NOTE + 'Shreedhar B, et al. Case Rep Med 2012;317341. CC BY.' },
    ecc: { src: '/images/cases/q_ecc.png', cap: 'Clinical photograph, 4-year-old.' + NOTE + 'Zanwar KS, et al. Cureus 2024;16(8):e67005. CC BY 4.0.' },
    odontoma: { src: '/images/cases/q_odontoma.png', cap: 'Periapical radiograph, anterior maxilla.' + NOTE + 'Alharthi et al. Cureus 2024;16(11):e70729. CC BY 4.0.' },
    intrusion: { src: '/images/cases/q_intrusion.png', cap: 'Clinical photographs at presentation, 8-year-old.' + NOTE + 'Gokdogan N, Ciftci V. Cureus 2026;18(10):e117946. CC BY 4.0.' },
    gardner: { src: '/images/cases/q_gardner.png', cap: 'Panoramic radiograph (arrows: dense bony masses).' + NOTE + 'Antohi C, et al. Diagnostics 2021;11(9):1560. CC BY 4.0 (cropped).' }
  };
  // Opening words of each question -> picture.
  var QUESTIONS = [
    ['A 14-year-old female is referred for evaluation of an unerupted maxillary left canine', 'aot'],
    ['Following diagnosis of AOT, what is the most appropriate treatment', 'aot'],
    ['A 4-year-old presents with severe destruction of maxillary primary incisors', 'ecc'],
    ['Which treatment approach is MOST appropriate for this 4-year-old with S-ECC', 'ecc'],
    ['A 9-year-old presents for evaluation of delayed eruption of the maxillary left central incisor', 'odontoma'],
    ['What is the recommended treatment for the compound odontoma causing impaction', 'odontoma'],
    ['An 8-year-old falls and intrudes the maxillary right permanent central incisor', 'intrusion'],
    ['At 3-week follow-up, the intruded incisor shows no re-eruption', 'intrusion'],
    ['A 14-year-old presents with multiple supernumerary teeth, osteomas of the jaw', 'gardner'],
    ['Gardner syndrome follows which inheritance pattern', 'gardner']
  ];

  function figure(key) {
    var f = document.createElement('div');
    f.className = 'ios-case-pic';
    f.setAttribute('data-ios-case-pic', key);
    var img = document.createElement('img');
    img.src = PICS[key].src; img.alt = 'Clinical image for this question';
    var cap = document.createElement('p');
    cap.textContent = PICS[key].cap;
    f.appendChild(img); f.appendChild(cap);
    return f;
  }

  function matchFor(text) {
    for (var i = 0; i < QUESTIONS.length; i++) if (text.indexOf(QUESTIONS[i][0]) !== -1) return QUESTIONS[i][1];
    return null;
  }

  window.iosCasePictures = function () {
    var root = document.getElementById('root');
    if (!root) return;
    // Remove a picture whose question is no longer the element just above it.
    var old = root.querySelectorAll('[data-ios-case-pic]');
    for (var i = 0; i < old.length; i++) {
      var prev = old[i].previousElementSibling;
      if (!prev || matchFor(prev.textContent || '') !== old[i].getAttribute('data-ios-case-pic')) old[i].remove();
    }
    if (!matchFor(root.textContent || '')) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), node;
    var targets = [];
    while ((node = walker.nextNode())) {
      var key = matchFor(node.nodeValue || '');
      if (key && node.parentElement && !node.parentElement.closest('[data-ios-case-pic]')) targets.push([node.parentElement, key]);
    }
    for (var j = 0; j < targets.length; j++) {
      var el = targets[j][0], next = el.nextElementSibling;
      if (next && next.hasAttribute && next.hasAttribute('data-ios-case-pic')) continue;
      el.insertAdjacentElement('afterend', figure(targets[j][1]));
    }
  };
})();

(function () {
  var css = '.ios-case-pic{margin:.75rem 0 1rem}' +
    '.ios-case-pic img{display:block;width:100%;max-height:24rem;object-fit:contain;border-radius:.5rem;border:1px solid #1e293b;background:#020617}' +
    '.ios-case-pic p{margin-top:.5rem;font-size:.75rem;line-height:1.35;font-weight:400;color:#9ca3af}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  // A Clinical Case with no real picture: hide the picture block instead of showing a broken image.
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && /\/images\/cases\//.test(t.getAttribute('src') || '')) {
      (t.closest('div.mb-5') || t).style.display = 'none';
    }
  }, true);
  var queued = false;
  function run() { queued = false; window.iosCasePictures(); }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(run); } }
  function start() { run(); new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
