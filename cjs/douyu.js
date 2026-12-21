function main(item) {
    var roomId = item.id || ku9.getQuery(item.url, "id") || "";
    roomId = (roomId + "").trim();
    if (!roomId) return { m3u8: "#EXTM3U\n" };

    // ===== 1. 极短时缓存（只防误触，避免连续高并发请求接口） =====
    // 设置 3 秒缓存，3秒内连点直接返回，但每次返回的地址带有随机后缀，防止播放器冲突
    var cacheKey = "douyu_stream_" + roomId;
    var cachedUrl = ku9.getCache(cacheKey);
    
    var finalUrl = "";
    var ts = new Date().getTime(); // 获取毫秒级时间戳

    if (cachedUrl && cachedUrl.indexOf("http") === 0) {
        finalUrl = cachedUrl;
    } else {
        // ===== 2. 发起解密请求 =====
        var did = ku9.md5(Math.random().toString() + ts.toString());
        var headers1 = {
            "User-Agent": "Mozilla/5.0",
            "Referer": "https://www.douyu.com/"
        };
        var url1 = "https://www.douyu.com/wgapi/livenc/liveweb/websec/getEncryption?did=" + did;

        var body1 = "";
        try {
            body1 = ku9.get(url1, headers1);
        } catch (e) {
            return { m3u8: "#EXTM3U\n" };
        }

        var encData = null;
        try {
            var json1 = JSON.parse(body1);
            encData = json1 && json1.data;
        } catch (e) {
            return { m3u8: "#EXTM3U\n" };
        }
        
        if (!encData || !encData.rand_str || !encData.key) return { m3u8: "#EXTM3U\n" };

        var randStr = encData.rand_str;
        var encTime = parseInt(encData.enc_time, 10) || 0;
        var key = encData.key;
        for (var i = 0; i < encTime; i++) {
            randStr = ku9.md5(randStr + key);
        }

        var tsSec = Math.floor(ts / 1000);
        var auth = ku9.md5(randStr + key + roomId + tsSec);

        var postData = "enc_data=" + encodeURIComponent(encData.enc_data)
                     + "&tt=" + tsSec
                     + "&did=" + did
                     + "&auth=" + auth;

        var headers2 = {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "Mozilla/5.0",
            "Referer": "https://www.douyu.com/" + roomId
        };
        var url2 = "https://www.douyu.com/lapi/live/getH5PlayV1/" + roomId;

        var body2 = "";
        try {
            body2 = ku9.post(url2, headers2, postData);
        } catch (e) {
            return { m3u8: "#EXTM3U\n" };
        }

        var data = null;
        try {
            var json2 = JSON.parse(body2);
            data = json2 && json2.data;
        } catch (e) {
            return { m3u8: "#EXTM3U\n" };
        }
        
        if (!data) return { m3u8: "#EXTM3U\n" };

        // ===== 3. 提取真实流地址 (优先 FLV 单连接流) =====
        if (data.rtmp_url && data.rtmp_live) {
            finalUrl = data.rtmp_url + "/" + data.rtmp_live; 
        } else if (data.hls_url) {
            finalUrl = data.hls_url;
        }

        if (!finalUrl) return { m3u8: "#EXTM3U\n" };

        // 写入 3 秒的极短缓存，防止狂点导致接口封IP
        ku9.setCache(cacheKey, finalUrl, 3000);
    }

    // ===== 4. 防撕裂核心：每次返回都追加一个随机时间戳 =====
    // 这样每次连点，酷9播放器会认为是一个全新的地址，从而强制销毁旧连接，避免抢流
    var separator = finalUrl.indexOf("?") > -1 ? "&" : "?";
    var uniqueUrl = finalUrl + separator + "t=" + ts;

    return {
        url: uniqueUrl,
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Referer": "https://www.douyu.com/" + roomId
        }
    };
}