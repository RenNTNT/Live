// 咪咕视频「电视台」直播 —— 酷9 Ku9 JS
//
// 频道地址：js:http://<host>/migu.js?id=<短名或裸数字 pID>[&rate=3][&dispatch=1]
//   id         短名（见 migu.m3u）或直接给咪咕的 pID 数字。pID 就是官网
//              program-sc.miguvideo.com/live/v2/tv-data/<分类> 里 dataList[].pID
//   rate       画质档位：1 流畅 / 2 标清540P / 3 高清720P(默认) / 4 蓝光1080P
//              / 7 原画 / 8 超清4K(投屏专享) / 9 4K臻享超高清
//              4 及以上需咪咕账号且对应权益，要不到会自动降到 3
//   user/token 可选咪咕账号（走请求头 UserId / UserToken）。不填 = 游客。
//              【画质上限由这个决定】：无账号时脚本按官网逻辑一律走游客 720p 链路，
//              咪咕实际常只给标清/480P；要 720P 以上必须带账号切到标准 Android 链路
//   h265 / hdr 1 = 开启 h265N / 4kvivid 等能力申报，影响咪咕返回的档位表
//   dispatch   0(默认)=脚本跟随一次 302，直接把最终 CDN 节点地址交给播放器；
//              1=下发调度地址，由播放器自己跳一次。见下方「为什么默认 0」
//   fresh      1 = 强制重拉官方频道表（排查 pID 过期时用）
//   playbackbegin / playbackbackend 可选，咪咕 7 天回看参数，裸拼到播放地址后
//
// 取流链路（对齐咪咕 Android 客户端 / 当前官网实现，2026-12）：
//   GET https://play.miguvideo.com/playurl/v1/play/playurl
//       ?sign=<32位小写MD5>&rateType=<档>&contId=<pID>&timestamp=<毫秒>&salt=<盐>
//       &flvEnable=true&super4k=true[&h265N=true]
//   sign = MD5( MD5(timestamp + pID + "26000370") + "3ce941cc3cbc40528bfd1c64f9fdf6c0migu0123" )
//   salt = 1230024
//   头：AppVersion 2600037000 / TerminalId android / X-UP-CLIENT-CHANNEL-ID ...
//   → body.urlInfo.url，再算 ddCalcu 拼成最终播放地址：
//       <url>&ddCalcu=<交错串>&sv=10004&ct=android
//
// 几个由源站实际行为决定的点，不是风格选择：
//   1) 2026-12-15 起咪咕对带旧版应用标识的取流一律回「请更新至最新版本」；
//      默认【不带】appCode，仅当回 rid=BLACK_APP_OR_TERMINAL 时带
//      appCode=miguvideo_default_android 重试一次，并把成功的方式按频道记 6 小时。
//   2) 游客且要高清及以上，官网走的是另一套旧版 720p 签名/加密（getAndroidURL720p）；
//      脚本照做，否则 12 月 15 日之后除 CCTV5/5+ 外的台会被拒。
//   3) ddCalcu 必须按 puData 原始字符交错计算，且一律【裸字符串拼接】；
//      用 URL/URLSearchParams 重新编码会让签名当场失效。
//   4) 地址有效期约 3 小时（签名有效期这个平台属性），按 pID+档位+账号缓存；
//      节目调整/被拒只短缓存，不返回空 M3U8 文本（那会触发宿主 2–5 秒周期刷新反复重跑 main）。
//   5) 咪咕 CDN 不查 Referer，播放地址自带 puData/ddCalcu 鉴权，所以只返回 url，
//      不画蛇添足补 referer/userAgent。
//
// 【为什么默认 dispatch=0】官网模块的 enableClientDispatch 是因为取流跑在 NAS 服务端、
// 播放跑在电视上，两边运营商可能不同，服务端替客户端解析 302 会拿到错运营商的节点。
// 但 Ku9 脚本就跑在播放设备本身，ku9.get / ku9.request 出去的就是本设备网络，
// 由脚本解析 302 既拿到正确的就近节点，又省掉播放器起播时那一次跳转 RTT。
//
// 【pID 表驱动（参考 akiralereal/iptv 的 utils/fetchList.js + extractors/migu/index.js）】
// 项目里的咪咕不是静态频道表：dataList() 每轮从 tv-data 分类接口抓全量当前频道，
// 订阅里存的是【裸 pID】（deferredRef），播放时才 resolve()。本脚本照此改造：
//   1) 官方频道表按 fetchList 同款顺序拉（过滤「热门」，分类内按 name 去重、
//      跨分类按 pID 去重），缓存 6 小时；拉过一次后【所有短名优先用官方表 pID】，
//      不再依赖内置的旧对照表。
//   2) 台名匹配支持别名（咪咕把「上海新闻综合」改名「上视新闻综合」、
//      「第一财经」改「上海第一财经」，项目里是 MIGU_LOCAL_SUPPLEMENTS 那张表）
//      与归一化包含匹配；也可直接 &pid=<裸数字> 或 &name=<台名>。
//   3) 内置表取流失败 → 拉官方表按名字查当前 pID 重试一次，并把修正记 6 小时。
//      官方表一次拉全量，之后所有频道共用，不再每失败一台拉一次。
//
// 【失败诊断（参考 extractors/migu/resolve.js 的 RID_HINTS / loginHint）】
// 咪咕的「节目播出调整，换个内容看看吧！」其实是版权屏蔽，游客打不开 VIP 台只回
// 「由于版权原因，请登录后观看」——以前都看着像脚本坏了。现在按 rid 补人话：
//   COPYRIGHT_SHIELD_INVALID → 当前节目咪咕没有版权，节目结束后自动恢复
//   TIPS_NEED_LOGIN         → 游客看不了，需咪咕账号；tip=VIP 时写明会员账号可看
//   TIPS_NEED_MEMBER        → 超出权益，按咪咕愿意给的档位降两次（4→3→3）
// 另按项目 resolveBurstGuard 的口径做「播放器批量检测」拦截：10 秒内连续 6 个
// 不同 pID 未命中缓存就判为扫描，暂停 5 秒取址，避免带账号连发几十次被咪咕风控
// （项目 issue #177 有账号被判「异常播放行为」的报告）。

