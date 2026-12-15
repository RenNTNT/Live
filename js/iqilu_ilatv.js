/* 齐鲁网 / 闪电新闻（iqilu）直播源解析，适配 iLaTV 的 js: 取址契约（增强版）。
   契约：main(item) → {url: 直链}（可附带 headers），失败抛异常（JsResolver 展示 reason）。
   运行环境：离屏 WebView 提供 ku9.get(url, headers) 同步取文本，调用 main({url: 频道地址})。
   与社区 plsy1/iqilu 的 ku9/iqilu.js、RenNTNT/Live 的 js/iqilu.js 同源取流链。

   用法（orgid / num / id 均为纯 ASCII，符合 iLaTV 对 js: 地址的 ASCII 校验）：
     js:https://<host>/iqilu_ilatv.js?orgid=121&num=0    山东卫视（社区频道表同款）
     js:https://<host>/iqilu_ilatv.js?orgid=121&num=1    齐鲁频道
     js:https://<host>/iqilu_ilatv.js?id=sdtv             山东卫视（省事别名）
     js:https://<host>/iqilu_ilatv.js?id=qlpd             齐鲁频道（默认，可不写 id）
     js:https://<host>/iqilu_ilatv.js?orgid=5&name=%E7%94%9F%E6%B4%BB%E9%A2%91%E9%81%93
                                                          按频道名取（中文需百分号编码）
     js:https://<host>/iqilu_ilatv.js?orgid=27&num=0     地方台：定陶综合（菏泽）

   取流链：ku9.get 调 https://app.litenews.cn/v1/app/play/tv/live?orgid=… ，
   返回 data[] 每项带 stream（带 k/t 签名的 m3u8，每次起播现拉，时效内有效）。
   无 md5 / 无 wsSecret，比虎牙简单。

   相对原版改动：
     1) 返回补 headers（Referer/UA），老 CDN 查 Referer 时更稳；客户端忽略该字段也不影响
     2) name 支持归一化 / 包含式模糊匹配，不必写全名
     3) 数组判定改用 Object.prototype.toString，跨 realm 不误判
     4) 兼容 ku9.request，URL 清洗（\"https:\": // 污染、\\/、\\u0026、&amp;）
     5) 增加 id 别名（sdtv/qlpd），默认 orgid=121 & num=1
*/

// 频道代号 -> orgid / num / 名称别名
var CHANNEL = {
    qlpd: { orgid: 121, num: 1, aliases: ['齐鲁频道', '山东齐鲁', '齐鲁'] },
    sdtv: { orgid: 121, num: 0, aliases: ['山东卫视', '山东电视台卫星频道', '山东卫星频道'] }
};

