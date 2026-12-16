/**
 * iqilu.js —— iLaTV 单 js 取址链：山东台（齐鲁网）专用  v3
 *
 * 用法（订阅里一行一个频道，只改 ?id=）：
 *   山东卫视,js:https://<你的直链>/iqilu.js?id=sdtv
 *   山东农科,js:https://<你的直链>/iqilu.js?id=nkpd&old=1
 *
 * ?id= 支持频道代号（sdtv / qlpd / ggpd ...）、中文别名、整段播放页 URL；
 *      ?old=1 先走旧线路（最快，最多 2 次请求）；
 *      ?proxy=1 返回本机 /hls 代理地址；
 *      ?full=1 放开请求预算、试全部同族与备用线路（慢，仅排查用）。
 *
 * 形态对齐本项目 v212 / v223 取址链：同步 IIFE，main(item) 同步 return {url}；
 * 只依赖 ku9.get(u, h)（/jsfetch 同步文本桥，8s / 512KB，headers 白名单），
 * 纯 ES5、不建 WebView、不引 native 库、不加载任何页面资源。
 *
 * v3 解决「解析超时（15 秒）」：
 *   JsResolver.RESOLVE_TIMEOUT_MS = 15000，从入口就计时，且包含拉脚本
 *   （FETCH_TIMEOUT_MS = 8000）、建离屏 WebView、/jsblank 导航、注入脚本执行。
 *   脚本里的 ku9.get 是同步 XHR，每次最坏 8s，串行多发几次必然撞 15s，
 *   宿主直接掐断成「解析超时」，看不到脚本诊断。v3 自带时间+次数预算：
 *   · 默认最多 3 次请求 / 7s；&old=1 最多 2 次；&full=1 才放开到 6 次 / 9s
 *   · 每次请求前检查预算，超了立刻停止并抛带诊断的错误（宿主能显示具体原因）
 *   · 失败 toast 带「耗时X.Xs」，一眼区分是预算耗尽还是线路全空
 *
 * 边界：公开可访问不代表已获授权，请仅在合法授权范围内使用；
 *       备用线路为公开收录候选，可能已失效，需实机校验。
 */