var PLAYURL_API = 'https://play.miguvideo.com/playurl/v1/play/playurl';
var APP_VERSION = '26000370';           // 签名用 8 位
var APP_VERSION_HDR = '2600037000';     // 请求头用 10 位
var CHANNEL_ID_HDR = '2600037000-99000-200300220100002';
var SIGN_SUFFIX = '3ce941cc3cbc40528bfd1c64f9fdf6c0migu0123';
var SALT = '1230024';
var APP_CODE = 'miguvideo_default_android';
var DD_KEYS = 'cdabyzwxkl';
var TV_DATA = 'https://program-sc.miguvideo.com/live/v2/tv-data/';
var TV_CATALOG = TV_DATA + '1ff892f2b5ab4a79be6e25b69d2f5d05';
var OFFICIAL_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Mobile Safari/537.36',
    'Referer': 'https://www.miguvideo.com/'
};
var MAP_TTL = 6 * 60 * 60 * 1000;
var NEG_TTL = 60 * 1000;              // 与项目 resolve.js 的「节目调整 1 分钟」同口径
var MAP_KEY = 'migu_pids_v2';
var BURST_KEY = 'migu_burst_v2';
var BURST_WINDOW = 10 * 1000;         // 项目 clientScanGuard：10 秒窗口
var BURST_LIMIT = 6;                  // 连续 6 个不同 pID 判为批量检测
var BURST_COOL = 5 * 1000;            // 停止换台 5 秒自动恢复
var RID_HINTS = {
    COPYRIGHT_SHIELD_INVALID: '（咪咕版权屏蔽：当前节目在咪咕没有版权，通常节目结束后自动恢复，可先切到其他源的同名频道）'
};
var RATE_LABELS = {
    1:'流畅', 2:'标清 540P', 3:'高清 720P', 4:'蓝光 1080P',
    7:'原画', 8:'超清4K(投屏专享)', 9:'4K 臻享超高清'
};

