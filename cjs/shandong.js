var PULSE = 'https://feiying.litenews.cn/api/v1/auth/pulse';
var PAGE = 'https://v.iqilu.com/live/';
var UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 '
       + '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
var CACHE_VER = 'v2';
var CHANNEL_TTL = 4 * 60 * 60 * 1000;
var STREAM_TTL = 30 * 60 * 1000;
var SHORT_TTL = 15 * 1000;

var CHANNELS = {
    sdtv: ['山东卫视', '山东卫视'],
    qlpd: ['齐鲁频道', '齐鲁频道'],
    ggpd: ['山东新闻', '新闻频道'],
    typd: ['山东体育休闲', '体育休闲频道'],
    shpd: ['山东生活', '生活频道'],
    zypd: ['山东综艺', '综艺频道'],
    nkpd: ['山东农科', '农科频道'],
    yspd: ['山东文旅', '文旅频道'],
    sepd: ['山东少儿', '少儿频道']
};

function main(item) {
    var u = item && item.url ? String(item.url) : String(item || '');
    var id = qs(u, 'id') || 'sdtv';
    var m = /^(?:iqilu-)?([a-z0-9]{2,12})$/.exec(id);
    if (m) id = m[1];
    var def = CHANNELS[id];
    if (!def) throw new Error('山东台：未知频道 ' + id + '（可用 '
        + Object.keys(CHANNELS).join('/') + '）');
    return resolve(id, def, qs(u, 'fresh') === '1');
}

function resolve(id, def, fresh) {
    var now = new Date().getTime();
    var ck = 'sdp_' + CACHE_VER + '_row_' + id;
    var row = fresh ? null : readCache(ck);
    if (!(row && row.expireAt > now && row.id && row.endpoint && row.signSecret && row.aesKey)) {
        var html = httpGet(PAGE + id + '/', { 'User-Agent': UA, 'Accept': 'text/html' });
        if (!html) throw new Error('山东台：频道页请求失败（' + id + '）。'
            + '官网会拦截境外网络，HTTP 567 即服务器不在大陆网络');
        var cid = capture(html, '_pdCid');
        var pageName = capture(html, '_pdName');
        var endpoint = capture(html, 'dF') + capture(html, 'aF');
        if (!/^\d{1,8}$/.test(cid)) throw new Error('山东台：频道页没有有效频道 ID（' + id + '）');
        if (pageName && pageName !== def[1]) throw new Error('山东台：频道页名称不符合预期（' + pageName + '）');
        if (!/^https:\/\/feiying\.litenews\.cn\/api\/v1\/auth\/exchange$/.test(endpoint)) {
            throw new Error('山东台：频道页鉴权接口不符合预期（' + endpoint + '）');
        }
        var signSecret = capture(html, 'mxpx'), aesKey = capture(html, 'aly');
        if (!(signSecret.length === 16 && aesKey.length === 16)) {
            var kb = httpGet(PULSE, {
                'User-Agent': UA, 'Origin': 'https://v.iqilu.com',
                'Referer': 'https://v.iqilu.com/', 'Accept': '*/*'
            });
            var kj = parseJson(kb);
            if (!kj || Number(kj.code) !== 1 || !kj.data) {
                throw new Error('山东台：播放密钥获取失败 | ' + snippet(kb));
            }
            aesKey = String(kj.data.a || '');
            signSecret = String(kj.data.b || '');
        }
        if (aesKey.length !== 16 || signSecret.length !== 16) {
            throw new Error('山东台：密钥长度无效（官网可能又改了取密钥方式）');
        }
        row = { id: cid, endpoint: endpoint, signSecret: signSecret,
                aesKey: aesKey, expireAt: now + CHANNEL_TTL };
        setCache(ck, row, CHANNEL_TTL);
    }

    var sk = 'sdp_' + CACHE_VER + '_url_' + id;
    var cached = readCache(sk);
    if (!fresh && cached && cached.expireAt > now && cached.url) {
        return { url: cached.url, headers: playHeaders(id) };
    }

    var ts = String(Math.floor(now));
    var sign = ku9.md5(row.id + ts + row.signSecret);
    var api = row.endpoint + '?t=' + ts + '&s=' + sign;
    var body = b64encode(aesCbcEncrypt(JSON.stringify({ channelMark: row.id }), row.aesKey));
    var text = httpPost(api, body, {
        'Content-Type': 'text/plain', 'User-Agent': UA,
        'Origin': 'https://v.iqilu.com', 'Referer': PAGE + id + '/', 'Accept': '*/*'
    });
    if (!text) throw new Error('山东台：播放鉴权失败（exchange 无响应）');
    var payload = parseJson(aesCbcDecrypt(text, row.aesKey));
    var url = payload && payload.data ? String(payload.data) : '';
    if (!payload || Number(payload.code) !== 1 || !/^https:\/\/[^\s]*\.iqilu\.com\/[^\s]*\.m3u8/i.test(url)) {
        throw new Error('山东台：' + String((payload && (payload.msg || payload.message)) || '返回中没有可用 HLS'));
    }
    var hm = /^https?:\/\/([^\/:?]+)/.exec(url);
    var host = hm ? hm[1] : '';
    var short = host === 'streamlive302.iqilu.com';
    setCache(sk, { url: url, expireAt: now + (short ? SHORT_TTL : STREAM_TTL) },
             short ? SHORT_TTL : STREAM_TTL);
    return { url: url, headers: playHeaders(id) };
}

