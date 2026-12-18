/* Istanbul Express — dürüm giriş sahnesi ("aşağı sürükle, fermuar gibi açılsın").
 *
 * Kapı index.html <head> içindeki küçük betiktir: girişin gösterilip gösterilmeyeceğine o karar verir,
 * window.__IE_INTRO = 1 yapar ve bu dosyayı yükler. Bu dosya tek başına hiçbir şey başlatmaz.
 *
 * Görseller iki yoldan gelir (64 px = 1 cm, tuval 24,5 x 9 cm):
 *   - gerçek fotoğraf: design-system/intro-bake/foto_al.py iki fotoğrafı (dış + içi açık) bu dosyalara çevirir
 *     ve aşağıdaki SCENE bloğunu yazar (photo: 1);
 *   - kodla üretilmiş çizim: design-system/intro-bake/bake_durum.py (photo: 0).
 *   out_c.jpg / in_c.jpg : dış görünüş ve üst lavaşı kalkmış hâli
 *   out_n.jpg / in_n.jpg : normal x, normal y, parlaklık
 *   a.png                : saydamlık; R dış görselin sınırı, G iç görselin (çizimde ikisi aynı)
 * Dürüm ölçüleri kayıttaki gibidir: 22 cm boy, 120 g tavuk döner, patates, turşu, sarımsak sos.
 *
 * Deneme: ?intro=1 her açılışta gösterir, ?intro=0 hiç göstermez.
 */
