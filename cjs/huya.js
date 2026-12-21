function md5(s) {
  function R(l,n){return (l<<n)|(l>>>(32-n));}
  function A(x,y){var a=(x&0x80000000),b=(y&0x80000000),c=(x&0x40000000),d=(y&0x40000000),r=(x&0x3FFFFFFF)+(y&0x3FFFFFFF);if(c&d)return(r^0x80000000^a^b);if(c|d){if(r&0x40000000)return(r^0xC0000000^a^b);return(r^0x40000000^a^b);}return(r^a^b);}
  function F(x,y,z){return(x&y)|((~x)&z);}function G(x,y,z){return(x&z)|(y&(~z));}function H(x,y,z){return(x^y^z);}function I(x,y,z){return(y^(x|(~z)));}
  function FF(a,b,c,d,x,s,ac){return A(R(A(A(a,F(b,c,d)),A(x,ac)),s),b);}function GG(a,b,c,d,x,s,ac){return A(R(A(A(a,G(b,c,d)),A(x,ac)),s),b);}function HH(a,b,c,d,x,s,ac){return A(R(A(A(a,H(b,c,d)),A(x,ac)),s),b);}function II(a,b,c,d,x,s,ac){return A(R(A(A(a,I(b,c,d)),A(x,ac)),s),b);}
  function U(str){var b=[],c;for(var i=0;i<str.length;i++){c=str.charCodeAt(i);if(c<128)b.push(c);else if(c<2048)b.push(192|(c>>6),128|(c&63));else b.push(224|(c>>12),128|((c>>6)&63),128|(c&63));}return b;}
  function hex(n){var h="";for(var j=0;j<4;j++)h+=("0"+((n>>>(j*8))&255).toString(16)).slice(-2);return h;}
  var m=U(s),bl=m.length*8;m.push(0x80);while((m.length%64)!==56)m.push(0);m.push(bl&255,(bl>>>8)&255,(bl>>>16)&255,(bl>>>24)&255);
  var x=new Array(16),a=0x67452301,b=0xefcdab89,c=0x98badcfe,d=0x10325476;
  for(var o=0;o<m.length;o+=64){for(var i=0;i<16;i++)x[i]=m[o+i*4]|(m[o+i*4+1]<<8)|(m[o+i*4+2]<<16)|(m[o+i*4+3]<<24);var a0=a,b0=b,c0=c,d0=d;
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
    a=A(a,a0);b=A(b,b0);c=A(c,c0);d=A(d,d0);}
  return hex(a)+hex(b)+hex(c)+hex(d);
}
function main(item) {
    var ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
    var u = item.url || "";
    var rid = ku9.getQuery(u, "id") || ku9.getQuery(u, "rid")
            || ku9.getQuery(u, "room") || item.id || item.room || "";
    rid = (rid + "").trim();
    if (!/^\d+$/.test(rid)) {
        var m = /(?:huya\.com\/|room[=/]?)(\d{4,})/.exec(u);
        if (m) rid = m[1];
    }
    if (!/^\d+$/.test(rid)) return { m3u8: "#EXTM3U\n" };

    var api = "https://mp.huya.com/cache.php?m=Live&do=profileRoom&roomid=" + rid;
    var body;
    try {
        body = ku9.get(api, {
            "User-Agent": ua,
            "Referer": "https://www.huya.com/" + rid,
            "Cache-Control": "no-cache"
        });
    } catch (e) { return { m3u8: "#EXTM3U\n" }; }
    if (!body) return { m3u8: "#EXTM3U\n" };

    var data;
    try { data = JSON.parse(body); } catch (e) { return { m3u8: "#EXTM3U\n" }; }
    var st = data && data.data && data.data.stream;
    var list = st && st.flv && st.flv.multiLine;
    if (!list || !list.length) return { m3u8: "#EXTM3U\n" };

    var stream = (list[0].url || "").split("?")[0].split("/").pop().replace(/\.flv$/i, "");
    var ts = new Date().getTime() + Math.floor(Math.random() * 1000);
    var uid = "" + (ts % 1000000000000);
    var seqid = "" + (ts % 10000000000);
    var wsTime = Math.floor(ts / 1000 + 300).toString(16);
    var a = md5(seqid + "|huya_commserver|3");
    var fm = "DWq8BcJ3h6DJt6TY_" + uid + "_" + stream + "_" + a + "_" + wsTime;
    var wsSecret = md5(fm);
    var url = "https://al.flv.huya.com/src/" + stream + ".flv"
            + "?uid=" + uid + "&uuid=" + uid
            + "&wsSecret=" + wsSecret + "&wsTime=" + wsTime
            + "&ctype=huya_commserver&txyp=o%3An4%3B&fs=bgct&ratio=0&ver=1&t=3&seqid=" + seqid
            + "&_kt=" + ts;

    return {
        url: url,
        headers: {
            "User-Agent": ua,
            "Referer": "https://www.huya.com/"
        }
    };
}
