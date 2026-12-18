// Dr. JS — JS Physiocare virtual assistant (rule-based, no AI, no cost)
(function () {
  var D = window.JSP_BOT; if (!D) return;
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  // ---------- mascot (original) ----------
  var MASCOT = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#1b3f63"/>' +
    '<path d="M14 58c2-11 9-16 18-16s16 5 18 16" fill="#fff"/><path d="M27 42l5 7 5-7" fill="#4c9a3c"/>' +
    '<circle cx="32" cy="27" r="13" fill="#f6d2b4"/><path d="M19 25c0-9 6-14 13-14s13 5 13 14c-3-4-8-6-13-6s-10 2-13 6z" fill="#2b2b33"/>' +
    '<rect x="19" y="21" width="26" height="4" rx="2" fill="#4c9a3c"/><circle cx="27.5" cy="28" r="1.6" fill="#1f2a36"/><circle cx="36.5" cy="28" r="1.6" fill="#1f2a36"/>' +
    '<path d="M27.5 32.5c2.6 2.4 6.4 2.4 9 0" stroke="#1f2a36" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    '<path d="M24 47c0 6 4 8 8 8" stroke="#8fd17d" stroke-width="2" fill="none"/><circle cx="32" cy="55" r="2.2" fill="#8fd17d"/></svg>';

  // ---------- knowledge ----------
  var P = D.links;
  var AREAS = [
    { k: /(back|kamar|spine|sciatica|slip ?disc|disc|lower back|reedh)/i, t: 'Back pain / sciatica', svc: 'physio/ortho', page: P['physio/ortho'], a: 'Back pain and sciatica are among the most common things we treat. We start with a full assessment of posture, movement and nerves, then combine manual therapy, dry needling and exercise.' },
    { k: /(neck|gardan|cervical|spondylosis)/i, t: 'Neck pain', svc: 'physio/ortho', page: P['physio/ortho'], a: 'Neck pain (including cervical spondylosis and desk-job pain) responds well to manual therapy, posture correction and a home exercise plan.' },
    { k: /(knee|ghutna|ghutne|acl|meniscus|ligament)/i, t: 'Knee pain / injury', svc: 'physio/ortho', page: P['physio/ortho'], a: 'For knee pain, arthritis or ligament injuries (ACL, meniscus) we build strength and movement step by step. After knee surgery or replacement, see our pre & post surgery rehab.' },
    { k: /(shoulder|kandha|kandhe|frozen|rotator)/i, t: 'Shoulder pain', svc: 'physio/ortho', page: P['physio/ortho'], a: 'Frozen shoulder, impingement and rotator cuff problems are treated with mobility work, strengthening and hands-on therapy.' },
    { k: /(sport|gym|running|cricket|football|sprain|strain|muscle tear|hamstring|ankle)/i, t: 'Sports injury', svc: 'physio/sports', page: P['physio/sports'], a: 'Sports physiotherapy treats the injury and finds why it happened, then gets you back to play with a clear plan and return-to-sport tests.' },
    { k: /(stroke|paralysis|lakwa|parkinson|bell.?s palsy|neuro|nerve|vertigo|balance)/i, t: 'Neuro rehab', svc: 'physio/neuro', page: P['physio/neuro'], a: 'Neuro physiotherapy helps after stroke, with Parkinson’s, Bell’s palsy, balance problems and nerve injuries — focused on walking, balance and daily tasks. Home visits are available.' },
    { k: /(pregnan|antenatal|garbh|delivery|c.?section|postnatal|after baby|diastasis|pelvic|incontinence|leak)/i, t: 'Women’s health', svc: 'women/pelvic-floor', page: P['women/pelvic-floor'], a: 'Our women’s health care covers pregnancy (ANC), recovery after delivery or C-section (PNC) and pelvic floor strengthening — in private, one-to-one sessions.' },
    { k: /(breath|saans|covid|copd|asthma|lung|heart|cardiac|bypass|cabg|icu)/i, t: 'Heart & lung rehab', svc: 'physio/cardio', page: P['physio/cardio'], a: 'Cardiopulmonary physiotherapy improves breathing and stamina after heart/lung conditions, surgery or an ICU stay — with heart rate and oxygen monitored every session.' },
    { k: /(surgery|operation|replacement|tkr|post.?op|fracture|plate|rod)/i, t: 'Pre & post surgery rehab', svc: 'rehab/surgery', page: P['rehab/surgery'], a: 'We help you get stronger before surgery and recover step by step after it — knee/hip replacement, ACL reconstruction, spine and fracture surgery. Home visits are available in the early weeks.' },
    { k: /(heel|plantar|foot|pair|tennis elbow|wrist|elbow|hip)/i, t: 'Joint & muscle pain', svc: 'physio/ortho', page: P['physio/ortho'], a: 'Heel pain, tennis elbow, wrist and hip pain are treated with targeted manual therapy, taping and strengthening.' }
  ];
  var RED = /(chest pain|seene me dard|can.?t breathe|unconscious|behosh|numb(ness)? (in )?both legs|bladder|bowel control|accident|bleeding|khoon|fever.*back|back.*fever|sudden weakness|face droop)/i;
  var THER = /(dry needl|cupping|k.?tap|kinesio|iastm|laser)/i;

  var chips = {
    main: [['📅 Book appointment', 'book'], ['🩺 Where does it hurt?', 'pain'], ['📍 Clinic locations', 'loc'], ['🕘 Timings', 'time'], ['🏠 Home visit', 'home'], ['👨‍⚕️ Our doctors', 'docs'], ['💬 WhatsApp us', 'wa']],
    pain: [['Back', 'q:back pain'], ['Neck', 'q:neck pain'], ['Knee', 'q:knee pain'], ['Shoulder', 'q:shoulder pain'], ['Sports injury', 'q:sports injury'], ['Stroke / neuro', 'q:stroke'], ['Pregnancy / after delivery', 'q:pregnancy'], ['After surgery', 'q:after surgery'], ['Breathing', 'q:breathing']]
  };


  // ---------- 3D physio doctor (three.js r128, adapted from the Dr Nobita widget) ----------
  var THREE_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  function loadThree() {
    if (window.THREE) return Promise.resolve();
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = THREE_SRC; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function webglOK() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }
  function buildDoctor(el, btn) {
    var T = window.THREE, raf = 0, running = true;
    var NAVY = 0x1b3f63, GREEN = 0x4c9a3c, LIGHTG = 0x8fd17d;
    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    el.appendChild(renderer.domElement);
    var scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 0.75, 0.1, 50);
    camera.position.set(0, 1.25, 9.2); camera.lookAt(0, 1.05, 0);
    scene.add(new T.HemisphereLight(0xffffff, 0x9fb7cc, 0.95));
    var key = new T.DirectionalLight(0xffffff, 0.85); key.position.set(3, 5, 6); scene.add(key);
    var rimL = new T.DirectionalLight(0xffffff, 0.5); rimL.position.set(-4, 3, -3); scene.add(rimL);
    var M = function (c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0 }, o || {})); };
    var coatM = M(0xf7fafc, { roughness: 0.75 }), scrubM = M(NAVY), skinM = M(0xc98a5e, { roughness: 0.55 }), hairM = M(0x221812, { roughness: 0.9 }),
        darkM = M(0x10233f, { roughness: 0.4 }), steelM = M(0xc9d3dd, { metalness: 0.85, roughness: 0.25 }), navyM = M(NAVY), whiteM = M(0xffffff, { roughness: 0.3 }),
        greenM = M(GREEN, { roughness: 0.45 }), lightGM = M(LIGHTG, { roughness: 0.5 });
    var add = function (p, g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); p.add(o); return o; };
    var doc = new T.Group(); scene.add(doc);
    var ring = add(scene, new T.TorusGeometry(1.05, 0.035, 12, 64), M(GREEN, { emissive: GREEN, emissiveIntensity: 0.6 }), 0, -0.02, 0); ring.rotation.x = Math.PI / 2;
    var shd = add(scene, new T.CircleGeometry(0.95, 40), new T.MeshBasicMaterial({ color: NAVY, transparent: true, opacity: 0.16 }), 0, -0.01, 0); shd.rotation.x = -Math.PI / 2;
    [-0.22, 0.22].forEach(function (x) { add(doc, new T.CylinderGeometry(0.15, 0.14, 0.55, 16), scrubM, x, 0.36, 0); var s2 = add(doc, new T.SphereGeometry(0.17, 16, 12), whiteM, x, 0.1, 0.06); s2.scale.set(1, 0.6, 1.4); });
    var coat = add(doc, new T.CylinderGeometry(0.5, 0.72, 1.35, 32, 1, true, 0.42, Math.PI * 2 - 0.84), coatM, 0, 1.24, 0); coat.material.side = T.DoubleSide;
    add(doc, new T.CylinderGeometry(0.46, 0.62, 1.3, 24), scrubM, 0, 1.25, -0.02);
    add(doc, new T.CircleGeometry(0.72, 32), coatM, 0, 0.57, 0).rotation.x = Math.PI / 2;
    var sh = add(doc, new T.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), coatM, 0, 1.9, 0); sh.scale.set(1.12, 0.42, 0.9);
    [-1, 1].forEach(function (sd) { var l = add(doc, new T.BoxGeometry(0.14, 0.62, 0.04), coatM, sd * 0.2, 1.62, 0.47); l.rotation.z = sd * 0.32; l.rotation.x = -0.12; });
    [1.28, 1.02].forEach(function (y) { add(doc, new T.CircleGeometry(0.035, 12), navyM, 0.33, y, 0.58); });
    var badge = add(doc, new T.PlaneGeometry(0.22, 0.12), greenM, 0.3, 1.62, 0.55); badge.rotation.y = 0.32;   // green JS badge
    var steth = add(doc, new T.TorusGeometry(0.33, 0.028, 10, 40, Math.PI * 1.25), darkM, 0, 1.68, 0.3); steth.rotation.set(0.45, 0, -Math.PI * 1.125);
    add(doc, new T.CylinderGeometry(0.02, 0.02, 0.4, 8), darkM, 0.2, 1.38, 0.5);
    var chest = add(doc, new T.CylinderGeometry(0.075, 0.075, 0.035, 20), steelM, 0.2, 1.17, 0.53); chest.rotation.x = Math.PI / 2;
    add(doc, new T.CylinderGeometry(0.13, 0.15, 0.22, 16), skinM, 0, 2.02, 0);
    var head = new T.Group(); head.position.set(0, 2.45, 0); doc.add(head);
    var face = add(head, new T.SphereGeometry(0.42, 36, 28), skinM); face.scale.set(1, 1.06, 0.98);
    [-1, 1].forEach(function (sd) { add(head, new T.SphereGeometry(0.08, 12, 10), skinM, sd * 0.41, -0.02, 0); });
    var hair = add(head, new T.SphereGeometry(0.445, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM, 0, 0.04, -0.03); hair.rotation.x = -0.35;
    var quiff = add(head, new T.SphereGeometry(0.2, 18, 12), hairM, 0.12, 0.33, 0.22); quiff.scale.set(1.5, 0.55, 0.9);
    var eyes = [-1, 1].map(function (sd) { var g = new T.Group(); g.position.set(sd * 0.14, 0.04, 0.38); head.add(g); add(g, new T.SphereGeometry(0.055, 14, 12), darkM); add(g, new T.SphereGeometry(0.016, 8, 6), whiteM, 0.018, 0.02, 0.045); return g; });
    [-1, 1].forEach(function (sd) { var b = add(head, new T.BoxGeometry(0.12, 0.025, 0.03), hairM, sd * 0.14, 0.15, 0.39); b.rotation.z = sd * -0.12; });
    var smile = add(head, new T.TorusGeometry(0.1, 0.018, 8, 24, Math.PI), darkM, 0, -0.13, 0.385); smile.rotation.z = Math.PI;
    [-1, 1].forEach(function (sd) { add(head, new T.CircleGeometry(0.05, 16), new T.MeshBasicMaterial({ color: 0xe48a7a, transparent: true, opacity: 0.45 }), sd * 0.25, -0.08, 0.36).rotation.y = sd * 0.5; });
    // green sports headband (physio) instead of the dental head mirror
    var band = add(head, new T.TorusGeometry(0.435, 0.045, 10, 48), greenM, 0, 0.18, 0); band.rotation.x = Math.PI / 2 - 0.25;
    var arm = function (sd) { var p = new T.Group(); p.position.set(sd * 0.58, 1.86, 0); doc.add(p);
      add(p, new T.CylinderGeometry(0.12, 0.11, 0.62, 16), coatM, 0, -0.3, 0); add(p, new T.SphereGeometry(0.12, 16, 12), coatM);
      add(p, new T.CylinderGeometry(0.115, 0.115, 0.06, 16), scrubM, 0, -0.6, 0); add(p, new T.SphereGeometry(0.11, 16, 12), skinM, 0, -0.7, 0); return p; };
    var R = arm(1), L = arm(-1); L.rotation.set(-0.5, 0, -0.18);
    // green dumbbell in left hand instead of the tooth
    var db = new T.Group(); db.position.set(0, -0.8, 0.08); L.add(db);
    var handle = add(db, new T.CylinderGeometry(0.035, 0.035, 0.42, 12), steelM); handle.rotation.z = Math.PI / 2;
    [-1, 1].forEach(function (sd) { var w = add(db, new T.CylinderGeometry(0.11, 0.11, 0.09, 20), sd > 0 ? greenM : lightGM, sd * 0.2, 0, 0); w.rotation.z = Math.PI / 2; });
    db.rotation.set(0.3, 0.5, 0.1);

    var mx = 0, my = 0, hover = 0, hoverT = 0, hop = 0, lw = 0, lh = 0, blinkAt = 2, t0 = performance.now();
    var onMove = function (e) { var r = el.getBoundingClientRect(); if (!r.width) return; mx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.45))); my = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.3)) / (innerHeight * 0.5))); };
    var onEnter = function () { hoverT = 1; hop = 1; }, onLeave = function () { hoverT = 0; };
    addEventListener('pointermove', onMove, { passive: true }); btn.addEventListener('pointerenter', onEnter); btn.addEventListener('pointerleave', onLeave); btn.addEventListener('focus', onEnter); btn.addEventListener('blur', onLeave);
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame() {
      raf = 0; if (!running) return; raf = requestAnimationFrame(frame);
      var w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      if (w !== lw || h !== lh) { lw = w; lh = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      var t = (performance.now() - t0) / 1000, k = reduce ? 0 : 1;
      hover += (hoverT - hover) * 0.12; hop = Math.max(0, hop - 0.035);
      doc.position.y = k * (Math.sin(t * 2) * 0.04 + Math.sin(hop * Math.PI) * 0.25);
      doc.rotation.y = -0.35 + mx * 0.35 + k * Math.sin(t * 0.7) * 0.06;
      head.rotation.y += ((mx * 0.5) - head.rotation.y) * 0.1; head.rotation.x += ((my * 0.25) - head.rotation.x) * 0.1; head.rotation.z = k * Math.sin(t * 1.3) * 0.04;
      var waving = (t % 5) < 1.6 || hover > 0.5, wave = k * (waving ? Math.sin(t * 9) * 0.35 : 0);
      R.rotation.z += (((waving ? 2.5 : 0.18) + wave) - R.rotation.z) * 0.15; R.rotation.x += ((waving ? -0.25 : -0.05) - R.rotation.x) * 0.15;
      L.rotation.x = -0.5 - k * Math.abs(Math.sin(t * 1.6)) * 0.35;           // dumbbell curls
      L.rotation.z = -0.18 - k * Math.sin(t * 2) * 0.03;
      if (t > blinkAt) { var b = t - blinkAt, sy = b < 0.12 ? Math.max(0.1, 1 - Math.sin(b / 0.12 * Math.PI)) : 1; eyes.forEach(function (e) { e.scale.y = sy; }); if (b >= 0.12) blinkAt = t + 2 + Math.random() * 3; }
      ring.material.emissiveIntensity = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.5)) + hover * 0.4; ring.scale.setScalar(1 + hover * 0.08);
      renderer.render(scene, camera);
    }
    frame();
    return { pause: function () { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }, resume: function () { if (!running) { running = true; frame(); } } };
  }

  // ---------- UI ----------
  var root = document.createElement('div'); root.className = 'bot';
  root.innerHTML =
    '<button class="bot-fab" type="button" aria-label="Chat with Dr. JS – Physio Assistant"><span class="bot-stage" aria-hidden="true"></span><span class="bot-fab-2d">' + MASCOT + '</span><span class="bot-fab-tip">Dr. JS – Physio Assistant</span></button>' +
    '<section class="bot-panel" role="dialog" aria-label="Dr. JS — Physio Assistant" hidden>' +
      '<header class="bot-head"><span class="bot-ava">' + MASCOT + '</span><span class="bot-ttl"><strong>Dr. JS</strong><small>Physio Assistant · JS Physiocare</small></span><button class="bot-x" type="button" aria-label="Close">×</button></header>' +
      '<div class="bot-log" aria-live="polite"></div>' +
      '<div class="bot-chips"></div>' +
      '<form class="bot-in"><input type="text" placeholder="Type your question…" aria-label="Message" autocomplete="off"><button type="submit" aria-label="Send">➤</button></form>' +
      '<p class="bot-note">Virtual assistant — not a doctor. For emergencies call 112.</p>' +
    '</section>';
  document.body.appendChild(root);
  var fab = root.querySelector('.bot-fab'), panel = root.querySelector('.bot-panel'), log = root.querySelector('.bot-log'),
      chipBox = root.querySelector('.bot-chips'), form = root.querySelector('.bot-in'), input = form.querySelector('input');

  function say(html, who) {
    var m = document.createElement('div'); m.className = 'bot-msg ' + (who || 'them');
    m.innerHTML = html; log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  function bot(html, chipSet) {
    var t = document.createElement('div'); t.className = 'bot-msg them typing'; t.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(t); log.scrollTop = log.scrollHeight; setChips([]);
    setTimeout(function () { t.remove(); say(html); setChips(chipSet || chips.main); log.scrollTop = log.scrollHeight; }, 450);
  }
  function setChips(list) {
    chipBox.innerHTML = '';
    list.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.onclick = function () { say(esc(c[0]), 'me'); act(c[1]); }; chipBox.appendChild(b); });
  }
  var link = function (href, txt) { return '<a href="' + href + '">' + txt + ' →</a>'; };
  var ext = function (href, txt) { return '<a href="' + href + '" target="_blank" rel="noopener">' + txt + ' →</a>'; };

  // ---------- booking flow ----------
  var flow = null;
  function startBooking(svc, doc) {
    flow = { step: 'name', data: { service: svc || 'General assessment' } };
    if (doc) { flow.data.doctor = doc.name; flow.data.service = 'Consultation with ' + doc.name; }
    bot((doc ? 'Great — let’s connect you with <b>' + esc(doc.name) + '</b>. ' : 'Great — let’s book your appointment. ') + 'What’s your <b>name</b>?', []);
  }
  function bookingStep(text) {
    var d = flow.data;
    if (flow.step === 'name') { d.name = text; flow.step = 'phone'; return bot('Thanks, ' + esc(text.split(' ')[0]) + '! Your <b>10-digit mobile number</b>?', []); }
    if (flow.step === 'phone') {
      var digits = text.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
      if (digits.length !== 10) return bot('Hmm, that doesn’t look like a 10-digit number. Please type it again.', []);
      d.phone = digits; flow.step = 'clinic';
      return bot('Would you like to visit our clinic, or should ' + (d.doctor ? '<b>' + esc(d.doctor) + '</b>' : 'our physiotherapist') + ' come to your home?', D.clinics.map(function (c, i) { return ['🏥 Clinic · ' + c.short, 'clinic:' + i]; }).concat([['🏠 Home visit', 'clinic:home']]));
    }
    if (flow.step === 'when') {
      d.preferred_time = text; flow.step = 'area';
      return bot('Got it. Which <b>area / sector in Gurugram</b> should we come to? (Full address can be shared on call.)', []);
    }
    if (flow.step === 'area') { d.home_area = text; return sendBooking(); }
  }
  function finishBooking(choice) {
    var d = flow.data;
    if (choice === 'home') {
      d.visit_type = 'Home visit'; d.clinic = '—'; flow.step = 'when';
      return bot('🏠 Home visits are available across Gurugram. <b>When would you like ' + (d.doctor ? esc(d.doctor) : 'us') + ' to visit you?</b> Tell me a day and time — e.g. “Tomorrow 5 pm” or “Saturday morning”.',
        [['Today evening', 'when:Today evening'], ['Tomorrow morning', 'when:Tomorrow morning'], ['Tomorrow evening', 'when:Tomorrow evening'], ['This weekend', 'when:This weekend']]);
    }
    d.visit_type = 'Clinic visit'; d.clinic = D.clinics[+choice].name;
    return sendBooking();
  }
  function sendBooking() {
    var d = flow.data; d.consent = 'yes (via chat)'; flow = null;
    var send = window.JSP_send;
    if (!send) return bot('Please WhatsApp us to confirm: ' + ext(D.wa, 'WhatsApp'));
    bot('Sending your request…', []);
    send('Chatbot booking', d).then(function (ok) {
      if (ok && d.visit_type === 'Home visit') bot('✅ Done! Home visit request received' + (d.doctor ? ' for <b>' + esc(d.doctor) + '</b>' : '') + ' — <b>' + esc(d.preferred_time) + '</b>, ' + esc(d.home_area) + '. We’ll call or WhatsApp you on <b>' + d.phone + '</b> to confirm the exact time and address.');
      else if (ok) bot('✅ Done! We’ve received your request for <b>' + esc(d.service) + '</b>' + (d.doctor ? ' (' + esc(d.doctor) + ')' : '') + '. Our team will call or WhatsApp you on <b>' + d.phone + '</b> shortly to confirm the time.');
      else bot('Sorry, I couldn’t send that right now. Please ' + ext(D.wa, 'WhatsApp us') + ' or call ' + D.phoneTxt + '.');
    });
  }

  // ---------- connect to a doctor ----------
  var findDoc = function (key) { return D.docs.filter(function (x) { return x.key === key; })[0]; };
  var waFor = function (doc) { return D.wa.split('?')[0] + '?text=' + encodeURIComponent('Hi JS Physiocare, I would like to connect with ' + doc.name + ' (' + doc.role + ').'); };
  function connectDoc(key) {
    var doc = findDoc(key); if (!doc) return act('docs');
    flow = null;
    bot('<div class="bot-doc"><img src="' + doc.img + '" alt=""><div><b>' + esc(doc.name) + '</b><span>' + esc(doc.role) + '</span></div></div>' +
      esc(doc.about) + '<br><br>📍 <b>Centre:</b> ' + esc(doc.centre) + '<br>🕘 <b>Availability:</b> ' + esc(doc.avail) +
      '<br>🏠 <b>Home visit:</b> available across Gurugram<br><small>Exact slot is confirmed on call/WhatsApp.</small><br>' + link(doc.url, 'Full profile') + '<br><br>How would you like to connect?',
      [['📅 Book with ' + doc.name.replace(/^Dr\.? /, '').split(' ')[0], 'bookdoc:' + key], ['💬 WhatsApp', 'wadoc:' + key], ['📞 Call clinic', 'call'], ['⬅ Main menu', 'menu']]);
  }
  window.JSP_bot = { connect: function (key) { open(true); say('Connect me with ' + esc((findDoc(key) || {}).name || 'a doctor'), 'me'); connectDoc(key); } };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-connect]'); if (!b) return;
    e.preventDefault(); window.JSP_bot.connect(b.getAttribute('data-connect'));
  });

  // ---------- intents ----------
  function act(a) {
    if (a.indexOf('q:') === 0) return answer(a.slice(2));
    if (a.indexOf('clinic:') === 0 && flow) return finishBooking(a.slice(7));
    if (a.indexOf('when:') === 0 && flow) return bookingStep(a.slice(5));
    if (a.indexOf('doc:') === 0) return connectDoc(a.slice(4));
    if (a.indexOf('book:') === 0) return startBooking(a.slice(5));
    if (a.indexOf('bookdoc:') === 0) return startBooking(null, findDoc(a.slice(8)));
    if (a.indexOf('wadoc:') === 0) { var dw = findDoc(a.slice(6)); window.open(waFor(dw), '_blank', 'noopener'); return bot('Opening WhatsApp with a message for <b>' + esc(dw.name) + '</b>… If it didn’t open, ' + ext(waFor(dw), 'tap here') + '.'); }
    if (a === 'call') return bot('📞 Call us on <a href="' + D.tel + '">' + D.phoneTxt + '</a> (' + esc(D.hours) + ').');
    switch (a) {
      case 'book': return startBooking();
      case 'pain': return bot('Where is the pain or problem? Pick one or type it in your own words.', chips.pain);
      case 'loc': return bot('We have two clinics in Gurugram:<br>' + D.clinics.map(function (c) { return '<b>' + esc(c.name) + '</b><br>' + esc(c.address) + '<br>📞 ' + c.phones + '<br>' + ext(c.map, 'Get directions'); }).join('<br><br>'));
      case 'time': return bot('Both clinics are open <b>' + esc(D.hours) + '</b>. Sunday visits and home visits can be arranged on request.');
      case 'home': return bot('Yes! We offer <b>home visits across Gurugram</b> — especially helpful after surgery, for elderly patients and neuro rehab.', [['📅 Book a home visit', 'book'], ['💬 WhatsApp us', 'wa'], ['⬅ Main menu', 'menu']]);
      case 'docs': return bot('Meet our team — tap a name to connect:<br>' + D.docs.map(function (d) { return '<b>' + esc(d.name) + '</b> — ' + esc(d.role); }).join('<br>') + '<br>' + link(P.doctors, 'All doctors'), D.docs.map(function (d) { return ['🔗 ' + d.name, 'doc:' + d.key]; }).concat([['⬅ Main menu', 'menu']]));
      case 'wa': window.open(D.wa, '_blank', 'noopener'); return bot('Opening WhatsApp… If it didn’t open, ' + ext(D.wa, 'tap here') + '.');
      case 'menu': return bot('What else can I help with?');
    }
  }
  function answer(q) {
    if (flow) return bookingStep(q);
    if (RED.test(q)) return bot('⚠️ This could need <b>urgent medical attention</b>. Please call <b>112</b> or go to the nearest emergency department right away. Physiotherapy can help later, once a doctor has checked you.');
    if (/^(hi|hello|hey|namaste|hlo|hii+)\b/i.test(q)) return bot('Hello! 👋 How can I help you today?');
    if (/(book|appointment|slot|milna|visit karna)/i.test(q)) { var m = AREAS.filter(function (x) { return x.k.test(q); })[0]; return startBooking(m && m.t); }
    if (/(fee|fees|charge|price|cost|kitna|paisa|rate)/i.test(q)) return bot('Fees depend on the treatment and whether it’s a clinic or home visit. Please call ' + D.phoneTxt + ' or ' + ext(D.wa, 'WhatsApp us') + ' for exact charges.');
    if (/(time|timing|open|close|hours|kab|samay|sunday)/i.test(q)) return act('time');
    if (/(where|location|address|kahan|map|direction|sector)/i.test(q)) return act('loc');
    if (/(home|ghar)/i.test(q)) return act('home');
    if (/(doctor|dr\.?|physio(therapist)?s?|team|amit|ajay|prasanjeet|varsha|reenu)/i.test(q) && !AREAS.some(function (x) { return x.k.test(q); })) return act('docs');
    if (THER.test(q)) return bot('We offer advanced therapies — dry needling, K-taping, cupping, IASTM and laser — always alongside exercise, chosen after your assessment. ' + link(P['physio/advanced'], 'See all therapies'));
    if (/(whatsapp|call|phone|number|contact)/i.test(q)) return bot('📞 ' + D.phoneTxt + '<br>' + ext(D.wa, 'Chat on WhatsApp') + '<br>' + link(P.contact, 'All contact details'));
    var hit = AREAS.filter(function (x) { return x.k.test(q); })[0];
    if (hit) return bot('<b>' + esc(hit.t) + '</b><br>' + esc(hit.a) + '<br>' + link(hit.page, 'Read more'), [['📅 Book for ' + hit.t, 'book:' + hit.t], ['🩺 Another problem', 'pain'], ['⬅ Main menu', 'menu']]);
    if (/(thank|thanks|shukriya|dhanyavad|ok|okay)/i.test(q)) return bot('You’re welcome! Take care 🙂');
    var EP = (window.JSP_CONFIG || {}).BOT_ENDPOINT;
    if (EP) return askAI(EP, q);
    return bot('I’m not sure about that one. Our team can help directly — ' + ext(D.wa, 'WhatsApp us') + ' or call ' + D.phoneTxt + '. Or pick an option below.');
  }

  // ---------- optional real-AI fallback (only if BOT_ENDPOINT is set in config.js) ----------
  var history = [];
  var SYSTEM = 'You are "Dr. JS", the friendly front-desk helper on the JS Physiocare website (physiotherapy clinics in Gurugram). ' +
    'Clinics: ' + D.clinics.map(function (c) { return c.name + ', ' + c.address + ' (' + c.phones + ')'; }).join('; ') + '. Hours: ' + D.hours + '. Home visits across Gurugram. ' +
    'Team: ' + D.docs.map(function (d) { return d.name + ' (' + d.role + ')'; }).join(', ') + '. ' +
    'Services: sports, ortho, neuro and cardiopulmonary physiotherapy, women’s health (pelvic floor, ANC, PNC), sports injury rehab, pre and post surgery rehab, dry needling, K-taping, cupping, IASTM, laser. ' +
    'Rules: plain text, at most 70 words, warm and professional, reply in the user’s language (English, Hindi or Hinglish). Never diagnose or prescribe; suggest an assessment. Fees: ask them to call or WhatsApp. ' +
    'For chest pain, breathing trouble, accidents, sudden weakness or loss of bladder control, tell them to call 112 immediately. If you don’t know, say the clinic team will help.';
  function askAI(ep, q) {
    history.push({ role: 'user', content: q }); history = history.slice(-12);
    var t = document.createElement('div'); t.className = 'bot-msg them typing'; t.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(t); log.scrollTop = log.scrollHeight;
    fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system: SYSTEM, messages: history }) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { t.remove(); var rep = String(j.reply || '').trim(); if (!rep) throw 0; history.push({ role: 'assistant', content: rep }); say(esc(rep)); setChips(chips.main); log.scrollTop = log.scrollHeight; })
      .catch(function () { t.remove(); say('I’m not sure about that one. Our team can help — ' + ext(D.wa, 'WhatsApp us') + ' or call ' + D.phoneTxt + '.'); setChips(chips.main); });
  }

  // ---------- open/close ----------
  function open(skipGreet) {
    panel.hidden = false; root.classList.add('open'); store.set('jsp_bot_seen', '1'); if (d3) d3.pause();
    if (!log.children.length && !skipGreet) bot('Hi, I’m <b>Dr. JS</b> 👋 — JS Physiocare’s virtual assistant. I can help you book an appointment, find the right treatment or our clinics.<br><small>I can’t diagnose — our physiotherapists will assess you in person.</small>');
    setTimeout(function () { input.focus({ preventScroll: true }); }, 500);
  }
  function close() { panel.hidden = true; root.classList.remove('open'); if (d3) d3.resume(); }
  var d3 = null;
  function boot3D() {
    if (!webglOK()) return;
    loadThree().then(function () {
      try { d3 = buildDoctor(root.querySelector('.bot-stage'), fab); root.classList.add('is-3d'); var f2 = root.querySelector('.bot-fab-2d'); if (f2) f2.style.display = 'none'; if (!panel.hidden) d3.pause(); }
      catch (e) { if (window.console) console.warn('[Dr. JS] 3D failed, using 2D mascot', e); }
    }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (!d3) return; document.hidden || !panel.hidden ? d3.pause() : d3.resume(); });
  // load three.js only after the page has settled, so it never slows the site down
  if (document.readyState === 'complete') setTimeout(boot3D, 1200); else addEventListener('load', function () { setTimeout(boot3D, 1200); });
  fab.onclick = function () { panel.hidden ? open() : close(); };
  root.querySelector('.bot-x').onclick = close;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var q = input.value.trim(); if (!q) return;
    input.value = ''; say(esc(q), 'me'); answer(q);
  });
  if (!store.get('jsp_bot_seen')) setTimeout(function () { root.classList.add('nudge'); }, 4000);
})();
