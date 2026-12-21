// 湖南广播电视台 / 芒果TV 官方直播 —— 酷9 Ku9 JS
//
// 频道地址：js:http://<host>/hunantv.js?id=hnjs[&quality=...]
//   id 用短名或芒果 channel_id 数字；湖南卫视见文末说明。
//   quality 可选，见下方「画质」段。
//
// 取流链路（对齐官网播放器当前在用的实现，2026-12）：
//   GET https://pwlp.bz.mgtv.com/v1/live/source?<16 个参数>&_support=10000000&sign=<32位大写>
//   sign = MD5(SECRET + 按 key 字典序拼的 key+value 串 + SECRET)，SECRET 为官网播放器公开携带的盐
//   请求头：Origin / Referer = https://www.mgtv.com/ ，Accept: application/json
//   返回 data.sources[]，含多档 definition / videoFormat / urlExpireDuration 的 .m3u8；
//   域名限定 mgtv.com / hitv.com / imgo.tv 及其子域，且必须 https。
//
// 【画质】官网模块是「固定选最高 definition」，没有配置项（configSchema 为空），
// 但接口本来就返回多档 sources，所以脚本层可以选。不依赖猜测的档位表，提供两种选法：
//   · 相对档位：不填 / high / 0 = 最高（默认，与官网一致）；medium / 1 = 次高；low / -1 = 最低；
//     也可直接给序号 2、3…（按 definition 降序后的下标，越界自动 clamp）
//   · 原值匹配：其它任意 ASCII 串（如 1080 / fhd / h265），在 sources 的
//     definition、name、videoFormat、url 里做包含匹配，命中即用
// 匹配不到时回退最高档并打日志，不报错。真机上想确认有哪些档，看 [mgtv] sources 那行日志。
//
// 注意：quality 是「js: 频道地址」的入参，只影响脚本选哪一档；
// 脚本返回给播放器的仍是芒果官方原始 URL，不会往官方地址上拼任何参数。
//
// 三条由源站实际行为决定的处理，不是风格选择：
//   1) 官方地址不带查询串，拼任何额外参数（含回看时间）上游直接 403/404，所以不能加随机后缀。
//   2) 官方 CDN 对清单和分片都校验 Origin/Referer；Ku9 代理用平铺 referer/userAgent 作用于
//      播放列表及分片请求，老客户端只认 headers。若客户端不把这两个头带到分片，
//      脚本层补不了，需要全代理订阅或网页嗅探路径。
//   3) 地址有效期由返回里的 urlExpireDuration 给（常见数小时），不是分钟级短票。
//      因此按有效期缓存 + 提前换新 + 换不到时沿用未过期地址，而不是固定几秒防连点缓存。
//   芒果官网电视台栏目不支持回看，失败也不返回空 M3U8 文本：那会触发宿主 2–5 秒
//   周期刷新、反复重跑 main，反而更容易被官网限流。直接抛异常报解析失败。

var SIGN_SECRET = 'LMFwh1k1m@pvt#Pt';
var SOURCE_API = 'https://pwlp.bz.mgtv.com/v1/live/source';
var UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 '
       + '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
var API_HEADERS = {
    'Origin': 'https://www.mgtv.com',
    'Referer': 'https://www.mgtv.com/',
    'User-Agent': UA,
    'Accept': 'application/json'
};
var PLAY_HEADERS = {
    'Origin': 'https://www.mgtv.com',
    'Referer': 'https://www.mgtv.com/',
    'User-Agent': UA
};

// 官网「电视台」栏目里的固定频道白名单；快乐购是购物频道，按官网模块口径排除。
var CHANNELS = {
    jykt:287, hnjs:280, hnyl:344, hndy:221, hnds:346, hndsj:484,
    jyjs:316, hnaw:261, hngj:229, klcd:218, csxw:269, cszf:254
};