// 短名 → 官方频道名，供 pID 自愈时按名字查官方表
var NAME_OF = {
    cctv1:'CCTV1综合', cctv2:'CCTV2财经', cctv3:'CCTV3综艺', cctv4:'CCTV4中文国际',
    cctv5:'CCTV5体育', cctv5p:'CCTV5+体育赛事', cctv6:'CCTV6电影', cctv7:'CCTV7国防军事',
    cctv8:'CCTV8电视剧', cctv9:'CCTV9纪录', cctv10:'CCTV10科教', cctv11:'CCTV11戏曲',
    cctv12:'CCTV12社会与法', cctv13:'CCTV13新闻', cctv14:'CCTV14少儿', cctv15:'CCTV15音乐',
    cctv17:'CCTV17农业农村', cgtn:'CGTN',
    hnws:'湖南卫视', zjws:'浙江卫视', dfws:'东方卫视', jsws:'江苏卫视', gdws:'广东卫视',
    bjws:'北京卫视', lnws:'辽宁卫视', hbws:'河北卫视', jxws:'江西卫视', hnans:'河南卫视',
    sxws:'陕西卫视', sdws:'山东卫视', hubws:'湖北卫视', jlws:'吉林卫视', cqws:'重庆卫视',
    nmws:'内蒙古卫视', nxws:'宁夏卫视', gsws:'甘肃卫视', qhws:'青海卫视', gxws:'广西卫视',
    ynws:'云南卫视', gzws:'贵州卫视', xjws:'新疆卫视', xzws:'西藏卫视', hinws:'海南卫视',
    shxwzh:'上海新闻综合', dycj:'第一财经', shjsrw:'上视纪实人文',
    shdy:'四海钓鱼', fztd:'法治天地'
};

// 官方台名别名（项目 MIGU_LOCAL_SUPPLEMENTS 的同款改名记录）。
// 咪咕改过名，两个名字都要认，否则这台会「悄悄消失」。
var NAME_ALIASES = {
    shxwzh: ['上海新闻综合', '上视新闻综合'],
    dycj:   ['第一财经', '上海第一财经'],
    shjsrw: ['上视纪实人文', '上海纪实人文'],
    hnws:   ['湖南卫视'], zjws: ['浙江卫视'], dfws: ['东方卫视'],
    jsws:   ['江苏卫视'], gdws: ['广东卫视'], bjws: ['北京卫视'],
    sdws:   ['山东卫视'], cctv1: ['CCTV1综合'], cctv5p: ['CCTV5+体育赛事']
};

function normName(s) {
    return String(s || '').toLowerCase()
        .replace(/[\s\-_·（）()【】\[\]]/g, '')
        .replace(/(频道|电视台|高清|hd|标清|4k)$/g, '');
}

// 常用短名 → pID。列表见 migu.m3u；表里没有的直接传数字 pID 即可，
// 官网频道表改版也不影响脚本本体。官方表拉到后优先于这张静态表。
var CHANNELS = {
    cctv1:608807420, cctv2:631780532, cctv3:624878271, cctv4:672924435,
    cctv5:641886683, cctv5p:641886773, cctv6:624878396, cctv7:673168121,
    cctv8:624878356, cctv9:673168140, cctv10:624878405, cctv11:667987558,
    cctv12:673168185, cctv13:608807423, cctv14:624878440, cctv15:673168223,
    cctv17:673168256, cgtn:609017205,
    hnws:635491149, zjws:608807448, dfws:651632648, jsws:623899368,
    gdws:608831231, bjws:630287636, lnws:630291707, hbws:962042070,
    jxws:783847495, hnans:790187291, sxws:738910838, sdws:738910366,
    hubws:738906825, jlws:738906889, cqws:738910914, nmws:738911430,
    nxws:738910535, gsws:738910997, qhws:738898486, gxws:783844132,
    ynws:783846580, gzws:783845222, xjws:738910476, xzws:738910461,
    hinws:738906860,
    shxwzh:651632657, dycj:608780988, shjsrw:617289997,
    shdy:895358641, fztd:790188943
};

