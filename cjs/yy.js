function main(item) {
    var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
           + '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    var REFERER = 'https://www.yy.com/';
    var PAGE_HEADERS = { 'User-Agent': UA, 'Referer': REFERER,
                         'Cache-Control': 'no-cache',
                         'Accept': 'application/json,text/plain,*/*' };
    var PLAY_HEADERS = { 'User-Agent': UA, 'Referer': REFERER };
    var BURST_WINDOW_MS = 60 * 1000;
    var BURST_MAX_ROOMS = 20;
    var ADDR_TTL_MS = 60 * 1000;
    var CACHE_VER = 'v2';

    function log(s) { if (typeof ku9.log === 'function') ku9.log('[yy] ' + s); }
    function getQuery(u, k) {
        if (typeof ku9.getQuery === 'function') return ku9.getQuery(u, k);
        var m = String(u).match(new RegExp('[?&]' + k + '=([^&#]*)'));
        if (!m) return '';
        try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
    }
    function setCache(k, obj, ttl) {
        if (typeof ku9.setCache === 'function') ku9.setCache(k, JSON.stringify(obj), ttl);
    }
    function readCache(k) {
        if (typeof ku9.getCache !== 'function') return null;
        var s = ku9.getCache(k);
        if (!s) return null;
        try { return JSON.parse(s); } catch (e) { return null; }
    }
    function httpGet(url) {
        if (typeof ku9.get === 'function') return ku9.get(url, PAGE_HEADERS);
        if (typeof ku9.request === 'function') {
            var r = ku9.request(url, 'GET', PAGE_HEADERS, '', true);
            return r && r.code === 200 && r.body ? r.body : '';
        }
        return '';
    }
    function fail(msg) { throw new Error('yy: ' + msg); }

    var u = (item && item.url) ? String(item.url) : String(item || '');
    var raw = getQuery(u, 'id') || getQuery(u, 'rid') || getQuery(u, 'room')
            || (item && (item.id || item.room)) || '';
    raw = String(raw).trim();
    var explicitSsid = getQuery(u, 'ssid');
    var wantRaw = getQuery(u, 'raw') === '1';
    var fresh = getQuery(u, 'fresh') === '1';

    var sid = '', ssid = '';
    if (/^https?:\/\//i.test(raw)) {
        var mm = /^(https?):\/\/([^/:?#]+)(?::(\d+))?(\/[^?#]*)?/i.exec(raw);
        if (!mm || mm[3] || !/^(yy\.com|www\.yy\.com)$/i.test(mm[2])) {
            fail('直播间地址只认 yy.com / www.yy.com，且不能带端口或凭据');
        }
        raw = (mm[4] || '').replace(/^\/+/, '').replace(/\/+$/, '');
    }
    var seg = raw.split('/');
    if (seg.length > 2 || !/^[1-9]\d{0,9}$/.test(seg[0])) {
        fail('房间号无效（应为 1~10 位、首位非 0，或 sid/ssid 形式）');
    }
    sid = seg[0];
    ssid = explicitSsid || seg[1] || sid;
    if (!/^[1-9]\d{0,9}$/.test(ssid)) fail('子频道号（ssid）无效');
    if (explicitSsid && seg[1]) fail('ssid 参数与 id 里的子频道号重复');

    var now = new Date().getTime();

    var bk = 'yy_' + CACHE_VER + '_burst';
    var b = readCache(bk) || {};
    if (!b.ts || now - b.ts > BURST_WINDOW_MS) b = { ts: now, rooms: [] };
    var rs = b.rooms || [];
    if (rs.indexOf(sid) < 0) rs.push(sid);
    setCache(bk, { ts: b.ts, rooms: rs }, BURST_WINDOW_MS);
    if (rs.length > BURST_MAX_ROOMS) {
        fail('60 秒内取了超过 ' + BURST_MAX_ROOMS + ' 个房间（防扫台），稍后再试');
    }

    var key = 'yy_' + CACHE_VER + '_addr_' + sid + '_' + ssid;
    if (fresh) setCache(key, '', 1000);
    var cached = fresh ? null : readCache(key);
    if (cached && cached.addr && cached.ts && now - cached.ts < ADDR_TTL_MS) {
        log('复用临时地址 ' + sid + '/' + ssid + '（' + Math.round((ADDR_TTL_MS - (now - cached.ts)) / 1000) + 's 内）');
        return handOut(cached.addr, wantRaw);
    }

    var api = 'https://interface.yy.com/hls/get/stream/15013/xv_' + sid + '_' + ssid
            + '_0_0_0/15013/xa_' + sid + '_' + ssid + '_0_0_0?source=h5player&type=flv';
    var body = '';
    try { body = httpGet(api); } catch (e) { log('取址请求异常（脱敏）'); }
    if (!body) fail('取址接口无回包（出口被拒或超时）');
    var data;
    try { data = JSON.parse(body); } catch (e) { fail('取址回包不是 JSON（可能是拦截页）'); }
    var addr = data && data.hls;
    if (typeof addr !== 'string' || !addr) fail('取址回包没有 hls 字段（房间未开播或接口改版）');
    addr = addr.replace(/^\s+/, '');
    if (/^http:\/\//i.test(addr)) {
        addr = 'https://' + addr.slice(7);
        log('接口回 http 地址，已升 https 后继续校验');
    }
    var z = splitUrl(addr);
    checkOfficialHost(z.host);
    var strict = /^[a-z0-9-]+-flv-web\.yy\.com$/i.test(z.host);
    var pathPart = z.path;
    if (/\.m3u8$/i.test(pathPart)) checkM3u8Url(addr, sid, ssid, strict);
    else if (/\.flv$/i.test(pathPart) || (!strict && /xv_\d+_\d+/.test(pathPart))) {
        checkFlvUrl(addr, sid, ssid, strict);
    } else fail('取址回包既不是 FLV 也不是 M3U8（' + pathPart.split('/').pop() + '）');

    setCache(key, { addr: addr, ts: now }, ADDR_TTL_MS);
    log('取址成功 ' + sid + '/' + ssid + '，临时地址保留 ' + Math.round(ADDR_TTL_MS / 1000) + 's');
    return handOut(addr, wantRaw);

    function handOut(a, raw) {
        var isM3u8 = /\.m3u8(?:\?|$)/i.test(a);
        if (isM3u8 && !raw && typeof ku9.hls === 'function') {
            log('本机 /hls 代理下发');
            return { url: ku9.hls(a, { ua: UA, ref: REFERER, h: PLAY_HEADERS }),
                     headers: PLAY_HEADERS, referer: REFERER, userAgent: UA };
        }
        if (!isM3u8) log('HTTP-FLV 直出：项目侧由服务端 pipeFlv 转发，纯 js 需播放器支持 FLV');
        return { url: a, headers: PLAY_HEADERS, referer: REFERER, userAgent: UA };
    }

    function splitUrl(a) {
        var m = /^(https?):\/\/([^/?#:]+)(?::(\d+))?(\/[^#?]*)?(\?[^#]*)?(#.*)?$/i.exec(a);
        if (!m) fail('取址回包不是合法 URL');
        if (m[1].toLowerCase() !== 'https') fail('取址地址不是 HTTPS');
        if (m[3] || m[6]) fail('取址地址带端口或片段，按项目口径拒绝');
        return { host: m[2], path: m[4] || '' };
    }
    function checkOfficialHost(host) {
        if (!/(^|\.)(yy|yystatic)\.com$/i.test(host)) {
            fail('取址地址不是官网域名（' + host + '）');
        }
    }
    function checkPath(p, s, sub) {
        if (p.indexOf('/live/15013_xv_' + s + '_' + sub + '_') !== 0) {
            fail('取址地址路径与本房间主/子频道不符');
        }
    }
    function checkFlvUrl(a, s, sub, strict) {
        var z = splitUrl(a);
        checkOfficialHost(z.host);
        if (strict) checkPath(z.path, s, sub);
        else log('官方代理域名 ' + z.host + '，跳过 -flv-web 精确路径校验');
    }
    function checkM3u8Url(a, s, sub, strict) {
        var z = splitUrl(a);
        checkOfficialHost(z.host);
        if (strict) checkPath(z.path, s, sub);
        if (!/\.m3u8$/i.test(z.path)) fail('M3U8 路径不是 .m3u8 结尾');
    }
}
