// 河北广播电视台（河北网络广播电视台 hebtv.com / 冀时）自定义源脚本（酷9 ku9 样式）
// 调用: js:http://ilatv/hbtv.js?id=<频道代码>
// 例:   js:http://ilatv/hbtv.js?id=hbws   河北卫视
//       js:http://ilatv/hbtv.js?id=jjsh   经济生活
//
// 取流链路（实测 2026-12-25）:
//   1) GET https://api.cmc.hebrts.cn/cmsback/api/com/article/getArticleList?catalogId=32557&siteId=1
//      返回 returnData.news[]，每项含 title、appCustomParams.movie.liveUri / liveKey
//      优先从接口动态取 liveKey + liveUri，官网换 key 时脚本自动跟随，无需改脚本
//   2) 播放签名（官网 linkToMd5 已解混淆）:
//        t = parseInt(Date.now()/1000) + 7200
//        k = md5(liveUri + liveKey + t)
//        播放URL = "https://tv.pull.hebtv.com" + liveUri + "?t=" + t + "&k=" + k
//   3) 实测：k 必填且必须匹配（错误→403）；不校验 Referer、不绑 IP
//   4) 接口失败时回退到内联映射表 + 内联 liveKey = g35ckd0e3wkl（2026-12-25 官网现值）