function main(item) {
    var raw = ku9.getQuery(item.url, 'id') || ku9.getQuery(item.url, 'pid') || item.id || '';
    raw = (raw + '').trim();
    if (!raw) throw new Error('migu: 缺少频道 id / pID');

    var rate = parseInt(ku9.getQuery(item.url, 'rate') || '3', 10);
    if (!(rate >= 2 && rate <= 9)) rate = 3;
    var user = cleanHeader(ku9.getQuery(item.url, 'user') || '');
    var token = cleanHeader(ku9.getQuery(item.url, 'token') || '');
    if (!user || !token) { user = ''; token = ''; }
    var dispatch = ku9.getQuery(item.url, 'dispatch') === '1';
    var opts = { h265: ku9.getQuery(item.url, 'h265') === '1',
                 hdr: ku9.getQuery(item.url, 'hdr') === '1' };
    var now = new Date().getTime();

    // ── pID 解析：官方表（已缓存）→ 自愈修正 → 内置表 → 裸数字 ──
    // 与项目的「订阅里存裸 pID、播放时 resolve」同义：表拉到一次后，所有短名
    // 都按当前官方台名取 pID，静态旧表退为兜底，不再主导。
    var nameArg = ku9.getQuery(item.url, 'name') || '';
    // fresh=1 保留原语义（只在自愈触发时重拉）；显式强制刷新官方表用 refresh=1
    var forceTable = ku9.getQuery(item.url, 'refresh') === '1';
    var table = readCache(MAP_KEY);
    if (table && (!table.expireAt || table.expireAt <= now)) table = null;
    if (forceTable || (nameArg && !table)) table = officialTable(true);

    var fix = readCache('migu_fix_' + raw);
    var pid = (fix && fix.pid && fix.expireAt > now) ? String(fix.pid) : '';
    if (!pid && table) pid = pidByName(raw, nameArg, table);
    if (!pid) pid = CHANNELS[raw] != null ? String(CHANNELS[raw])
            : (/^\d{6,12}$/.test(raw) ? raw : '');
    if (!pid && nameArg) throw new Error('migu: 官方频道表里找不到「' + nameArg + '」');
    if (!pid) throw new Error('migu: 未知频道 ' + raw + '（可直接传数字 pID，或用 &pid=）');

    var ck = 'migu_' + pid + '_' + rate + '_' + (user ? ku9.md5(user).slice(0, 8) : 'g')
           + '_' + (dispatch ? 'd' : 'n');
    var cached = readCache(ck);
    if (cached && cached.expireAt > now) {
        return playback(cached.url, item);   // 命中：零网络请求
    }

    // 失败负缓存：宿主/播放器重试时不再反复打 playurl 接口拖慢起播
    var neg = readCache('migu_neg_' + ck);
    if (neg && neg.expireAt > now) {
        throw new Error('migu: ' + neg.msg + '（60 秒内不重复取流）');
    }
    // 播放器「检测频道 / 测速 / 刷预览图」会把整张列表逐个打一遍；
    // 项目的 resolveBurstGuard 因此拦批量取址，避免账号被判异常播放行为。
    if (!burstAllow(pid, now)) {
        throw new Error('migu: 检测到批量取址（10s 内 6 个不同频道），5s 后自动恢复；'
                      + '请关掉播放器里的频道检测/测速');
    }

    var r = null, err = '';
    try {
        r = resolveStream(pid, rate, user, token, dispatch, now, opts);
    } catch (e) { err = e.message; }

    // 取流失败 → 拉官方频道表（全量，一次拉缓存 6h）按当前台名查 pID 重试一次。
    // 与项目 fetchList.dataList() 同款：拉一次全量，之后所有频道共用这张表，
    // 不是每台失败各拉一次；咪咕改名/换号用别名与归一化匹配兜住。
    if (!r || !r.url) {
        var ot = officialTable(ku9.getQuery(item.url, 'fresh') === '1');
        var freshPid = pidByName(raw, nameArg, ot, pid);
        if (freshPid && freshPid !== pid) {
            ku9.log('[migu] ' + raw + ' 内置 pID ' + pid + ' 失败，官方表给出 ' + freshPid + '，重试');
            pid = freshPid;
            ck = 'migu_' + pid + '_' + rate + '_' + (user ? ku9.md5(user).slice(0, 8) : 'g')
               + '_' + (dispatch ? 'd' : 'n');
            cached = readCache(ck);
            if (cached && cached.expireAt > now) r = { url: cached.url };
            else {
                try { r = resolveStream(pid, rate, user, token, dispatch, now, opts); err = ''; }
                catch (e) { err = e.message; r = null; }
            }
            if (r && r.url) ku9.setCache('migu_fix_' + raw,
                JSON.stringify({ pid: freshPid, expireAt: now + MAP_TTL }), MAP_TTL);
        }
    }

    if (!r || !r.url) {
        var msg = '取流失败 ' + (err || '未拿到播放地址');
        ku9.setCache('migu_neg_' + ck, JSON.stringify({ msg: msg, expireAt: now + NEG_TTL }), NEG_TTL);
        throw new Error('migu: ' + msg);
    }

    // 3 小时 = 签名有效期
    ku9.setCache(ck, JSON.stringify({ url: r.url, expireAt: now + 3 * 60 * 60 * 1000 }),
                 3 * 60 * 60 * 1000);
    return playback(r.url, item);
}