function main(item) {
    var u = item && item.url ? String(item.url) : String(item || '');
    var id = qs(u, 'id') || 'qlpd';
    var orgid = qs(u, 'orgid');
    var num = qs(u, 'num');
    var name = qs(u, 'name');

    var cfg = CHANNEL[id];
    if (cfg) {
        if (!orgid) orgid = cfg.orgid;
        if (num === '' && !qs(u, 'orgid')) num = cfg.num;  // 显式给 orgid 时不套默认 num
        if (!name) name = '';                              // 别名仅用于兜底匹配
    }
    if (!orgid) orgid = 121;
    if (num === '' && !name) num = 1;

    var UA = 'Mozilla/5.0 (Linux; Android 12; SM-G9910) AppleWebKit/537.36 '
        + '(KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36';
    var HEADERS = {
        'User-Agent': UA,
        'Referer': 'https://app.litenews.cn/',
        'Accept': 'application/json, text/plain, */*'
    };
    // 播流头：山东源老 CDN 会查 Referer（客户端若不识别 headers 字段，URL 自带的 k/t 签名仍有效）
    var PLAY_HEADERS = { 'User-Agent': UA, 'Referer': 'https://v.iqilu.com/' };

    var api = 'https://app.litenews.cn/v1/app/play/tv/live?orgid='
        + encodeURIComponent(orgid);
    var body = httpGet(api, HEADERS);
    if (!body) throw new Error('齐鲁网直播接口没有返回数据（orgid=' + orgid + '）');

    var data;
    try { data = JSON.parse(body); }
    catch (e) { throw new Error('接口返回解析失败：' + String(body).substring(0, 80)); }
    if (data && data.code !== undefined && Number(data.code) !== 0 && Number(data.code) !== 200) {
        throw new Error(data.errmsg || data.message || data.msg || '齐鲁网接口请求失败');
    }
    var list = data && data.data;
    if (isArray(data && data.data && data.data.data)) list = data.data.data;
    else if (isArray(data && data.data && data.data.list)) list = data.data.list;
    if (!isArray(list) || list.length === 0) throw new Error('该 orgid 无可用直播流（orgid=' + orgid + '）');

    var pick = -1, i;
    // 1) 按 name：严格相等 → 归一化相等 → 包含式模糊
    if (name) {
        var want = normalize(name);
        for (i = 0; i < list.length; i++) {
            if (String((list[i] || {}).name || '') === name) { pick = i; break; }
        }
        if (pick < 0) {
            for (i = 0; i < list.length; i++) {
                if (normalize((list[i] || {}).name) === want) { pick = i; break; }
            }
        }
        if (pick < 0) {
            for (i = 0; i < list.length; i++) {
                var nm = normalize((list[i] || {}).name);
                if (nm && (nm.indexOf(want) >= 0 || want.indexOf(nm) >= 0)) { pick = i; break; }
            }
        }
        if (pick < 0) throw new Error('找不到频道：' + name + '（orgid=' + orgid + '）');
    } else {
        // 2) 按 num 索引；别名场景再按名称兜底
        var n = parseInt(num, 10), numExplicit = qs(u, 'num') !== '';
        if (!isNaN(n) && n >= 0 && n < list.length) pick = n;
        // 仅默认别名场景按名称兜底；显式写了 num 且越界就直接报错，不掩盖
        if (pick < 0 && !numExplicit && cfg) {
            for (i = 0; i < list.length; i++) {
                if (matchesAlias((list[i] || {}).name || '', cfg.aliases)) { pick = i; break; }
            }
        }
        if (pick < 0) throw new Error('num 超出范围 0-' + (list.length - 1));
    }

    var hit = list[pick] || {};
    var url = cleanUrl(hit.stream || hit.streamUrl || hit.playUrl || hit.url
        || (hit.data && (hit.data.stream || hit.data.streamUrl)) || '');
    if (!/^https?:\/\//i.test(url)) throw new Error('没有取到有效的直播流地址');

    return { url: url, headers: PLAY_HEADERS };
}

// ku9.get(url, headers) 返回正文；部分客户端只有 ku9.request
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

function qs(u, k) {
    var m = String(u || '').match(new RegExp('[?&]' + k + '=([^&#]+)'));
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
}

function isArray(value) {
    return Object.prototype.toString.call(value) === '[object Array]';
}

function normalize(value) {
    return String(value || '').replace(/\s+/g, '').replace(/[·•]/g, '');
}

function matchesAlias(name, aliases) {
    var normalized = normalize(name);
    for (var i = 0; i < aliases.length; i++) {
        if (normalized && normalized === normalize(aliases[i])) return true;
    }
    return false;
}

function cleanUrl(value) {
    return String(value || '')
        .replace(/^\s+|\s+$/g, '')
        .replace(/\\\//g, '/')
        .replace(/\\u0026/g, '&')
        .replace(/&amp;/g, '&')
        .replace(/https?:\s*":\s*\/\//i, 'https://')  // 修接口偶发的 "https:": // 污染
        .replace(/^(https?:\/)([^/])/i, '$1/$2');
}
