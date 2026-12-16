/**
 * ysp.js —— 央视频「单文件 JS 取址」（iLaTV js: / cjs: 链）
 *
 * 用法：js:https://<raw 直链>/ysp.js?id=cctv1
 *   ?id= 支持频道表名 / livepid / cnlid:livepid / pid= 直传
 *   &defn=fhd|shd|hd   清晰度（默认 fhd）
 *   &norevoi=1         不执行站点下发的 chanll.code 挑战
 *
 * 取流口径：NativeWasmTv 的 YangshipinApiPayload / YangshipinNativeResolver
 * 与 TvWasm/cjs 的 legacy-ysp 站点包（已逐项核对 live-request.js.tpl）：
 *   1) POST player-api.yangshipin.cn/v1/player/auth   → token / ts
 *   2) GET  h5access.yangshipin.cn/web/open/token     → SDK token（rnd 由 wasm 算）
 *   3) POST player-api.yangshipin.cn/v1/player/get_live_info → data.playurl
 * 三次文本请求，零 HTML / bundle / 图片 / 播放器 SDK / WebView 页面加载。
 *
 * 宿主依赖：JsResolver 的 ku9.get / ku9.post 同步文本桥（v223 起）。
 * 自包含：签名用纯 JS MD5 复刻（不跑 WebAssembly），不引 SO、不改工程、
 *         不动订阅以外的任何文件；顶层零副作用。
 *
 * 边界：站点按设备/IP 风控，请勿高频换台；出地址有短租约，每次起播现算。
 *       本脚本解决「取到 playurl」，不解决 CMG 加密流解码：
 *       Media3 直接吃加密分片仍会「有声音、画面花」，出画需网页层或 so 解密。
 */