// 官方频道表（对应项目 utils/fetchList.js 的 cateList/dataList）：
//   catalog 过滤「热门」→ 逐分类拉 dataList → 分类内按 name 去重 → 跨分类按 pID 去重。
// 结果 { map: name→pID, byPid: pID→name, expireAt } 缓存 6 小时，全量共用。
function officialTable(force) {
    var now = new Date().getTime();
    var cached = readCache(MAP_KEY);
    if (cached && cached.map && cached.expireAt > now && !force) return cached;

    var cat = parseJson(ku9.get(TV_CATALOG, OFFICIAL_HEADERS));
    var liveList = cat && cat.body && cat.body.liveList;
    if (!liveList || !liveList.length) return cached && cached.map ? cached : null;

    var map = {}, byPid = {}, seenPid = {}, n = 0, failed = [];
    for (var i = 0; i < liveList.length; i++) {
        var c = liveList[i] || {};
        if (!c.vomsID || c.name === '热门') continue;   // 项目：热门内容重复
        var b = null;
        try { b = parseJson(ku9.get(TV_DATA + c.vomsID, OFFICIAL_HEADERS)); } catch (e) {}
        var list = b && b.body && b.body.dataList;
        if (!list || !list.length) { failed.push(c.name || c.vomsID); continue; }
        var seenName = {};                                // 分类内按 name 去重
        for (var j = 0; j < list.length; j++) {
            var it = list[j] || {}, name = String(it.name || '').trim(), p = String(it.pID || '');
            if (!name || !/^\d{6,12}$/.test(p) || seenName[name] || seenPid[p]) continue;
            seenName[name] = 1; seenPid[p] = 1;
            map[name] = p; byPid[p] = name; n++;
        }
    }
    if (failed.length) ku9.log('[migu] 官方频道表 ' + failed.length + ' 个分类本轮抓取失败：' + failed.join('、'));
    if (!n) return cached && cached.map ? cached : null;
    var table = { map: map, byPid: byPid, expireAt: now + MAP_TTL };
    ku9.setCache(MAP_KEY, JSON.stringify(table), MAP_TTL);
    ku9.log('[migu] 官方频道表已刷新：' + n + ' 条');
    return table;
}

// 按短名 / 别名 / 官方台名 / 中文台名查当前 pID；exclude 用于自愈时排除已知坏号。
function pidByName(raw, nameArg, table, exclude) {
    if (!table || !table.map) return '';
    var names = table.map, keys = Object.keys(names);
    var want = [];
    if (nameArg) want.push(String(nameArg));
    if (NAME_OF[raw]) want.push(NAME_OF[raw]);
    if (NAME_ALIASES[raw]) want = want.concat(NAME_ALIASES[raw]);
    if (!/^\d{6,12}$/.test(raw)) want.push(raw);

    var i, k, nm;
    for (i = 0; i < want.length; i++) {                 // 精确
        if (names[want[i]] && names[want[i]] !== exclude) return names[want[i]];
    }
    for (i = 0; i < want.length; i++) {                 // 归一化
        var w = normName(want[i]);
        if (!w) continue;
        for (k = 0; k < keys.length; k++) {
            if (normName(keys[k]) === w && names[keys[k]] !== exclude) return names[keys[k]];
        }
    }
    for (i = 0; i < want.length; i++) {                 // 包含（只取唯一命中）
        var w2 = normName(want[i]);
        if (w2.length < 2) continue;
        var hit = '';
        for (k = 0; k < keys.length; k++) {
            nm = normName(keys[k]);
            if ((nm.indexOf(w2) >= 0 || w2.indexOf(nm) >= 0) && names[keys[k]] !== exclude) {
                if (hit) { hit = ''; break; }           // 有歧义就不猜
                hit = names[keys[k]];
            }
        }
        if (hit) return hit;
    }
    return '';
}

