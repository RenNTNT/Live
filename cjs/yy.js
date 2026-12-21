// YY直播脚本：频道名, js:http://ilatv/yy.js?id=<房间号>
function main(item) {
  var ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
  var u = item.url || "";
  var rid = ku9.getQuery(u, "id") || ku9.getQuery(u, "rid")
          || ku9.getQuery(u, "room") || item.id || item.room || "";
  rid = (rid + "").trim();
  if (!/^\d+$/.test(rid)) {
    var m = /(?:yy\.com\/|room[=/]?)(\d{4,})/.exec(u);
    if (m) rid = m[1];
  }
  if (!/^\d+$/.test(rid)) return { m3u8: "#EXTM3U\n" };

  var api = "https://interface.yy.com/hls/get/stream/15013/xv_" + rid + "_" + rid
          + "_0_0_0/15013/xa_" + rid + "_" + rid + "_0_0_0?source=h5player&type=flv";
  var body;
  try {
    body = ku9.get(api, {
      "User-Agent": ua,
      "Referer": "https://www.yy.com/",
      "Cache-Control": "no-cache"
    });
  } catch (e) { return { m3u8: "#EXTM3U\n" }; }
  if (!body) return { m3u8: "#EXTM3U\n" };

  var data;
  try { data = JSON.parse(body); } catch (e) { return { m3u8: "#EXTM3U\n" }; }
  var url = data && data.hls;
  if (!url || url.indexOf("http") !== 0) return { m3u8: "#EXTM3U\n" };

  return {
    url: url,
    headers: { "User-Agent": ua, "Referer": "https://www.yy.com/" }
  };
}