// 内联标准 MD5（返回 32 位小写 hex），纯 JS 无依赖（已通过标准测试向量校验）
function md5(string) {
  function RotL(lValue, iShiftBits) { return (lValue<<iShiftBits) | (lValue>>>(32-iShiftBits)); }
  function AddU(lX,lY) {
    var lX8=(lX&0x80000000),lY8=(lY&0x80000000),lX4=(lX&0x40000000),lY4=(lY&0x40000000);
    var lResult=(lX&0x3FFFFFFF)+(lY&0x3FFFFFFF);
    if(lX4&lY4) return (lResult^0x80000000^lX8^lY8);
    if(lX4|lY4){ if(lResult&0x40000000) return (lResult^0xC0000000^lX8^lY8); else return (lResult^0x40000000^lX8^lY8); }
    return (lResult^lX8^lY8);
  }
  function F(x,y,z){return (x&y)|((~x)&z);}
  function G(x,y,z){return (x&z)|(y&(~z));}
  function H(x,y,z){return (x^y^z);}
  function I(x,y,z){return (y^(x|(~z)));}
  function FF(a,b,c,d,x,s,ac){return AddU(RotL((AddU(AddU(a,F(b,c,d)),AddU(x,ac))),s),b);}
  function GG(a,b,c,d,x,s,ac){return AddU(RotL((AddU(AddU(a,G(b,c,d)),AddU(x,ac))),s),b);}
  function HH(a,b,c,d,x,s,ac){return AddU(RotL((AddU(AddU(a,H(b,c,d)),AddU(x,ac))),s),b);}
  function II(a,b,c,d,x,s,ac){return AddU(RotL((AddU(AddU(a,I(b,c,d)),AddU(x,ac))),s),b);}
  function utf8(str){var b=[],c;for(var i=0;i<str.length;i++){c=str.charCodeAt(i);if(c<128)b.push(c);else if(c<2048)b.push(192|(c>>6),128|(c&63));else b.push(224|(c>>12),128|((c>>6)&63),128|(c&63));}return b;}
  function hex(n){var h="";for(var j=0;j<4;j++)h+=("0"+((n>>>(j*8))&255).toString(16)).slice(-2);return h;}
  var msg=utf8(string);
  var bitLen=msg.length*8;
  msg.push(0x80);
  while((msg.length%64)!==56)msg.push(0);
  msg.push(bitLen&255,(bitLen>>>8)&255,(bitLen>>>16)&255,(bitLen>>>24)&255);
  var x=new Array(16);
  var a=0x67452301,b=0xefcdab89,c=0x98badcfe,d=0x10325476;
  for(var off=0;off<msg.length;off+=64){
    for(var i=0;i<16;i++)x[i]=msg[off+i*4]|(msg[off+i*4+1]<<8)|(msg[off+i*4+2]<<16)|(msg[off+i*4+3]<<24);
    var A=a,B=b,C=c,D=d;
    a=FF(a,b,c,d,x[0],7,0xd76aa478);d=FF(d,a,b,c,x[1],12,0xe8c7b756);c=FF(c,d,a,b,x[2],17,0x242070db);b=FF(b,c,d,a,x[3],22,0xc1bdceee);
    a=FF(a,b,c,d,x[4],7,0xf57c0faf);d=FF(d,a,b,c,x[5],12,0x4787c62a);c=FF(c,d,a,b,x[6],17,0xa8304613);b=FF(b,c,d,a,x[7],22,0xfd469501);
    a=FF(a,b,c,d,x[8],7,0x698098d8);d=FF(d,a,b,c,x[9],12,0x8b44f7af);c=FF(c,d,a,b,x[10],17,0xffff5bb1);b=FF(b,c,d,a,x[11],22,0x895cd7be);
    a=FF(a,b,c,d,x[12],7,0x6b901122);d=FF(d,a,b,c,x[13],12,0xfd987193);c=FF(c,d,a,b,x[14],17,0xa679438e);b=FF(b,c,d,a,x[15],22,0x49b40821);
    a=GG(a,b,c,d,x[1],5,0xf61e2562);d=GG(d,a,b,c,x[6],9,0xc040b340);c=GG(c,d,a,b,x[11],14,0x265e5a51);b=GG(b,c,d,a,x[0],20,0xe9b6c7aa);
    a=GG(a,b,c,d,x[5],5,0xd62f105d);d=GG(d,a,b,c,x[10],9,0x02441453);c=GG(c,d,a,b,x[15],14,0xd8a1e681);b=GG(b,c,d,a,x[4],20,0xe7d3fbc8);
    a=GG(a,b,c,d,x[9],5,0x21e1cde6);d=GG(d,a,b,c,x[14],9,0xc33707d6);c=GG(c,d,a,b,x[3],14,0xf4d50d87);b=GG(b,c,d,a,x[8],20,0x455a14ed);
    a=GG(a,b,c,d,x[13],5,0xa9e3e905);d=GG(d,a,b,c,x[2],9,0xfcefa3f8);c=GG(c,d,a,b,x[7],14,0x676f02d9);b=GG(b,c,d,a,x[12],20,0x8d2a4c8a);
    a=HH(a,b,c,d,x[5],4,0xfffa3942);d=HH(d,a,b,c,x[8],11,0x8771f681);c=HH(c,d,a,b,x[11],16,0x6d9d6122);b=HH(b,c,d,a,x[14],23,0xfde5380c);
    a=HH(a,b,c,d,x[1],4,0xa4beea44);d=HH(d,a,b,c,x[4],11,0x4bdecfa9);c=HH(c,d,a,b,x[7],16,0xf6bb4b60);b=HH(b,c,d,a,x[10],23,0xbebfbc70);
    a=HH(a,b,c,d,x[13],4,0x289b7ec6);d=HH(d,a,b,c,x[0],11,0xeaa127fa);c=HH(c,d,a,b,x[3],16,0xd4ef3085);b=HH(b,c,d,a,x[6],23,0x04881d05);
    a=HH(a,b,c,d,x[9],4,0xd9d4d039);d=HH(d,a,b,c,x[12],11,0xe6db99e5);c=HH(c,d,a,b,x[15],16,0x1fa27cf8);b=HH(b,c,d,a,x[2],23,0xc4ac5665);
    a=II(a,b,c,d,x[0],6,0xf4292244);d=II(d,a,b,c,x[7],10,0x432aff97);c=II(c,d,a,b,x[14],15,0xab9423a7);b=II(b,c,d,a,x[5],21,0xfc93a039);
    a=II(a,b,c,d,x[12],6,0x655b59c3);d=II(d,a,b,c,x[3],10,0x8f0ccc92);c=II(c,d,a,b,x[10],15,0xffeff47d);b=II(b,c,d,a,x[1],21,0x85845dd1);
    a=II(a,b,c,d,x[8],6,0x6fa87e4f);d=II(d,a,b,c,x[15],10,0xfe2ce6e0);c=II(c,d,a,b,x[6],15,0xa3014314);b=II(b,c,d,a,x[13],21,0x4e0811a1);
    a=II(a,b,c,d,x[4],6,0xf7537e82);d=II(d,a,b,c,x[11],10,0xbd3af235);c=II(c,d,a,b,x[2],15,0x2ad7d2bb);b=II(b,c,d,a,x[9],21,0xeb86d391);
    a=AddU(a,A);b=AddU(b,B);c=AddU(c,C);d=AddU(d,D);
  }
  return hex(a)+hex(b)+hex(c)+hex(d);
}