// 批量取址拦截（项目 resolveBurstGuard / clientScanGuard 口径）
function burstAllow(pid, now) {
    var b = readCache(BURST_KEY);
    if (b && b.until > now) return false;
    var pids = (b && b.pids && b.ts && now - b.ts < BURST_WINDOW) ? b.pids.slice() : [];
    if (pids.indexOf(pid) < 0) pids.push(pid);
    if (pids.length >= BURST_LIMIT) {
        ku9.setCache(BURST_KEY, JSON.stringify({ pids: [], ts: now, until: now + BURST_COOL }), BURST_COOL);
        ku9.log('[migu] 10s 内连续 ' + pids.length + ' 个不同频道取址，判为批量检测，暂停 5s');
        return false;
    }
    ku9.setCache(BURST_KEY, JSON.stringify({ pids: pids, ts: now, until: 0 }), BURST_WINDOW);
    return true;
}

// ---- 取流：游客高清走旧版 720p 链路，其余走标准 Android 链路 ----
function resolveStream(pid, rate, user, token, dispatch, now, opts) {
    opts = opts || {};
    var legacy = rate >= 3 && !(user && token);
    var extra = (opts.hdr ? '&4kvivid=true&2Kvivid=true&vivid=2' : '')
              + (opts.h265 ? '&h265N=true' : '');
    if (legacy && rate >= 4) {
        ku9.log('[migu] 档位 ' + rate + ' 需咪咕账号；当前无账号，按官网逻辑走游客 720p 链路。'
              + '加 &user=<账号ID>&token=<令牌> 才会切到标准 Android 链路');
    }
    var built = legacy ? build720p(pid, now, extra) : buildStandard(pid, rate, user, token, now, extra);
    var headers = built.headers;

    // appCode 记忆：项目 createPlayurlRequest 的 baseKey = pid:AppVersion:login|guest，
    // 键不含账号/token，6 小时；整次取流最多额外请求一次（只换请求头，签名不变）。
    var memKey = 'migu_appcode_' + pid + '_' + (legacy ? '2600034600' : APP_VERSION_HDR)
               + '_' + (user && token ? 'login' : 'guest');
    var remembered = ku9.getCache(memKey);
    var useAppCode = remembered && parseInt(remembered, 10) > now;
    var switched = false;

    var body = ku9.get(built.url, withAppCode(headers, useAppCode));
    var payload = parseJson(body);
    if (!switched && payload && payload.rid === 'BLACK_APP_OR_TERMINAL') {
        useAppCode = !useAppCode;
        switched = true;
        ku9.log('[migu] BLACK_APP_OR_TERMINAL，改为' + (useAppCode ? '携带' : '省略') + ' appCode 重试');
        payload = parseJson(ku9.get(built.url, withAppCode(headers, useAppCode)));
    }
    // 标准链路：会员权益不够时咪咕给 TIPS_NEED_MEMBER，按它愿意给的档位降级；
    // 蓝光仍超权益再降一次到高清（项目 androidURL.js 两段降档）。
    if (!legacy && payload && payload.rid === 'TIPS_NEED_MEMBER') {
        var offered = parseInt(String((payload.body && payload.body.urlInfo
            && payload.body.urlInfo.rateType) || '0'), 10);
        var fallback = offered >= 4 ? 4 : 3;
        ku9.log('[migu] 档位超出权益，降到 ' + fallback);
        built = buildStandard(pid, fallback, user, token, now, extra);
        payload = parseJson(ku9.get(built.url, withAppCode(headers, useAppCode)));
        if (payload && payload.rid === 'TIPS_NEED_MEMBER' && fallback !== 3) {
            ku9.log('[migu] 蓝光仍超出权益，降到 3');
            built = buildStandard(pid, 3, user, token, now, extra);
            payload = parseJson(ku9.get(built.url, withAppCode(headers, useAppCode)));
        }
    }
    if (useAppCode && payload && payload.body && payload.body.urlInfo && payload.body.urlInfo.url
        && (!payload.rid || payload.rid === 'SUCCESS')) {
        ku9.setCache(memKey, String(now + 6 * 60 * 60 * 1000));
    } else if (useAppCode) {
        ku9.setCache(memKey, '');
    }

    if (!payload) throw new Error(failMsg(null));
    if (!payload.body) throw new Error(failMsg(payload));
    var url = String((payload.body.urlInfo && payload.body.urlInfo.url) || '');
    if (!url) throw new Error(failMsg(payload));
    // 诊断：咪咕实际给的档位（会低于请求档位），以及登录态。看日志就知道 480P 从哪来。
    var gotRate = parseInt(String((payload.body.urlInfo && payload.body.urlInfo.rateType) || '0'), 10);
    var logged = payload.body.auth && payload.body.auth.logined === true;
    ku9.log('[migu] got rateType=' + gotRate + ' (' + (RATE_LABELS[gotRate] || '档位 ' + gotRate)
          + ') | ' + (logged ? '已登录' : '游客') + ' | 请求档位=' + rate
          + ' | ' + (legacy ? '游客720p链路' : '标准Android链路'));
    var trySee = parseInt(String((payload.body.urlInfo && payload.body.urlInfo.trySeeDuration) || '0'), 10);
    if (trySee > 0) ku9.log('[migu] 仅试看 ' + trySee + ' 秒（账号没有这条内容的观看权益）');

    var realPid = String((payload.body.content && payload.body.content.contId) || pid);
    var finalUrl = legacy ? ddCalcu720p(url, realPid) : ddCalcu(url, realPid, rate, user);
    if (!finalUrl) throw new Error('ddCalcu 计算失败（返回地址无 puData）');

    // dispatch=0：脚本跟随 302，把最终 CDN 节点地址交给播放器。
    // 项目 get302URL 最多 6 次、排除 http://bofang 的占位跳转；ku9 是同步调用，
    // 折中 3 次，拿到合法 Location 即停，失败则下发原调度地址让播放器自己跳。
    if (!dispatch && typeof ku9.request === 'function') {
        for (var ri = 0; ri < 3; ri++) {
            var resp = ku9.request(finalUrl, 'GET', {}, '', false);
            var loc = resp && resp.headers ? (resp.headers.Location || resp.headers.location) : '';
            if (loc && loc.indexOf('http') === 0 && loc.indexOf('http://bofang') !== 0) {
                finalUrl = loc; break;
            }
            if (!resp || resp.code !== 302) break;   // 非跳转响应：不重试，下发原调度地址
        }
    }
    return { url: finalUrl };
}

