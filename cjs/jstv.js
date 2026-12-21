function main(item) {
    // 支持直接传 channelId，或从 URL query 取（live.jstv.com/?channelId=667）
    var channelId = item.id || item.channelId || ku9.getQuery(item.url, "channelId") || "";
    channelId = (channelId + "").trim();
    if (!channelId) return { m3u8: "#EXTM3U\n" };

    // ===== 1. channelId -> stream 名映射 =====
    // 667=ymktpro 为实测（优漫卡通）；其余来自页面静态频道表
    var STREAM_MAP = {
        "667": "ymktpro",  // 优漫卡通（用户实测 channelId=667 实际播 ymktpro）
        "543": "ymktpro",  // 静态表：优漫卡通
        "534": "jswspro",  // 江苏卫视
        "535": "jscspro",  // 江苏城市
        "536": "jsxwpro",  // 江苏公共·新闻
        "537": "jsxxpro",  // 江苏体育·休闲
        "542": "jsyspro",  // 江苏影视
        "544": "jsgjpro",  // 江苏国际
        "545": "jsjypro",  // 江苏教育
        "556": "jszypro"   // 江苏综艺
    };
    var stream = STREAM_MAP[channelId];
    if (!stream) {
        // 未收录的 channelId：若本身已是 stream 名（纯字母数字）则透传，否则放弃
        if (/^[A-Za-z0-9]+$/.test(channelId)) stream = channelId;
        else return { m3u8: "#EXTM3U\n" };
    }

    // ===== 2. 自算腾讯云 LVB 防盗链签名 =====
    // 秘钥从页面 JS 逆向得到：atob("L3EN4PZW54RzZ6NmVFV0ZXS0hlVEZOUTg=QOW".slice(6,-3))
    // txSecret = md5(KEY + stream + txTime)；txTime = 过期秒数的十六进制
    // 实测服务端只校验"未过期"、不校验 TTL 上限（now+30天仍 200），故 TTL 设 86400 规避长播续签
    var KEY = "enxG6z6eEWFWKHeTFNQ8";
    var TTL = 86400;
    var cacheKey = "jstv_stream_" + channelId;
    var ts = new Date().getTime();

    var finalUrl = ku9.getCache(cacheKey);
    if (!finalUrl || finalUrl.indexOf("http") !== 0) {
        var txTime = Math.floor(ts / 1000 + TTL).toString(16).toUpperCase();
        var txSecret = ku9.md5(KEY + stream + txTime);
        finalUrl = "https://litchi-play-encrypted-site.jstv.com/applive/"
                 + stream + ".m3u8?txSecret=" + txSecret + "&txTime=" + txTime;
        // 3 秒极短缓存，只防连点重复初始化，不影响签名有效性
        ku9.setCache(cacheKey, finalUrl, 3000);
    }

    // ===== 3. 防撕裂：每次追加随机时间戳，让播放器视为新地址、销毁旧连接 =====
    var sep = finalUrl.indexOf("?") > -1 ? "&" : "?";
    var uniqueUrl = finalUrl + sep + "t=" + ts;

    // ===== 4. 带 Referer 返回 =====
    // 实测该 CDN 对 m3u8 与 TS 分片都强校验 Referer，必须是 live.jstv.com
    return {
        url: uniqueUrl,
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Referer": "https://live.jstv.com/"
        }
    };
}