function main(item) {
    var ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
    var raw = ku9.getQuery(item.url, "id") || item.id || item.channel || "";
    raw = (raw + "").trim();
    if (!raw) return { m3u8: "#EXTM3U\n" };

    // 频道代码 -> {名称, liveUri}（兜底映射表，来源：官网频道列表接口 catalogId=32557）
    var CH = {
        hbws: { name: "河北卫视", uri: "/jishi/weishipindao.m3u8" },
        jjsh: { name: "经济生活", uri: "/jishi/jingjishenghuo.m3u8" },
        hbds: { name: "河北都市", uri: "/jishi/dushipindao.m3u8" },
        wlty: { name: "文旅体育", uri: "/zhibo/yingshijupindao.m3u8" },
        sekj: { name: "少儿科教", uri: "/jishi/shaoerkejiao.m3u8" },
        snpd: { name: "三农频道", uri: "/jishi/nongminpindao.m3u8" },
        sjgw: { name: "三佳购物", uri: "/zhibo/sanjiagouwu.m3u8" }
    };
    var URI_BY_NUM = ["","/jishi/weishipindao.m3u8","/jishi/jingjishenghuo.m3u8","/jishi/dushipindao.m3u8","/zhibo/yingshijupindao.m3u8","/jishi/shaoerkejiao.m3u8","/jishi/nongminpindao.m3u8","/zhibo/sanjiagouwu.m3u8"];
    var NAME_BY_NUM = ["","河北卫视","经济生活","河北都市","文旅体育","少儿科教","三农频道","三佳购物"];
    var FALLBACK_KEY = "g35ckd0e3wkl"; // 官网 liveKey，2026-12-25 实测

    var ch = CH[raw];
    if (!ch && /^\d+$/.test(raw)) {
        var n = parseInt(raw, 10);
        if (URI_BY_NUM[n]) ch = { name: NAME_BY_NUM[n], uri: URI_BY_NUM[n] };
    }
    if (!ch) {
        for (var k in CH) { if (CH[k].name === raw) { ch = CH[k]; break; } }
    }
    if (!ch) return { m3u8: "#EXTM3U\n" };

    // 优先从官网接口动态取 liveUri / liveKey（官网换 key 时自动跟随）
    var uri = ch.uri;
    var key = FALLBACK_KEY;
    var API = "https://api.cmc.hebrts.cn/cmsback/api/com/article/getArticleList?catalogId=32557&siteId=1";
    try {
        var body = ku9.get(API, { "User-Agent": ua, "Cache-Control": "no-cache" });
        var data = JSON.parse(body);
        var news = data.returnData && data.returnData.news ? data.returnData.news : [];
        for (var i = 0; i < news.length; i++) {
            if (news[i].title && news[i].title.indexOf(ch.name) > -1) {
                var mv = news[i].appCustomParams && news[i].appCustomParams.movie ? news[i].appCustomParams.movie : {};
                if (mv.liveUri) uri = mv.liveUri;
                if (mv.liveKey) key = mv.liveKey;
                break;
            }
        }
    } catch (e) {}

    var ts = new Date().getTime();
    var t = Math.floor(ts / 1000) + 7200;
    var sign = md5(uri + key + t);

    var url = "https://tv.pull.hebtv.com" + uri + "?t=" + t + "&k=" + sign + "&_kt=" + ts;
    return {
        url: url,
        headers: {
            "User-Agent": ua,
            "Referer": "https://www.hebtv.com/"
        }
    };
}
