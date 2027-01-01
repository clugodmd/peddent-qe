// Badges (Chris, 1/1/2027: "Then build and deploy."). Made by badges/make.cjs from badges.src.js: edit that file.
// Layered on the web build. It reads the saved progress and shows badges; it grants no access.
//   Counts: quiz and exam answers only. Flashcard ratings never count. Answers saved before this version
//   cannot be told apart, so all of them count once as the starting point.
//   An earned badge keeps its date and is never taken away. Study days use the phone's own time zone.
//   Saved on the device per account, and in the account's own record users/{uid}/badges/summary.
(function () {
  var SUBJECTS = [{"id":"general","topic":"General","name":"General","ids":"223,225-226,230,257,262-263,280,283,320-322,324-327,331,336-344,354,356-357,359,361-362,364,366-367,369,372-374,376-378,382,387,391,393,396,398,400-403,405-409,411,419,423-426,428-435,437-439,441,443,445-446,452,455,459-460,466,469-470,495,505,513,517,520,524-525,528-529,532-537,539,544,552,555,559,571,594,598,604,606-611,613-614,616-617,621,623-625,629,634,637,640-641,646-647,661,674,678-679,683,685-686,688-689,691-693,708,720,730,734-736,738,741-743,745,747,749-750,754,756-757,760-761,766,768,772-773,777-780,798-799,819-821,823-824,827-829,831,835-836,838,841-842,844-845,848-849,852-853,856-857,860-861,864-865,868-869,880,892,895,897,900-902,906,911-912,914,916,928,932,954,956-958,961-962,965-967,969,973-974,978,982-983,986,991,994,997,1002,1024,1045,1048,1067-1068,1079,1120,1132,1142,1145,1148,1169,1193,1213,1293,1389-1390,1411-1412,1418,1427-1428","icon":"<g transform=\"scale(2)\" stroke-width=\"1.2\"><path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/></g>"},{"id":"restorative-dentistry","topic":"Restorative Dentistry","name":"Restorative","ids":"40-46,48-52,129-131,194-201,228,233-234,250,265,271,304-305,307,310,315,328,332-333,335,353,388-390,392,412-413,420,463,475,482,485-489,501,509,548,556,558,561,563,565,576,630,633,639,650-652,654,663,696,698,700-702,712,717,762,765,782,784-785,788,790,800,805,846,858,870,874-877,885,887,890,918-919,921,923,925,938,941,944,970,1000,1006,1008,1010-1014,1027,1029-1030,1032-1033,1041,1053,1055,1059-1060,1063,1072,1074,1080,1082,1086-1088,1103,1106,1118,1121,1128,1135,1137,1150-1151,1157-1158,1165,1170,1176,1180,1182,1184,1186,1188,1198,1207,1215,1220,1225,1230,1238,1243,1250,1259,1261-1262,1265,1271,1275,1281,1284,1287,1289,1291,1295,1298,1302,1304,1307,1315,1317,1325,1330,1336,1338,1343,1350,1359,1365,1371,1382,1399-1400,1408,1415,1421-1422,1429","icon":"<rect x=\"7.500\" y=\"5\" width=\"12\" height=\"13\" rx=\"3\"/><path d=\"M19.500 8L27 10.500L45 32.500a3 3 0 0 1-.4 4.200l-4.200 3.400a3 3 0 0 1-4.200-.5L22.500 18.500L19.500 15.500\"/><path d=\"M37.500 23.500L30 29.500\"/><path d=\"M40.500 27L33 33\"/><path d=\"M13.500 18V25\"/><path d=\"M11 25h5l-.9 11.500a1.600 1.600 0 0 1-3.200 0z\" fill=\"currentColor\" stroke=\"none\"/>"},{"id":"growth-and-development","topic":"Growth and Development","name":"Growth","ids":"14,16-23,26,113-124,172-173,175-178,224,227,258,311,316,323,349,365,368,370-371,379-381,383-384,399,404,414-417,422,427,457,461,468,472-473,479,504,512,515,519,531,542,546-547,553,583,586,588-589,591,593,603,612,615,618,620,626-627,631,649,666,668,671,673,680-681,684,687,710,719,721,724,726,729,739,748,753,755,764,774,781,809,811,815,832,834,837,840,850,862,866,873,894,896,909-910,913,915,934,949-950,952,972,977,980,984,992,995,998,1003,1037-1040,1051-1052,1058,1062,1065,1069-1070,1076,1084,1111,1113-1115,1124-1126,1131,1136,1139,1143,1152,1155,1183,1185,1204-1205,1217,1223,1241,1246,1258,1270,1305,1313,1323,1341,1346,1358,1370,1380,1394-1395,1398,1430,1452-1454","icon":"<path d=\"M7 6V41H43\"/><path d=\"M13 35C20 33 23 27 28 24S37 22 41 21.500\"/><path d=\"M13 29C20 26 22 20 27 16.500S37 14 41 13.500\"/><path d=\"M13 23C18 20 21 13 26 9.500S36 6.500 41 6\"/>"},{"id":"oral-pathology","topic":"Oral Pathology","name":"Pathology","ids":"84,86,89,145-151,153-156,215-217,222,231,249,264,266-267,288,292-299,301,306,308-309,313-314,318,334,348,351-352,385,394,440,444,447-451,478,480,490,549,582,590,592,599,601,622,628,638,642,648,670,672,697,722,725,732-733,737,758,763,767,770-771,808,814,817-818,822,847,851,855,863,867,871,898-899,924,945,951,955,959-960,975,985,987,989,993,996,999,1004,1009,1020,1034,1044,1047,1071,1073,1078,1085,1089,1116,1134,1144,1153,1159,1178,1194,1245,1294,1345,1385,1392,1403-1404,1406,1425,1440-1448,1458-1460,5019-5024,5026-5027","icon":"<g transform=\"scale(2)\" stroke-width=\"1.2\"><path d=\"M6 18h8\"/><path d=\"M3 22h18\"/><path d=\"M14 22a7 7 0 1 0 0-14h-1\"/><path d=\"M9 14h2\"/><path d=\"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z\"/><path d=\"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3\"/></g>"},{"id":"pulp-therapy","topic":"Pulp Therapy","name":"Pulp","ids":"53,55-56,58-60,62-65,132-133,135-136,138-139,202-208,235,245-246,252,386,467,506-508,578,580-581,584,619,645,667,690,714,716,776,801,803,807,825,830,833,839,881,886,888,891,937,939,1026,1102,1105,1110,1122,1162,1166,1171,1177,1187,1189,1192,1201,1216,1218,1226,1232,1237,1249,1254,1266,1272,1276,1279,1283,1286,1288,1296,1301,1306,1318,1326,1337,1342,1349,1360,1366-1367,1383,1401-1402,1409,1423,1431-1434,5018","icon":"<path d=\"M24 10C20 7 10 6 9 16C8 24 12 27 13 34C14 40 15 43 17.5 43C21 43 20 31 24 31C28 31 27 43 30.5 43C33 43 34 40 35 34C36 27 40 24 39 16C38 6 28 7 24 10Z\"/><path d=\"M18 16.500Q24 20 30 16.500Q31 24 24 24.500Q17 24 18 16.500Z\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M20 23C18 28 17.300 32 17.300 37\"/><path d=\"M28 23C30 28 30.700 32 30.700 37\"/>"},{"id":"trauma","topic":"Trauma","name":"Trauma","ids":"66-73,76-77,140-142,144,209-214,220,240-244,247-248,251,268-270,291,550,605,682,740,744,746,826,904-905,964,968,971,979,990,1054,1056,1077,1127,1147,1149,1168,1179,1191,1199,1203,1209,1211,1221,1227,1231,1235,1244,1248,1251,1256,1263,1267,1273,1277,1290,1297,1299,1303,1309,1321,1327,1331,1335,1339,1344,1348,1351,1373,1377,1384,1424,1455-1456,1461-1463,5010-5017,5025","icon":"<path d=\"M24 10C20 7 10 6 9 16C8 24 12 27 13 34C14 40 15 43 17.5 43C21 43 20 31 24 31C28 31 27 43 30.5 43C33 43 34 40 35 34C36 27 40 24 39 16C38 6 28 7 24 10Z\"/><path d=\"M9 20L17 25L21.500 18L27 25.500L31.500 18.500L38.500 22\"/>"},{"id":"prevention-and-caries-risk-assessment","topic":"Prevention and Caries Risk Assessment","name":"Prevention","ids":"27-29,31,33-34,39,125-128,179-192,221,229,232,237,254,289,300,302-303,312,329-330,345-347,350,355,454,462,464,471,481,483-484,522,543,560,562,564,566,595,635,653,655,675,699,731,783,787,789,854,872,878,917,920,988,1005,1042,1081,1090,1119,1146,1164,1210,1219,1222,1229,1233,1255,1268,1278,1285,1310,1319,1322,1333,1353,1355,1368,1378,1381,1407,1449-1451","icon":"<g transform=\"scale(2)\" stroke-width=\"1.2\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"M12 7.500C10 10.500 9 11.800 9 13.500a3 3 0 0 0 6 0C15 11.800 14 10.500 12 7.500Z\"/></g>"},{"id":"behavior-guidance","topic":"Behavior Guidance","name":"Behavior","ids":"1-13,101-112,165-171,256,358,360,375,395,410,456,458,465,491,494,496-497,502,572-573,577,636,644,656,658,662,664,703,706,709,713,718,759,769,775,792,795,804,806,843,859,879,883,889,926,935,940,943,981,1015,1018,1022,1066,1091,1098,1100,1109,1140,1167,1175,1181,1190,1202,1252,1292,1352,1379,1397,1405,1413,1419","icon":"<g transform=\"scale(2)\" stroke-width=\"1.2\"><path d=\"M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z\"/><path d=\"M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1\"/></g>"},{"id":"sedation","topic":"Sedation","name":"Sedation","ids":"253,255,260-261,272-279,281-282,284-285,287,290,436,476,492-493,499-500,567-570,574-575,657,659-660,704-705,711,791,793-794,796-797,882,884,927,929-930,933,1023,1095-1096,1099,1387","icon":"<g transform=\"scale(2)\" stroke-width=\"1.2\"><path d=\"M4 3.500h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2z\"/><path d=\"M5 13.500h2V8.500h3v5h3V8.500h3v5h3\"/><path d=\"M8.500 21h7\"/></g>"},{"id":"special-healthcare-needs","topic":"Special Healthcare Needs","name":"Special Needs","ids":"91-100,157,159-160,162-164,219,453,521,526,596,602,676,1043,1386,1396","icon":"<g transform=\"scale(2)\" stroke-width=\"1.2\"><path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"/><path d=\"M12 9v6\"/><path d=\"M9 12h6\"/></g>"},{"id":"orthodontics","topic":"Orthodontics","name":"Ortho","ids":"510-511,518,585,587,669,723,727-728,786,810,816,893,947-948,953,1035-1036,1112,1414","icon":"<path d=\"M0 14.500Q24 45.500 48 14.500\"/><g fill=\"currentColor\" stroke=\"none\"><rect x=\"19.75\" y=\"25.75\" width=\"8.5\" height=\"8.5\" rx=\"1.8\" transform=\"rotate(0 24 30)\"/><rect x=\"10.1\" y=\"23.400000000000002\" width=\"7.8\" height=\"7.8\" rx=\"1.8\" transform=\"rotate(27 14 27.3)\"/><rect x=\"30.1\" y=\"23.400000000000002\" width=\"7.8\" height=\"7.8\" rx=\"1.8\" transform=\"rotate(-27 34 27.3)\"/><rect x=\"2.0\" y=\"17.3\" width=\"7\" height=\"7\" rx=\"1.8\" transform=\"rotate(44 5.5 20.8)\"/><rect x=\"39.0\" y=\"17.3\" width=\"7\" height=\"7\" rx=\"1.8\" transform=\"rotate(-44 42.5 20.8)\"/></g>"},{"id":"clinical-cases","topic":"Clinical Cases","name":"Cases","ids":"5000-5009","icon":"<g transform=\"scale(2)\" stroke-width=\"1.2\"><path d=\"M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M8 11h8\"/><path d=\"M8 14.500h8\"/><path d=\"M8 18h5\"/></g>"},{"id":"periodontal","topic":"Periodontal","name":"Periodontal","ids":"236,317,319,418,597,677,903","icon":"<path d=\"M24 10C20 7 10 6 9 16C8 24 12 27 13 34C14 40 15 43 17.5 43C21 43 20 31 24 31C28 31 27 43 30.5 43C33 43 34 40 35 34C36 27 40 24 39 16C38 6 28 7 24 10Z\"/><path d=\"M1 30C4 23 9 22 11.500 27\"/><path d=\"M47 30C44 23 39 22 36.500 27\"/><path d=\"M1 37H9\"/><path d=\"M39 37H47\"/>"},{"id":"craniofacial","topic":"Craniofacial","name":"Craniofacial","ids":"286,363,442,523,632,813","icon":"<path d=\"M16 44V37C10 34 7 28 7 21.500C7 12 14 5 23 5C32 5 38 11 38 19L42 26C42.500 27 42 28 41 28H38V33C38 35.500 36.500 37 34 37H29V44\"/><path d=\"M15 21H31L28 31Z\"/>"}];
  var PROGRESS = 'peddent_progress_v3', DB = 'https://firestore.googleapis.com/v1/projects/peddent-qe/databases/(default)/documents/users/';
  var topicOf = {}, total = 0, uid = null, st = null, mode = null, run = null, exam = null, queue = [], lastScore = null, timer = null, route = null, routeAt = 0;
  SUBJECTS.forEach(function (s, i) {
    s.n = 0;
    s.ids.split(',').forEach(function (r) { var p = r.split('-'), a = +p[0], b = +(p[1] || p[0]); for (; a <= b; a++) { topicOf[a] = i; s.n++; total++; } });
  });
  var MILES = [
    { id: 'days-7', t: '7', name: '7 days', days: 7 }, { id: 'days-30', t: '30', name: '30 days', days: 30 }, { id: 'days-90', t: '90', name: '90 days', days: 90 },
    { id: 'bank-quarter', t: '¼', name: 'Quarter bank', need: Math.ceil(total / 4) }, { id: 'bank-half', t: '½', name: 'Half bank', need: Math.ceil(total / 2) }, { id: 'bank-full', t: 'All', name: 'Full bank', need: total },
    { id: 'exam-200', t: '200', name: 'Full-length exam', short: 'Exam' }, { id: 'exam-200-80', t: '80%', name: 'Exam at 80%', white: true }];

  function path() { return (location.hash || '#/').slice(1).split('?')[0]; }
  function text(e) { return (e.textContent || '').trim(); }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function demo() { try { return sessionStorage.getItem('peddent_demo') === 'true'; } catch (e) { return false; } }
  function day(ms) { var d = new Date(ms); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dayNo(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5); }
  function num(n) { return String(n).replace(/(\d)(?=(\d{3})+$)/g, '$1,'); }

  // ---- What is saved: ans {question: [answers, right, last one right]}, card {question: 1}, days, earned {badge: time} ----
  function blank(reset) { return { v: 1, reset: reset || 0, seeded: false, ans: {}, card: {}, days: {}, earned: {} }; }
  function keep() { if (uid && st) try { localStorage.setItem('pqe_badges_' + uid, JSON.stringify(st)); } catch (e) {} }
  // Answers that came with the account (older ones, or from the website).
  function takeIn() {
    var p = read(PROGRESS) || {}, id, e, n, changed = !st.seeded;
    for (id in p) {
      e = p[id]; n = e && +e.attempts;
      if (!n || st.ans[id] || st.card[id] || (e.lastSeen || 0) <= st.reset) continue;
      if (st.seeded && 'topic' in e && !e.topic) continue;       // a flashcard rated on the website
      var c = Math.min(n, +e.correct || 0);
      st.ans[id] = [n, c, c === n ? 1 : 0]; changed = true;
      if (e.lastSeen) st.days[day(e.lastSeen)] = 1;
    }
    st.seeded = true; return changed;
  }
  function merge(a, b) {
    if (!b) return a; if (!a) return b;
    if (a.reset !== b.reset) return a.reset > b.reset ? a : b;
    var o = blank(a.reset), k; o.seeded = a.seeded || b.seeded;
    [a, b].forEach(function (s) {
      for (k in s.ans) if (!o.ans[k] || s.ans[k][0] > o.ans[k][0]) o.ans[k] = s.ans[k];
      for (k in s.card) o.card[k] = 1;
      for (k in s.days) o.days[k] = 1;
      for (k in s.earned) o.earned[k] = Math.min(o.earned[k] || Infinity, s.earned[k]);
    });
    return o;
  }

  // ---- The account ----
  function session() {
    return new Promise(function (ok) {
      var q; try { q = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { ok(null); return; }
      q.onerror = function () { ok(null); };
      q.onupgradeneeded = function () { if (!q.result.objectStoreNames.contains('firebaseLocalStorage')) q.result.createObjectStore('firebaseLocalStorage', { keyPath: 'fbase_key' }); };
      q.onsuccess = function () {
        var db = q.result, r; try { r = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').getAll(); } catch (e) { db.close(); ok(null); return; }
        r.onerror = function () { db.close(); ok(null); };
        r.onsuccess = function () {
          db.close(); var u = null; (r.result || []).forEach(function (x) { if (/^firebase:authUser:/.test(x.fbase_key || '') && x.value && x.value.uid) u = x.value; });
          // The web app renews the sign-in itself. With an old one, wait for the next time.
          var t = u && u.stsTokenManager; ok(u ? { uid: u.uid, token: t && t.accessToken && Number(t.expirationTime) - Date.now() > 3e4 ? t.accessToken : null } : null);
        };
      };
    });
  }
  function cloud(s, body) {
    return fetch(DB + encodeURIComponent(s.uid) + '/badges/summary', { method: body ? 'PATCH' : 'GET', headers: { Authorization: 'Bearer ' + s.token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify({ fields: { data: { stringValue: JSON.stringify(body) }, updatedAt: { timestampValue: new Date().toISOString() } } }) : undefined });
  }
  var syncing = false, dirty = false;
  function sync() {
    clearTimeout(timer); timer = null;
    if (syncing) { dirty = true; return; }
    syncing = true; dirty = false;
    session().then(function (s) {
      if (!s) { uid = null; st = null; return; }
      if (s.uid !== uid) { uid = s.uid; st = read('pqe_badges_' + uid); queue = []; run = exam = lastScore = null; }
      if (!s.token) { begin(); dirty = true; return; }
      return cloud(s).then(function (r) {
        if (r.status === 404) return null;
        if (!r.ok) throw new Error('badges ' + r.status);
        return r.json().then(function (d) { return JSON.parse(d.fields.data.stringValue); });
      }).then(function (far) {
        if (s.uid !== uid) return;
        var before = JSON.stringify(far); st = merge(st, far); begin();
        if (JSON.stringify(st) !== before && (far || st.reset || Object.keys(st.ans).length || Object.keys(st.card).length)) return cloud(s, st).then(function (r) { if (!r.ok) throw new Error('badges ' + r.status); });
      });
    }).catch(function () { if (uid) begin(); dirty = true; }).then(function () { syncing = false; draw(); if (dirty) later(60000); });
  }
  function begin() { if (!st) st = blank(0); takeIn(); award(false); keep(); }
  var due = 0;
  function later(ms) { var t = Date.now() + ms; if (timer && due <= t) return; clearTimeout(timer); due = t; timer = setTimeout(sync, ms); }

  // ---- Earning ----
  function subject(i) {
    var s = SUBJECTS[i], a = 0, n = 0, c = 0, id;
    for (id in st.ans) if (topicOf[id] === i) { a++; n += st.ans[id][0]; c += st.ans[id][1]; }
    var full = a >= s.n, e = st.earned, good = n > 0 && c / n >= 0.8;
    return { a: a, n: n, c: c, pct: n ? Math.floor(c / n * 100) : 0, full: full, good: good, level: e[s.id + ':proficient'] ? 3 : e[s.id + ':complete'] ? 2 : a ? 1 : 0 };
  }
  function streak() {
    var d = Object.keys(st.days).map(dayNo).sort(function (a, b) { return a - b; }), best = 0, n = 0, i;
    for (i = 0; i < d.length; i++) { n = i && d[i] === d[i - 1] + 1 ? n + 1 : 1; if (n > best) best = n; }
    var today = dayNo(day(Date.now()));
    return { now: d.length && d[d.length - 1] >= today - 1 ? n : 0, best: best };
  }
  function answered() { var n = 0, id; for (id in st.ans) if (id in topicOf) n++; return n; }
  // tell: show the card for what was just earned. Badges found in older answers come without a card.
  function award(tell) {
    var t = Date.now(), fresh = [];
    function give(id, item) { if (!st.earned[id]) { st.earned[id] = t; fresh.push(item); } }
    SUBJECTS.forEach(function (s, i) {
      var x = subject(i); if (!x.full) return;
      var had = fresh.length; give(s.id + ':complete', { s: i, level: 2 });
      if (x.good && !st.earned[s.id + ':proficient']) { fresh.length = had; give(s.id + ':proficient', { s: i, level: 3 }); }
    });
    var k = streak(), a = answered();
    MILES.forEach(function (m, i) { if ((m.days && k.best >= m.days) || (m.need && a >= m.need)) give(m.id, { m: i }); });
    if (exam && exam.total === 200 && exam.n === 200) { give('exam-200', { m: 6 }); if (exam.c >= 160) give('exam-200-80', { m: 7 }); }
    if (tell) fresh.forEach(function (f) { queue = queue.filter(function (q) { return !('s' in f) || q.s !== f.s; }); queue.push(f); });
    return fresh.length;
  }

  // The web app saves an answer while it handles the tap. Compare the saved progress before and after.
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#root button'); if (!b || !st || demo()) return;
    var w = text(b), p = path(), kind = null, m;
    if (p === '/quiz' && /^Start Quiz/.test(w)) { run = { n: 0, c: 0 }; lastScore = null; return; }
    if (p === '/exam' && (m = /^Start (\d+)-Question Exam/.exec(w))) {
      exam = null; lastScore = null;
      setTimeout(function () { var q = /Question 1 of (\d+)/.exec(document.getElementById('root').innerText); exam = { n: 0, c: 0, total: q ? +q[1] : 0 }; }, 60);
      return;
    }
    if ((p === '/quiz' || p === '/exam') && /^Submit Answer/.test(w)) kind = p;
    else if (p === '/flashcards' && /(Again|Hard|Good|Easy)$/.test(w)) kind = 'card';
    else if (p !== '/settings') return;
    var old = read(PROGRESS) || {}; mode = kind || 'settings';
    setTimeout(function () {
      mode = null; if (!st) return;
      var now = read(PROGRESS) || {}, id, seen = false;
      if (!kind) { if (Object.keys(old).length && !Object.keys(now).length) wipe(); return; }
      for (id in now) {
        var a0 = (old[id] && +old[id].attempts) || 0, c0 = (old[id] && +old[id].correct) || 0;
        if (+now[id].attempts !== a0 + 1) continue;
        if (kind === 'card') { if (!st.ans[id]) st.card[id] = 1; }
        else {
          var right = (+now[id].correct || 0) > c0 ? 1 : 0, x = st.ans[id] || [0, 0, 0], r = kind === '/quiz' ? run : exam;
          st.ans[id] = [x[0] + 1, x[1] + right, right]; delete st.card[id]; st.days[day(Date.now())] = 1;
          if (r) { r.n++; r.c += right; lastScore = { exam: r === exam, n: r.n, c: r.c }; }
        }
        seen = true;
      }
      if (!seen) return;
      var won = kind !== 'card' && award(true); keep(); later(won ? 500 : 15000);
    }, 0);
  }, true);
  // Reset progress clears badges too, on every device.
  function wipe() { st = blank(Date.now()); st.seeded = true; queue = []; run = exam = lastScore = null; keep(); sync(); draw(); }

  // ---- Drawing ----
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var LOOK = [['#172136', '#8294ad'], ['#172136', '#a9b7ca'], ['#1e293b', '#f8fafc', '#60a5fa'], ['#f1f5f9', '#1e3a8a', '#10b981']];
  function ring(part, color) {
    if (color) return '<circle cx="60" cy="60" r="55" stroke="' + color + '" stroke-width="4"/>';
    var len = 2 * Math.PI * 55;
    return '<circle cx="60" cy="60" r="55" stroke="#3b4b63" stroke-width="2"/>' + (part > 0 ? '<circle cx="60" cy="60" r="55" stroke="#60a5fa" stroke-width="4" stroke-dasharray="' + (len * Math.min(1, part)).toFixed(1) + ' ' + len.toFixed(1) + '" transform="rotate(-90 60 60)"/>' : '');
  }
  function marks(n, lit) {
    var out = '', i, a, b, P = function (r, t) { return (60 + r * Math.sin(t)).toFixed(1) + ' ' + (60 - r * Math.cos(t)).toFixed(1); };
    for (i = 0; i < n; i++) {
      var on = i < lit ? '#60a5fa' : '#3b4b63';
      if (n === 7) { a = 2 * Math.PI * i / 7 + .07; b = 2 * Math.PI * (i + 1) / 7 - .07; out += '<path d="M' + P(55, a) + 'A55 55 0 0 1 ' + P(55, b) + '" stroke="' + on + '" stroke-width="4"/>'; }
      else { a = 2 * Math.PI * i / n; out += '<path d="M' + P(52, a) + 'L' + P(58, a) + '" stroke="' + on + '" stroke-width="' + (n === 30 ? 5 : 1.8) + '"/>'; }
    }
    return out;
  }
  function svg(px, rim, disc, inner) { return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 120 120" fill="none" aria-hidden="true">' + rim + '<circle cx="60" cy="60" r="47" fill="' + disc + '"/>' + inner + '</svg>'; }
  function subjectArt(i, px, x) {
    var L = LOOK[x.level];
    return svg(px, ring(x.a / SUBJECTS[i].n, L[2]), L[0], '<g transform="translate(30 30) scale(1.25)" color="' + L[1] + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + SUBJECTS[i].icon + '</g>');
  }
  function mileState(m, k, a) {
    var got = !!st.earned[m.id], part = m.days ? Math.min(k.now, m.days) : m.need ? a / m.need : 0;
    return { got: got, part: part, words: m.days ? 'Study ' + m.days + ' days in a row.' : m.need ? 'Answer ' + num(m.need) + ' questions.' : m.white ? 'Answer all 200 questions in one timed exam, with 160 or more correct.' : 'Answer all 200 questions in one timed 200-question exam.',
      now: m.days ? k.now + (k.now === 1 ? ' day' : ' days') + '' : m.need ? num(Math.min(a, m.need)) + ' of ' + num(m.need) + ' answered' : '' };
  }
  function mileArt(m, px, s) {
    var L = LOOK[s.got ? (m.white ? 3 : 2) : 0], z = m.t.length === 1 ? 44 : m.t.length === 2 ? 42 : 33;
    return svg(px, m.days ? marks(m.days, s.got ? m.days : s.part) : ring(s.part, L[2]), L[0], '<text x="60" y="' + (60 + z * .36).toFixed(1) + '" text-anchor="middle" font-weight="600" font-size="' + z + '" letter-spacing="-1" fill="' + L[1] + '">' + m.t + '</text>');
  }
  var STATE = ['Not started', 'In progress', 'Complete', 'Proficient'];
  function gridHTML() {
    var xs = SUBJECTS.map(function (s, i) { return { i: i, x: subject(i) }; }), k = streak(), a = answered(), done = 0, got = 0;
    xs.sort(function (p, q) { return q.x.level - p.x.level || q.x.a / SUBJECTS[q.i].n - p.x.a / SUBJECTS[p.i].n || p.i - q.i; });
    var one = xs.map(function (o) {
      var s = SUBJECTS[o.i]; if (o.x.level > 1) done++;
      return '<button type="button" data-b="s' + o.i + '" aria-label="' + esc(s.topic + ', ' + STATE[o.x.level] + ', ' + o.x.a + ' of ' + s.n + ' questions answered') + '">' + subjectArt(o.i, 62, o.x) + '<span>' + esc(s.name) + '</span></button>';
    }).join('');
    var two = MILES.map(function (m, i) {
      var s = mileState(m, k, a); if (s.got) got++;
      return '<button type="button" data-b="m' + i + '" aria-label="' + esc(m.name + ', ' + (s.got ? 'earned' : 'not earned' + (s.now ? ', ' + s.now : ''))) + '">' + mileArt(m, 62, s) + '<span>' + esc(m.short || m.name) + '</span></button>';
    }).join('');
    return '<div class="bd-h"><h2>Subject badges</h2><span>' + done + ' of ' + SUBJECTS.length + ' complete</span></div><div class="bd-g">' + one + '</div><hr><div class="bd-h"><h2>Milestones</h2><span>' + got + ' of ' + MILES.length + '</span></div><div class="bd-g bd-8">' + two + '</div>';
  }
  function setText(node, s) { if (node && node.nodeValue !== s) node.nodeValue = s; }
  // The web app's own streak number loses days when a question is answered again. Show the kept days.
  function fixStreak() {
    var k = streak(), all = document.querySelectorAll('#root .text-gray-400'), i;
    for (i = 0; i < all.length; i++) if (/^(Current )?Streak$/i.test(text(all[i]))) {
      var big = all[i].nextElementSibling, sub = big && big.nextElementSibling;
      if (!big || !/^\d+$/.test(text(big))) continue;
      setText(big.firstChild, String(k.now));
      if (sub && sub.childNodes.length > 1 && /^(Best|Longest)/.test(text(sub))) setText(sub.childNodes[1], String(k.best));
    }
  }
  function draw() {
    var p = path(); if (p !== route) { route = p; routeAt = Date.now(); if (st && (p === '/progress' || p === '/')) { if (!mode && takeIn()) { award(false); keep(); later(15000); } } }
    if (!st || demo()) return;
    if (p === '/progress' || p === '/') fixStreak();
    var old = document.getElementById('bd-box');
    if (p === '/progress') {
      var host = document.querySelector('#root .max-w-4xl.px-4');
      if (host) {
        if (!old || old.parentElement !== host) { if (old) old.remove(); old = document.createElement('section'); old.id = 'bd-box'; old.setAttribute('aria-label', 'Badges'); host.insertBefore(old, host.firstChild); }
        var h = gridHTML(); if (old._h !== h) { old._h = h; old.innerHTML = h; }
      }
    }
    if (queue.length && p !== '/quiz' && p !== '/exam' && !document.getElementById('bd-card')) {
      if (document.documentElement.hasAttribute('data-ps-starting') || Date.now() - routeAt < 350) setTimeout(schedule, 200);
      else { var q = queue.shift(); card(q, true); }
    }
  }

  // ---- All subjects in one list, A to Z: tap one to practice it (Chris, 1/1/2027). Opens from Home and from a quiz. ----
  window.psSubjects = function (now) {
    if (document.getElementById('bd-list')) return;
    var back = document.activeElement, d = document.createElement('div'); d.id = 'bd-list'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'bd-lt');
    function row(topic, name, art, done, n) {
      var cur = name === now;
      return '<button type="button" data-t="' + esc(topic) + '"' + (cur ? ' aria-current="true"' : '') + '>' + art + '<span>' + esc(name) + (cur ? '<em>Practicing now</em>' : '') + '</span><small>' + (st ? num(done) + ' of ' + num(n) : num(n)) + '</small></button>';
    }
    var list = SUBJECTS.map(function (s, i) { return i; }).sort(function (a, b) { return SUBJECTS[a].topic < SUBJECTS[b].topic ? -1 : 1; });
    d.innerHTML = '<div class="bd-top"><h2 id="bd-lt">Choose a subject</h2><button type="button" class="bd-x">Close</button></div><div class="bd-rows">' +
      row('all', 'All subjects', svg(38, ring(st ? answered() / total : 0), '#172136', '<path d="M42 46h36M42 60h36M42 74h36" stroke="#a9b7ca" stroke-width="5" stroke-linecap="round"/>'), st ? answered() : 0, total) +
      list.map(function (i) { var x = st ? subject(i) : { a: 0, level: 0 }; return row(SUBJECTS[i].topic, SUBJECTS[i].topic, subjectArt(i, 38, x), x.a, SUBJECTS[i].n); }).join('') + '</div>';
    function close() { d.remove(); document.removeEventListener('keydown', key); window.removeEventListener('hashchange', close); if (back && back.isConnected) back.focus({ preventScroll: true }); }
    function key(e) { if (e.key === 'Escape') close(); }
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var t = b.getAttribute('data-t'); close(); if (t) window.psPractice(t);
    });
    document.addEventListener('keydown', key); window.addEventListener('hashchange', close);
    document.body.appendChild(d); d.querySelector('.bd-x').focus({ preventScroll: true });
  };

  // ---- One card: a badge just earned, or the badge that was tapped ----
  function card(o, won) {
    var art, title, words, bar = '', main = null, back = document.activeElement, score = won && lastScore;
    if ('s' in o) {
      var s = SUBJECTS[o.s], x = subject(o.s), missed = {}, mc = 0, id;
      for (id in st.ans) if (topicOf[id] === o.s && !st.ans[id][2]) { missed[id] = 1; mc++; }
      art = subjectArt(o.s, 152, x); title = s.topic + (x.level > 1 ? ' ' + STATE[x.level].toLowerCase() : '');
      words = x.full ? 'You have answered all ' + s.n + ' questions in this subject.' : x.a + ' of ' + s.n + ' questions answered.';
      if (x.n) bar = '<div class="bd-p"><div><span>' + x.pct + '% correct</span><span>Proficient at 80%</span></div><i><b style="width:' + x.pct + '%"></b><u></u></i></div>';
      if (x.full && mc) main = ['Practice missed ' + s.topic + ' questions', function () { window.psPractice(s.topic, missed); }];
      else if (!won || !x.full) main = ['Practice ' + s.topic, function () { window.psPractice(s.topic); }];
    } else {
      var m = MILES[o.m], z = mileState(m, streak(), answered());
      art = mileArt(m, 152, z); title = m.name; words = z.got ? (m.days ? 'You studied ' + m.days + ' days in a row.' : m.need ? (m.need === total ? 'You answered all ' + num(total) + ' questions.' : 'You answered ' + num(m.need) + ' questions.') : m.white ? 'You got 160 or more of 200 correct in a timed exam.' : 'You answered all 200 questions in one timed exam.') : z.words + (z.now ? ' So far: ' + z.now + '.' : '');
    }
    var d = document.createElement('div'); d.id = 'bd-card'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'bd-t');
    d.innerHTML = '<div class="bd-in">' + (score ? '<div class="bd-s"><span>' + (score.exam ? 'This exam' : 'This quiz') + '</span><strong>' + score.c + ' of ' + score.n + ' correct</strong></div>' : '') +
      '<div class="bd-m">' + art + '<div><h2 id="bd-t">' + esc(title) + '</h2><p>' + esc(words) + '</p></div>' + bar + '</div>' + (main && window.psPractice ? '<button type="button" class="bd-go">' + esc(main[0]) + '</button>' : '') + '<button type="button" class="bd-no">' + (won ? (queue.length ? 'Next badge' : 'Done') : 'Close') + '</button></div>';
    function close() { d.remove(); document.removeEventListener('keydown', key); if (!queue.length) lastScore = null; if (back && back.isConnected) back.focus(); schedule(); }
    function key(e) { if (e.key === 'Escape') close(); }
    d.querySelector('.bd-no').addEventListener('click', close);
    var go = d.querySelector('.bd-go'); if (go) go.addEventListener('click', function () { back = null; close(); main[1](); });
    document.addEventListener('keydown', key); document.body.appendChild(d); d.querySelector('.bd-no').focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#bd-box [data-b]'); if (!b || !st) return;
    var k = b.getAttribute('data-b'), i = +k.slice(1); card(k.charAt(0) === 's' ? { s: i } : { m: i }, false);
  });

  var CSS = '#bd-box{margin:0 0 2rem}#bd-box hr{height:1px;margin:24px 0 20px;border:0;background:#334155}' +
    '.bd-h{display:flex;align-items:baseline;justify-content:space-between;margin:0 0 16px}.bd-h h2{margin:0;font-size:17px;font-weight:600;color:#f8fafc}.bd-h span{font-size:13px;color:#a9b7ca}' +
    '.bd-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px 4px}.bd-g button{display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;border:0;background:none}.bd-g button:active{opacity:.6}' +
    '.bd-g svg,.bd-m svg{display:block;flex:none}.bd-g span{font-size:12px;line-height:1.25;font-weight:500;color:#cbd5e1;text-align:center;white-space:nowrap}' +
    '@media(min-width:700px){.bd-g{grid-template-columns:repeat(7,minmax(0,1fr))}#bd-box .bd-8{grid-template-columns:repeat(8,minmax(0,1fr))}.bd-g span{font-size:13px}}' +
    '#bd-card{position:fixed;inset:0;z-index:100000;overflow:auto;background:#0f172a;display:flex;padding:calc(24px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom))}' +
    '.bd-in{width:100%;max-width:440px;margin:auto;display:flex;flex-direction:column;gap:16px}' +
    '.bd-s,.bd-m{background:#1e293b;border:1px solid #334155;border-radius:12px}.bd-s{display:flex;align-items:baseline;justify-content:space-between;padding:18px 20px;font-size:16px;color:#cbd5e1}.bd-s strong{font-size:18px;font-weight:600;color:#f8fafc}' +
    '.bd-m{display:flex;flex-direction:column;align-items:center;gap:24px;padding:40px 20px;text-align:center}.bd-m h2{margin:0 0 8px;font-size:26px;line-height:1.2;font-weight:700;color:#f8fafc}.bd-m p{margin:0;font-size:16px;line-height:1.5;color:#cbd5e1;text-wrap:balance}' +
    '.bd-p{width:100%}.bd-p div{display:flex;justify-content:space-between;margin:0 0 10px;font-size:14px;color:#cbd5e1}.bd-p i{position:relative;display:block;height:8px;border-radius:4px;background:#475569}.bd-p b{display:block;height:8px;border-radius:4px;background:#60a5fa}.bd-p u{position:absolute;left:80%;top:-4px;width:2px;height:16px;background:#f8fafc}' +
    '#bd-list{position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;background:#0f172a;padding-top:env(safe-area-inset-top)}' +
    '.bd-top{flex:none;display:flex;align-items:center;justify-content:space-between;padding:8px 16px;background:#1e293b;border-bottom:1px solid #334155}.bd-top h2{margin:0;font-size:18px;font-weight:600;color:#f8fafc}.bd-x{min-height:44px;padding:8px 0 8px 16px;border:0;background:none;color:#60a5fa;font-size:16px;font-weight:600}' +
    '.bd-rows{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;width:100%;max-width:640px;margin:0 auto;padding:0 16px calc(16px + env(safe-area-inset-bottom))}' +
    '.bd-rows button{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;padding:5px 0;border:0;border-bottom:1px solid #1e293b;background:none;text-align:left;color:#f8fafc;font-size:16px;font-weight:500}.bd-rows button:active{opacity:.6}.bd-rows svg{display:block;flex:none}' +
    '.bd-rows span{flex:1;min-width:0;line-height:1.25}.bd-rows em{display:block;font-size:13px;font-style:normal;color:#60a5fa}.bd-rows small{flex:none;font-size:14px;color:#a9b7ca}' +
    '.bd-go,.bd-no{width:100%;min-height:52px;padding:10px 16px;border-radius:12px;font-size:16px;font-weight:600}.bd-go{border:0;background:#15803d;color:#fff}.bd-no{border:1px solid #475569;background:transparent;color:#f8fafc}';
  var queued = false;
  function schedule() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; draw(); }); }
  function start() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
    sync(); [1500, 4000, 10000].forEach(function (ms) { setTimeout(function () { if (!uid || dirty) sync(); }, ms); });
    setInterval(function () { session().then(function (x) { if ((x && x.uid) !== (uid || undefined)) { if (!x) { uid = null; st = null; queue = []; } else sync(); } }); }, 5000);
  }
  window.addEventListener('hashchange', schedule);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (timer) sync(); } else if (uid) sync(); });
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