// 失败原因：项目 resolve.js 的 failDesc + RID_HINTS + loginHint。
// 咪咕原话太含糊，不加这几句用户会去排查账号、画质和频道 ID。
function failMsg(p) {
    if (!p) return '咪咕接口无响应或网络被拒：超时/不可达（也可能是本机公网 IP 被咪咕拒绝，换个网络试试）';
    var msg = String(p.message || p.rid || '节目调整，暂不提供服务');
    if (RID_HINTS[p.rid]) msg += RID_HINTS[p.rid];
    if (p.rid === 'TIPS_NEED_LOGIN') {
        var vip = p.body && p.body.content && p.body.content.tip
               && p.body.content.tip.code === 'VIP';
        msg += '（游客看不了这个频道：加 &user=<咪咕账号ID>&token=<令牌>'
             + (vip ? '；这是咪咕的 VIP 频道，会员账号可看' : '') + '）';
    }
    return msg;
}

// ---- 标准 Android 签名 ----
function buildStandard(pid, rate, user, token, now, extra) {
    var ts = String(Math.floor(now));
    var md5 = ku9.md5(ts + pid + APP_VERSION);
    var sign = ku9.md5(md5 + SIGN_SUFFIX);
    var headers = {
        'AppVersion': APP_VERSION_HDR,
        'TerminalId': 'android',
        'X-UP-CLIENT-CHANNEL-ID': CHANNEL_ID_HDR
    };
    if (rate !== 2 && user && token) {
        headers.UserId = user;
        headers.UserToken = token;
    }
    var url = PLAYURL_API + '?sign=' + sign + '&rateType=' + rate
        + '&contId=' + pid + '&timestamp=' + ts + '&salt=' + SALT
        + '&flvEnable=true&super4k=true' + (extra || '');
    return { url: url, headers: headers };
}

