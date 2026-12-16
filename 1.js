/**
 * iqilu.js —— iLaTV 单 js 取址链：山东台（齐鲁网）专用  v2
 *
 * 用法（订阅里一行一个频道，只改 ?id=）：
 *   山东卫视,js:https://<你的直链>/iqilu.js?id=sdtv
 *   山东农科,js:https://<你的直链>/iqilu.js?id=nkpd&full=1
 *
 * ?id= 支持频道代号（sdtv / qlpd / ggpd ...）、中文别名、整段播放页 URL；
 *      ?old=1 先走旧线路；?proxy=1 返回本机 /hls 代理地址；
 *      ?full=1 额外试公开收录的备用 IP 线路（默认不开，避免多余请求）。
 *
 * 形态对齐本项目 v212 / v223 取址链：同步 IIFE，main(item) 同步 return {url}；
 * 只依赖 ku9.get(u, h)（/jsfetch 同步文本桥，8s / 512KB，headers 白名单），
 * 纯 ES5、不建 WebView、不引 native 库、不加载任何页面资源。
 *
 * v2 针对「页面与旧线路均无可用清单」：
 *   1) 播放页带站点自己的 ?_t_t_t= 随机参数，避开 CDN 缓存壳；
 *   2) 页面是 SPA 壳时，最多再拉 1 份外链播放 JS 文本嗅探（仍不渲染）；
 *   3) 旧线路扩到同族 https / jsy 域 / index.m3u8 三种公开收录形态，
 *      并以「真 #EXTM3U / #EXT-X-」判定清单，不再把 403 页当成功；
 *   4) 失败时把逐条实测摘要拼进 toast，一次点击即可定位，无需抓包。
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

  /* ------------------------------ 小工具 ------------------------------ */

  var DIAG = [];
  function note(s) { if (DIAG.length < 10) DIAG.push(String(s)); }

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
  function get(u, h) {
    var k = bridge();
    if (!k) throw new Error('缺少 ku9.get 同步桥');
    return k.get(u, h || {}) || '';
  }
  function tryGet(u, h) {
    try { return get(u, h || headers()) || ''; }
    catch (e) { note('桥异常:' + ((e && e.message) || e)); return ''; }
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

  /** 旧线路候选：同族 http/https、jsy 域、/live/<code>/index.m3u8 三种公开形态。 */
  function oldCandidates(code, full) {
    var a = [
      'http://livealone302.iqilu.com/iqilu/' + code + '.m3u8',
      'https://livealone302.iqilu.com/iqilu/' + code + '.m3u8',
      'https://jsylivealone302.iqilu.com/iqilu/' + code + '.m3u8'
    ];
    if (full) {
      a.push('https://livealone302.iqilu.com/live/' + code + '/index.m3u8');
      a.push('https://jsylivealone302.iqilu.com/live/' + code + '/index.m3u8');
      if (EXTRA[code]) a = a.concat(EXTRA[code]);
    }
    return a;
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
    DIAG.length = 0;
    var u = '';
    if (fast) {
      u = fromOld(code, full);
      if (!u) u = fromPage(code);
    } else {
      u = fromPage(code);
      if (!u) u = fromOld(code, full);
    }
    if (!u) {
      throw new Error('未取到 ' + CH[code] + ' 的 m3u8 地址｜' + DIAG.join('/'));
    }
    if (param(raw, 'proxy') === '1') u = viaProxy(u);
    return { url: u };
  }

  global.main = main;
  global.__ILATV_IQILU__ = {
    CH: CH, ALIAS: ALIAS, pick: pick, pageUrl: pageUrl,
    oldCandidates: oldCandidates, isPlaylist: isPlaylist,
    diag: function () { return DIAG.slice(); }, resolveChannel: resolveChannel
  };
})(typeof window !== 'undefined' ? window : this);
