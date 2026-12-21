function main(item) {
    var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
           + '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    var REFERER = 'https://live.douyin.com/';
    var HOME = 'https://live.douyin.com/';
    var ENTER = 'https://live.douyin.com/webcast/room/web/enter/';
    var VER = 'v1';
    var TTWID_TTL = 6 * 60 * 60 * 1000;
    var ADDR_TTL = 30 * 60 * 1000;
    var QUALITIES = ['FULL_HD1', 'HD1', 'SD1'];
    var FALLBACK_TTWID = '1%7CcYDKE6vnBZV_3SjHNZkhh6LPMm10owFPz8i0xaJIci8%7C1797854487%7Cdfa390b2a7a351bbf4aaedced20a783f4ab89ca237fddb68de67b1546d2dc374';

    function log(s) { if (typeof ku9.log === 'function') ku9.log('[douyin] ' + s); }
    function fail(s) { throw new Error('douyin: ' + s); }
    function q(u, k) {
        if (typeof ku9.getQuery === 'function') return ku9.getQuery(u, k);
        var m = String(u).match(new RegExp('[?&]' + k + '=([^&#]*)'));
        if (!m) return '';
        try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
    }
    function cacheGet(k) {
        if (typeof ku9.getCache !== 'function') return '';
        var s = ku9.getCache(k);
        return s ? String(s) : '';
    }
    function cacheSet(k, v, ttl) {
        if (typeof ku9.setCache === 'function') ku9.setCache(k, String(v), ttl);
    }
    function req(url, headers) {
        if (typeof ku9.request === 'function') return ku9.request(url, 'GET', headers, '', true);
        if (typeof ku9.get === 'function') {
            var b = ku9.get(url, headers);
            return { code: b ? 200 : 0, body: b || '', headers: {} };
        }
        return { code: 0, body: '', headers: {} };
    }
    function getJson(url, headers) {
        var r = req(url, headers);
        if (!r || r.code !== 200 || !r.body) return null;
        try { return JSON.parse(r.body); } catch (e) { return null; }
    }
    function cookieFrom(r) {
        if (!r || !r.headers) return '';
        var h = r.headers;
        var vals = [];
        if (Array.isArray(h)) {
            for (var i = 0; i < h.length; i++) vals.push(String(h[i]));
        } else if (typeof h === 'object') {
            for (var k in h) {
                if (String(k).toLowerCase() !== 'set-cookie') continue;
                var v = h[k];
                if (Array.isArray(v)) for (var j = 0; j < v.length; j++) vals.push(String(v[j]));
                else vals.push(String(v));
            }
        } else vals.push(String(h));
        for (var n = 0; n < vals.length; n++) {
            var m = /(?:^|;|,)\s*ttwid=([^;,]+)/i.exec(vals[n]);
            if (m) return m[1].trim();
        }
        return '';
    }

    var u = (item && item.url) ? String(item.url) : String(item || '');
    var rawId = q(u, 'id') || q(u, 'rid') || q(u, 'room') || q(u, 'web_rid')
              || (item && (item.id || item.room)) || '';
    rawId = String(rawId).trim();
    if (!rawId) {
        var dm = /(?:^|[?&])(?:id|rid|room|web_rid)=([^&#]*)/.exec(u);
        if (dm) rawId = dm[1];
    }
    if (/^https?:\/\//i.test(rawId)) {
        var mm = /^https?:\/\/live\.douyin\.com\/([^/?#]+)/i.exec(rawId);
        if (mm) rawId = mm[1];
    }
    rawId = rawId.replace(/\/+$/, '').split('/').pop();
    if (!/^[1-9]\d{3,18}$/.test(rawId)) fail('房间号无效（应为 4~19 位数字，或 live.douyin.com/<房间号>）');

    var quality = (q(u, 'q') || q(u, 'quality') || 'HD1').toUpperCase();
    if (QUALITIES.indexOf(quality) < 0) fail('画质只支持 FULL_HD1 / HD1 / SD1');
    var wantFlv = q(u, 'flv') === '1';
    var wantRaw = q(u, 'raw') === '1';
    var wantProxy = q(u, 'proxy') === '1';
    var fresh = q(u, 'fresh') === '1';
    var diag = q(u, 'diag') === '1';
    var manualTtwid = (q(u, 'ttwid') || '').trim();
    if (manualTtwid && manualTtwid.indexOf('%7C') < 0 && manualTtwid.indexOf('%7c') < 0) {
        manualTtwid = manualTtwid.replace(/\|/g, '%7C');
    }

    var baseHeaders = { 'User-Agent': UA, 'Referer': REFERER,
                        'Accept': 'application/json,text/plain,*/*',
                        'Cache-Control': 'no-cache' };
    var tk = 'dy_' + VER + '_ttwid';
    function fetchTtwid() {
        var hr = req(HOME, baseHeaders);
        if (diag) {
            var ks = [];
            if (hr && hr.headers) {
                if (Array.isArray(hr.headers)) ks = hr.headers.map(function (x) { return String(x).split(':')[0]; });
                else for (var kk in hr.headers) ks.push(kk);
            }
            log('首页 code=' + (hr ? hr.code : -1) + ' 响应头=' + (ks.length ? ks.join(',') : '空')
                + ' 含set-cookie=' + (ks.some(function (x) { return x.toLowerCase() === 'set-cookie'; }) ? 'yes' : 'no'));
        }
        var t = cookieFrom(hr);
        if (t) {
            cacheSet(tk, t, TTWID_TTL);
            log('已取 ttwid，缓存 ' + Math.round(TTWID_TTL / 60000) + ' 分钟');
        } else log('首页响应头未拿到 ttwid（宿主可能不透传 Set-Cookie），尝试无 cookie 直连进房接口');
        return t;
    }
    var fromCache = false;
    var fromFallback = false;
    var ttwid = '';
    if (manualTtwid) {
        ttwid = manualTtwid;
        cacheSet(tk, ttwid, TTWID_TTL);
        log('使用手动注入 ttwid');
    } else {
        ttwid = fresh ? '' : cacheGet(tk);
        if (ttwid) { fromCache = true; log('复用已缓存 ttwid'); }
        else {
            ttwid = fetchTtwid();
            if (!ttwid) { ttwid = FALLBACK_TTWID; fromFallback = true; log('使用内置兜底 ttwid（宿主不透传 Set-Cookie）'); }
        }
    }

    var ek = 'dy_' + VER + '_addr_' + rawId + '_' + quality + (wantFlv ? '_flv' : '_hls');
    if (fresh) cacheSet(ek, '', 1000);
    var cached = fresh ? '' : cacheGet(ek);
    if (cached && cached.indexOf('http') === 0) {
        log('复用取流地址 ' + rawId + '/' + quality);
        return handOut(cached);
    }

    var api = ENTER + '?aid=6383&app_name=douyin_web&live_id=1&device_platform=web'
            + '&language=zh-CN&browser_language=zh-CN&browser_platform=Win32'
            + '&browser_name=Chrome&browser_version=120.0.0.0'
            + '&web_rid=' + encodeURIComponent(rawId) + '&enter_source=&is_need_double_stream=1';
    var eh = {};
    for (var key in baseHeaders) eh[key] = baseHeaders[key];
    if (ttwid) eh.Cookie = 'ttwid=' + ttwid;
    var er = req(api, eh);
    var d = null;
    if (er && er.body) { try { d = JSON.parse(er.body); } catch (e) { d = null; } }
    if (!d && (fromCache || fromFallback) && !fresh) {
        log((fromFallback ? '内置兜底' : '缓存') + ' ttwid 疑似失效，自动重取首页一次');
        cacheSet(tk, '', 1000);
        ttwid = fetchTtwid();
        if (ttwid) eh.Cookie = 'ttwid=' + ttwid; else delete eh.Cookie;
        er = req(api, eh);
        d = null;
        if (er && er.body) { try { d = JSON.parse(er.body); } catch (e) { d = null; } }
    }
    if (diag) log('进房 code=' + (er ? er.code : -1) + ' body=' + (er && er.body ? er.body.length : 0)
                  + ' status=' + (d ? d.status_code : 'nojson') + ' cookie=' + (ttwid ? 'yes' : 'no'));
    if (!d) {
        if (!ttwid) fail('进房无回包：宿主未透传首页 Set-Cookie，拿不到 ttwid。'
            + '请在浏览器打开 live.douyin.com 复制 Cookie 里的 ttwid 值，加 &ttwid=<值> 手动注入');
        fail('进房接口无有效回包（ttwid 失效或出口被拒，可加 &fresh=1 重取）');
    }
    if (d.status_code !== 0) fail('进房接口 status_code=' + d.status_code
        + '（' + ((d.data && d.data.message) || '服务繁忙') + '）');

    var dd = d.data || {};
    var room = (dd.data && dd.data[0]) || null;
    if (!room) fail('进房回包没有房间数据（房间号不存在或已下播）');
    if (room.status !== 2) fail('房间未在播（status=' + room.status + '，标题：' + (room.title || '') + '）');
    var su = room.stream_url || dd.web_stream_url || {};
    var addr = '';
    if (wantFlv) {
        var fmap = su.flv_pull_url || {};
        addr = fmap[quality] || fmap.HD1 || fmap.FULL_HD1 || fmap.SD1 || '';
    } else {
        var hmap = su.hls_pull_url_map || {};
        addr = hmap[quality] || su.hls_pull_url || hmap.HD1 || '';
    }
    if (typeof addr !== 'string' || addr.indexOf('http') !== 0) {
        fail('回包没有可用播放地址（' + quality + (wantFlv ? ' FLV' : ' HLS') + '）');
    }
    checkAddr(addr, wantFlv);
    cacheSet(ek, addr, ADDR_TTL);
    log('取流成功 ' + rawId + '/' + quality + '，标题：' + String(room.title || '').slice(0, 20)
        + '，地址缓存 ' + Math.round(ADDR_TTL / 60000) + ' 分钟');
    return handOut(addr);

    function checkAddr(a, flv) {
        var m = /^(https?):\/\/([^/?#:]+)(?::(\d+))?(\/[^#?]*)?(\?[^#]*)?(#.*)?$/i.exec(a);
        if (!m) fail('播放地址不是合法 URL');
        if (m[3] || m[6]) fail('播放地址带端口或片段');
        if (!/(^|\.)douyincdn\.com$/i.test(m[2])) fail('播放地址不是官方 CDN 域名（' + m[2] + '）');
        var p = m[4] || '';
        if (flv) { if (!/\.flv$/i.test(p)) fail('FLV 路径不是 .flv 结尾'); }
        else if (!/\.m3u8$/i.test(p)) fail('HLS 路径不是 .m3u8 结尾');
    }
    function handOut(a) {
        var h = { 'User-Agent': UA, 'Referer': REFERER };
        if (wantProxy && !wantRaw && typeof ku9.hls === 'function') {
            log('本机 /hls 代理下发');
            return { url: ku9.hls(a, { ua: UA, ref: REFERER, h: h }),
                     headers: h, referer: REFERER, userAgent: UA };
        }
        if (wantFlv) log('HTTP-FLV 直出，需播放器支持 FLV');
        return { url: a, headers: h, referer: REFERER, userAgent: UA };
    }
}
