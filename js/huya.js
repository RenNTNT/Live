/* ==WebPlugin==
{
  "id": "huya",
  "name": "虎牙直播",
  "version": 206,
  "match": ["huya.com"],
  "desktopUa": true,
  "blockHosts": ["gdtimg.com", "gtimg.cn", "gdt.qq.com"],
  "blockPath": ["msstatic.com/ssp/"]
}
==/WebPlugin== */
(function () {
  if (window.__ilatvPluginHuya) return;
  window.__ilatvPluginHuya = 1;
  var A = window.__ilatvWLApi || {};
  var DOCS = A.surfaceDocs || function () { return [document]; };
  var TV = A.techVideo || function () { return null; };
  var REG = window.__ilatvWLRegister || function () {};
  var HUYA_TOP = 'data-ilatv-wl-huya-top', HUYA_ORIG = 'data-ilatv-wl-huya-orig';
  function huyaSet(n, k, v) {
    try {
      var o = {};
      try { o = JSON.parse(n.getAttribute(HUYA_ORIG) || '{}') || {}; } catch (e) { o = {}; }
      if (!(k in o)) o[k] = [n.style.getPropertyValue(k), n.style.getPropertyPriority(k)];
      n.setAttribute(HUYA_ORIG, JSON.stringify(o));
      n.setAttribute(HUYA_TOP, '1');
      n.style.setProperty(k, v, 'important');
    } catch (e) {}
  }
  function huyaRestore() {
    var ds = DOCS(), xs = [];
    for (var j = 0; j < ds.length; j++) {
      try {
        var q = ds[j].querySelectorAll('[' + HUYA_TOP + ']');
        for (var k = 0; k < q.length; k++) xs.push(q[k]);
      } catch (e) {}
    }
    for (var i = 0; i < xs.length; i++) {
      var n = xs[i], o = {};
      try { o = JSON.parse(n.getAttribute(HUYA_ORIG) || '{}') || {}; } catch (e) {}
      try {
        Object.keys(o).forEach(function (k) {
          var p = o[k];
          if (p && p[0]) n.style.setProperty(k, p[0], p[1] || '');
          else n.style.removeProperty(k);
        });
        n.removeAttribute(HUYA_ORIG);
        n.removeAttribute(HUYA_TOP);
      } catch (e) {}
    }
  }
  var HUYA_UID = 0, HUYA_SIG = '';
  function huyaUid(n) {
    try {
      if (n.__ilatvHuyaUid) return n.__ilatvHuyaUid;
      return (n.__ilatvHuyaUid = ++HUYA_UID);
    } catch (e) { return 0; }
  }
  function huyaTop() {
    var tv = null;
    try { tv = TV(true); } catch (e) {}
    if (!tv || tv.tagName !== 'VIDEO' || !(tv.videoWidth > 0)) {
      if (HUYA_SIG) { huyaRestore(); HUYA_SIG = ''; }
      return;
    }
    var ds = DOCS();
    var parts = ['t:' + huyaUid(tv)];
    var a = tv.parentNode;
    while (a && a !== document.documentElement && a !== document.body && a.nodeType === 1) {
      parts.push('a:' + huyaUid(a));
      a = a.parentNode;
    }
    for (var j = 0; j < ds.length; j++) {
      try {
        var xs = ds[j].querySelectorAll('video,canvas,iframe');
        for (var k = 0; k < xs.length; k++) {
          if (xs[k] !== tv) parts.push('m:' + huyaUid(xs[k]));
        }
      } catch (e) {}
    }
    try {
      var fe = tv.ownerDocument && tv.ownerDocument.defaultView
              && tv.ownerDocument.defaultView.frameElement;
      if (fe) parts.push('f:' + huyaUid(fe));
    } catch (e) {}
    var sig = parts.join(',');
    if (sig === HUYA_SIG) return;
    huyaRestore();
    HUYA_SIG = sig;
    for (var j2 = 0; j2 < ds.length; j2++) {
      try {
        var ys = ds[j2].querySelectorAll('video,canvas,iframe');
        for (var k2 = 0; k2 < ys.length; k2++) {
          if (ys[k2] !== tv) huyaSet(ys[k2], 'z-index', '0');
        }
      } catch (e) {}
    }
    var b = tv.parentNode;
    while (b && b !== document.documentElement && b !== document.body && b.nodeType === 1) {
      ['transform', 'filter', 'contain', 'perspective'].forEach(function (k) {
        huyaSet(b, k, 'none');
      });
      b = b.parentNode;
    }
    huyaSet(tv, 'z-index', '2147483647');
    huyaSet(tv, 'background', '#000');
    huyaSet(tv, 'display', 'block');
    huyaSet(tv, 'visibility', 'visible');
    huyaSet(tv, 'opacity', '1');
    try {
      var d = tv.ownerDocument;
      var fe2 = d && d.defaultView && d.defaultView.frameElement;
      if (fe2) huyaSet(fe2, 'z-index', '2147483646');
    } catch (e) {}
  }
  function huyaKillAds() {
    var ds = DOCS();
    for (var j = 0; j < ds.length; j++) {
      var conts;
      try { conts = ds[j].querySelectorAll('.ab-content-container'); } catch (e) { conts = null; }
      if (conts) {
        for (var c = 0; c < conts.length; c++) {
          var el = conts[c];
          try {
            var kids = el.children;
            for (var i = kids.length - 1; i >= 0; i--) {
              var kid = kids[i];
              var cls = '';
              try { cls = String(kid.className || '').toLowerCase(); } catch (e) {}
              if (cls.indexOf('vertical-right-container') >= 0) continue;
              try { kid.setAttribute('data-ilatv-wl-ad', '1'); } catch (e) {}
              try { if (kid.parentNode) kid.parentNode.removeChild(kid); } catch (e) {}
            }
          } catch (e) {}
        }
      }
      var xs;
      try { xs = ds[j].querySelectorAll('video,canvas'); } catch (e) { continue; }
      for (var k = 0; k < xs.length; k++) {
        var v = xs[k];
        try {
          if (v.id === 'hy-video') continue;
          if (v.getAttribute && v.getAttribute('data-ilatv-wl-main') === '1') continue;
          if (v.getAttribute && v.getAttribute('data-ilatv-wl-ad') === '1') continue;
          var cls = '';
          try { cls = String(v.className || '').toLowerCase(); } catch (e) {}
          if (v.tagName === 'VIDEO' && cls.indexOf('ab-') >= 0) {
            try { v.pause(); } catch (e) {}
            v.style.setProperty('display', 'none', 'important');
            v.setAttribute('data-ilatv-wl-ad', '1');
            try { v.removeAttribute('src'); v.load(); } catch (e) {}
            continue;
          }
          if (v.tagName === 'CANVAS') {
            v.style.setProperty('display', 'none', 'important');
            v.setAttribute('data-ilatv-wl-ad', '1');
          }
        } catch (e) {}
      }
    }
  }
  function huyaHideLogin() {
    var SEL = '#player-login-guide-tip, .player-app-qrcode, ' +
              '#HUYA-UDBSdkLgn, .udb-sdk-v2, #UDBSdkLgn-box, ' +
              'iframe[src*="udb_login"], iframe[src*="udblgn"]';
    var ds = DOCS();
    for (var j = 0; j < ds.length; j++) {
      var xs;
      try { xs = ds[j].querySelectorAll(SEL); } catch (e) { continue; }
      for (var k = 0; k < xs.length; k++) {
        var el = xs[k];
        try {
          if (el.getAttribute && el.getAttribute('data-ilatv-wl-login') === '1') continue;
          el.style.setProperty('display', 'none', 'important');
          if (el.setAttribute) el.setAttribute('data-ilatv-wl-login', '1');
        } catch (e) {}
      }
    }
  }
  function run() { huyaTop(); huyaKillAds(); huyaHideLogin(); }
  REG('consider', function (v) {
    if (!v) return null;
    if (!(v.getAttribute && v.getAttribute('data-ilatv-wl-main') === '1')) {
      if (v.tagName !== 'VIDEO') return { exclude: true };
      var cls = '';
      try { cls = String(v.className || '').toLowerCase(); } catch (e) {}
      if (cls.indexOf('ab-') >= 0) return { exclude: true };
    }
    try { if (v.id === 'hy-video') return { main: true }; } catch (e) {}
    return null;
  });
  REG('trim', run);
  REG('tech', run);
})();