function playHeaders(id) {
    return { 'User-Agent': UA, 'Origin': 'https://v.iqilu.com', 'Referer': PAGE + id + '/' };
}

function httpGet(url, headers) {
    var r = null;
    try {
        if (typeof ku9 !== 'undefined' && ku9.get) r = ku9.get(url, headers);
        if (!r && typeof ku9 !== 'undefined' && ku9.request) {
            r = ku9.request(url, 'GET', headers, '', false);
        }
    } catch (e) { return ''; }
    return asText(r);
}

function httpPost(url, body, headers) {
    var r = null;
    try {
        if (typeof ku9 !== 'undefined' && ku9.post) r = ku9.post(url, body, headers);
        if (!r && typeof ku9 !== 'undefined' && ku9.request) {
            r = ku9.request(url, 'POST', headers, body, false);
        }
    } catch (e) { return ''; }
    return asText(r);
}

function asText(r) {
    if (!r) return '';
    if (typeof r === 'string') return r;
    if (r.body) return String(r.body);
    if (r.text) return String(r.text);
    return '';
}

var SBOX = [
0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16];
var INV = new Array(256), RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36];
(function () { for (var i = 0; i < 256; i++) INV[SBOX[i]] = i; })();

function xtime(a) { return ((a << 1) ^ (a & 0x80 ? 0x1b : 0)) & 0xff; }
function mul(a, b) {
    var r = 0;
    for (var i = 0; i < 8; i++) { if (b & 1) r ^= a; a = xtime(a); b >>= 1; }
    return r & 0xff;
}
function expandKey(key) {
    var w = [], i;
    for (i = 0; i < 4; i++) w.push([key[4*i], key[4*i+1], key[4*i+2], key[4*i+3]]);
    for (i = 4; i < 44; i++) {
        var t = w[i-1].slice();
        if (i % 4 === 0) {
            t = [SBOX[t[1]], SBOX[t[2]], SBOX[t[3]], SBOX[t[0]]];
            t[0] ^= RCON[i/4 - 1];
        }
        w.push([w[i-4][0]^t[0], w[i-4][1]^t[1], w[i-4][2]^t[2], w[i-4][3]^t[3]]);
    }
    return w;
}
function addRoundKey(s, w, r) {
    for (var c = 0; c < 4; c++) for (var i = 0; i < 4; i++) s[c][i] ^= w[r*4+c][i];
}
function encBlock(b, w) {
    var s = [[],[],[],[]], c, i, r;
    for (c = 0; c < 4; c++) for (i = 0; i < 4; i++) s[c][i] = b[c*4+i];
    addRoundKey(s, w, 0);
    for (r = 1; r <= 10; r++) {
        for (c = 0; c < 4; c++) for (i = 0; i < 4; i++) s[c][i] = SBOX[s[c][i]];
        for (i = 1; i < 4; i++) { var t = [s[0][i], s[1][i], s[2][i], s[3][i]];
            for (c = 0; c < 4; c++) s[c][i] = t[(c+i)%4]; }
        if (r !== 10) {
            for (c = 0; c < 4; c++) {
                var a = [s[c][0], s[c][1], s[c][2], s[c][3]];
                s[c][0] = mul(a[0],2)^mul(a[1],3)^a[2]^a[3];
                s[c][1] = a[0]^mul(a[1],2)^mul(a[2],3)^a[3];
                s[c][2] = a[0]^a[1]^mul(a[2],2)^mul(a[3],3);
                s[c][3] = mul(a[0],3)^a[1]^a[2]^mul(a[3],2);
            }
        }
        addRoundKey(s, w, r);
    }
    var out = [];
    for (c = 0; c < 4; c++) for (i = 0; i < 4; i++) out.push(s[c][i]);
    return out;
}
function decBlock(b, w) {
    var s = [[],[],[],[]], c, i, r;
    for (c = 0; c < 4; c++) for (i = 0; i < 4; i++) s[c][i] = b[c*4+i];
    addRoundKey(s, w, 10);
    for (r = 9; r >= 0; r--) {
        for (i = 1; i < 4; i++) { var t = [s[0][i], s[1][i], s[2][i], s[3][i]];
            for (c = 0; c < 4; c++) s[c][i] = t[(c+4-i)%4]; }
        for (c = 0; c < 4; c++) for (i = 0; i < 4; i++) s[c][i] = INV[s[c][i]];
        addRoundKey(s, w, r);
        if (r !== 0) {
            for (c = 0; c < 4; c++) {
                var a = [s[c][0], s[c][1], s[c][2], s[c][3]];
                s[c][0] = mul(a[0],14)^mul(a[1],11)^mul(a[2],13)^mul(a[3],9);
                s[c][1] = mul(a[0],9)^mul(a[1],14)^mul(a[2],11)^mul(a[3],13);
                s[c][2] = mul(a[0],13)^mul(a[1],9)^mul(a[2],14)^mul(a[3],11);
                s[c][3] = mul(a[0],11)^mul(a[1],13)^mul(a[2],9)^mul(a[3],14);
            }
        }
    }
    var out = [];
    for (c = 0; c < 4; c++) for (i = 0; i < 4; i++) out.push(s[c][i]);
    return out;
}
function utf8Bytes(s) {
    var out = [], i;
    s = unescape(encodeURIComponent(String(s)));
    for (i = 0; i < s.length; i++) out.push(s.charCodeAt(i) & 0xff);
    return out;
}
function bytesUtf8(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
}
var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function b64encode(b) {
    var out = '', i;
    for (i = 0; i < b.length; i += 3) {
        var n = (b[i] << 16) | ((b[i+1] || 0) << 8) | (b[i+2] || 0);
        out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63)
             + (i+1 < b.length ? B64.charAt((n >> 6) & 63) : '=')
             + (i+2 < b.length ? B64.charAt(n & 63) : '=');
    }
    return out;
}
function b64decode(s) {
    s = String(s || '').replace(/[^A-Za-z0-9+/=]/g, '');
    var out = [], i;
    for (i = 0; i < s.length; i += 4) {
        var n = (B64.indexOf(s.charAt(i)) << 18) | (B64.indexOf(s.charAt(i+1)) << 12)
              | ((s.charAt(i+2) === '=' ? 0 : B64.indexOf(s.charAt(i+2))) << 6)
              | (s.charAt(i+3) === '=' ? 0 : B64.indexOf(s.charAt(i+3)));
        out.push((n >> 16) & 255);
        if (s.charAt(i+2) !== '=') out.push((n >> 8) & 255);
        if (s.charAt(i+3) !== '=') out.push(n & 255);
    }
    return out;
}
function aesCbcEncrypt(text, key) {
    var w = expandKey(utf8Bytes(key)), data = utf8Bytes(text);
    var pad = 16 - (data.length % 16);
    for (var p = 0; p < pad; p++) data.push(pad);
    var iv = utf8Bytes('0000000000000000'), out = [], prev = iv, i, j;
    for (i = 0; i < data.length; i += 16) {
        var blk = [];
        for (j = 0; j < 16; j++) blk.push(data[i+j] ^ prev[j]);
        prev = encBlock(blk, w);
        out = out.concat(prev);
    }
    return out;
}
function aesCbcDecrypt(text, key) {
    var w = expandKey(utf8Bytes(key)), data = b64decode(text);
    var iv = utf8Bytes('0000000000000000'), out = [], prev = iv, i, j;
    for (i = 0; i < data.length; i += 16) {
        var blk = data.slice(i, i+16), dec = decBlock(blk, w), plain = [];
        for (j = 0; j < 16; j++) plain.push(dec[j] ^ prev[j]);
        out = out.concat(plain);
        prev = blk;
    }
    var pad = out[out.length-1];
    if (pad > 0 && pad <= 16) out = out.slice(0, out.length - pad);
    return bytesUtf8(out);
}

function capture(html, name) {
    var m = String(html || '').match(new RegExp('\\bvar\\s+' + name + '\\s*=\\s*["\']([^"\']+)["\']'));
    return m ? m[1].trim() : '';
}
function qs(u, k) {
    var m = String(u || '').match(new RegExp('[?&]' + k + '=([^&#]*)'));
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
}
function snippet(s) { return String(s || '').replace(/\s+/g, ' ').substring(0, 160); }
function parseJson(s) { try { return JSON.parse(s); } catch (e) { return null; } }
function readCache(k) {
    try {
        var s = (typeof ku9 !== 'undefined' && ku9.getCache) ? ku9.getCache(k) : '';
        return s ? JSON.parse(s) : null;
    } catch (e) { return null; }
}
function setCache(k, o, ttl) {
    try { if (typeof ku9 !== 'undefined' && ku9.setCache) ku9.setCache(k, JSON.stringify(o), ttl); }
    catch (e) {}
}
