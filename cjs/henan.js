// 河南广播电视台（大象新闻/hntv.tv）自定义源脚本（酷9 ku9 样式）
// 调用: js:http://ilatv/hntv.js?id=<频道代码或数字ID>
// 例:   js:http://ilatv/hntv.js?id=hnws     河南卫视
//       js:http://ilatv/hntv.js?id=145       河南卫视（数字ID）
//       js:http://ilatv/hntv.js?id=hnds     河南都市
//
// 取流链路（实测 2026-12-17）:
//   GET https://pubmod.hntv.tv/program/getAuth/channel/channelIds/1/<频道ID>
//   header: timestamp=<秒>, sign=sha256("6ca114a836ac7d73" + timestamp)
//   → JSON[0].video_streams[0] = 明文 m3u8（wsSecret 型，无 Referer 也 200）
//   注意 streams[] 那条是 token 型，实测 403，不用；只用 video_streams[]
//   m3u8 内层走 100ycdn.com + wsBindIP，签名服务端现算 → 每次现取现用

// 内联 SHA-256（返回 64 位小写 hex），纯 JS 无依赖
function sha256(msg) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    function rotr(x,n){ return (x>>>n)|(x<<(32-n)); }
    // UTF-8 编码
    var bytes=[],i,c;
    for(i=0;i<msg.length;i++){
        c=msg.charCodeAt(i);
        if(c<128) bytes.push(c);
        else if(c<2048) bytes.push(192|(c>>6),128|(c&63));
        else bytes.push(224|(c>>12),128|((c>>6)&63),128|(c&63));
    }
    var bitLen=bytes.length*8;
    bytes.push(0x80);
    while(bytes.length%64!==56) bytes.push(0);
    // 64 位长度：高 32 位（本场景消息很短，恒为 0）+ 低 32 位
    bytes.push(0,0,0,0,(bitLen>>>24)&255,(bitLen>>>16)&255,(bitLen>>>8)&255,bitLen&255);
    var H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var w=new Array(64);
    for(var off=0;off<bytes.length;off+=64){
        for(i=0;i<16;i++) w[i]=(bytes[off+i*4]<<24)|(bytes[off+i*4+1]<<16)|(bytes[off+i*4+2]<<8)|bytes[off+i*4+3];
        for(i=16;i<64;i++){
            var s0=rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3);
            var s1=rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10);
            w[i]=(w[i-16]+s0+w[i-7]+s1)|0;
        }
        var a=H[0],b=H[1],cc=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
        for(i=0;i<64;i++){
            var S1=rotr(e,6)^rotr(e,11)^rotr(e,25);
            var ch=(e&f)^((~e)&g);
            var t1=(h+S1+ch+K[i]+w[i])|0;
            var S0=rotr(a,2)^rotr(a,13)^rotr(a,22);
            var maj=(a&b)^(a&cc)^(b&cc);
            var t2=(S0+maj)|0;
            h=g;g=f;f=e;e=(d+t1)|0;d=cc;cc=b;b=a;a=(t1+t2)|0;
        }
        H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+cc)|0;H[3]=(H[3]+d)|0;
        H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
    }
    var hex="";
    for(i=0;i<8;i++){
        var x=H[i]>>>0;
        hex+=("00000000"+x.toString(16)).slice(-8);
    }
    return hex;
}

function main(item) {
    var raw = ku9.getQuery(item.url, "id") || item.id || item.channel || "";
    raw = (raw + "").trim();
    if (!raw) return { m3u8: "#EXTM3U\n" };

    // 频道代码 -> 数字ID（来自公开逆向对照表，实测 145=河南卫视等）
    var CH = {
        hnws:145, hnds:141, hnms:146, hmfz:147, hndsj:148, hnxw:149,
        htgw:150, hngg:151, hnxc:152, hnly:154, wwbk:155, wspd:156,
        hnqy:157, ydxj:163, xsj:183, gxpd:194, zz1:197, kf1:198,
        ly1:204, pds1:205, ay1:206, hb1:207, xx1:208, jz1:209,
        py1:219, xc1:220, lh1:221, smx1:222, ny1:223, sq1:224,
        xy1:225, zk1:226, zmd1:227, jy1:228
    };
    var cid = CH[raw] || (/^\d+$/.test(raw) ? parseInt(raw, 10) : 0);
    if (!cid) return { m3u8: "#EXTM3U\n" };

    // 自算防盗链签名: sign = sha256(KEY + timestamp)
    // 内联 SHA-256（不依赖宿主是否提供 ku9.sha256）
    var KEY = "6ca114a836ac7d73";
    var ts = Math.floor(new Date().getTime() / 1000);
    var sign = sha256(KEY + ts);
    if (!sign) return { m3u8: "#EXTM3U\n" };

    var api = "https://pubmod.hntv.tv/program/getAuth/channel/channelIds/1/" + cid;
    var headers = {
        "timestamp": String(ts),
        "sign": sign,
        "User-Agent": "Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Mobile Safari/537.36",
        "Referer": "https://www.hntv.tv/"
    };
    var body;
    try { body = ku9.get(api, headers); } catch (e) { return { m3u8: "#EXTM3U\n" }; }
    if (!body) return { m3u8: "#EXTM3U\n" };

    var arr;
    try { arr = JSON.parse(body); } catch (e) { return { m3u8: "#EXTM3U\n" }; }
    if (!arr || !arr.length || !arr[0]) return { m3u8: "#EXTM3U\n" };

    // 只用 video_streams[0]（token 型 streams[] 实测 403）
    var stream = (arr[0].video_streams && arr[0].video_streams[0]) || "";
    stream = (stream + "").replace(/^http:\/\//, "https://"); // 强制 https
    if (stream.indexOf("http") !== 0) return { m3u8: "#EXTM3U\n" };

    // 防撕裂：追加随机参数（签名自带 wsSecret/wsTime，用独立名字避免污染）
    var uniq = stream + (stream.indexOf("?") > -1 ? "&" : "?") + "_kt=" + new Date().getTime();

    return {
        url: uniq,
        headers: {
            "User-Agent": "Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Mobile Safari/537.36",
            "Referer": "https://www.hntv.tv/"
        }
    };
}
