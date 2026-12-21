/* 山东市县台（闪电新闻融媒平台）—— iLaTV js: 取址契约
 *
 * 频道表取自 akiralereal/iptv 的 extractors/shandong-counties/channels.js：
 * 16 个地市、131 个机构、224 路电视频道，每条 = [orgid, 频道 id, 台名, 官方原名]。
 * 配套列表：sdcounty.m3u / sdcounty.txt，地址一律
 *   js:http://ilatv/sdcounty.js?id=<orgid>-<频道id>
 *
 * 取流链（对齐项目 extractors/shandong-counties/api.js）：
 *   GET https://app.litenews.cn/v1/app/play/tv/live?orgid=<机构号>
 *     → { code:1, data:[ {id, name, stream, logo, icon}, ... ] }
 *   data[] 里按【频道 id】匹配，取 stream（带 k/t 签名的 m3u8 主清单）
 *   → return {url}
 *
 * 几个由源站实际行为决定的点（项目 README.md）：
 *   1) 接口免登录、不看 Referer；成功响应 code=1、未知机构也是 code:1 但 data:[]。
 *      所以【不检查 code】，只取 data 列表——与齐鲁网脚本 v2 修的是同一个坑。
 *   2) stream 里的 k/t 每次请求都换，不能固化进 m3u。播放列表写固定的
 *      sdcounty-<org>-<id>，每次起播由 main() 现取，本项目脚本同款做法。
 *   3) 主清单只有一档，子清单在网宿 CDN 上带 wsBindIP=2、按取主清单的出口 IP
 *      绑定。所以只返回地址让播放器自己取主清单，不做 relay、不改写清单；
 *      js 脚本跑在播放设备本地，出口 IP 与播放器一致，天然就近。
 *   4) 接口结果按机构缓存 20 分钟（项目 createResolver 口径）：同机构多频道
 *      只打一次接口；blivealone302 的 t 约一小时后到整点，20 分钟留足余量。
 *   5) 停推的台照样出现在接口里，但主清单 404。默认不探清单（省一次 RTT，
 *      起播更快），需要「只出在推流的台」用 &probe=1 让脚本先探一次。
 *
 * 参数（全部纯 ASCII）：
 *   id        <org>-<频道id>，如 27-7（定陶综合）；也收 sdcounty-27-7
 *   orgid/num 等价写法：orgid=27&num=7（num 这里就是频道 id，不是索引）
 *   fresh=1   强制刷新该机构的接口缓存
 *   probe=1   先探一次主清单（#EXTM3U 且 200 才返回），停推台直接报原因
 *
 * 失败抛异常（JsResolver 显示 reason），不返回空 M3U8 文本——那会触发宿主
 * 2–5 秒周期刷新反复重跑 main，反而拖慢换台。
 */

var API = 'https://app.litenews.cn/v1/app/play/tv/live?orgid=';
var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
       + '(KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36';
var REQ_HEADERS = { 'User-Agent': UA };
var ORG_TTL = 20 * 60 * 1000;
var CACHE_VER = 'v1';