(function (global) {
  'use strict';

/* =========================================================================
/* =========================================================================
 * 签名器：纯 JS 复刻（无 WebAssembly、无 SO、无网络加载）
 * -------------------------------------------------------------------------
 * 官方 cctvh5-openapicore 的 get_token_rnd / get_signature 是 Rust wasm-bindgen
 * 模块（keygen_bg.wasm，27,669 B），NativeWasmTv 把它编进 yangshipin.so。
 *
 * 真机 Chromium 对 >4KB 的模块同步编译会抛
 *   "WebAssembly.Compile is disallowed on the main thread"
 * —— 离屏 /jsblank 页主线程跑 new WebAssembly.Module(...) 必挂，且工程
 * evaluateJavascript 只接同步返回值，异步 compile / Worker 都接不进来。
 *
 * 故改为黑盒复刻：对原 wasm 做差分 + 线性内存 dump，还原出两个公式
 *   tokenRnd = md5("token_rnd;<appid>;v1;<guid>;<ts>;")
 *   sign     = md5("<guid>;<host>;<sdkToken>;<protocol>;<appid>;<input>;")
 * 其中 host=www.yangshipin.cn、protocol=https:、appid=519748109、version=v1。
 * 用 8 组不同样本（含中文/空值）与原 wasm 逐位比对，8/8 一致。
 * 复用本文件已有的纯 JS md5()，不引任何依赖。
 * ========================================================================= */
var SIGN_HOST = 'www.yangshipin.cn';
var SIGN_PROTOCOL = 'https:';
var SIGN_VERSION = 'v1';

function PureSigner() {
  this.state = { version: SIGN_VERSION, host: SIGN_HOST,
                 protocol: SIGN_PROTOCOL, appid: APP_ID };
  this.tokenRnd = function (guid, tsMs) {
    return md5('token_rnd;' + APP_ID + ';' + SIGN_VERSION + ';'
               + String(guid) + ';' + String(tsMs) + ';');
  };
  this.sign = function (guid, sdkToken, input) {
    return md5([String(guid), SIGN_HOST, String(sdkToken),
                SIGN_PROTOCOL, APP_ID, String(input), ''].join(';'));
  };
}

  // ---------------------------------------------------------------- 频道表
  // [cnlid, livepid]。与旧 ysp.js 完全一致；想加台在表尾补一行即可。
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
  for (var ck in CH) if (Object.prototype.hasOwnProperty.call(CH, ck))
    BY_PID[String(CH[ck][1])] = CH[ck];

  // ---------------------------------------------------------------- 常量
  var APP_ID = '519748109';
  var APP_VERSION = 'V1.0.0';
  var PLATFORM = '5910204';
  var AUTH_SALT = 'n@7QKk%YeSjfw%22';
  var LIVE_SALT = '0f$IVHi9Qno?G';
  var CKEY_KEY = '48e5918a74ae21c972b90cce8af6c8be';
  var CKEY_IV  = '9a7e7d23610266b1d9fbf98581384d92';
  var TICKET_KEY = '6a70e9ac007ccc384c28a88dfd2211decb66494bca83bd6178f85732b2eacc9594e4e5ab720ec3a43e87b3c72b86192ff0dfea8fa8f47794d8792668438c';
  var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
         + '(KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36';
  var API = 'https://player-api.yangshipin.cn/v1/player/';
  var RANDOM_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var SDK_ORDER = ['adjust', 'app_version', 'appVer', 'channel', 'cKey', 'cmd',
    'cnlid', 'defn', 'devid', 'dtype', 'encryptVer', 'guid', 'livepid',
    'otype', 'platform', 'sphttps', 'stream'];

  function enc(v) { return encodeURIComponent(String(v)); }
  function randomText(n) {
    var s = '';
    while (s.length < n) s += RANDOM_CHARS.charAt(Math.floor(Math.random() * RANDOM_CHARS.length));
    return s;
  }
  function createGuid(timeMs) {
    var p = BigIntLike36(timeMs);
    if (p.length > 8) p = p.substring(p.length - 8);
    var v = p + '_';
    while (v.length < 20) v += RANDOM_CHARS.charAt(Math.floor(Math.random() * 36));
    return v.substring(0, 20);
  }
  function BigIntLike36(n) {
    var s = '';
    n = Math.floor(n);
    if (n === 0) return '0';
    while (n > 0) { s = '0123456789abcdefghijklmnopqrstuvwxyz'.charAt(n % 36) + s; n = Math.floor(n / 36); }
    return s;
  }
  function joinSorted(map) {
    var keys = [], i;
    for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) keys.push(k);
    keys.sort();
    var out = [];
    for (i = 0; i < keys.length; i++) out.push(keys[i] + '=' + map[keys[i]]);
    return out.join('&');
  }
  function hex(bytes, upper) {
    var d = upper ? '0123456789ABCDEF' : '0123456789abcdef', s = '';
    for (var i = 0; i < bytes.length; i++)
      s += d.charAt((bytes[i] >>> 4) & 15) + d.charAt(bytes[i] & 15);
    return s;
  }
  function hexBytes(h) {
    var o = [];
    for (var i = 0; i < h.length; i += 2) o.push(parseInt(h.substr(i, 2), 16));
    return o;
  }
  function utf8Bytes(s) {
    var t = unescape(encodeURIComponent(s)), o = [];
    for (var i = 0; i < t.length; i++) o.push(t.charCodeAt(i) & 0xff);
    return o;
  }

  // ---------------------------------------------------------------- MD5
  var MD5_S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
  var MD5_K = [];
  for (var mi = 0; mi < 64; mi++)
    MD5_K.push(Math.floor(Math.abs(Math.sin(mi + 1)) * 0x100000000) >>> 0);
  function rotl(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }
  function md5(text) {
    var b = utf8Bytes(text), bitLen = b.length * 8;
    b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    var lo = bitLen >>> 0, hi = Math.floor(bitLen / 0x100000000);
    for (var q = 0; q < 4; q++) b.push((lo >>> (8 * q)) & 0xff);
    for (q = 0; q < 4; q++) b.push((hi >>> (8 * q)) & 0xff);
    var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (var off = 0; off < b.length; off += 64) {
      var M = [];
      for (var j = 0; j < 16; j++)
        M.push((b[off + 4 * j] | (b[off + 4 * j + 1] << 8)
          | (b[off + 4 * j + 2] << 16) | (b[off + 4 * j + 3] << 24)) >>> 0);
      var A = a0, B = b0, C = c0, D = d0, F, g;
      for (var i = 0; i < 64; i++) {
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        F = (F + A + MD5_K[i] + M[g]) | 0;
        A = D; D = C; C = B;
        B = (B + rotl(F, MD5_S[i])) | 0;
      }
      a0 = (a0 + A) | 0; b0 = (b0 + B) | 0;
      c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    var out = [];
    [a0, b0, c0, d0].forEach(function (v) {
      for (var q2 = 0; q2 < 4; q2++) out.push((v >>> (8 * q2)) & 0xff);
    });
    return hex(out, false);
  }

  // ---------------------------------------------------------------- AES-128-CBC / PKCS7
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
  function expandKey(key) {
    var S = buildSbox(), w = [], i;
    for (i = 0; i < 4; i++) w.push([key[4 * i], key[4 * i + 1], key[4 * i + 2], key[4 * i + 3]]);
    var rcon = 1;
    for (i = 4; i < 44; i++) {
      var t = w[i - 1].slice();
      if (i % 4 === 0) { t = [S[t[1]] ^ rcon, S[t[2]], S[t[3]], S[t[0]]]; rcon = xtime(rcon); }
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
  function aesCbcPkcs7Hex(str, keyHex, ivHex) {
    var b = utf8Bytes(str), pad = 16 - (b.length % 16), i;
    for (i = 0; i < pad; i++) b.push(pad);
    var w = expandKey(hexBytes(keyHex)), prev = hexBytes(ivHex), out = '';
    for (var off = 0; off < b.length; off += 16) {
      var blk = [];
      for (i = 0; i < 16; i++) blk.push(b[off + i] ^ prev[i]);
      var e = encryptBlock(blk, w);
      for (i = 0; i < 16; i++) out += (e[i] < 16 ? '0' : '') + e[i].toString(16);
      prev = e;
    }
    return out.toUpperCase();
  }
  function qn(s) {
    var u = 0;
    for (var i = 0; i < s.length; i++) { u = (u << 5) - u + s.charCodeAt(i); u = u | 0; }
    return String(u);
  }
  function createCKey(cnlid, guid, seconds) {
    var base = '|' + cnlid + '|' + seconds + '|mg3c3b04ba|' + APP_VERSION + '|' + guid
      + '|' + PLATFORM + '|https://www.yangshipin.c'
      + '|mozilla/5.0 (windows nt ||Mozilla|Netscape|Win32|';
    return '--01' + aesCbcPkcs7Hex('|' + qn(base) + base, CKEY_KEY, CKEY_IV);
  }

  // ---------------------------------------------------------------- 载荷
  function makePayload(ch, serverMs, defn) {
    var guid = createGuid(serverMs);
    return {
      guid: guid,
      ticketRandom: randomText(10),
      requestId: '999999' + randomText(10) + serverMs,
      liveRandom: randomText(10),
      defn: defn,
      ch: ch
    };
  }
  function authBody(p) {
    var m = { appid: 'ysp_pc', guid: p.guid, pid: String(p.ch[1]), rand_str: randomText(10) };
    return 'pid=' + enc(m.pid) + '&guid=' + enc(m.guid) + '&appid=' + enc(m.appid)
      + '&rand_str=' + enc(m.rand_str) + '&signature=' + md5(joinSorted(m) + AUTH_SALT);
  }
  /* 真实前端 nu()（chunk-vendors 1430530）case 31 的完整时序：
       d = x({...16...},"sphttps","1"); a && (d.defn=a);   // 17 键
       Jc.getSdkData(d, cb)  →  xu(d) 算 yspsdkinput（此时的 d 是 17 键）
       d.rand_str = uu();                                  // 18 键
       d["signature"] = au(C({}, d))                       // 对 18 键算
       发出 19 键 body
     au() = 键 sort() → k=decodeURI(v) 用 & 连 → 末尾拼 Tc(0f$IVHi9Qno?G) → hex_md5
     xu() = 键 localeCompare 排序 → k=decodeURI(v) 用 & 连 → hex_md5（不加盐）
     两者排序口径不同，不能混用；v1.3 误删 rand_str/signature 后站点直接回 c=-1。 */
  function auSign(map) {
    var keys = [], v, i;
    for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) keys.push(k);
    keys.sort();                       // au/su 用的是默认 sort()
    var out = [];
    for (i = 0; i < keys.length; i++) {
      v = map[keys[i]];
      if (Object.prototype.toString.call(v) === '[object Array]') v = v.join();
      out.push(keys[i] + '=' + decodeURI(v == null ? '' : String(v)));
    }
    return md5(out.join('&') + LIVE_SALT);
  }
  function liveBody(p, seconds) {
    var m = {
      // 真实前端：d=x({...,stream:i||"",...})，调用方通常不传 stream → 空串。
      // v1.4 写死 '2' 是唯一可由源码确证的取值偏差。
      cnlid: String(p.ch[0]), livepid: String(p.ch[1]), stream: '', guid: p.guid,
      cKey: createCKey(String(p.ch[0]), p.guid, seconds), adjust: '1', sphttps: '1',
      platform: PLATFORM, cmd: '2', encryptVer: '8.1', dtype: '1', devid: 'devid',
      otype: 'ojson', appVer: APP_VERSION, app_version: APP_VERSION,
      channel: 'ysp_tx', defn: p.defn
    };
    m.rand_str = p.liveRandom;
    m.signature = auSign(m);           // 18 键（不含 signature 自身）
    return JSON.stringify(m);
  }
  /* 真实前端 xu()/Gc()：对 getSdkData 收到的 d（17 键）按 localeCompare 排序，
     拼 k=decodeURI(v) 后 hex_md5。rand_str/signature 是 getSdkData 之后才追加的，
     算 input 时必须剔除，否则与站点口径不符。 */
  function sdkInput(body, mode) {
    var o = JSON.parse(body), keys = [], i;
    // mode: '17' 剔除 rand_str+signature（前端 getSdkData 时序）
    //       '18' 只剔除 signature（服务端若按 au() 的 18 键基准）
    //       '19' 全键（服务端若直接对收到的 body 重算）
    if (mode !== '19') delete o.signature;
    if (mode === '17' || mode === undefined) delete o.rand_str;
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) keys.push(k);
    keys.sort(function (a, b) { return a.localeCompare(b); });
    var parts = [];
    for (i = 0; i < keys.length; i++) {
      var v = o[keys[i]];
      if (Object.prototype.toString.call(v) === '[object Array]') v = v.join();
      parts.push(keys[i] + '=' + decodeURI(v == null ? '' : String(v)));
    }
    return md5(parts.join('&'));
  }
  function ticket(p, seconds) {
    var plain = p.ch[1] + '&' + seconds + '&' + p.guid + '&' + APP_ID + '&' + p.ticketRandom;
    var out = '';
    for (var i = 0; i < plain.length; i++) {
      var key = (i * 2 + 2 <= TICKET_KEY.length)
        ? parseInt(TICKET_KEY.substring(i * 2, i * 2 + 2), 16) : 0;
      var b = plain.charCodeAt(i) ^ key;
      out += (b < 16 ? '0' : '') + b.toString(16);
    }
    return out;
  }
  function headers(p, json) {
    return {
      'User-Agent': UA,
      // 真 Chromium 会自动附 Client Hints；ku9 同步桥走 Java/OkHttp 不会，
      // 故手动补齐，且版本与上面的 UA 自洽（Chrome/148 + Windows）。
      'sec-ch-ua': '"Chromium";v="148", "Google Chrome";v="148", "Not:A-Brand";v="8"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"',
      'Accept-Language': 'zh-CN,zh;q=0.9',
      'Origin': 'https://www.yangshipin.cn',
      'Referer': 'https://www.yangshipin.cn/',
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': json ? 'application/json;charset=UTF-8'
        : 'application/x-www-form-urlencoded;charset=UTF-8',
      'yspappid': APP_ID,
      'Cookie': 'guid=' + p.guid + '; versionName=99.99.99; versionCode=999999; '
        + 'vplatform=109; platformVersion=Chrome; deviceModel=148; newLogin=1; '
        + 'pc_version=1.1.16; ysp_uinfo_pc=; nseqId=1; nrequest-id=' + p.requestId
    };
  }

  // ---------------------------------------------------------------- 桥与签名钩子
  function req(method, u, h, body) {
    var t = method === 'POST' ? ku9.post(u, h, body) : ku9.get(u, h);
    if (!t) throw new Error('央视频 ' + method + ' 请求失败（同步桥返回空）：' + u.split('?')[0]);
    var j;
    try { j = JSON.parse(t); } catch (e) { throw new Error('央视频响应非 JSON：' + u.split('?')[0]); }
    return j;
  }
  function signer() {
    if (!global.__YSP_SIGN__) {
      try {
        global.__YSP_SIGN__ = new PureSigner();
        global.__YSPSIGN__ = global.__YSP_SIGN__;
      } catch (e) {
        throw new Error('签名器初始化失败：' + ((e && e.message) || e));
      }
    }
    var s = global.__YSP_SIGN__;
    if (!s || typeof s.tokenRnd !== 'function' || typeof s.sign !== 'function')
      throw new Error('缺少 __YSP_SIGN__ 签名钩子（tokenRnd / sign）');
    return s;
  }
  function validUrl(u) {
    return typeof u === 'string' && /^https?:\/\//.test(u) && u.indexOf('.m3u8') >= 0;
  }
  /** 在 data 里宽取一条可用 HLS：playurl 优先，再递归两层（含数组、lr 线路表）。 */
  function scan(o, depth) {
    if (!o || typeof o !== 'object' || depth > 4) return '';
    if (Object.prototype.hasOwnProperty.call(o, 'playurl') && validUrl(o.playurl)) return o.playurl;
    for (var k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
      var v = o[k];
      if (validUrl(v)) return v;
      if (v && typeof v === 'object') {
        var r = scan(v, depth + 1);
        if (r) return r;
      }
    }
    return '';
  }
  function pickUrl(d) { return scan(d, 0); }

  /** 站点下发的 chanll.code：base64 → 表达式 → 全局 eval 取 revoi 值。 */
  var noRevoi = function () { return false; };
  function revoi(d) {
    try {
      var o = d && d.chanll ? (typeof d.chanll === 'string' ? JSON.parse(d.chanll) : d.chanll) : null;
      var code = o && o.code ? atob(String(o.code)) : '';
      if (!code) return '';
      return String(global.eval(code));
    } catch (e) { return ''; }
  }

  // ---------------------------------------------------------------- 三步
  function resolve(p, nowMs) {
    var h0 = headers(p, false);
    var auth = req('POST', API + 'auth', h0, authBody(p));
    var data = auth && auth.data;
    if (!auth || auth.code !== 0 || !data || !data.token || !data.ts)
      throw new Error('央视频认证未返回 token/时间（code=' + (auth && auth.code) + '）');
    var playerToken = String(data.token);
    var sec = Number(data.ts);
    // 参考实现 YangshipinNativeResolver：设备钟偏差 >60s 不得沿用旧身份做 SDK 签名，
    // 用服务器时间重建 guid/requestId 并重新 auth（原来缺这一步）。
    if (Math.abs(sec * 1000 - nowMs) > 60000) {
      p = makePayload(p.ch, sec * 1000, p.defn);
      h0 = headers(p, false);
      auth = req('POST', API + 'auth', h0, authBody(p));
      data = auth && auth.data;
      if (!auth || auth.code !== 0 || !data || !data.token || !data.ts)
        throw new Error('央视频校时认证失败（code=' + (auth && auth.code) + '）');
      sec = Number(data.ts);
    }
    // 取证包 netlog 真实请求：&ts=1797407274480（13 位毫秒），不是 sec*1000 的整千值。
    // rnd 由 wasm 按 state.ts 算，与 URL 的 &ts= 必须是同一个值。
    var timestampMs = String(Math.round(nowMs));
    var s = signer();
    var rnd = s.tokenRnd(p.guid, timestampMs);
    if (!rnd) throw new Error('央视频签名随机数为空');

    var tokenUrl = 'https://h5access.yangshipin.cn/web/open/token?yspappid=' + APP_ID
      + '&guid=' + enc(p.guid)
      + '&vappid=59306155&vsecret=b42702bf7309a179d102f3d51b1add2fda0bc7ada64cb801'
      + '&raw=1&version=v1&ts=' + timestampMs + '&rnd=' + enc(rnd);
    var tk = req('GET', tokenUrl, h0, null);
    if (!tk || tk.ret !== 0 || !tk.data || !tk.data.token)
      throw new Error('央视频 SDK token 为空');

    var body = liveBody(p, sec);
    // oc=20301「签名验证失败」已到服务端验签层。取证包无 get_live_info 的
    // 请求/响应体，无法静态判定服务端按几键重算 xu、以及 state.token 取谁，
    // 故把能自洽的候选一次试完：auth / h5access 只发一次，仅重发 get_live_info。
    // 每格的 sig 都用该格自己的 input / token 重算，保证内部自洽。
    var MODES = p.modes || [
      ['17', 'sdk'], ['18', 'sdk'], ['19', 'sdk'], ['17', 'pt']
    ];
    var deadline = Date.now() + 9000;   // 宿主总超时 15s，留 6s 余量
    var report = [], live = null, d = null, u = '';
    for (var mi = 0; mi < MODES.length; mi++) {
      if (Date.now() > deadline - 2200) { report.push('budget'); break; }
      var mode = MODES[mi][0], tokMode = MODES[mi][1];
      var input = sdkInput(body, mode);
      var fullInput = input + '-' + p.guid + '-1-' + p.requestId;
      var tok = tokMode === 'pt' ? playerToken : String(tk.data.token);
      var sig = s.sign(p.guid, tok, fullInput);
      if (!sig) { report.push(mode + '/' + tokMode + ':nosig'); continue; }
      var h = headers(p, true);
      h['yspPlayerToken'] = playerToken;   // 与 netlog 真实请求头大小写一致
      h['yspticket'] = ticket(p, sec);
      h['seqid'] = '1';
      h['request-id'] = p.requestId;
      h['yspsdkinput'] = input;
      h['yspsdksign'] = sig + '-' + fullInput;
      live = req('POST', API + 'get_live_info', h, body);
      d = live && live.data;
      u = pickUrl(d);
      if (live && live.code === 0 && validUrl(u)) {
        // 站点挑战：data.chanll.code 是 base64 的一段表达式，eval 得 revoi 值。
        if (!noRevoi(d)) {
          var rv = revoi(d);
          if (rv && String(u).indexOf('revoi=') < 0) u += '&revoi=' + encodeURIComponent(rv);
        }
        if (d.extended_param && String(u).indexOf(String(d.extended_param)) < 0)
          u += String(d.extended_param);
        if (mi > 0) u += '&ilatv_sig=' + mode + '-' + tokMode;  // 命中口径回传，便于固化
        return u;
      }
      report.push(mode + '/' + tokMode + ':oc=' + (live ? live.code : 'null')
        + '/' + String((live && live.msg) || (d && d.errinfo) || '-').slice(0, 10));
    }
    var x = ['全失败' + report.length + '格'];
    for (var ri = 0; ri < report.length; ri++) x.push(report[ri]);
    x.push('in=' + sdkInput(body, '17').slice(0, 8));
    x.push('bk=' + Object.keys(JSON.parse(body)).length);
    throw new Error('软失败 ' + x.join(' '));
  }

  // ---------------------------------------------------------------- 入口
  function param(u, name) {
    var q = String(u || '').split('?')[1] || '', ps = q.split('&');
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i].split('=');
      if (decodeURIComponent(p[0]) === name)
        return decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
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
    // cjs cmg.m3u 只给 pid；无 cnlid 映射时按 legacy 口径用 pid 兼作 cnlid，
    // 命中与否由 get_live_info 回答，失败信息会带出内层 code/errinfo。
    if (/^\d{6,12}$/.test(id)) return [id, id];
    throw new Error('未知频道：' + id + '（可用表内名称 / livepid / cnlid:livepid）');
  }
  function main(item) {
    var raw = item && item.url;
    if (param(raw, 'diag')) {
      var info = ['md5=' + (typeof md5), 'ku9=' + (typeof ku9), 'appid=' + APP_ID];
      try {
        var sg = signer();
        info.push('signer=ok');
        info.push('rnd=' + sg.tokenRnd('mxptvrwh_70m87w9gnzu', '1797407274480'));
      } catch (e) { info.push('ERR=' + ((e && e.message) || e)); }
      throw new Error('自检: ' + info.join(' | '));
    }
    var id = param(raw, 'id') || param(raw, 'pid');
    var ch = resolveChannel(id);
    var defn = param(raw, 'defn') || 'fhd';
    if (['fhd', 'shd', 'hd'].indexOf(defn) < 0) defn = 'fhd';
    noRevoi = function () { return !!param(raw, 'norevoi'); };
    var now = Date.now();
    var p = makePayload(ch, now, defn);
    // &sig=17|18|19|17pt|18pt|19pt|all(默认) —— 单格用于固化，all 用于一次试完
    var sm = param(raw, 'sig');
    if (sm && sm !== 'all') {
      var pt = sm.indexOf('pt') >= 0, md = sm.replace('pt', '');
      if (['17', '18', '19'].indexOf(md) >= 0) p.modes = [[md, pt ? 'pt' : 'sdk']];
    }
    return { url: resolve(p, now) };
  }

  // ★ 顶层零副作用：签名器延迟到 main() 内部才构造，保证任何异常都落在
  // buildJs 的 try 内，evaluateJavascript 永远拿到可诊断的 String。
  global.__YSP_SIGN__ = null;
  global.__YSPSIGN__ = null;
  global.main = main;
  global.__YSPV2__ = { md5: md5, createCKey: createCKey, liveBody: liveBody,
    sdkInput: sdkInput, ticket: ticket, headers: headers, resolveChannel: resolveChannel };
})(typeof window !== 'undefined' ? window : this);