(function (global) {
  'use strict';

  /* 频道代号来自播放页路径 https://v.iqilu.com/live/<代号>/ */
  var CH = {
    sdtv: '山东卫视', qlpd: '山东齐鲁', ggpd: '山东新闻（公共）',
    nkpd: '山东农科', sepd: '山东少儿', yspd: '山东文旅（影视）',
    shpd: '山东生活', zypd: '山东综艺', typd: '山东体育', gjpd: '山东国际'
  };
  var ALIAS = {
    '山东卫视': 'sdtv', '山东齐鲁': 'qlpd', '山东新闻': 'ggpd', '山东公共': 'ggpd',
    '山东农科': 'nkpd', '山东少儿': 'sepd', '山东文旅': 'yspd', '山东影视': 'yspd',
    '山东生活': 'shpd', '山东综艺': 'zypd', '山东体育': 'typd', '山东国际': 'gjpd'
  };
  /* 公开收录的同频道备用线路（2024-12 收录，可能已失效）；仅在 &full=1 时试 */
  var EXTRA = {
    nkpd: [
      'http://58.57.40.22:9901/tsfile/live/1022_1.m3u8',
      'http://112.234.21.109:9901/tsfile/live/1005_1.m3u8',
      'http://221.0.78.198:1681/hls/10223/index.m3u8'
    ],
    typd: [
      'http://58.57.40.22:9901/tsfile/live/1020_1.m3u8',
      'http://222.134.245.16:9901/tsfile/live/1006_1.m3u8',
      'http://112.234.21.109:9901/tsfile/live/0001_2.m3u8',
      'http://111.14.181.15:9901/tsfile/live/1022_1.m3u8'
    ]
  };
  var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
         + 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  var REF = 'https://v.iqilu.com/';

  /* ------------------- 预算：对齐 JsResolver 15s 总超时 ------------------- */
  var T0 = 0, CALLS = 0, CAP = 3, BUDGET = 7000, DIAG = [];
  function now() {
    return (typeof Date !== 'undefined' && Date.now) ? Date.now() : 0;
  }
  function spent() { return now() - T0; }
  function note(s) { if (DIAG.length < 10) DIAG.push(String(s)); }
  function secs(ms) { return (Math.round(ms / 100) / 10) + 's'; }
  /** 请求前准入：返回 false 表示预算耗尽，调用方立刻收口 */
  function allowed() {
    if (CALLS >= CAP) { note('次数止' + CAP); return false; }
    var e = spent();
    if (e >= BUDGET) { note('耗时止' + secs(e)); return false; }
    return true;
  }

  /* ------------------------------ 小工具 ------------------------------ */

  function param(u, k) {
    u = String(u == null ? '' : u);
    var q = u.indexOf('?');
    if (q < 0) return '';
    var s = u.substring(q + 1).split('#')[0].split('&');
    for (var i = 0; i < s.length; i++) {
      var p = s[i].split('=');
      if (p[0] === k) {
        try { return decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); }
        catch (e) { return p[1] || ''; }
      }
    }
    return '';
  }
  function esc(s) { return encodeURIComponent(String(s == null ? '' : s)); }
  /* 工程 buildJs 把脚本全文拼进「var ku9 = ...」所在的外层 IIFE 里，
     ku9 是局部变量、并不挂到 window 上；所以必须走词法作用域链的裸标识符。 */
  function bridge() {
    if (typeof ku9 !== 'undefined' && ku9 && ku9.get) return ku9;
    if (global && global.ku9 && global.ku9.get) return global.ku9;
    return null;
  }
  function tryGet(u, h) {
    if (!allowed()) return '';
    CALLS++;
    var k = bridge();
    if (!k) { note('桥缺'); throw new Error('缺少 ku9.get 同步桥'); }
    try {
      var t = k.get(u, h || headers()) || '';
      return t;   // 请求明细不进 toast，避免挤掉语义诊断
    } catch (e) { note('桥异常:' + ((e && e.message) || e)); return ''; }
  }
  function headers() {
    return { 'User-Agent': UA, 'Referer': REF, 'Accept': '*/*' };
  }
  function resolveChannel(id) {
    id = String(id || '').toLowerCase();
    if (!id) throw new Error('缺少 ?id= 频道参数');
    if (CH[id]) return id;
    if (ALIAS[id]) return ALIAS[id];
    for (var k in ALIAS) if (ALIAS.hasOwnProperty(k) && id.indexOf(k.toLowerCase()) >= 0) return ALIAS[k];
    var m = /\/live\/([a-z]{3,6})\/?/.exec(id);
    if (m && CH[m[1]]) return m[1];
    throw new Error('未知频道：' + id + '（可用 ' + Object.keys(CH).join('/') + ' 或中文名）');
  }

  /* --------------------- 从一份文本里抠地址 --------------------- */

  var M3U8 = /https?:\/\/[^"'\s<>\\]{4,}?\.m3u8[^"'\s<>\\]*/gi;
  var REL  = /(?:^|["'(])(\/\/[^"'\s<>\\]{4,}?\.m3u8[^"'\s<>\\]*)/gim;
  var BAD  = /(\/ad\/|\/ads?\/|advert|isad|ssp=|preview|trial|\/test\/|logo)/i;
  var GOOD = /(livealone|\.iqilu\.com|\/iqilu\/)/i;
  var ANTI = /[?&](wsSecret|wsTime|sign|token|t|fm|fsign)=/i;

  function field(t, k) {
    var m = new RegExp('["\']?' + k + '["\']?\\s*[:=]\\s*["\']([^"\']{0,512})["\']').exec(t);
    return m ? m[1].replace(/\\\//g, '/') : '';
  }
  /** 站点把地址拆成几段时的拼装（与虎牙/央视频脚本同款兜底）。 */
  function fromFields(t) {
    var base = field(t, 'sHlsUrl') || field(t, 'hlsUrl') || field(t, 'hls_url')
            || field(t, 'playUrl') || field(t, 'playurl') || field(t, 'm3u8');
    var name = field(t, 'sStreamName') || field(t, 'streamName');
    if (!base) return '';
    if (name && !/\.m3u8/i.test(base)) {
      var suffix = field(t, 'sHlsUrlSuffix') || 'm3u8';
      var anti = field(t, 'sHlsAntiCode') || field(t, 'hlsAntiCode');
      var u = base.replace(/\/+$/, '') + '/' + name + '.' + suffix;
      if (anti) u += (u.indexOf('?') >= 0 ? '&' : '?') + anti.replace(/^\?/, '');
      return u;
    }
    return base;
  }
  function score(u) {
    var n = 0;
    if (GOOD.test(u)) n += 10;
    if (ANTI.test(u)) n += 5;
    if (/\/iqilu\//.test(u)) n += 3;
    if (/\.m3u8(\?|$)/i.test(u)) n += 1;
    return n;
  }
  function ok(u) {
    return !!u && /^https?:\/\//i.test(u) && /\.m3u8/i.test(u) && !BAD.test(u);
  }
  function normalize(t) {
    return String(t || '').slice(0, 200000)
      .replace(/\\\//g, '/')
      .replace(/\\u002[fF]/g, '/')
      .replace(/&#0?47;/g, '/')
      .replace(/&amp;/g, '&');
  }
  function pick(text) {
    if (!text) return '';
    var t = normalize(text);
    var best = '', bn = -1, m;
    M3U8.lastIndex = 0;
    while ((m = M3U8.exec(t)) !== null) {
      var u = m[0];
      if (!ok(u)) continue;
      var n = score(u);
      if (n > bn) { bn = n; best = u; }
    }
    if (best) return best;
    REL.lastIndex = 0;
    while ((m = REL.exec(t)) !== null) {
      var r = 'https:' + m[1];
      if (ok(r) && score(r) > bn) { bn = score(r); best = r; }
    }
    if (best) return best;
    var f = fromFields(t);
    return ok(f) ? f : '';
  }

  /* ------------------------------ 取址路径 ------------------------------ */

  /** 播放页：站点自己带 ?_t_t_t= 随机参数（见 /live/nkpd?_t_t_t=0.96…）。 */
  function pageUrl(code) {
    var r = (typeof Date !== 'undefined' && Date.now) ? String(Date.now() % 100000000) : '1';
    return 'https://v.iqilu.com/live/' + code + '/?_t_t_t=0.' + r;
  }
  /** SPA 壳兜底：HTML 里没有任何 m3u8 字样时，最多再取 1 份外链播放 JS 文本。 */
  function bundleUrl(html, code) {
    var re = /<script[^>]+src=["']([^"']+\.js[^"']*)["']/gi, m, hits = [];
    while ((m = re.exec(html)) !== null) {
      var s = m[1];
      if (/^https?:/i.test(s)) hits.push(s);
      else if (s.charAt(0) === '/') hits.push('https://v.iqilu.com' + s);
      else hits.push('https://v.iqilu.com/live/' + code + '/' + s);
    }
    for (var i = 0; i < hits.length; i++) {
      if (/(player|live|play|video|index|main|app)/i.test(hits[i])) return hits[i];
    }
    return hits.length ? hits[hits.length - 1] : '';
  }
  function fromPage(code) {
    var t = tryGet(pageUrl(code));
    if (!t) { note('页空'); return ''; }
    var has = /\.m3u8/i.test(t);
    note('页' + t.length + 'B' + (has ? '含m3u8' : '无m3u8')
         + (/\b(script|vue|react|webpack|__NUXT__|window\.)/i.test(t) ? '壳' : ''));
    var u = pick(t);
    if (u) { note('页命中'); return u; }
    if (!has) {                       // 典型 SPA 壳：配置在外部 JS 里
      var b = bundleUrl(t, code);
      if (b) {
        var bt = tryGet(b);
        note('脚本' + (bt ? bt.length + 'B' : '空'));
        u = pick(bt);
        if (u) { note('脚本命中'); return u; }
      } else { note('无外链脚本'); }
    }
    return '';
  }

  /** 旧线路候选：同族 http/https、jsy 域、/live/<code>/index.m3u8 三种公开形态。
   *  默认只试第 0 条（把请求数让给页面/脚本），&full=1 才放开全部。 */
  function oldCandidates(code, full) {
    var a = [
      'http://livealone302.iqilu.com/iqilu/' + code + '.m3u8',
      'https://livealone302.iqilu.com/iqilu/' + code + '.m3u8',
      'https://jsylivealone302.iqilu.com/iqilu/' + code + '.m3u8'
    ];
    if (full) {
      a.push('https://livealone302.iqilu.com/live/' + code + '/index.m3u8');
      a.push('https://jsylivealone302.iqilu.com/live/' + code + '/index.m3u8');
      /* 同族 livealone302 上一轮已实测全空，full 时把公开收录的备用 IP 提前，
         别把有限请求数重复花在已知失效的一族上。 */
      if (EXTRA[code]) a = EXTRA[code].concat(a);
    }
    return full ? a : a.slice(0, 1);
  }
  /** 严格清单判定：403/HTML 里出现 ".m3u8" 字样不再算成功。 */
  function isPlaylist(t) {
    if (!t) return false;
    var h = String(t).slice(0, 4096);
    return /^\s*#EXTM3U/i.test(h)
        || /#EXT-X-(VERSION|STREAM-INF|TARGETDURATION|KEY|MEDIA-SEQUENCE|INF)/i.test(h);
  }
  function fromOld(code, full) {
    var list = oldCandidates(code, full);
    for (var i = 0; i < list.length; i++) {
      if (!allowed()) return '';
      var t = tryGet(list[i]);
      if (isPlaylist(t)) { note('线' + i + '命中'); return list[i]; }
      note('线' + i + (t ? t.length + 'B非清单' : '空'));
    }
    return '';
  }

  /** 兼容版：CDN 校验源站请求头时，改由本机 /hls 直出清单并带 UA / Referer。 */
  function viaProxy(u) {
    var o = global.location;
    var origin = o ? (o.protocol + '//' + o.host) : '';
    if (!origin || !/^http:\/\/127\.0\.0\.1:/.test(origin)) {
      throw new Error('proxy=1 需经 /jsblank 离屏页运行（拿不到本机端口）');
    }
    return origin + '/hls?url=' + esc(u) + '&ua=' + esc(UA) + '&ref=' + esc(REF);
  }

  function main(item) {
    var raw = item && item.url;
    var code = resolveChannel(param(raw, 'id') || param(raw, 'pid') || param(raw, 'code'));
    var fast = param(raw, 'old') === '1';
    var full = param(raw, 'full') === '1';
    /* 默认 3 次 / 7s；&old=1 更紧；&full=1 才放开。留余量给宿主拉脚本(8s)
       + WebView 冷启动，避免撞 JsResolver 的 15s 总超时。 */
    CAP = fast ? 2 : (full ? 6 : 3);
    BUDGET = fast ? 5000 : (full ? 9000 : 7000);
    T0 = now(); CALLS = 0; DIAG.length = 0;
    var u = '';
    if (fast) {
      u = fromOld(code, false);
      if (!u) u = fromPage(code);
    } else {
      u = fromPage(code);
      if (!u) u = fromOld(code, full);
    }
    if (!u) {
      throw new Error('未取到 ' + CH[code] + ' 的 m3u8 地址｜'
        + DIAG.join('/') + '｜' + CALLS + '次/' + secs(spent()));
    }
    if (param(raw, 'proxy') === '1') u = viaProxy(u);
    return { url: u };
  }

  global.main = main;
  global.__ILATV_IQILU__ = {
    CH: CH, ALIAS: ALIAS, pick: pick, pageUrl: pageUrl,
    oldCandidates: oldCandidates, isPlaylist: isPlaylist,
    diag: function () { return DIAG.slice(); },
    budget: function () { return { cap: CAP, ms: BUDGET, calls: CALLS }; },
    resolveChannel: resolveChannel
  };
})(typeof window !== 'undefined' ? window : this);