(function () {
  'use strict';
  var W = window, D = document, HTML = D.documentElement;
  if (W.__IE_INTRO !== 1 || W.__IE_INTRO_UP) return;
  W.__IE_INTRO_UP = 1;

  var cs = D.currentScript;
  var BASE = cs && cs.src ? cs.src.replace(/[^\/]*(\?.*)?$/, '') : 'intro/';
  var ROOT = BASE.replace(/intro\/$/, '');
  var VER = W.__IE_INTRO_V || '1';
  var HI = W.__IE_INTRO_HI || '';     /* '2': büyük ekran için 1,5 kat renk dokuları (kapı seçer) */
  var NAMES = ['out_c' + HI + '.jpg', 'out_n.jpg', 'in_c' + HI + '.jpg', 'in_n.jpg', 'a.png'];
  var SEEN_KEY = 'ie_intro_ts';

  /* ------------------------------------------------------------------ dil */
  function detectLang() {
    try {
      var q = new URLSearchParams(W.location.search).get('lang');
      if (q === 'th' || q === 'en' || q === 'tr') return q;
      var s = W.localStorage.getItem('ie_lang');
      if (s === 'th' || s === 'en' || s === 'tr') return s;
    } catch (_e) { /* gizli sekme */ }
    var nav = navigator.language || '';
    return /^th\b/i.test(nav) ? 'th' : /^tr\b/i.test(nav) ? 'tr' : 'en';
  }
  var LNG = detectLang();
  var TH = LNG === 'th';
  var COARSE = !!(W.matchMedia && W.matchMedia('(pointer: coarse)').matches);
  var T = TH ? {
    aria: 'เคบับไก่แรปชีสยืด — ลากเพื่อเปิดดูข้างใน',
    title: 'เคบับไก่แรปชีสยืด',
    sub: 'ห่อแป้งย่างร้อนๆ',
    hint: COARSE ? 'กดค้างเพื่อดูข้างใน' : 'คลิกค้างเพื่อดูข้างใน',
    keep: 'กดค้างไว้…',
    hintDown: COARSE ? 'ปัดลงเพื่อเปิดดูข้างใน ↓' : 'คลิกค้างแล้วลากลง ↓',
    hintSide: COARSE ? 'ปัดไปทางขวาเพื่อเปิดดูข้างใน →' : 'คลิกค้างแล้วลากไปทางขวา →',
    zipTagDown: COARSE ? 'ปัดลง' : 'ลากลง',
    zipTagSide: COARSE ? 'ปัดขวา' : 'ลากขวา',
    keepZip: 'ลากต่อไป…',
    letGo: 'ปล่อยเพื่อเปิด',
    done: 'ยินดีต้อนรับสู่ Istanbul Express',
    skip: 'ข้าม',
    labels: ['เนื้อไก่ย่างสไลซ์ 120 กรัม', 'เฟรนช์ฟรายส์กรอบ', 'ซอสการ์ลิค', 'แตงกวาดอง', 'Gouda & มอสซาเรลล่าชีสยืดเยิ้ม', 'ซอสครีมมี่สไปซี่']
  } : LNG === 'tr' ? {
    aria: 'Kaşarlı tavuk döner dürüm — içine bakmak için sürükleyin',
    title: 'Kaşarlı Tavuk Döner Dürüm',
    sub: 'Preste kızarmış · sıcak servis',
    hint: COARSE ? 'İçine bakmak için basılı tutun' : 'İçine bakmak için tıklayıp basılı tutun',
    keep: 'Basılı tutun…',
    hintDown: COARSE ? 'Parmağınla aşağı kaydır ↓' : 'Fareyle aşağı sürükle ↓',
    hintSide: COARSE ? 'Parmağınla sağa kaydır →' : 'Fareyle sağa sürükle →',
    zipTagDown: COARSE ? 'KAYDIR' : 'SÜRÜKLE',
    zipTagSide: COARSE ? 'KAYDIR' : 'SÜRÜKLE',
    keepZip: 'Devam edin…',
    letGo: 'Açmak için bırakın',
    done: "Istanbul Express'e hoş geldiniz",
    skip: 'Geç',
    labels: ['120 g tavuk döner', 'Çıtır patates', 'Ev yapımı sarımsak sosu', 'Ekşimsi turşu', 'Eriyen gouda ve mozzarella', 'Kremalı acı sos']
  } : {
    aria: 'Cheese chicken döner wrap — drag to look inside',
    title: 'Cheese Chicken Döner Wrap',
    sub: 'Flat-pressed · served hot',
    hint: COARSE ? 'Press & hold to look inside' : 'Click & hold to look inside',
    keep: 'Keep holding…',
    hintDown: COARSE ? 'Swipe down to unwrap ↓' : 'Click & drag down to unwrap ↓',
    hintSide: COARSE ? 'Swipe right to unwrap →' : 'Click & drag right to unwrap →',
    zipTagDown: COARSE ? 'SWIPE' : 'DRAG',
    zipTagSide: COARSE ? 'SWIPE' : 'DRAG',
    keepZip: 'Keep going…',
    letGo: 'Let go to open',
    done: 'Welcome to Istanbul Express',
    skip: 'Skip',
    labels: ['120g chicken döner', 'Crispy fries', 'House garlic sauce', 'Tangy pickles', 'Melting gouda & mozzarella', 'Creamy spicy sauce']
  };

  /* ------------------------------------------------------------------ sabitler (cm, tuval 24,5 x 9) */
  var WC = 24.5, HC = 9.0, HX = WC / 2, HY = HC / 2;
  var GW = 98, GH = 36, CELL = 0.25;
  var TILT_K = 0.012;
  var FILL_AT = 0.70;          /* bu orandan sonra kalan lavaş kendiliğinden açılır */
  var DONE_HOLD = 1.05;        /* açıldıktan sonra etiketlerin göründüğü süre (sn) */
  var EXIT_T = 0.70;
  var IDLE_TEASE = 1.1, IDLE_AUTO = 7.0;
  /* SCENE-START — görsele bağlı ayarlar (cm). foto_al.py gerçek fotoğraf gelince bu bloğu yeniden yazar. */
  var SCENE = {
    photo: 1,                          /* 1: gerçek fotoğraf (ışık fotoğrafın kendisinde), 0: kodla üretilmiş çizim */
    win: [4.09, 22.85, 0.51, 8.49],
    cnt: [4.89, 22.05, 1.16, 7.84],
    body: [12.24, 4.49, 9.90, 3.35],
    hot: [13.47, 4.50, 8.48, 2.79],
    face: [3.24, 4.49, 1.30, 2.30],
    center: [12.24, 4.49],
    size: [21.21, 7.89],
    tease: [9.84, 4.50],
    /* etiket: [x, y, taraf, metin sırası] — iç görseldeki malzemenin yeri */
    anchors: [[13.45, 3.45, -1, 0], [6.75, 5.55, 1, 1], [6.50, 1.90, -1, 2], [16.90, 4.70, 1, 3], [12.25, 5.70, 1, 4], [18.62, 3.70, -1, 5]]
  };
  /* SCENE-END */
  var ANCHORS = SCENE.anchors, TEASE = SCENE.tease, PH = SCENE.photo ? '1.' : '0.';
  /* Etkileşim: true = açık uçtan katlı uca sürükleyince fermuar gibi açılır; false = basılı tutunca ısıyla açılır. */
  var ZIP = true;
  var ZX0 = SCENE.cnt[0] - 0.6, ZX1 = SCENE.cnt[1] + 0.3, ZYC = SCENE.body[1];   /* fermuar gövdenin ortasından iner */
  var ZIP_SLOPE = 0.8, ZIP_GAIN = 0.35;        /* V açıklığının eğimi ve kenar yumuşaklığı */
  /* Fermuar yalnız kullanıcının sürüklemesiyle iner (kendi kendine açılmaz). Parmak kadar yol alır;        */
  /* ZIP_RELEASE oranını geçtikten sonra bırakılırsa kalanı kendisi açılır, daha önce bırakılırsa yerinde kalır. */
  /* Sona kadar çekilirse bırakmadan da tamamı açılır; ana sayfaya geçiş her durumda bırakmayı bekler.          */
  var ZIP_RELEASE = 0.80, ZIP_DRAG = 1.15;
  function v2(a, b) { return 'vec2(' + a.toFixed(3) + ',' + b.toFixed(3) + ')'; }

  /* ------------------------------------------------------------------ stil + iskelet */
  var css = '' +
    '#ieIntro{position:fixed;inset:0;z-index:2147483000;background:#170806;color:#fff;overflow:hidden;visibility:visible;' +
    'touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;' +
    'cursor:grab;font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;opacity:1;transition:opacity .6s ease;outline:none}' +
    '#ieIntro[lang=th]{font-family:"Noto Sans Thai","Plus Jakarta Sans","Leelawadee UI",Thonburi,sans-serif}' +
    '#ieIntro.iei-down{cursor:grabbing}' +
    '#ieIntro.iei-out{opacity:0;pointer-events:none}' +
    '#ieIntro.iei-fast{transition-duration:.28s}' +
    '#ieIntro canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .7s ease}' +
    '#ieIntro.iei-on canvas{opacity:1}' +
    '.iei-load{position:absolute;left:50%;top:46%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid rgba(255,255,255,.16);' +
    'border-top-color:#FACC15;animation:ieiSpin .9s linear infinite;pointer-events:none;transition:opacity .3s ease}' +
    '#ieIntro.iei-on .iei-load{opacity:0;animation:none}' +
    '@keyframes ieiSpin{to{transform:rotate(360deg)}}' +
    '.iei-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;gap:12px;' +
    'padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 0;pointer-events:none}' +
    '.iei-logo{height:26px;width:auto;max-width:60vw;filter:drop-shadow(0 2px 8px rgba(0,0,0,.55))}' +
    '.iei-skip{pointer-events:auto;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,255,255,.3);' +
    'background:rgba(23,8,6,.6);color:#fff;font:700 13px/1 inherit;letter-spacing:.04em;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
    '.iei-skip:hover{background:rgba(214,40,40,.85);border-color:transparent}' +
    '.iei-skip:focus-visible{outline:3px solid #FACC15;outline-offset:2px}' +
    '.iei-bottom{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;' +
    'padding:0 18px calc(env(safe-area-inset-bottom,0px) + 28px);pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .6s ease .25s,transform .6s ease .25s}' +
    '#ieIntro.iei-on .iei-bottom{opacity:1;transform:none}' +
    '.iei-sub{font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#FACC15}' +
    '.iei-title{font-family:"Oswald","Segoe UI Black","Arial Black",sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.05em;' +
    'font-size:clamp(22px,4.5vw,40px);line-height:1.05;text-shadow:0 2px 0 rgba(74,6,4,.92),0 8px 24px rgba(0,0,0,.5)}' +
    '#ieIntro[lang=th] .iei-title{font-family:"Kanit","Oswald","Leelawadee UI",sans-serif;letter-spacing:0;line-height:1.25}' +
    '#ieIntro[lang=th] .iei-sub{letter-spacing:.02em}' +
    '.iei-hint{display:inline-flex;align-items:center;gap:10px;margin-top:6px;padding:7px 18px 7px 9px;border-radius:999px;' +
    'background:rgba(23,8,6,.86);border:1.5px solid rgba(250,204,21,.85);box-shadow:0 8px 24px rgba(0,0,0,.55);' +
    'font-weight:800;font-size:14px;letter-spacing:.02em;line-height:1.2;color:#FFFBEB;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
    '.iei-ring{position:relative;width:36px;height:36px;flex:none}' +
    '.iei-ring svg{display:block;width:100%;height:100%;transform:rotate(-90deg)}' +
    '.iei-ring circle{fill:none;stroke-width:4}' +
    '.iei-ring .b{stroke:rgba(255,255,255,.22)}' +
    '.iei-ring .f{stroke:#FACC15;stroke-linecap:round}' +
    '.iei-ring i{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#FACC15;' +
    'box-shadow:0 0 0 4px rgba(250,204,21,.25);animation:ieiTap 1.5s ease-in-out infinite}' +
    '#ieIntro.iei-down .iei-ring i,#ieIntro.iei-done .iei-ring i{animation:none;background:#FACC15;box-shadow:0 0 14px 3px rgba(250,204,21,.7)}' +
    '@keyframes ieiTap{0%,100%{transform:scale(1)}45%{transform:scale(.62)}}' +
    '.iei-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}' +
    '.iei-lines line{stroke:rgba(250,204,21,.9);stroke-width:1.5;opacity:0;transition:opacity .3s ease}' +
    '.iei-lines circle{fill:#FACC15;stroke:rgba(23,8,6,.7);stroke-width:1.5;opacity:0;transition:opacity .3s ease}' +
    '.iei-lines .on{opacity:1}' +
    '.iei-lab{position:absolute;left:0;top:0;padding:7px 11px;border-radius:999px;background:rgba(23,8,6,.78);border:1px solid rgba(250,204,21,.6);' +
    'font-weight:800;font-size:12px;line-height:1.15;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .3s ease;' +
    '-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);will-change:transform}' +
    '.iei-lab.on{opacity:1}' +
    '.iei-zip{position:absolute;left:0;top:0;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:rgba(23,8,6,.78);' +
    'border:2px solid #FACC15;box-shadow:0 0 20px 5px rgba(250,204,21,.48);display:flex;align-items:center;justify-content:center;' +
    'pointer-events:none;opacity:0;transition:opacity .3s ease;will-change:transform}' +
    '.iei-zip.on{opacity:1}' +
    '.iei-zip svg{width:24px;height:24px;animation:ieiNudge 1.1s ease-in-out infinite}' +
    '.iei-zip-tag{position:absolute;left:0;top:0;padding:4px 10px;border-radius:999px;background:#FACC15;color:#170806;' +
    'font-weight:900;font-size:11px;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.45);' +
    'pointer-events:none;opacity:0;transition:opacity .25s ease;will-change:transform}' +
    '.iei-zip-tag.on{opacity:1}' +
    '#ieIntro.iei-down .iei-zip-tag{opacity:0}' +
    '#ieIntro.iei-down .iei-zip svg{animation:none}' +
    '@keyframes ieiNudge{0%,100%{transform:translateY(-4px)}50%{transform:translateY(5px)}}' +
    '.iei-pulse{position:absolute;left:0;top:0;width:76px;height:76px;margin:-38px 0 0 -38px;pointer-events:none;opacity:0;transition:opacity .4s ease}' +
    '.iei-pulse.on{opacity:1}' +
    '.iei-pulse:before,.iei-pulse:after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(255,255,255,.9);animation:ieiPulse 1.7s ease-out infinite}' +
    '.iei-pulse:after{animation-delay:.85s}' +
    '@keyframes ieiPulse{0%{transform:scale(.35);opacity:.95}100%{transform:scale(1.15);opacity:0}}' +
    '@media (max-height:560px){.iei-bottom{padding-bottom:14px;gap:4px}.iei-title{font-size:20px}.iei-sub{display:none}.iei-hint{margin-top:2px;font-size:12.5px;padding:5px 14px 5px 8px}.iei-ring{width:30px;height:30px}}';

  var styleEl = D.createElement('style');
  styleEl.textContent = css;
  D.head.appendChild(styleEl);

  var root = D.createElement('div');
  root.id = 'ieIntro';
  root.setAttribute('data-no-i18n', '');
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', T.aria);
  root.setAttribute('tabindex', '-1');
  root.setAttribute('lang', LNG);
  root.innerHTML =
    '<canvas aria-hidden="true"></canvas><div class="iei-load" aria-hidden="true"></div>' +
    '<svg class="iei-lines" aria-hidden="true"></svg>' +
    '<div class="iei-pulse" aria-hidden="true"></div>' +
    '<div class="iei-zip" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 6l7 7 7-7M5 12l7 7 7-7" fill="none" stroke="#FACC15" ' +
    'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
    '<div class="iei-zip-tag" aria-hidden="true"></div>' +
    '<div class="iei-top"><img class="iei-logo" alt="Istanbul Express" src="' + ROOT + 'logos/istanbul_express_tek_satir_1000.png">' +
    '<button type="button" class="iei-skip"></button></div>' +
    '<div class="iei-bottom"><div class="iei-sub"></div><div class="iei-title"></div>' +
    '<div class="iei-hint"><span class="iei-ring"><svg viewBox="0 0 50 50"><circle class="b" cx="25" cy="25" r="21"/>' +
    '<circle class="f" cx="25" cy="25" r="21"/></svg><i></i></span><span class="iei-hint-t" aria-live="polite"></span></div></div>';
  var canvas = root.querySelector('canvas');
  var svg = root.querySelector('.iei-lines');
  var pulseEl = root.querySelector('.iei-pulse');
  var zipEl = root.querySelector('.iei-zip');
  var zipTagEl = root.querySelector('.iei-zip-tag');
  var skipBtn = root.querySelector('.iei-skip');
  var hintEl = root.querySelector('.iei-hint-t');
  var ringF = root.querySelector('.iei-ring .f');
  var RING_LEN = 2 * Math.PI * 21;
  skipBtn.textContent = T.skip + ' ›';
  root.querySelector('.iei-sub').textContent = T.sub;
  root.querySelector('.iei-title').textContent = T.title;
  hintEl.textContent = T.hint;
  ringF.style.strokeDasharray = RING_LEN;
  ringF.style.strokeDashoffset = RING_LEN;

  var SVGNS = 'http://www.w3.org/2000/svg';
  var labels = ANCHORS.map(function (a) {
    var el = D.createElement('div');
    el.className = 'iei-lab';
    el.textContent = T.labels[a[3]];
    root.appendChild(el);
    var ln = D.createElementNS(SVGNS, 'line');
    var dot = D.createElementNS(SVGNS, 'circle');
    dot.setAttribute('r', '4');
    svg.appendChild(ln);
    svg.appendChild(dot);
    return { x: a[0], y: a[1], side: a[2], el: el, ln: ln, dot: dot, on: false, w: 0, h: 0 };
  });

  /* ------------------------------------------------------------------ durum */
  var gl = null, progs = {}, tex = {}, raf = 0, dead = false, started = false;
  var vw = 0, vh = 0, dpr = 1, scBase = 20, sc = 20, phi = 0, cphi = 1, sphi = 0, Cx = 0, Cy = 0;
  var heat = new Float32Array(GW * GH), tmp = new Float32Array(GW * GH), rev = new Float32Array(GW * GH);
  var win = new Uint8Array(GW * GH), cnt = new Uint8Array(GW * GH), bytes = new Uint8Array(GW * GH), cntN = 0;
  (function () {
    for (var j = 0; j < GH; j++) for (var i = 0; i < GW; i++) {
      var x = (i + 0.5) * CELL, y = (j + 0.5) * CELL, k = j * GW + i;
      var wn = SCENE.win, cn = SCENE.cnt;
      if (x > wn[0] && x < wn[1] && y > wn[2] && y < wn[3] && i > 0 && j > 0 && i < GW - 1 && j < GH - 1) win[k] = 1;
      if (x > cn[0] && x < cn[1] && y > cn[2] && y < cn[3]) { cnt[k] = 1; cntN++; }
    }
  })();
  var S = {
    phase: 'load', time: 0, last: 0, inT: 0, down: false, key: false, everDown: false, holdT: 0, hold: 0, prog: 0, ringP: -1,
    px: 0, py: 0, hasPtr: false, follow: 0, lx: -0.5, ly: -0.58, tx: 0, ty: 0, gx: 0, gy: 0, g0: null,
    idle: 0, teaseT: 0, teased: false, auto: false, autoT: 0, fillT: 0, doneT: 0, exitT: 0, flash: 0, labN: 0,
    slow: 0, frames: 0, acc: 0,
    z: ZX0 - 0.6, zt: 0, zfill: 0, land: false, grabX: 0, grabZ: 0, hintK: ''
  };
  function hintText() { return ZIP ? (S.land ? T.hintSide : T.hintDown) : T.hint; }
  if (/[?&]introdebug=1/.test(W.location.search)) {
    /* deneme kancası: sekme arka plandayken kareleri elle ilerletmek için */
    W.__IE_INTRO_DBG = S;
    S.peek = function () { return { Cx: Cx, Cy: Cy, vw: vw, vh: vh, sc: sc, scBase: scBase, phi: phi, dpr: dpr }; };
    S.step = function (n, ms) { for (var i = 0; i < n; i++) frame((S.last || 1000) + ms); return S.phase; };
  }

  /* ------------------------------------------------------------------ çıkış */
  function markSeen() { try { W.localStorage.setItem(SEEN_KEY, String(Date.now())); } catch (_e) { /* yok say */ } }
  function teardown() {
    if (dead) return;
    dead = true;
    W.__IE_INTRO = 0;
    cancelAnimationFrame(raf);
    W.removeEventListener('resize', layout);
    W.removeEventListener('keydown', onKeyDown, true);
    W.removeEventListener('keyup', onKeyUp, true);
    W.removeEventListener('blur', onBlur);
    W.removeEventListener('deviceorientation', onTilt);
    D.removeEventListener('visibilitychange', onVis);
    HTML.classList.remove('ie-intro-on');
    HTML.style.overflow = prevOverflow;
    if (root.parentNode) root.parentNode.removeChild(root);
    if (styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    if (gl) { var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); }
    gl = null;
  }
  function leave(fast) {
    if (S.phase === 'exit' || dead) return;
    S.phase = 'exit';
    S.exitT = 0;
    markSeen();
    HTML.classList.remove('ie-intro-on');     /* arkadaki sayfa görünür olsun; üstünde kararan sahne var */
    if (fast) root.classList.add('iei-fast');
    root.classList.add('iei-out');
    pulseEl.classList.remove('on');
    zipEl.classList.remove('on');
    zipTagEl.classList.remove('on');
    setTimeout(teardown, fast ? 320 : 760);
  }
  function bail() { markSeen(); teardown(); }

  var prevOverflow = HTML.style.overflow;

  /* ------------------------------------------------------------------ yerleşim */
  function layout() {
    if (dead) return;
    vw = W.innerWidth; vh = W.innerHeight;
    if (!vw || !vh) return;                       /* görünüm henüz ölçülmedi: kare döngüsü yeniden dener */
    var mem = navigator.deviceMemory || 8;
    dpr = Math.min(W.devicePixelRatio || 1, mem <= 4 ? 1.5 : 2);
    if (S.slow) {
      /* Yavaş cihaz: yüksek yoğunluklu ekranda %72'ye iner ama bir CSS pikselinin altına düşmez (1x ekranda  */
      /* düşürmek görüntüyü bulanıklaştırıyordu); yalnız çok büyük tuvalde piksel bütçesi uygulanır.          */
      dpr = Math.max(Math.min(1, dpr), dpr * 0.72);
      var pxN = vw * vh * dpr * dpr;
      if (pxN > 3.2e6) dpr *= Math.sqrt(3.2e6 / pxN);
    }
    var cw = Math.max(2, Math.round(vw * dpr)), ch = Math.max(2, Math.round(vh * dpr));
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    var a = vw / vh, t = Math.min(1, Math.max(0, (a - 0.78) / (1.45 - 0.78)));
    t = t * t * (3 - 2 * t);
    phi = (66 + (-11 - 66) * t) * Math.PI / 180;
    cphi = Math.cos(phi); sphi = Math.sin(phi);
    var top = vh < 520 ? 50 : 66, bot = vh < 520 ? 96 : Math.min(190, vh * 0.25);
    var aw = vw * 0.95, ah = Math.max(120, vh - top - bot);
    var SZ = SCENE.size, ox = SCENE.center[0] - HX, oy = SCENE.center[1] - HY;
    var bw = Math.abs(cphi) * SZ[0] + Math.abs(sphi) * SZ[1], bh = Math.abs(sphi) * SZ[0] + Math.abs(cphi) * SZ[1];
    scBase = Math.min(aw / bw, ah / bh, 82);
    Cx = vw / 2 - (cphi * ox - sphi * oy) * scBase;
    Cy = top + ah / 2 - (sphi * ox + cphi * oy) * scBase;
    labels.forEach(function (l) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; });
    S.land = t > 0.5;
    if (zipTagEl) zipTagEl.textContent = S.land ? (T.zipTagSide + ' →') : (T.zipTagDown + ' ↓');
    if (!S.down && !S.key && (S.phase === 'play' || S.phase === 'load')) hintEl.textContent = hintText();
  }
  function toScreen(x, y) {
    var px = x - HX, py = y - HY;
    var tlx = cphi * S.tx + sphi * S.ty, tly = -sphi * S.tx + cphi * S.ty;
    var w = 1 + (tlx * px + tly * py) * TILT_K;
    return [Cx + (cphi * px - sphi * py) * sc / w, Cy + (sphi * px + cphi * py) * sc / w];
  }
  function toSprite(sx, sy) {
    var dx = (sx - Cx) / sc, dy = (sy - Cy) / sc;
    return [cphi * dx + sphi * dy + HX, -sphi * dx + cphi * dy + HY];
  }

  /* ------------------------------------------------------------------ ısı alanı */
  function addHeat(x, y, sig, amt) {
    var r = sig * 3, inv = 1 / (2 * sig * sig);
    var i0 = Math.max(1, Math.floor((x - r) / CELL)), i1 = Math.min(GW - 2, Math.ceil((x + r) / CELL));
    var j0 = Math.max(1, Math.floor((y - r) / CELL)), j1 = Math.min(GH - 2, Math.ceil((y + r) / CELL));
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
      var k = j * GW + i;
      if (!win[k]) continue;
      var dx = (i + 0.5) * CELL - x, dy = (j + 0.5) * CELL - y;
      heat[k] += amt * Math.exp(-(dx * dx + dy * dy) * inv);
    }
  }
  function stepHeat(dt, fill) {
    var kd = 1 - Math.exp(-dt * 5.0), dec = Math.exp(-dt * 0.5), n = 0, add = fill ? dt * 2.6 : 0;
    for (var j = 1; j < GH - 1; j++) for (var i = 1; i < GW - 1; i++) {
      var k = j * GW + i;
      if (!win[k]) { tmp[k] = 0; continue; }
      var h = heat[k];
      var avg = (heat[k - 1] + heat[k + 1] + heat[k - GW] + heat[k + GW]) * 0.25;
      h = (h + kd * (avg - h)) * dec + add;
      if (h > 1.6) h = 1.6;
      tmp[k] = h;
      var r = rev[k];
      if (h > r) { r = h > 1 ? 1 : h; rev[k] = r; }
      bytes[k] = (r * 255) | 0;
      if (cnt[k] && r >= 0.52) n++;
    }
    var sw = heat; heat = tmp; tmp = sw;
    S.prog = n / cntN;
  }
  /* Fermuar: açıklık, tutamağın (z) gerisinde V biçiminde genişler. */
  function stepZip(dt, target, speed) {
    if (target > S.z) S.z = Math.min(target, S.z + speed * dt);
    var z = S.z + S.zt, fill = S.zfill * 1.3, x0 = SCENE.win[0] - 1.4;
    for (var j = 0; j < GH; j++) for (var i = 0; i < GW; i++) {
      var k = j * GW + i, x = (i + 0.5) * CELL;
      var v = 0.5 + ZIP_GAIN * ((z - x) * ZIP_SLOPE - Math.abs((j + 0.5) * CELL - ZYC));
      v = v < 0 ? 0 : v > 1 ? 1 : v;
      /* Açık uç iki görselde aynı: orada geçiş yumuşak başlar (düz dikiş çizgisi olmasın); bitince her yer iç görsele döner. */
      var rl = (x - x0) / 1.2;
      rl = rl < 0 ? 0 : rl > 1 ? 1 : rl;
      v = v * rl * rl * (3 - 2 * rl) + fill;
      if (v > 1) v = 1;
      rev[k] = v;
      bytes[k] = (v * 255) | 0;
    }
    S.prog = Math.max(0, Math.min(1, (S.z - ZX0) / (ZX1 - 0.6 - ZX0)));
  }
  function revAt(x, y) {
    var i = Math.min(GW - 1, Math.max(0, Math.floor(x / CELL))), j = Math.min(GH - 1, Math.max(0, Math.floor(y / CELL)));
    return rev[j * GW + i];
  }

  /* ------------------------------------------------------------------ gölgelendiriciler */
  var VS_FULL = '#version 300 es\nlayout(location=0) in vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}';
  var FS_BG = '#version 300 es\nprecision highp float;' +
    'uniform vec2 uRes;uniform mat3 uInv;uniform sampler2D uA;uniform sampler2D uNoise;' +
    'uniform vec3 uLs;uniform vec2 uLxy;uniform float uTime,uProg,uHold,uIn;out vec4 o;' +
    'void main(){' +
    'vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);' +
    'vec2 q=(p-0.5*uRes)/min(uRes.x,uRes.y);' +
    'vec2 uv=(uInv*vec3(p,1.)).xy;' +
    'vec2 cm=(uv-0.5)*vec2(24.5,9.0);' +
    'float n1=texture(uNoise,cm*vec2(0.035,0.42)).r;' +
    'float n2=texture(uNoise,cm*0.11+0.31).r;' +
    'const float PH=' + PH + ';' +
    'vec3 col=vec3(0.020,0.0085,0.006)*(0.75+0.5*n2)+vec3(0.012,0.006,0.004)*(n1-0.5);' +
    'col=mix(col,vec3(0.0016,0.0008,0.0006),PH);' +                        /* fotoğraf siyah fonda çekilir: zemin de siyah */
    'vec2 d=abs(cm-' + v2(SCENE.body[0] - HX, SCENE.body[1] - HY) + ')-' + v2(SCENE.body[2], SCENE.body[3]) + ';' +
    'float dist=length(max(d,0.))+min(max(d.x,d.y),0.);' +
    'float glow=exp(-max(dist,0.)*0.42);' +
    'float pulse=0.92+0.08*sin(uTime*5.+n2*9.);' +
    'col+=vec3(0.42,0.105,0.022)*glow*(0.16+0.34*uHold+0.22*uProg)*pulse*uIn;' +
    'float sh=max(0.,1.-length(q-uLxy*0.55)*1.4);' +
    'col+=vec3(0.05,0.035,0.028)*sh*sh*sh*(0.6+0.8*n1)*(1.-PH);' +
    'vec2 off=-uLs.xy*vec2(0.55/24.5,0.55/9.0);' +
    'float s1=textureLod(uA,uv+off,4.6).r;' +
    'float s2=textureLod(uA,uv+off*1.8,6.2).r;' +
    'col*=1.-(0.80*s1+0.38*s2*(1.-s1))*uIn*(1.-PH);' +
    'col*=1.-0.62*smoothstep(0.25,1.05,length(q));' +
    'o=vec4(pow(max(col,0.),vec3(1./2.2)),1.);}';

  var VS_SPR = '#version 300 es\nlayout(location=0) in vec2 aPos;' +
    'uniform vec2 uRes;uniform vec2 uC;uniform float uS;uniform vec2 uRot;uniform vec2 uTilt;out vec2 vUv;' +
    'void main(){' +
    'vec2 p=aPos*vec2(12.25,4.5);' +
    'vUv=aPos*0.5+0.5;' +
    'float w=1.+dot(uTilt,p)*' + TILT_K.toFixed(4) + ';' +
    'vec2 r=vec2(uRot.x*p.x-uRot.y*p.y,uRot.y*p.x+uRot.x*p.y)*uS;' +
    'vec2 cN=vec2(uC.x/uRes.x*2.-1.,1.-uC.y/uRes.y*2.);' +
    'vec2 rN=vec2(r.x/uRes.x*2.,-r.y/uRes.y*2.);' +
    'gl_Position=vec4(cN*w+rN,0.,w);}';
  var FS_SPR = '#version 300 es\nprecision highp float;' +
    'in vec2 vUv;uniform sampler2D uOutC;uniform sampler2D uOutN;uniform sampler2D uInC;uniform sampler2D uInN;' +
    'uniform sampler2D uHeat;uniform sampler2D uNoise;uniform sampler2D uA;uniform vec3 uLs;uniform vec2 uTilt;' +
    'uniform float uTime,uIn,uFlash,uProg;out vec4 o;' +
    'vec3 nrm(vec3 t){vec2 xy=t.xy*2.-1.;return normalize(vec3(xy,sqrt(max(1.-dot(xy,xy),0.03))));}' +
    'void main(){' +
    'vec2 uv=vUv;' +
    'float heat=texture(uHeat,uv).r;' +
    'float nz=texture(uNoise,uv*vec2(5.4,2.0)).r;' +
    'float nz2=texture(uNoise,uv*vec2(21.,7.7)+0.37).r;' +
    'float e=heat+(nz-0.5)*0.30+(nz2-0.5)*0.09;' +
    'float rev=smoothstep(0.500,0.535,e);' +
    'vec3 oc=texture(uOutC,uv).rgb;vec3 on=texture(uOutN,uv).rgb;' +
    'vec2 uvi=uv+uTilt*vec2(0.0022,0.0060);' +
    'vec3 ic=texture(uInC,uvi).rgb;vec3 inn=texture(uInN,uvi).rgb;' +
    'float dif=smoothstep(0.03,0.14,distance(oc,ic));' +   /* yalnız iki katmanın farklı olduğu yerde kenar efekti */
    'vec3 alb=mix(oc,ic,rev);vec3 nt=mix(on,inn,rev);' +
    'vec2 aa=texture(uA,uv).rg;float a=mix(aa.r,aa.g,rev);' +             /* a.png: R dış görselin sınırı, G iç görselin */
    'float band=smoothstep(0.36,0.50,e)*(1.-rev)*dif;' +
    'float lip=smoothstep(0.455,0.500,e)*(1.-rev)*dif;' +
    'float ins=rev*(1.-smoothstep(0.535,0.70,e))*dif;' +
    'alb=mix(alb,vec3(0.96,0.83,0.62),lip*0.75);' +
    'alb=pow(alb,vec3(2.2));' +
    'vec3 N=nrm(nt);float gl=nt.b;' +
    'vec3 L=normalize(uLs);vec3 H=normalize(L+vec3(0.,0.,1.));' +
    'float ndl=clamp((dot(N,L)+0.18)/1.18,0.,1.);' +
    'float ndh=clamp(dot(N,H),0.,1.);' +
    'float sp=pow(ndh,10.+150.*gl*gl)*(0.03+1.6*pow(gl,1.6));' +
    'vec3 amb=vec3(0.30,0.25,0.22)*(0.70+0.30*N.z);' +
    'vec3 c=alb*(amb+ndl*vec3(1.75,1.52,1.26))+sp*vec3(1.,0.94,0.84);' +
    'c+=pow(clamp(1.-N.z,0.,1.),2.5)*vec3(0.10,0.05,0.02);' +
    'const float PH=' + PH + ';' +
    'float nd0=clamp((L.z+0.18)/1.18,0.,1.);' +
    'vec3 cp=alb*(1.+0.30*(ndl-nd0))+sp*0.12*vec3(1.,0.94,0.84);' +
    'c=mix(c,cp,PH);' +
    'float fl=texture(uNoise,uv*vec2(9.,3.3)+vec2(uTime*0.11,-uTime*0.07)).r;' +
    'c*=1.-0.62*ins;' +                                                   /* lavaş kenarının içe düşen gölgesi */
    'c*=1.-0.45*smoothstep(0.488,0.500,e)*(1.-rev)*dif;' +                 /* kenarda ince kızarmış çizgi */
    'c+=vec3(1.0,0.36,0.07)*band*band*(0.55+0.45*fl)*0.95;' +              /* ısınan lavaşın kor ışıltısı */
    'c+=alb*vec3(0.20,0.07,0.02)*rev*dif*(0.55+0.45*fl);' +                /* içerinin sıcaklığı */
    'c+=sp*vec3(1.,0.9,0.75)*rev*dif*smoothstep(0.62,0.9,fl)*0.9;' +       /* cızırdayan yağ pırıltısı */
    'c+=vec3(1.0,0.72,0.36)*uFlash*(0.12+0.26*rev*dif);' +
    'c=mix(c/(1.+0.42*c)*1.42,c,PH);' +
    'c=pow(clamp(c,0.,1.),vec3(1./2.2));' +
    'a*=uIn;o=vec4(c*a,a);}';

  var FS_STEAM = '#version 300 es\nprecision highp float;' +
    'uniform vec2 uRes;uniform mat3 uInv;uniform sampler2D uHeat;uniform sampler2D uNoise;' +
    'uniform float uTime,uProg,uHold,uIn;out vec4 o;' +
    'float src(vec2 p){' +
    'vec2 uv=(uInv*vec3(p,1.)).xy;' +
    'vec2 cm=(uv-0.5)*vec2(24.5,9.0);' +
    'vec2 d=abs(cm-' + v2(SCENE.hot[0] - HX, SCENE.hot[1] - HY) + ')-' + v2(SCENE.hot[2], SCENE.hot[3]) + ';' +
    'float body=1.-smoothstep(-0.2,1.6,length(max(d,0.))+min(max(d.x,d.y),0.));' +    /* yumuşak kenarlı kaynak: basamak izi olmasın */
    'float h=smoothstep(0.45,0.85,texture(uHeat,clamp(uv,0.,1.)).r)*body;' +
    'vec2 f=(cm-' + v2(SCENE.face[0] - HX, SCENE.face[1] - HY) + ')/' + v2(SCENE.face[2], SCENE.face[3]) + ';' +
    'float pt=0.55+0.45*sin(cm.x*0.9+uTime*0.23)*sin(cm.x*0.37-uTime*0.11+1.7);' +     /* gövde boyunca birkaç ayrı duman kolu (düz perde olmasın) */
    'return h+0.65*exp(-dot(f,f))+0.80*pt*body*(1.-h);}' +                             /* kapalıyken de tüter: presten yeni çıkmış lavaş */
    'void main(){' +
    'vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);' +
    'float R=uRes.y;vec2 s=p/R;float t=uTime;' +
    'float n1=texture(uNoise,s*vec2(1.5,0.8)+vec2(0.03*sin(t*0.31),t*0.085)).r;' +
    'float n2=texture(uNoise,s*vec2(3.3,1.9)+vec2(n1*0.25,t*0.16)).r;' +
    'float n3=texture(uNoise,s*vec2(6.5,4.0)+vec2(-n2*0.2,t*0.27)).r;' +
    'float jit=texture(uNoise,s*vec2(37.,29.)+t*0.9).r;' +
    'float acc=0.;float sway=(n1-0.5)*0.12*R;' +
    'for(int k=0;k<7;k++){float fk=float(k)+jit;' +                                   /* buhar kaynağın üstünde değil, yukarısında yoğunlaşır */
    'acc+=src(p+vec2(sway*fk/6.,fk*0.040*R))*(1.-fk/8.)*smoothstep(0.,2.4,fk);}' +
    'acc/=2.5;' +
    'float wisp=smoothstep(0.30,0.80,n1*0.55+n2*0.40+n3*0.22-0.08);' +
    'float a=clamp(acc*wisp*(0.46+0.12*uProg+0.14*uHold)*uIn,0.,0.46);' +
    'vec2 cq=((uInv*vec3(p,1.)).xy-0.5)*vec2(24.5,9.0);' +
    'vec2 dq=abs(cq-' + v2(SCENE.body[0] - HX, SCENE.body[1] - HY) + ')-' + v2(SCENE.body[2], SCENE.body[3]) + ';' +
    'float onb=1.-smoothstep(-0.6,0.8,length(max(dq,0.))+min(max(dq.x,dq.y),0.));' +
    'a*=mix(1.,0.55*(1.-0.6*onb),' + PH + ');' +                              /* fotoğrafta yemek net kalsın */
    'o=vec4(vec3(1.,0.965,0.91)*a,a);}';

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader');
    return sh;
  }
  function program(vs, fs, names) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    var u = {};
    names.forEach(function (n) { u[n] = gl.getUniformLocation(p, n); });
    return { p: p, u: u };
  }
  function imageTex(img) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function noiseTex(n) {
    var f = new Float32Array(n * n), amp = 1, tot = 0, g, o, x, y;
    for (o = 0, g = 8; o < 4; o++, g *= 2, amp *= 0.5) {
      var lat = new Float32Array(g * g);
      for (x = 0; x < g * g; x++) lat[x] = Math.random();
      for (y = 0; y < n; y++) {
        var fy = y / n * g, y0 = Math.floor(fy), ty = fy - y0, y1 = (y0 + 1) % g;
        ty = ty * ty * (3 - 2 * ty);
        for (x = 0; x < n; x++) {
          var fx = x / n * g, x0 = Math.floor(fx), tx = fx - x0, x1 = (x0 + 1) % g;
          tx = tx * tx * (3 - 2 * tx);
          var a = lat[y0 * g + x0], b = lat[y0 * g + x1], c = lat[y1 * g + x0], d = lat[y1 * g + x1];
          f[y * n + x] += amp * ((a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty);
        }
      }
      tot += amp;
    }
    var out = new Uint8Array(n * n);
    for (x = 0; x < n * n; x++) out[x] = Math.max(0, Math.min(255, ((f[x] / tot - 0.5) * 1.9 + 0.5) * 255)) | 0;
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, out);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    return t;
  }

  var vaoFull, vaoQuad;
  function initGL(imgs) {
    gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('webgl2');
    canvas.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); bail(); });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    progs.bg = program(VS_FULL, FS_BG, ['uRes', 'uInv', 'uA', 'uNoise', 'uLs', 'uLxy', 'uTime', 'uProg', 'uHold', 'uIn']);
    progs.spr = program(VS_SPR, FS_SPR, ['uRes', 'uC', 'uS', 'uRot', 'uTilt', 'uOutC', 'uOutN', 'uInC', 'uInN', 'uHeat', 'uNoise', 'uA', 'uLs', 'uTime', 'uIn', 'uFlash', 'uProg']);
    progs.st = program(VS_FULL, FS_STEAM, ['uRes', 'uInv', 'uHeat', 'uNoise', 'uTime', 'uProg', 'uHold', 'uIn']);
    function vao(data) {
      var v = gl.createVertexArray();
      gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      return v;
    }
    vaoFull = vao([-1, -1, 3, -1, -1, 3]);
    vaoQuad = vao([-1, -1, 1, -1, -1, 1, 1, 1]);
    tex.outC = imageTex(imgs[0]); tex.outN = imageTex(imgs[1]); tex.inC = imageTex(imgs[2]); tex.inN = imageTex(imgs[3]);
    tex.alpha = imageTex(imgs[4]);
    tex.noise = noiseTex(256);
    tex.heat = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex.heat);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, GW, GH, 0, gl.RED, gl.UNSIGNED_BYTE, bytes);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var order = ['outC', 'outN', 'inC', 'inN', 'heat', 'noise', 'alpha'];
    order.forEach(function (k, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); });
    [progs.bg, progs.spr, progs.st].forEach(function (pr) {
      gl.useProgram(pr.p);
      if (pr.u.uOutC) gl.uniform1i(pr.u.uOutC, 0);
      if (pr.u.uOutN) gl.uniform1i(pr.u.uOutN, 1);
      if (pr.u.uInC) gl.uniform1i(pr.u.uInC, 2);
      if (pr.u.uInN) gl.uniform1i(pr.u.uInN, 3);
      if (pr.u.uHeat) gl.uniform1i(pr.u.uHeat, 4);
      if (pr.u.uNoise) gl.uniform1i(pr.u.uNoise, 5);
      if (pr.u.uA) gl.uniform1i(pr.u.uA, 6);
    });
    gl.disable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /* ------------------------------------------------------------------ girdi */
  function setPtr(ev) { S.px = ev.clientX; S.py = ev.clientY; S.hasPtr = true; }
  function press() {
    if (S.phase !== 'play') return;
    S.everDown = true;
    S.auto = false;
    root.classList.add('iei-down');
    pulseEl.classList.remove('on');
    hintEl.textContent = ZIP ? T.keepZip : T.keep;
    if (ZIP && S.zt > 0) { S.z += S.zt; S.zt = 0; }      /* boştaki küçük açıklık tutamağa devredilir: sıçrama olmaz */
  }
  function release() {
    S.holdT = 0;
    root.classList.remove('iei-down');
    if (ZIP && S.phase === 'play' && S.prog >= ZIP_RELEASE) { S.phase = 'fill'; S.fillT = 0; return; }
    if (S.phase === 'play') { hintEl.textContent = hintText(); S.hintK = ''; }
  }
  root.addEventListener('pointerdown', function (ev) {
    if (ev.target === skipBtn || (ev.button && ev.button !== 0)) return;
    ev.preventDefault();
    setPtr(ev);
    S.down = true;
    try { root.setPointerCapture(ev.pointerId); } catch (_e) { /* yok say */ }
    press();
    S.grabX = toSprite(S.px, S.py)[0];
    S.grabZ = S.z;
  });
  root.addEventListener('pointermove', function (ev) { setPtr(ev); });
  function up() { if (S.down) { S.down = false; if (!S.key) release(); } }
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);
  root.addEventListener('lostpointercapture', up);
  root.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  root.addEventListener('touchmove', function (ev) { ev.preventDefault(); }, { passive: false });
  skipBtn.addEventListener('click', function () { leave(true); });
  function onKeyDown(ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); leave(true); return; }
    if ((ev.key === ' ' || ev.key === 'Enter') && D.activeElement !== skipBtn) {
      ev.preventDefault();
      if (!S.key) { S.key = true; S.hasPtr = false; press(); }
    }
  }
  function onKeyUp(ev) {
    if (ev.key === ' ' || ev.key === 'Enter') { if (S.key) { S.key = false; if (!S.down) release(); } }
  }
  function onTilt(ev) {
    if (ev.gamma == null || ev.beta == null) return;
    if (!S.g0) S.g0 = [ev.gamma, ev.beta];
    S.gx = Math.max(-1, Math.min(1, (ev.gamma - S.g0[0]) / 28));
    S.gy = Math.max(-1, Math.min(1, (ev.beta - S.g0[1]) / 28));
  }
  /* Pencere odağı kaybederse tuş/parmak bırakılmış sayılır: "basılı" durumu takılı kalıp çıkışı kilitlemesin. */
  function onBlur() { if (S.key) { S.key = false; if (!S.down) release(); } up(); }
  function onVis() {
    if (D.hidden) cancelAnimationFrame(raf);
    else if (started && !dead) { S.last = 0; raf = requestAnimationFrame(frame); }
  }

  /* ------------------------------------------------------------------ etiketler */
  function showLabel(l) {
    if (l.on) return;
    l.on = true;
    S.labN++;
    l.el.classList.add('on'); l.ln.classList.add('on'); l.dot.classList.add('on');
    if (S.everDown && navigator.vibrate) { try { navigator.vibrate(8); } catch (_e) { /* yok say */ } }
  }
  function placeLabels() {
    var nx = -sphi, ny = cphi;                    /* gövde eksenine dik birim yön (ekranda) */
    for (var i = 0; i < labels.length; i++) {
      var l = labels[i];
      if (!l.on) continue;
      var a = toScreen(l.x, l.y);
      var reach = (SCENE.body[3] + 0.55 - l.side * (l.y - SCENE.body[1])) * sc + 20;
      var px = a[0] + nx * l.side * reach, py = a[1] + ny * l.side * reach;
      var lx = px - l.w / 2 + nx * l.side * l.w * 0.42, ly = py - l.h / 2 + ny * l.side * l.h * 0.6;
      lx = Math.max(8, Math.min(vw - l.w - 8, lx));
      ly = Math.max(58, Math.min(vh - l.h - 8, ly));
      l.el.style.transform = 'translate(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px)';
      var ex = Math.max(lx + 10, Math.min(lx + l.w - 10, a[0])), ey = (ly + l.h / 2 > a[1]) ? ly : ly + l.h;
      l.ln.setAttribute('x1', a[0].toFixed(1)); l.ln.setAttribute('y1', a[1].toFixed(1));
      l.ln.setAttribute('x2', ex.toFixed(1)); l.ln.setAttribute('y2', ey.toFixed(1));
      l.dot.setAttribute('cx', a[0].toFixed(1)); l.dot.setAttribute('cy', a[1].toFixed(1));
    }
  }

  /* ------------------------------------------------------------------ kare */
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function finishReveal() {
    S.phase = 'done';
    S.doneT = 0;
    S.flash = 1;
    root.classList.add('iei-done');
    root.classList.remove('iei-down');
    zipEl.classList.remove('on');
    hintEl.textContent = T.done;
    if (S.everDown && navigator.vibrate) { try { navigator.vibrate([14, 40, 22]); } catch (_e) { /* yok say */ } }
  }
  function frame(now) {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    if (W.innerWidth !== vw || W.innerHeight !== vh) layout();
    if (!vw || !vh) return;
    /* rdt: gerçekten geçen süre (zamanlayıcılar, fermuarın yolu); dt: yumuşatma adımı (en çok 50 ms).   */
    /* Kare hızı düşse de giriş gerçek saatle ilerler; uzun duraklamada tek adım yarım saniyeyi geçmez. */
    var rdt = S.last ? Math.max(0, Math.min(0.5, (now - S.last) / 1000)) : 0.016;
    var dt = Math.min(0.05, rdt);
    S.last = now;
    S.time += dt;
    S.inT += rdt;
    var kin = ease(S.inT / 0.9);

    /* kare süresi yüksekse çözünürlüğü bir kez düşür */
    /* Sayfa yüklenirken (ilk 1,2 sn), sekme arkadayken ve tek tük takılmalarda ölçülmez: bunlar cihazın   */
    /* hızını göstermez. 90 karenin çoğu 25 kare/sn'nin altındaysa cihaz yavaş sayılır.                    */
    if (!S.slow && S.frames < 90 && S.inT > 1.2 && !D.hidden && rdt < 0.25) {
      S.frames++;
      if (rdt > 0.040) S.acc++;
      if (S.frames === 90 && S.acc > 54) { S.slow = 1; layout(); }
    }

    var holding = (S.down || S.key) && S.phase === 'play';
    if (ZIP) {
      if (S.phase === 'play') {
        var target = S.z;
        if (holding) {
          S.holdT += rdt;
          S.idle = 0;
          if (S.key) target = S.z + 13 * rdt;                            /* klavye: Boşluk/Enter basılıyken iner */
          else if (S.hasPtr && S.down) target = Math.min(ZX1 + 0.5, S.grabZ + (toSprite(S.px, S.py)[0] - S.grabX) * ZIP_DRAG);
          var hk = S.prog >= ZIP_RELEASE ? 'go' : 'keep';
          if (hk !== S.hintK) { S.hintK = hk; hintEl.textContent = hk === 'go' ? T.letGo : T.keepZip; }
        } else {
          S.idle += rdt;
          if (!S.everDown && S.idle > IDLE_TEASE) {
            if (!S.teased) { S.teased = true; pulseEl.classList.add('on'); }
            var kt = Math.min(1, (S.idle - IDLE_TEASE) / 0.6);
            S.zt = kt * (1.0 + 0.3 * Math.sin((S.idle - IDLE_TEASE) * 2.4));   /* tutamağın altında küçük bir aralık: "çek beni" */
          } else if (S.everDown && S.idle > 1.5 && !pulseEl.classList.contains('on')) {
            pulseEl.classList.add('on');                                   /* yarıda bırakıldıysa tutamak yeniden çağırır */
          }
        }
        stepZip(rdt, target, 60);
        /* Fermuar sona varınca kalan uç da açılır (basılıyken de): V açıklığı uçtaki patatesi ve turşuyu örtülü   */
        /* bırakıyordu, etiketleri çıkmıyordu. Ana sayfaya geçiş yine yalnız bırakınca olur ('done' basılıyken bekler). */
        if (S.z >= ZX1 - 0.6) { S.phase = 'fill'; S.fillT = 0; }
      } else if (S.phase === 'fill') {
        S.fillT += rdt;
        S.zfill = Math.min(1, S.fillT / 0.4);
        stepZip(rdt, ZX1 + 6, 40);
        if (S.zfill >= 1) finishReveal();
      } else if (S.phase === 'done') {
        S.doneT += rdt;
        stepZip(rdt, S.z, 0);
        if (S.doneT > DONE_HOLD && !S.down && !S.key) leave(false);       /* basılı tutulurken ana sayfaya geçilmez */
      } else if (S.phase === 'exit') {
        S.exitT += rdt;
      }
    } else if (S.phase === 'play') {
      if (holding) {
        S.holdT += dt;
        S.idle = 0;
        var cn = SCENE.cnt;
        var sp = S.hasPtr && S.down ? toSprite(S.px, S.py) : [(cn[0] + cn[1]) / 2, (cn[2] + cn[3]) / 2];
        var bx = Math.max(cn[0] - 0.4, Math.min(cn[1] + 0.4, sp[0])), by = Math.max(cn[2] + 0.2, Math.min(cn[3] - 0.2, sp[1]));
        addHeat(bx, by, 0.85 + S.holdT * 1.6, dt * 3.4);
      } else if (!S.everDown) {
        S.idle += dt;
        if (!S.teased && S.idle > IDLE_TEASE) {
          S.teaseT += dt;
          addHeat(TEASE[0], TEASE[1], 0.62, dt * 2.3);
          if (S.teaseT > 0.42) { S.teased = true; pulseEl.classList.add('on'); }
        }
        if (S.idle > IDLE_AUTO) { S.auto = true; pulseEl.classList.remove('on'); }
      }
      if (S.auto) {
        S.autoT += dt;
        var ca = SCENE.cnt, ax0 = ca[0] + 0.8, ax1 = ca[1] - 0.8;
        addHeat(ax0 + (ax1 - ax0) * ease(S.autoT / 1.5), (ca[2] + ca[3]) / 2 + 0.6 * Math.sin(S.autoT * 5), 2.0, dt * 5.0);
      }
      stepHeat(dt, false);
      if (S.prog >= FILL_AT) { S.phase = 'fill'; S.fillT = 0; }
    } else if (S.phase === 'fill') {
      S.fillT += dt;
      stepHeat(dt, true);
      if (S.prog >= 0.995 || S.fillT > 0.9) finishReveal();
    } else if (S.phase === 'done') {
      S.doneT += dt;
      stepHeat(dt, true);
      if (S.doneT > DONE_HOLD) leave(false);
    } else if (S.phase === 'exit') {
      S.exitT += dt;
    }
    S.hold += ((holding ? 1 : 0) - S.hold) * (1 - Math.exp(-dt * 6));
    S.flash *= Math.exp(-dt * 3.2);

    /* malzeme etiketleri: yeri açılınca belirir, bitince kalanlar sırayla */
    for (var i = 0; i < labels.length; i++) {
      var l = labels[i];
      if (l.on) continue;
      if (revAt(l.x, l.y) >= 0.62 || ((S.phase === 'done' || S.phase === 'exit') && S.doneT > 0.09 * i)) showLabel(l);
    }

    /* ışık ve eğim işaretçiyi izler; boşta yavaşça gezinir */
    var m = Math.min(vw, vh) * 0.5, vx = 0, vy = 0;
    if (S.hasPtr) { vx = (S.px - Cx) / m; vy = (S.py - Cy) / m; var vl = Math.hypot(vx, vy); if (vl > 1) { vx /= vl; vy /= vl; } }
    S.follow += ((S.hasPtr && (S.down || !COARSE) ? 1 : 0) - S.follow) * (1 - Math.exp(-dt * 3));
    var dlx = -0.50 + 0.14 * Math.sin(S.time * 0.55), dly = -0.58 + 0.10 * Math.cos(S.time * 0.43);
    var tlx = dlx + vx * 1.5 * S.follow, tly = dly + vy * 1.5 * S.follow, tll = Math.hypot(tlx, tly);
    if (tll > 0.05) { tlx *= 0.77 / tll; tly *= 0.77 / tll; } else { tlx = dlx; tly = dly; }
    var kl = 1 - Math.exp(-dt * 5);
    S.lx += (tlx - S.lx) * kl; S.ly += (tly - S.ly) * kl;
    var ttx = vx * 0.55 * S.follow + S.gx * 0.6 + 0.10 * Math.sin(S.time * 0.37);
    var tty = vy * 0.55 * S.follow + S.gy * 0.6 + 0.08 * Math.cos(S.time * 0.29);
    S.tx += (ttx - S.tx) * kl; S.ty += (tty - S.ty) * kl;

    var ex = S.phase === 'exit' ? ease(S.exitT / EXIT_T) : 0;
    sc = scBase * (0.90 + 0.10 * kin) * (1 + 0.035 * S.hold) * (1 + 2.8 * ex * ex);

    if (Math.abs(S.prog - S.ringP) > 0.004) {
      S.ringP = S.prog;
      ringF.style.strokeDashoffset = (RING_LEN * (1 - Math.min(1, S.prog / 0.98))).toFixed(1);
    }
    if (S.labN) placeLabels();
    var zh = ZIP ? toScreen(Math.max(ZX0 - 0.4, Math.min(ZX1, S.z + S.zt)), ZYC) : null;
    if (ZIP) {
      var showZip = S.phase === 'play' && kin > 0.6;
      if (showZip !== zipEl.classList.contains('on')) zipEl.classList.toggle('on', showZip);
      if (showZip) zipEl.style.transform = 'translate(' + zh[0].toFixed(1) + 'px,' + zh[1].toFixed(1) + 'px) rotate(' + (phi * 180 / Math.PI - 90).toFixed(1) + 'deg)';
      var showTag = showZip && !S.everDown;
      if (showTag !== zipTagEl.classList.contains('on')) zipTagEl.classList.toggle('on', showTag);
      if (showTag) zipTagEl.style.transform = 'translate(' + (zh[0] + (S.land ? 32 : -zipTagEl.offsetWidth / 2)).toFixed(1) + 'px,' + (zh[1] + (S.land ? -12 : -52)).toFixed(1) + 'px)';
    }
    if (pulseEl.classList.contains('on')) {
      var tp = ZIP ? zh : toScreen(TEASE[0], TEASE[1]);
      pulseEl.style.transform = 'translate(' + tp[0].toFixed(1) + 'px,' + tp[1].toFixed(1) + 'px)';
    }

    /* ---- çizim ---- */
    var cw = canvas.width, ch = canvas.height, s = sc * dpr, cx = Cx * dpr, cy = Cy * dpr, k = 1 / s;
    var inv = [cphi * k / WC, -sphi * k / HC, 0, sphi * k / WC, cphi * k / HC, 0,
      0.5 - (cphi * cx + sphi * cy) * k / WC, 0.5 - (-sphi * cx + cphi * cy) * k / HC, 1];
    var lz = 0.64, ln = Math.hypot(S.lx, S.ly, lz), Lx = S.lx / ln, Ly = S.ly / ln, Lz = lz / ln;
    var lsx = cphi * Lx + sphi * Ly, lsy = -sphi * Lx + cphi * Ly;
    var tsx = cphi * S.tx + sphi * S.ty, tsy = -sphi * S.tx + cphi * S.ty;

    gl.viewport(0, 0, cw, ch);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, tex.heat);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RED, gl.UNSIGNED_BYTE, bytes);

    var u = progs.bg.u;
    gl.disable(gl.BLEND);
    gl.useProgram(progs.bg.p);
    gl.bindVertexArray(vaoFull);
    gl.uniform2f(u.uRes, cw, ch); gl.uniformMatrix3fv(u.uInv, false, inv);
    gl.uniform3f(u.uLs, lsx, lsy, Lz); gl.uniform2f(u.uLxy, Lx, Ly);
    gl.uniform1f(u.uTime, S.time); gl.uniform1f(u.uProg, S.prog); gl.uniform1f(u.uHold, S.hold); gl.uniform1f(u.uIn, kin);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    u = progs.spr.u;
    gl.enable(gl.BLEND);
    gl.useProgram(progs.spr.p);
    gl.bindVertexArray(vaoQuad);
    gl.uniform2f(u.uRes, cw, ch); gl.uniform2f(u.uC, cx, cy); gl.uniform1f(u.uS, s); gl.uniform2f(u.uRot, cphi, sphi);
    gl.uniform2f(u.uTilt, tsx, tsy); gl.uniform3f(u.uLs, lsx, lsy, Lz);
    gl.uniform1f(u.uTime, S.time); gl.uniform1f(u.uIn, kin); gl.uniform1f(u.uFlash, S.flash); gl.uniform1f(u.uProg, S.prog);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    u = progs.st.u;
    gl.useProgram(progs.st.p);
    gl.bindVertexArray(vaoFull);
    gl.uniform2f(u.uRes, cw, ch); gl.uniformMatrix3fv(u.uInv, false, inv);
    gl.uniform1f(u.uTime, S.time); gl.uniform1f(u.uProg, S.prog); gl.uniform1f(u.uHold, S.hold); gl.uniform1f(u.uIn, kin * (1 - ex));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ------------------------------------------------------------------ başlat */
  function loadImages() {
    var pre = W.__IE_INTRO_IMG;
    var imgs = (pre && pre.length === NAMES.length) ? pre : NAMES.map(function (n) {
      var im = new Image();
      im.decoding = 'async';
      im.src = BASE + n + '?v=' + VER;
      return im;
    });
    return Promise.all(imgs.map(function (im) {
      if (im.complete && im.naturalWidth) return im;
      return new Promise(function (res, rej) {
        im.addEventListener('load', function () { res(im); });
        im.addEventListener('error', function () { rej(new Error('img')); });
      });
    }));
  }
  function mount() {
    if (dead) return;
    D.body.appendChild(root);
    HTML.style.overflow = 'hidden';
    try { root.focus({ preventScroll: true }); } catch (_e) { /* yok say */ }
    layout();
    W.addEventListener('resize', layout);
    W.addEventListener('keydown', onKeyDown, true);
    W.addEventListener('keyup', onKeyUp, true);
    W.addEventListener('blur', onBlur);
    D.addEventListener('visibilitychange', onVis);
    if (W.DeviceOrientationEvent && typeof W.DeviceOrientationEvent.requestPermission !== 'function') {
      W.addEventListener('deviceorientation', onTilt);
    }
    var giveUp = setTimeout(function () { if (!started) bail(); }, 7000);
    loadImages().then(function (imgs) {
      clearTimeout(giveUp);
      if (dead) return;
      try { initGL(imgs); } catch (err) { if (W.console) console.warn('[intro]', err && err.message); bail(); return; }
      started = true;
      S.phase = 'play';
      S.inT = 0;
      layout();
      root.classList.add('iei-on');
      raf = requestAnimationFrame(frame);
    }, function () { clearTimeout(giveUp); bail(); });
  }
  if (D.body) mount();
  else D.addEventListener('DOMContentLoaded', mount);
})();
