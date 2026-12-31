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
    gardner: { src: '/images/cases/q_gardner.png', cap: 'Panoramic radiograph (arrows: dense bony masses).' + NOTE + 'Antohi C, et al. Diagnostics 2021;11(9):1560. CC BY 4.0 (cropped).' },
    lux_primary: { src: '/images/cases/q_lux_primary.png', cap: "Occlusal view, maxillary primary incisors (arrows). Illustrative published case, not this patient. Image: Das et al. Cureus 2023 (PMC10032240). CC BY." },
    gray_primary: { src: '/images/cases/q_gray_primary.png', cap: "Clinical photographs and radiograph, maxillary primary incisors. Illustrative published case, not this patient. Image: Goswami et al. Cureus 2026 (PMC12978289). CC BY 4.0." },
    rootfx_primary: { src: '/images/cases/q_rootfx_primary.png', cap: "Clinical photograph and periapical radiograph, maxillary primary incisors. Illustrative published case, not this patient. Image: Di Giorgio et al. Dent J 2021 (PMC8471370). CC BY 4.0." },
    crownfx_simple: { src: '/images/cases/q_crownfx_simple.png', cap: "Clinical photograph, maxillary permanent incisors. Illustrative published case, not this patient. Image: Sudrik et al. Cureus 2026 (PMC13425817). CC BY 4.0." },
    crownfx_pulp: { src: '/images/cases/q_crownfx_pulp.png', cap: "Clinical photograph, maxillary permanent incisors. Illustrative published case, not this patient. Image: Dubey et al. Case Rep Dent 2023 (PMC10332921). CC BY." },
    avulsion_perm: { src: '/images/cases/q_avulsion_perm.png', cap: "Clinical photograph and periapical radiograph (arrows). Illustrative published case, not this patient. Image: Kalaivanan et al. Cureus 2026 (PMC13091927). CC BY 4.0." },
    rootfx_perm: { src: '/images/cases/q_rootfx_perm.png', cap: "Clinical photograph and periapical radiograph (arrows). Illustrative published case, not this patient. Image: Mane et al. Cureus 2023 (PMC10494872). CC BY." },
    intrusion_perm: { src: '/images/cases/q_intrusion_perm.png', cap: "Panoramic and occlusal radiographs. Illustrative published case, not this patient. Image: Gokdogan N, Ciftci V. Cureus 2026 (PMC13768635). CC BY 4.0." },
    pulpotomy: { src: '/images/cases/q_pulpotomy.png', cap: "Radiographs, mandibular primary molars (A-C). Illustrative published case, not this patient. Image: Wang et al. Dent J 2026 (PMC13512142). CC BY." },
    hed: { src: '/images/cases/q_hed.png', cap: "Panoramic radiograph. Illustrative published case, not this patient. Image: AlNuaimi et al. J Med Case Rep 2019 (PMC6839255). CC BY 4.0." },
    ai: { src: '/images/cases/q_ai.png', cap: "Clinical photographs and panoramic radiograph. Illustrative published case, not this patient. Image: Hu et al. Case Rep Dent 2025 (PMC12490928). CC BY." },
    cherubism: { src: '/images/cases/q_cherubism.png', cap: "Panoramic radiograph, skull radiograph and 3D CT reconstruction (arrows). Illustrative published case, not this patient. Image: Cosar et al. Case Rep Dent 2025 (PMC12503967). CC BY." },
    mucocele: { src: '/images/cases/q_mucocele.png', cap: "Clinical photograph, lower lip. Illustrative published case, not this patient. Image: Ayoub et al. Cureus 2025 (PMC12754822). CC BY 4.0." },
    herpetic: { src: '/images/cases/q_herpetic.png', cap: "Clinical photograph, lips and tongue. Illustrative published case, not this patient. Image: Sajjad et al. Cureus 2026 (PMC13419891). CC BY 4.0." },
    rigafede: { src: '/images/cases/q_rigafede.png', cap: "Clinical photograph, infant's tongue and lower incisor area. Illustrative published case, not this patient. Image: Jamani et al. Int Breastfeed J 2018 (PMC6062915). CC BY 4.0." },
    avulsion_primary: { src: '/images/cases/q_avulsion_primary.png', cap: "Clinical photograph (A) and the tooth the parent brought (B). Illustrative published case, not this patient. Image: Chandra et al. Cureus 2024 (PMC11293055). CC BY." },
    hpp: { src: '/images/cases/q_hpp.png', cap: "Mandibular primary incisor, lost without trauma. Illustrative published case, not this patient. Image: Kadota et al. Children 2022 (PMC9777029). CC BY (cropped)." },
    di: { src: '/images/cases/q_di.png', cap: "Clinical photographs and panoramic radiograph (A-F). Illustrative published case, not this patient. Image: Zeng et al. Front Genet 2021 (PMC8260930). CC BY (cropped)." }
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
    ['Gardner syndrome follows which inheritance pattern', 'gardner'],
    ["A 3-year-old fell 2 hours ago. The maxillary primary central", 'lux_primary'],
    ["A 4-year-old has a gray maxillary primary central incisor 2 ", 'gray_primary'],
    ["The radiograph shows a root fracture of a primary central in", 'rootfx_primary'],
    ["An 8-year-old fractured the maxillary right central incisor ", 'crownfx_simple'],
    ["An 8-year-old presents 20 hours after trauma with a 2 mm pul", 'crownfx_pulp'],
    ["An avulsed maxillary central incisor was replanted by the pa", 'avulsion_perm'],
    ["A 10-year-old has a mid-root horizontal fracture of a maxill", 'rootfx_perm'],
    ["A 7-year-old has intrusive luxation of both maxillary centra", 'intrusion_perm'],
    ["During a planned pulpotomy on a primary second molar, bleedi", 'pulpotomy'],
    ["A 5-year-old boy with sparse hair, few conical teeth and the", 'hed'],
    ["Which radiographic finding BEST separates this condition fro", 'ai'],
    ["A 4-year-old has painless, symmetric swelling of the lower f", 'cherubism'],
    ["What is the cause of the lesion shown on the lower lip?", 'mucocele'],
    ["A 3-year-old has had fever for 2 days, then developed the le", 'herpetic'],
    ["A 1-month-old has a firm mandibular incisor present since bi", 'rigafede'],
    ["A 2-year-old fell 30 minutes ago. The parent brings the toot", 'avulsion_primary'],
    ["A 3-year-old lost this mandibular primary incisor without tr", 'hpp'],
    ["A patient has amber, translucent teeth with rapid wear, and ", 'di'],
    // New wording, 12/31/2026.
    ["A compound odontoma was removed, but the permanent central incisor is still impacted", 'odontoma'],
    ["An 8-year-old had an intruded permanent incisor with an open apex", 'intrusion'],
    ["Which inheritance pattern does Gardner syndrome follow", 'gardner']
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
