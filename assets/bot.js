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

  // ---------- UI ----------
  var root = document.createElement('div'); root.className = 'bot';
  root.innerHTML =
    '<button class="bot-fab" type="button" aria-label="Chat with Dr. JS">' + MASCOT + '<span class="bot-fab-tip">Hi! I’m Dr. JS 👋</span></button>' +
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
  function startBooking(svc) {
    flow = { step: 'name', data: { service: svc || 'General assessment' } };
    bot('Great — let’s book your appointment. What’s your <b>name</b>?', []);
  }
  function bookingStep(text) {
    var d = flow.data;
    if (flow.step === 'name') { d.name = text; flow.step = 'phone'; return bot('Thanks, ' + esc(text.split(' ')[0]) + '! Your <b>10-digit mobile number</b>?', []); }
    if (flow.step === 'phone') {
      var digits = text.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
      if (digits.length !== 10) return bot('Hmm, that doesn’t look like a 10-digit number. Please type it again.', []);
      d.phone = digits; flow.step = 'clinic';
      return bot('Which clinic suits you?', D.clinics.map(function (c, i) { return [c.short, 'clinic:' + i]; }).concat([['🏠 Home visit', 'clinic:home']]));
    }
  }
  function finishBooking(choice) {
    var d = flow.data;
    if (choice === 'home') { d.visit_type = 'Home visit'; d.clinic = '—'; } else { d.visit_type = 'Clinic visit'; d.clinic = D.clinics[+choice].name; }
    d.consent = 'yes (via chat)'; flow = null;
    var send = window.JSP_send;
    if (!send) return bot('Please WhatsApp us to confirm: ' + ext(D.wa, 'WhatsApp'));
    bot('Sending your request…', []);
    send('Chatbot booking', d).then(function (ok) {
      if (ok) bot('✅ Done! We’ve received your request for <b>' + esc(d.service) + '</b>. Our team will call or WhatsApp you on <b>' + d.phone + '</b> shortly to confirm the time.');
      else bot('Sorry, I couldn’t send that right now. Please ' + ext(D.wa, 'WhatsApp us') + ' or call ' + D.phoneTxt + '.');
    });
  }

  // ---------- intents ----------
  function act(a) {
    if (a.indexOf('q:') === 0) return answer(a.slice(2));
    if (a.indexOf('clinic:') === 0 && flow) return finishBooking(a.slice(7));
    if (a.indexOf('book:') === 0) return startBooking(a.slice(5));
    switch (a) {
      case 'book': return startBooking();
      case 'pain': return bot('Where is the pain or problem? Pick one or type it in your own words.', chips.pain);
      case 'loc': return bot('We have two clinics in Gurugram:<br>' + D.clinics.map(function (c) { return '<b>' + esc(c.name) + '</b><br>' + esc(c.address) + '<br>📞 ' + c.phones + '<br>' + ext(c.map, 'Get directions'); }).join('<br><br>'));
      case 'time': return bot('Both clinics are open <b>' + esc(D.hours) + '</b>. Sunday visits and home visits can be arranged on request.');
      case 'home': return bot('Yes! We offer <b>home visits across Gurugram</b> — especially helpful after surgery, for elderly patients and neuro rehab.', [['📅 Book a home visit', 'book'], ['💬 WhatsApp us', 'wa'], ['⬅ Main menu', 'menu']]);
      case 'docs': return bot('Meet our team:<br>' + D.docs.map(function (d) { return link(d.url, '<b>' + esc(d.name) + '</b> — ' + esc(d.role)); }).join('<br>') + '<br>' + link(P.doctors, 'All doctors'));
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
    return bot('I’m not sure about that one. Our team can help directly — ' + ext(D.wa, 'WhatsApp us') + ' or call ' + D.phoneTxt + '. Or pick an option below.');
  }

  // ---------- open/close ----------
  function open() {
    panel.hidden = false; root.classList.add('open'); store.set('jsp_bot_seen', '1');
    if (!log.children.length) bot('Hi, I’m <b>Dr. JS</b> 👋 — JS Physiocare’s virtual assistant. I can help you book an appointment, find the right treatment or our clinics.<br><small>I can’t diagnose — our physiotherapists will assess you in person.</small>');
    setTimeout(function () { input.focus({ preventScroll: true }); }, 500);
  }
  function close() { panel.hidden = true; root.classList.remove('open'); }
  fab.onclick = function () { panel.hidden ? open() : close(); };
  root.querySelector('.bot-x').onclick = close;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var q = input.value.trim(); if (!q) return;
    input.value = ''; say(esc(q), 'me'); answer(q);
  });
  if (!store.get('jsp_bot_seen')) setTimeout(function () { root.classList.add('nudge'); }, 4000);
})();
