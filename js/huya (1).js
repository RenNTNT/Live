/* 虎牙直播源解析（桌面站取流优先，移动站兜底）。兼容 nTv / KU9 同步脚本执行环境。
   契约：main(item) → {url: 直链}，失败抛异常（JsResolver 会展示 reason）。

   用法（把本文件放到任意可 http(s) 访问的位置，例如 GitHub Raw / Gist / 自建静态站）：
     js:https://<host>/huya.js?id=949527
     js:https://<host>/huya.js?u=https://www.huya.com/949527
     js:https://<host>/huya.js?u=https://m.huya.com/949527

   取流链：
     1. 先拉桌面站 https://www.huya.com/<房间号>，从 hyPlayerConfig 里抽
        sFlvUrl / sStreamName / sFlvAntiCode（原画线路），直接拼 .flv 直链——
        桌面站 antiCode 是服务端现算的 wsSecret/wsTime，无需本地重算。
     2. 桌面站被风控 / 未开播时，回退移动站 m.huya.com 的 liveLineUrl，
        内联 md5 重算 wsSecret 拼 flv 直链。
   与吉林台 jltv.js 的区别：虎牙直链多数 CDN 校验 Referer，建议频道条目配
   #EXTVLCOPT:http-referrer=https://www.huya.com/（或让播放内核透传 referer）。
   虎牙接口 / 签名会不定期调整，失败时脚本会给出明确原因。 */
function main(item) {
    var roomId = parseRoomId(item);
    var url = fromDesktop(roomId);
    if (url) return { url: url };
    return { url: fromMobile(roomId) };
}