function main(item) {
    var raw = ku9.getQuery(item.url, 'id') || item.id || item.channel || '';
    raw = (raw + '').trim();
    if (!raw) throw new Error('mgtv: 缺少频道 id');

    var cid = CHANNELS[raw] || (/^\d{1,8}$/.test(raw) ? raw : '');
    if (!cid) throw new Error('mgtv: 未知频道 ' + raw);

    var quality = normQuality(ku9.getQuery(item.url, 'quality') || item.quality || '');
    var cacheKey = 'mgtv_src_' + cid + '_' + quality;

    var now = new Date().getTime();
    var cached = readCache(cacheKey);
    if (cached && cached.expireAt > now + 30000) {
        return playback(cached.url);
    }

    try {
        var fresh = fetchSource(cid, now, quality);
        writeCache(cacheKey, fresh, now);
        return playback(fresh.url);
    } catch (e) {
        // 刷新失败且手里的地址还没硬过期，沿用上一份可用地址（官网模块同款兜底）
        if (cached && cached.expireAt > now) {
            ku9.log('[mgtv] 刷新失败，沿用未过期地址: ' + e.message);
            return playback(cached.url);
        }
        throw new Error('mgtv: 取流失败 ' + e.message);
    }
}

// 画质入参规范化：用于缓存 key 与选流，保持纯 ASCII、短、稳定。
function normQuality(raw) {
    var q = (raw + '').trim().toLowerCase();
    if (!q || q === 'high' || q === 'max' || q === '0') return 'high';
    if (q === 'medium' || q === 'mid') return '1';
    if (q === 'low' || q === 'min') return '-1';
    if (/^-?\d{1,2}$/.test(q)) return String(parseInt(q, 10));
    return q.slice(0, 32);
}

// ---- 官网签名取源 ----
function fetchSource(cid, now, quality) {
    var did = deviceId();
    // 参数集与顺序按官网播放器；签名用 key 字典序，与传输顺序无关。
    // init_definition 保持官网值，不用它筛档：接口返回完整 sources，由 pickSource 选。
    var params = {
        cameraId: cid,
        activityId: '',
        platform: '4',
        appVersion: 'imgotv-pch5-1.2.3',
        clientKey: 'pcweb',
        auth_mode: '1',
        local_definition: '',
        init_definition: '2',
        did: did,
        uid: '',
        token: '',
        _t: String(Math.floor(now)),
        deviceId: did,
        hdts: 'h265,h264',
        lls: 1,
        supportFlv: 1
    };
    var keys = Object.keys(params).sort();
    var flat = '';
    for (var i = 0; i < keys.length; i++) flat += keys[i] + params[keys[i]];
    var sign = (ku9.md5(SIGN_SECRET + flat + SIGN_SECRET) + '').toUpperCase();

    var q = [];
    var ordered = Object.keys(params);
    for (var j = 0; j < ordered.length; j++) {
        q.push(ordered[j] + '=' + encodeURIComponent(params[ordered[j]]));
    }
    q.push('_support=10000000', 'sign=' + sign);

    var body = ku9.get(SOURCE_API + '?' + q.join('&'), API_HEADERS);
    if (!body) throw new Error('source 无响应');
    var payload;
    try { payload = JSON.parse(body); } catch (e) { throw new Error('source 非 JSON'); }
    if (Number(payload.code) !== 0 || !payload.data) {
        throw new Error('source 返回异常 ' + (payload.msg || payload.code));
    }

    var picked = pickSource(payload.data.sources || [], quality);
    if (!picked) throw new Error('频道 ' + cid + ' 当前没有可用的 HLS 流');

    // 有效期 clamp 到 5 分钟 ~ 24 小时，默认 8 小时；提前 30 秒判硬过期。
    var duration = picked.expire * 1000 || 8 * 60 * 60 * 1000;
    duration = Math.max(5 * 60 * 1000, Math.min(24 * 60 * 60 * 1000, duration));
    return { url: picked.url, duration: duration };
}