// ---- 旧版 720p 签名（游客高清路径）----
function build720p(pid, now, extra) {
    var ts = String(Math.round(now));
    var appVersion = '2600034600';
    var md5 = ku9.md5(ts + pid + appVersion.substring(0, 8));
    var salt = ('000000' + String(Math.floor(Math.random() * 1000000))).slice(-6) + '25';
    var sign = ku9.md5(md5 + '2cac4f2c6c3346a5b34e085725ef7e33migu' + salt.substring(0, 4));
    var headers = {
        'AppVersion': appVersion,
        'TerminalId': 'android',
        'X-UP-CLIENT-CHANNEL-ID': appVersion + '-99000-201600010010028'
    };
    var url = PLAYURL_API + '?sign=' + sign + '&rateType=3'
        + '&contId=' + pid + '&timestamp=' + ts + '&salt=' + salt
        + '&flvEnable=true&super4k=true' + (extra || '');
    return { url: url, headers: headers };
}

function withAppCode(headers, on) {
    if (!on) return headers;
    var h = {};
    for (var k in headers) if (Object.prototype.hasOwnProperty.call(headers, k)) h[k] = headers[k];
    h.appCode = APP_CODE;
    return h;
}

// ---- ddCalcu：按 puData 原始字符交错，插 4 个位置字符 ----
function dateString() {
    var d = new Date();
    return String(d.getFullYear())
         + ('0' + (d.getMonth() + 1)).slice(-2)
         + ('0' + d.getDate()).slice(-2);
}

function ddCalcu(url, pid, rate, user) {
    var idx = url.indexOf('&puData=');
    if (idx < 0) return '';
    var puData = url.slice(idx + 8);
    var words = ['v', 'a', '0', 'a'];
    if (user) words[0] = DD_KEYS.charAt(parseInt(user.charAt(7), 10) || 0);
    if (rate === 2) words[0] = 'v';
    if (user.length > 3 && user.length <= 8) words[0] = 'e';
    var dateKey = DD_KEYS.charAt(parseInt(dateString().charAt(0), 10) || 0);
    var pidKey = DD_KEYS.charAt(parseInt(pid.charAt(6), 10) || 0);
    return url + '&ddCalcu=' + interleave(puData, [
        words[0], dateKey, pidKey, words[3]
    ]) + '&sv=10004&ct=android';
}

function ddCalcu720p(url, pid) {
    var idx = url.indexOf('&puData=');
    if (idx < 0) return '';
    var puData = url.slice(idx + 8);
    var dateKey = DD_KEYS.charAt(parseInt(dateString().charAt(2), 10) || 0);
    var pidKey = DD_KEYS.charAt(parseInt(pid.charAt(6), 10) || 0);
    return url + '&ddCalcu=' + interleave(puData, ['v', dateKey, pidKey, 'a'])
        + '&sv=10004&ct=android';
}

function interleave(puData, ins) {
    var out = [], n = puData.length;
    for (var i = 0; i < n / 2; i++) {
        out.push(puData.charAt(n - i - 1));
        out.push(puData.charAt(i));
        if (i >= 1 && i <= 4) out.push(ins[i - 1]);
    }
    return out.join('');
}

function cleanHeader(v) {
    v = (v + '').trim();
    return /^[\x21-\x7e]+$/.test(v) ? v : '';
}
function parseJson(s) {
    if (!s) return null;
    try { return JSON.parse(s); } catch (e) { return null; }
}
function readCache(k) {
    var s = ku9.getCache(k);
    if (!s) return null;
    try { return JSON.parse(s); } catch (e) { return null; }
}

function playback(url, item) {
    // 回看参数必须裸拼（不能编码，puData/ddCalcu 会被破坏）
    var begin = ku9.getQuery(item.url, 'playbackbegin');
    var end = ku9.getQuery(item.url, 'playbackend');
    if (begin) url += '&playbackbegin=' + begin;
    if (end) url += '&playbackend=' + end;
    return { url: url };
}