function main(item) {
    var u = item && item.url ? String(item.url) : String(item || '');
    var id = qs(u, 'id');
    var orgid = qs(u, 'orgid');
    var num = qs(u, 'num');
    var fresh = qs(u, 'fresh') === '1';
    var probe = qs(u, 'probe') === '1';

    var org = '', cid = '';
    var m = /^(?:sdcounty-)?(\d{1,4})-(\d{1,4})$/.exec(id);
    if (m) { org = m[1]; cid = m[2]; }
    if (orgid) org = orgid;
    if (num) cid = num;
    if (!/^\d{1,4}$/.test(org) || !/^\d{1,4}$/.test(cid)) {
        throw new Error('山东市县：缺少频道参数，用 ?id=<orgid>-<频道id>（如 27-7）');
    }

    var now = new Date().getTime();
    var key = 'sdcounty_' + CACHE_VER + '_org_' + org;
    var list = null;
    if (!fresh) {
        var c = readCache(key);
        if (c && c.expireAt > now && isArray(c.data)) list = c.data;
    }
    if (!list) {
        var body = httpGet(API + org, REQ_HEADERS);
        if (!body) throw new Error('山东市县：闪电新闻接口没有返回（orgid=' + org + '）');
        var data = null;
        try { data = JSON.parse(body); } catch (e) {
            throw new Error('山东市县：接口返回解析失败 | ' + snippet(body));
        }
        // 只取 data 列表，不看 code（成功 code=1，未知机构也是 code:1 + data:[]）
        list = (data && isArray(data.data)) ? data.data
             : (data && data.data && isArray(data.data.data)) ? data.data.data
             : (data && data.data && isArray(data.data.list)) ? data.data.list : null;
        if (!isArray(list)) throw new Error('山东市县：接口返回结构异常 | ' + snippet(body));
        setCache(key, { data: list, expireAt: now + ORG_TTL }, ORG_TTL);
    }
    if (!list.length) {
        throw new Error('山东市县：该机构当前无直播频道（orgid=' + org + '）');
    }

    var hit = null;
    for (var i = 0; i < list.length; i++) {
        var it = list[i] || {};
        if (String(it.id) === String(cid)) { hit = it; break; }
    }
    if (!hit) {
        throw new Error('山东市县：官方已不再列出该频道（orgid=' + org + '，频道 id=' + cid
                      + '，可用：' + list.map(function (x) { return String((x || {}).id); }).join(',') + '）');
    }

    var url = cleanUrl(hit.stream || hit.streamUrl || hit.url || '');
    if (!/^https?:\/\//i.test(url) || !/\.m3u8(\?|$)/i.test(url)) {
        throw new Error('山东市县：没有取到有效的直播流地址（' + String(hit.name || cid) + '）');
    }
    if (probe && !isLive(url)) {
        throw new Error('山东市县：' + String(hit.name || cid) + ' 当前没有推流（主清单取不到）');
    }
    return { url: url };
}

// ku9.get(url, headers) 返回正文；部分宿主只有 ku9.request
function httpGet(url, headers) {
    var r = null, text = '';
    try {
        if (typeof ku9 !== 'undefined' && ku9.get) r = ku9.get(url, headers);
        if (!r && typeof ku9 !== 'undefined' && ku9.request) {
            r = ku9.request(url, 'GET', headers, '', false);
        }
    } catch (e) { return ''; }
    if (!r) return '';
    if (typeof r === 'string') text = r;
    else if (r.body) text = String(r.body);
    else if (r.text) text = String(r.text);
    return text;
}

function isLive(url) {
    try {
        if (typeof ku9 === 'undefined' || !ku9.request) return true;  // 无 request 能力时跳过探测
        var r = ku9.request(url, 'GET', REQ_HEADERS, '', false);
        if (r && r.code && Number(r.code) !== 200) return false;
        var b = r && (r.body || r.text) ? String(r.body || r.text) : '';
        return b.indexOf('#EXTM3U') >= 0 || b === '';   // 空正文不误杀（宿主可能不返回清单体）
    } catch (e) { return false; }
}

function qs(u, k) {
    var m = String(u || '').match(new RegExp('[?&]' + k + '=([^&#]*)'));
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
}
function snippet(s) { return String(s || '').replace(/\s+/g, ' ').substring(0, 160); }
function isArray(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
function cleanUrl(v) {
    return String(v || '').replace(/^\s+|\s+$/g, '')
        .replace(/\\\//g, '/').replace(/\\u0026/g, '&').replace(/&amp;/g, '&')
        .replace(/https?:\s*":\s*\/\//i, 'https://')
        .replace(/^(https?:\/)([^/])/i, '$1/$2');
}
function readCache(k) {
    try {
        var s = (typeof ku9 !== 'undefined' && ku9.getCache) ? ku9.getCache(k) : '';
        return s ? JSON.parse(s) : null;
    } catch (e) { return null; }
}
function setCache(k, o, ttl) {
    try {
        if (typeof ku9 !== 'undefined' && ku9.setCache) ku9.setCache(k, JSON.stringify(o), ttl);
    } catch (e) {}
}