// 先过滤 + 排序（definition 降序，同档 h264 优先），再按 quality 取一档。
function pickSource(list, quality) {
    var rows = [];
    for (var k = 0; k < list.length; k++) {
        var s = list[k] || {};
        var u = officialHls(String(s.url || ''));
        if (!u) continue;
        if (String(s.format || '').toLowerCase() !== '.m3u8') continue;
        rows.push({
            url: u,
            def: Number(s.definition || 0),
            h264: /h264|avc/i.test(String(s.videoFormat || '')) ? 1 : 0,
            expire: Number(s.urlExpireDuration || 0),
            label: [String(s.definition == null ? '' : s.definition),
                    String(s.name || ''), String(s.videoFormat || '')].join('/')
        });
    }
    rows.sort(function (a, b) {
        if (b.def !== a.def) return b.def - a.def;
        return b.h264 - a.h264;
    });
    if (!rows.length) return null;

    ku9.log('[mgtv] sources(' + rows.length + '): ' + rows.map(function (r) { return r.label; }).join(' | ')
            + ' ; quality=' + quality);

    // 同一 definition 常同时给 h264/h265 两个编码版本，算同一档；
    // 档位序号基于按 definition 去重后的表（rows 已排序，首次出现即该档最优编码）。
    var tiers = [], seen = {};
    for (var t = 0; t < rows.length; t++) {
        var key = String(rows[t].def);
        if (seen[key]) continue;
        seen[key] = 1;
        tiers.push(rows[t]);
    }

    var idx = 0;
    if (quality === 'high') idx = 0;
    else if (/^-?\d{1,2}$/.test(quality)) {
        idx = parseInt(quality, 10);
        if (idx < 0) idx = tiers.length + idx;          // -1 = 最低
        idx = Math.max(0, Math.min(tiers.length - 1, idx));
    } else {
        // 原值匹配：definition / name / videoFormat / url 任一包含即命中，仍按完整 rows 找
        var hit = -1;
        for (var m = 0; m < rows.length; m++) {
            var hay = (rows[m].label + '|' + rows[m].url).toLowerCase();
            if (hay.indexOf(quality) > -1) { hit = m; break; }
        }
        if (hit < 0) ku9.log('[mgtv] quality=' + quality + ' 未匹配，回退最高档');
        return rows[hit < 0 ? 0 : hit];
    }
    return tiers[idx];
}

function officialHls(raw) {
    var u = (raw + '').trim().replace(/^http:\/\//i, 'https://');
    if (u.indexOf('https://') !== 0) return '';
    var host;
    try { host = u.split('/')[2].split(':')[0].toLowerCase(); } catch (e) { return ''; }
    var ok = host === 'mgtv.com' || host.slice(-9) === '.mgtv.com'
          || host === 'hitv.com' || host.slice(-9) === '.hitv.com'
          || host === 'imgo.tv' || host.slice(-8) === '.imgo.tv';
    if (!ok) return '';
    return u.split('?')[0].toLowerCase().slice(-5) === '.m3u8' ? u : '';
}

// ---- 设备指纹：进程级稳定（官网用 randomUUID），持久化避免每次换身份 ----
function deviceId() {
    var v = ku9.getCache('mgtv_did');
    if (!v) {
        v = ku9.md5(String(new Date().getTime()) + Math.random().toString());
        ku9.setCache('mgtv_did', v);
    }
    return v;
}

function readCache(key) {
    var raw = ku9.getCache(key);
    if (!raw) return null;
    try {
        var c = JSON.parse(raw);
        return c && c.url && c.expireAt ? c : null;
    } catch (e) { return null; }
}

function writeCache(key, fresh, now) {
    // 至多 60 分钟提前换新；命中不会延长原过期时间。
    var refreshAt = now + Math.min(60 * 60 * 1000, Math.max(60 * 1000, fresh.duration / 2));
    var expireAt = now + Math.max(60 * 1000, fresh.duration - 30 * 1000);
    ku9.setCache(key, JSON.stringify({ url: fresh.url, expireAt: Math.min(refreshAt, expireAt) }),
                 fresh.duration);
}

function playback(url) {
    // 平铺 referer/userAgent 供 Ku9 HLS 代理补到清单与分片；headers 兼容老酷9。
    return {
        url: url,
        referer: PLAY_HEADERS.Referer,
        userAgent: PLAY_HEADERS['User-Agent'],
        headers: PLAY_HEADERS
    };
}

// 湖南卫视不在芒果官网「电视台」栏目的 12 个固定频道里。
// 实际做法：走央视频 / 咪咕的同名线路，或用官网电视页给出的 hlsal-ldvt.qing.mgtv.com 流；
// 不在脚本里编一个假的 channel_id。
