/*
 * ysp.js —— 央视频直播「单文件 JS 取址」
 * 适配 iLaTV v212 的 js: 链：js:https://.../ysp.js?id=cctv1
 *
 * 纯自包含：只用浏览器原生全局（JSON / Math / Date / encodeURIComponent）
 * 与宿主注入的 ku9.get(url, headers) 同步文本桥，无任何外部依赖、无网络后端。
 *
 * 原理（网页版 encryptVer=8.1 公开口径）：
 *   cKey = '--01' + HEX( AES-128-CBC( PKCS7("|qn|vid|tt|...") ) ).toUpperCase()
 *   固定 KEY / IV，qn 为 32 位有符号滚动哈希
 *   GET https://liveinfo.yangshipin.cn/?...&cKey=...&cnlid=<vid>&livepid=<pid>
 *   返回 JSON 的 playurl 即明文 HLS，直接交给 PlayerCore
 *
 * 选台：?id=频道名（下表） / ?id=<livepid> / ?id=<cnlid>:<livepid>
 * 失败一律 throw，App 会明确弹「脚本执行失败：…」，不会把脚本地址当流播。
 */

(function (root) {
  'use strict';

  // ---------------------------------------------------------------- 频道表
  // [cnlid(网页版 vid), livepid]。央视系为公开资料交叉可核的部分；
  // 想加台就在表尾补一行，或用 ?id=cnlid:livepid 直接传，不必改代码。
  var CH = {
    'cctv1':      [2000210103, 600001859],
    'cctv2':      [2000203603, 600001800],
    'cctv3':      [2000203803, 600001801],
    'cctv4':      [2000204803, 600001814],
    'cctv5':      [2000205103, 600001818],
    'cctv5p':     [2000204503, 600001817],
    'cctv6':      [2000203303, 600108442],
    'cctv7':      [2000510003, 600004092],
    'cctv8':      [2000203903, 600001803],
    'cctv9':      [2000499403, 600004078],
    'cctv10':     [2000203503, 600001805],
    'cctv11':     [2000204103, 600001806],
    'cctv12':     [2000202603, 600001807],
    'cctv13':     [2000204603, 600001811],
    'cctv14':     [2000204403, 600001809],
    'cctv15':     [2000205003, 600001808],
    'cctv16':     [2012375003, 600001815],
    'cctv17':     [2000204203, 600001810],
    'cctv4k':     [2000266303, 600002264],
    'cctv8k':     [2020603401, 600156816],
    'cctv16-4k':  [2012492303, 600099502],
    'cgtn':       [2001656803, 600001817]
  };
  var BY_PID = {};
  for (var k in CH) if (CH.hasOwnProperty(k)) BY_PID[String(CH[k][1])] = CH[k];

  // ---------------------------------------------------------------- AES-128
  var SBOX = null;
  function gmul(a, b) {
    var r = 0;
    for (var i = 0; i < 8; i++) {
      if (b & 1) r ^= a;
      var h = a & 0x80;
      a = (a << 1) & 0xff;
      if (h) a ^= 0x1b;
      b >>= 1;
    }
    return r;
  }
  function rotl8(v, n) { return ((v << n) | (v >>> (8 - n))) & 0xff; }
  function buildSbox() {
    if (SBOX) return SBOX;
    var s = new Array(256);
    s[0] = 0x63;
    for (var a = 1; a < 256; a++) {
      var inv = 0;
      for (var b = 1; b < 256; b++) if (gmul(a, b) === 1) { inv = b; break; }
      s[a] = inv ^ rotl8(inv, 1) ^ rotl8(inv, 2) ^ rotl8(inv, 3) ^ rotl8(inv, 4) ^ 0x63;
    }
    SBOX = s;
    return s;
  }
  function xtime(a) { return ((a << 1) ^ ((a >> 7) * 0x1b)) & 0xff; }
  function hexBytes(h) {
    var o = [];
    for (var i = 0; i < h.length; i += 2) o.push(parseInt(h.substr(i, 2), 16));
    return o;
  }
  var KEY = hexBytes('4E2918885FD98109869D14E0231A0BF4');
  var IV  = hexBytes('16B17E519DDD0CE5B79D7A63A4DD801C');

  function expandKey(key) {
    var S = buildSbox(), w = [], i;
    for (i = 0; i < 4; i++) w.push([key[4 * i], key[4 * i + 1], key[4 * i + 2], key[4 * i + 3]]);
    var rcon = 1;
    for (i = 4; i < 44; i++) {
      var t = w[i - 1].slice();
      if (i % 4 === 0) {
        t = [S[t[1]] ^ rcon, S[t[2]], S[t[3]], S[t[0]]];
        rcon = xtime(rcon);
      }
      var r = [];
      for (var j = 0; j < 4; j++) r[j] = w[i - 4][j] ^ t[j];
      w.push(r);
    }
    return w;
  }
  function addRoundKey(s, w, rk) {
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) s[c * 4 + r] ^= w[rk + c][r];
  }
  function mixColumns(s) {
    for (var c = 0; c < 4; c++) {
      var a = [s[c * 4], s[c * 4 + 1], s[c * 4 + 2], s[c * 4 + 3]];
      s[c * 4]     = gmul(a[0], 2) ^ gmul(a[1], 3) ^ a[2] ^ a[3];
      s[c * 4 + 1] = a[0] ^ gmul(a[1], 2) ^ gmul(a[2], 3) ^ a[3];
      s[c * 4 + 2] = a[0] ^ a[1] ^ gmul(a[2], 2) ^ gmul(a[3], 3);
      s[c * 4 + 3] = gmul(a[0], 3) ^ a[1] ^ a[2] ^ gmul(a[3], 2);
    }
  }
  function encryptBlock(b, w) {
    var S = buildSbox(), s = b.slice(), r, i, c, r2, t;
    addRoundKey(s, w, 0);
    for (r = 1; r <= 10; r++) {
      for (i = 0; i < 16; i++) s[i] = S[s[i]];
      t = s.slice();
      for (r2 = 1; r2 < 4; r2++) for (c = 0; c < 4; c++) s[c * 4 + r2] = t[((c + r2) % 4) * 4 + r2];
      if (r < 10) mixColumns(s);
      addRoundKey(s, w, r * 4);
    }
    return s;
  }
  function aesCbcPkcs7Hex(str) {
    var b = [], i;
    for (i = 0; i < str.length; i++) b.push(str.charCodeAt(i) & 0xff);
    var pad = 16 - (b.length % 16);
    for (i = 0; i < pad; i++) b.push(pad);
    var w = expandKey(KEY), prev = IV.slice(0), out = '';
    for (var off = 0; off < b.length; off += 16) {
      var blk = [];
      for (i = 0; i < 16; i++) blk.push(b[off + i] ^ prev[i]);
      var e = encryptBlock(blk, w);
      for (i = 0; i < 16; i++) out += (e[i] < 16 ? '0' : '') + e[i].toString(16);
      prev = e;
    }
    return out.toUpperCase();
  }

  // ---------------------------------------------------------------- cKey 8.1
  function qn(s) {
    var u = 0;
    for (var i = 0; i < s.length; i++) { u = (u << 5) - u + s.charCodeAt(i); u = u | 0; }
    return String(u);
  }
  var GUID = 'ko7djb70_vbjvrg5gcm';
  var APPVER = '3.0.37';
  var PLATFORM = '4330701';
  var SR = 'mg3c3b04ba';
  var REF = 'https://m.yangshipin.cn/';
  var UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) '
         + 'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1';

  function makeCKey(vid, tt) {
    var fn = '|' + vid + '|' + tt + '|' + SR + '|' + APPVER + '|' + GUID + '|' + PLATFORM
           + '|' + REF + '|mozilla/5.0 (iphone; cpu||Mozilla|Netscape|Win32| ';
    return '--01' + aesCbcPkcs7Hex('|' + qn(fn) + fn);
  }
  function flowid() {
    var s = '';
    while (s.length < 32) s += Math.floor(Math.random() * 0x100000000).toString(16);
    return s.substr(0, 32);
  }
  function param(u, name) {
    var q = String(u || '').split('?')[1] || '';
    var ps = q.split('&');
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i].split('=');
      if (decodeURIComponent(p[0]) === name) return decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
    }
    return '';
  }
  function resolveChannel(id) {
    if (!id) throw new Error('缺少 ?id= 频道参数');
    var pair = id.split(':');
    if (pair.length === 2 && /^\d{8,12}$/.test(pair[0]) && /^\d{6,12}$/.test(pair[1]))
      return [pair[0], pair[1]];
    if (CH[id.toLowerCase()]) return CH[id.toLowerCase()];
    if (BY_PID[id]) return BY_PID[id];
    throw new Error('未知频道：' + id + '（可用表内名称 / livepid / cnlid:livepid）');
  }

  // ---------------------------------------------------------------- main
  function main(item) {
    var id = param(item && item.url, 'id') || param(item && item.url, 'pid');
    var ch = resolveChannel(id);
    var vid = ch[0], pid = ch[1];
    var tt = Math.floor(Date.now() / 1000);
    var cKey = makeCKey(vid, tt);
    var p = {
      cmd: 2, cnlid: vid, pla: 0, stream: 2, system: 1, appVer: APPVER,
      encryptVer: '8.1', qq: 0, device: 'PC', guid: GUID, defn: 'auto',
      host: 'yangshipin.cn', livepid: pid, logintype: 1, vip_status: 1,
      livequeue: 1, fntick: tt, tm: tt, sdtfrom: 113, platform: PLATFORM,
      cKey: cKey, queueStatus: 0, uhd_flag: 4, flowid: flowid(), sphttps: 1
    };
    var qs = [];
    for (var k in p) if (p.hasOwnProperty(k)) qs.push(k + '=' + encodeURIComponent(p[k]));
    var api = 'https://liveinfo.yangshipin.cn/?' + qs.join('&');
    var text = ku9.get(api, { 'User-Agent': UA, 'Referer': REF });
    if (!text) throw new Error('取流接口无响应（可能被 403 / 超时 / 网络拦截）');
    var j;
    try { j = JSON.parse(text); } catch (e) { throw new Error('取流接口返回的不是 JSON'); }
    if (j.iretcode !== undefined && Number(j.iretcode) !== 0)
      throw new Error('接口 ' + j.iretcode + '：' + (j.errinfo || '权限验证失败'));
    var url = j.playurl || (j.data && j.data.playurl) || '';
    if (!/^https?:\/\//.test(url)) throw new Error('接口未返回 playurl');
    return { url: url };
  }

  root.main = main;
  // 便于外部校准算法，不影响取址链
  root.__ysp = { makeCKey: makeCKey, qn: qn, aes: aesCbcPkcs7Hex, channels: CH };
})(typeof window !== 'undefined' ? window : this);