function parseRoomId(item) {
    var sourceUrl = item && item.url ? String(item.url) : String(item || '');
    var roomId = '';
    var idMatch = sourceUrl.match(/[?&]id=([^&#]+)/i);
    if (idMatch) roomId = decodeURIComponent(idMatch[1]);
    if (!roomId) {
        var uMatch = sourceUrl.match(/[?&]u=([^&#]+)/i);
        if (uMatch) roomId = decodeURIComponent(uMatch[1]);
    }
    var huya = String(roomId || '').match(/huya\.com\/(\d+)/i);
    if (huya) roomId = huya[1];
    roomId = String(roomId || '').replace(/\D/g, '');
    if (!roomId) throw new Error('没有找到虎牙房间号（用 id=数字 或 u=房间链接）');
    return roomId;
}

/* 桌面站：从 hyPlayerConfig 里抽原画 flv 直链。 */
function fromDesktop(roomId) {
    var headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
            + '(KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36',
        'Referer': 'https://www.huya.com/'
    };
    var html = ku9.get('https://www.huya.com/' + roomId, headers);
    if (!html) return '';

    var streamName = match1(html, /"sStreamName"\s*:\s*"([^"]+)"/);
    var flvUrl = match1(html, /"sFlvUrl"\s*:\s*"([^"]+)"/);
    var antiCode = match1(html, /"sFlvAntiCode"\s*:\s*"([^"]+)"/);
    if (!streamName || !flvUrl || !antiCode) return '';

    flvUrl = flvUrl.replace(/^http:/, 'https:');
    return flvUrl + '/' + streamName + '.flv?' + antiCode;
}

/* 移动站兜底：liveLineUrl(base64) → 解码流模板 → 重算 wsSecret。 */
function fromMobile(roomId) {
    var headers = {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 12; SM-G9910) AppleWebKit/537.36 '
            + '(KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36',
        'Referer': 'https://m.huya.com/'
    };
    var html = ku9.get('https://m.huya.com/' + roomId, headers);
    if (!html) throw new Error('虎牙房间页没有返回数据（桌面站与移动站均失败）');

    var liveLineUrl = match1(html, /"liveLineUrl"\s*:\s*"([^"]*)"/);
    if (!liveLineUrl) liveLineUrl = match1(html, /"streamInfo"\s*:\s*"([^"]*)"/);
    if (liveLineUrl) {
        try { liveLineUrl = JSON.parse('"' + liveLineUrl.replace(/\\"/g, '\\"') + '"'); }
        catch (e) { /* 保留原样 */ }
    }
    if (!liveLineUrl) throw new Error('房间页里没有取到流信息（可能未开播或房间不存在）');

    var line = liveLineUrl;
    if (/^[A-Za-z0-9+/=_-]+$/.test(line) && line.length > 40) {
        try { line = b64decode(line); } catch (e) { line = liveLineUrl; }
    }
    if (line.indexOf('replay') >= 0) throw new Error('直播间在放录像，非实时流');
    if (line.indexOf('//') === 0) line = 'https:' + line;

    var url = makeRealUrl(line);
    if (!url) throw new Error('重算虎牙流地址签名失败');
    return url.split('hls').join('flv').split('m3u8').join('flv');
}

function match1(s, re) {
    var m = String(s || '').match(re);
    return m ? m[1] : '';
}

/* 把带 wsSecret/wsTime/fm 的流模板重算成当前时间可用的直链。
   算法与 real-url / yt-dlp 对虎牙移动站的处理一致：
   seqid = 当前时间(100ns)，wsSecret = md5(fm前缀_0_流名_seqid_wsTime)。 */
function makeRealUrl(e) {
    if (!e) return '';
    var q = e.indexOf('?');
    if (q < 0) return '';
    var path = e.slice(0, q);
    var query = e.slice(q + 1);
    var seg = path.split('/');
    var streamName = seg[seg.length - 1].replace(/\.(flv|m3u8)$/i, '');

    // 只拆前 3 个 &：fm/wsTime 一定在最前面，剩下的是 ctype/txyp/fs/sphdcdn… 原样保留
    var chunks = [], cur = query;
    for (var k = 0; k < 3; k++) {
        var ix = cur.indexOf('&');
        if (ix < 0) break;
        chunks.push(cur.slice(0, ix));
        cur = cur.slice(ix + 1);
    }
    chunks.push(cur);
    var keep = [];
    for (var j = 0; j < chunks.length; j++) {
        if (chunks[j] !== '') keep.push(chunks[j]);
    }
    var params = {};
    for (var j2 = 0; j2 < keep.length; j2++) {
        var eq = keep[j2].indexOf('=');
        if (eq >= 0) params[keep[j2].slice(0, eq)] = keep[j2].slice(eq + 1);
    }

    var fm = params.fm || '';
    try { fm = decodeURIComponent(fm); } catch (e2) { }
    var dec;
    try { dec = b64decode(fm); } catch (e2) { return ''; }
    var p = dec.split('_')[0];
    if (!p) return '';

    var seqid = String(Math.floor(Date.now() * 10));   // 秒 * 1e7 == 毫秒 * 10
    var wsTime = params.wsTime || '';
    var t = '0';                                        // u=0：未登录游客
    var hash = p + '_' + t + '_' + streamName + '_' + seqid + '_' + wsTime;
    var wsSecret = md5(hash);

    var rest = keep[keep.length - 1];                   // ctype=…&txyp=…&fs=… 原样带回
    return path + '?wsSecret=' + wsSecret + '&wsTime=' + wsTime
        + '&u=' + t + '&seqid=' + seqid + '&' + rest;
}

function b64decode(s) {
    if (typeof atob === 'function') {
        return atob(String(s).replace(/-/g, '+').replace(/_/g, '/'));
    }
    throw new Error('no atob');
}

/* ---- 内联 MD5（WebView 无现成 md5，必须自带） ---- */
function md5(str) {
    function add32(a, b) { return (a + b) & 0xFFFFFFFF; }
    function cmn(q, a, b, x, s, t) {
        a = add32(add32(a, q), add32(x, t));
        return add32((a << s) | (a >>> (32 - s)), b);
    }
    function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
    function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
    function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
    function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }

    function utf8Bytes(s) {
        var out = [];
        for (var i = 0; i < s.length; i++) {
            var code = s.charCodeAt(i);
            if (code < 0x80) { out.push(code); }
            else if (code < 0x800) {
                out.push(0xC0 | (code >> 6), 0x80 | (code & 0x3F));
            } else if (code < 0xD800 || code >= 0xE000) {
                out.push(0xE0 | (code >> 12), 0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
            } else {
                i++;
                code = 0x10000 + (((code & 0x3FF) << 10) | (s.charCodeAt(i) & 0x3FF));
                out.push(0xF0 | (code >> 18), 0x80 | ((code >> 12) & 0x3F),
                    0x80 | ((code >> 6) & 0x3F), 0x80 | (code & 0x3F));
            }
        }
        return out;
    }

    var bytes = utf8Bytes(String(str || ''));
    var len = bytes.length;
    var blocks = ((len + 8) >> 6) + 1;              // 需要的 64 字节块数
    var words = [];
    for (var w = 0; w < blocks * 16; w++) words.push(0);
    var i2;
    for (i2 = 0; i2 < len; i2++) {
        words[i2 >> 2] |= bytes[i2] << ((i2 & 3) * 8);
    }
    words[i2 >> 2] |= 0x80 << ((i2 & 3) * 8);
    words[blocks * 16 - 2] = len * 8;               // 位长度（低 32 位）

    var a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476;
    var x = [], k, AA, BB, CC, DD;
    for (var i3 = 0; i3 < words.length; i3 += 16) {
        AA = a; BB = b; CC = c; DD = d;
        for (k = 0; k < 16; k++) x[k] = words[i3 + k];

        a = ff(a, b, c, d, x[0], 7, -680876936); d = ff(d, a, b, c, x[1], 12, -389564586);
        c = ff(c, d, a, b, x[2], 17, 606105819); b = ff(b, c, d, a, x[3], 22, -1044525330);
        a = ff(a, b, c, d, x[4], 7, -176418897); d = ff(d, a, b, c, x[5], 12, 1200080426);
        c = ff(c, d, a, b, x[6], 17, -1473231341); b = ff(b, c, d, a, x[7], 22, -45705983);
        a = ff(a, b, c, d, x[8], 7, 1770035416); d = ff(d, a, b, c, x[9], 12, -1958414417);
        c = ff(c, d, a, b, x[10], 17, -42063); b = ff(b, c, d, a, x[11], 22, -1990404162);
        a = ff(a, b, c, d, x[12], 7, 1804603682); d = ff(d, a, b, c, x[13], 12, -40341101);
        c = ff(c, d, a, b, x[14], 17, -1502002290); b = ff(b, c, d, a, x[15], 22, 1236535329);

        a = gg(a, b, c, d, x[1], 5, -165796510); d = gg(d, a, b, c, x[6], 9, -1069501632);
        c = gg(c, d, a, b, x[11], 14, 643717713); b = gg(b, c, d, a, x[0], 20, -373897302);
        a = gg(a, b, c, d, x[5], 5, -701558691); d = gg(d, a, b, c, x[10], 9, 38016083);
        c = gg(c, d, a, b, x[15], 14, -660478335); b = gg(b, c, d, a, x[4], 20, -405537848);
        a = gg(a, b, c, d, x[9], 5, 568446438); d = gg(d, a, b, c, x[14], 9, -1019803690);
        c = gg(c, d, a, b, x[3], 14, -187363961); b = gg(b, c, d, a, x[8], 20, 1163531501);
        a = gg(a, b, c, d, x[13], 5, -1444681467); d = gg(d, a, b, c, x[2], 9, -51403784);
        c = gg(c, d, a, b, x[7], 14, 1735328473); b = gg(b, c, d, a, x[12], 20, -1926607734);

        a = hh(a, b, c, d, x[5], 4, -378558); d = hh(d, a, b, c, x[8], 11, -2022574463);
        c = hh(c, d, a, b, x[11], 16, 1839030562); b = hh(b, c, d, a, x[14], 23, -35309556);
        a = hh(a, b, c, d, x[1], 4, -1530992060); d = hh(d, a, b, c, x[4], 11, 1272893353);
        c = hh(c, d, a, b, x[7], 16, -155497632); b = hh(b, c, d, a, x[10], 23, -1094730640);
        a = hh(a, b, c, d, x[13], 4, 681279174); d = hh(d, a, b, c, x[0], 11, -358537222);
        c = hh(c, d, a, b, x[3], 16, -722521979); b = hh(b, c, d, a, x[6], 23, 76029189);
        a = hh(a, b, c, d, x[9], 4, -640364487); d = hh(d, a, b, c, x[12], 11, -421815835);
        c = hh(c, d, a, b, x[15], 16, 530742520); b = hh(b, c, d, a, x[2], 23, -995338651);

        a = ii(a, b, c, d, x[0], 6, -198630844); d = ii(d, a, b, c, x[7], 10, 1126891415);
        c = ii(c, d, a, b, x[14], 15, -1416354905); b = ii(b, c, d, a, x[5], 21, -57434055);
        a = ii(a, b, c, d, x[12], 6, 1700485571); d = ii(d, a, b, c, x[3], 10, -1894986606);
        c = ii(c, d, a, b, x[10], 15, -1051523); b = ii(b, c, d, a, x[1], 21, -2054922799);
        a = ii(a, b, c, d, x[8], 6, 1873313359); d = ii(d, a, b, c, x[15], 10, -30611744);
        c = ii(c, d, a, b, x[6], 15, -1560198380); b = ii(b, c, d, a, x[13], 21, 1309151649);
        a = ii(a, b, c, d, x[4], 6, -145523070); d = ii(d, a, b, c, x[11], 10, -1120210379);
        c = ii(c, d, a, b, x[2], 15, 718787259); b = ii(b, c, d, a, x[9], 21, -343485551);

        a = add32(a, AA); b = add32(b, BB); c = add32(c, CC); d = add32(d, DD);
    }

    function toHex(n) {
        var s = '';
        for (var j = 0; j < 4; j++) {
            s += ((n >> (j * 8)) & 0xFF).toString(16).length < 2
                ? '0' + ((n >> (j * 8)) & 0xFF).toString(16)
                : ((n >> (j * 8)) & 0xFF).toString(16);
        }
        return s;
    }
    return toHex(a) + toHex(b) + toHex(c) + toHex(d);
}
