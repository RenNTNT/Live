var AUTH_API = 'https://cdnauth.jxgdw.com/liveauth/pc';
var MEDIA_ORIGIN = 'https://yun-live.jxtvcn.com.cn';
var PAGE = 'https://www.jxntv.cn/live/';
var ORIGIN = 'https://www.jxntv.cn';
var SALT = 'gXmNaQROStYfd';
var ETAG_CHARS = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678oOLl9gqVvUuI1';
var MEDIA_HOST = 'yun-live.jxtvcn.com.cn';
var MEDIA_PREFIX = '/live-jxtv/';
var TOKEN_TTL_MS = 45 * 1000;
var TOKEN_EARLY_MS = 5 * 1000;
var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
       + '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

var CHANNELS = [
  { ref:'jxntv-satellite', route:'jxtv1', stream:'tv_jxtv1.m3u8', name:'江西卫视',
    logo:'https://image.jxgdw.com/material/ae00a8764c764390bb58094d46f5b2af' },
  { ref:'jxntv-city', route:'jxtv2', stream:'tv_jxtv2.m3u8', name:'江西都市',
    logo:'https://image.jxgdw.com/material/67d8420f601b4b95bcb3f9c1d2aee40c' },
  { ref:'jxntv-economy-life', route:'jxtv3', stream:'tv_jxtv3_hd.m3u8', name:'江西经济生活',
    logo:'https://image.jxgdw.com/material/4294b5a4be2c4958bcf2711430cc483b' },
  { ref:'jxntv-public-agriculture', route:'jxtv5', stream:'tv_jxtv5.m3u8', name:'江西公共农业',
    logo:'https://image.jxgdw.com/material/07e893cd94224d9ebcf4eb588d2a43d1' },
  { ref:'jxntv-kids', route:'jxtv6', stream:'tv_jxtv6.m3u8', name:'江西少儿',
    logo:'https://image.jxgdw.com/material/aa18d5b48b63473591293aabd67c53be' },
  { ref:'jxntv-news', route:'jxtv7', stream:'tv_jxtv7.m3u8', name:'江西新闻',
    logo:'https://image.jxgdw.com/material/3d27952c09c44cf3b68cb19863605973' },
  { ref:'jxntv-mobile', route:'jxtv8', stream:'tv_jxtv8.m3u8', name:'江西移动电视',
    logo:'https://image.jxgdw.com/material/167e9ebbb9f54cc787db75cbf0bc4aa8' },
  { ref:'jxntv-ceramics', route:'tcpd', stream:'tv_taoci.m3u8', name:'江西陶瓷',
    logo:'https://image.jxgdw.com/material/8eba1c8045384be1bed2f6aef90e4526' }
];

function deviceUuid() {
  return String(ku9.md5('jxntv:' + UA)).slice(0, 12);
}
function makeEtag() {
  var s = '', i;
  for (i = 0; i < 8; i++) s += ETAG_CHARS.charAt(Math.floor(Math.random() * ETAG_CHARS.length));
  return s;
}
function byRef(id) {
  var s = String(id || '').trim(), i;
  for (i = 0; i < CHANNELS.length; i++) {
    var c = CHANNELS[i];
    if (c.ref === s || s === c.ref.slice(6) || s === c.route || s === c.stream) return c;
  }
  return null;
}
function officialUrl(u) {
  var m = /^https:\/\/([^\/:?#@]+)(?::(\d+))?(\/[^?#]*)(\?[^#]*)?$/.exec(String(u || '').trim());
  if (!m || m[1].toLowerCase() !== MEDIA_HOST || (m[2] && m[2] !== '443')) {
    throw new Error('江西广电返回了非官方媒体地址');
  }
  if (m[3].indexOf(MEDIA_PREFIX) !== 0 || !/\.m3u8$/i.test(m[3])) {
    throw new Error('江西广电返回的不是 HLS 地址');
  }
  return String(u).trim();
}

function producer(ch, fr, diag) {
  var errKey = 'jxntv_err_' + ch.ref;
  try {
    var ts = String(Math.floor(ku9.now() / 1000));
    var etag = makeEtag();
    var auth = String(ku9.md5(ts + ch.stream + etag + SALT));
    var headers = {
      'User-Agent': UA,
      Accept: 'application/json, text/plain, */*',
      'Content-Type': 'application/json',
      Origin: ORIGIN,
      Referer: PAGE,
      Authorization: auth,
      ETag: etag,
      GPU: 'Apple, Apple M1'
    };
    var body = JSON.stringify({ t: ts, stream: ch.stream, uuid: deviceUuid() });
    var r = ku9.request(AUTH_API, 'POST', headers, body, !!fr);
    var code = r ? Number(r.code) : 0;
    if (diag || !(code >= 200 && code < 300)) {
      var peek = String((r && r.body) || '').replace(/\s+/g, ' ').substring(0, 160);
      ku9.log('[jxntv] 鉴权回包 code=' + code + ' fr=' + (fr ? 1 : 0)
        + ' r=' + (r ? 'obj' : 'null') + (peek ? ' body=' + peek : ''));
    }
    if (!(code >= 200 && code < 300)) {
      throw new Error('鉴权接口 HTTP ' + (code || 0)
        + (code === 0 ? '（未取到响应，试 &fr=1 跟随重定向；真机看 ilatv-ku9「鉴权回包」那行）' : ''));
    }
    var text = String((r && r.body) || '');
    if (text.length > 64 * 1024) throw new Error('鉴权响应过大');
    var data = JSON.parse(text);
    if (!data || !/^\d+$/.test(String(data.t)) || !/^[a-f0-9]{32}$/i.test(String(data.token))) {
      throw new Error('江西广电当前没有返回有效直播凭证');
    }
    var url = MEDIA_ORIGIN + MEDIA_PREFIX + ch.stream
      + '?source=pc&t=' + encodeURIComponent(String(data.t))
      + '&token=' + encodeURIComponent(String(data.token))
      + '&uuid=' + encodeURIComponent(deviceUuid());
    ku9.setCache(errKey, '', 1);
    return officialUrl(url);
  } catch (err) {
    ku9.setCache(errKey, String((err && err.message) || err || '取流失败').substring(0, 160), 60 * 1000);
    return '';
  }
}

function hostOf(u) {
  var m = /^https?:\/\/([^\/:?#]+)/.exec(String(u || ''));
  return m ? m[1] : '';
}

function main(o) {
  var u = (o && o.url) ? String(o.url) : '';
  var id = (o && o.id) ? String(o.id) : '';
  if (!id) id = ku9.getQuery(u, 'id') || 'jxntv-satellite';
  var ch = byRef(id);
  if (!ch) throw new Error('江西台：未知频道 ' + id + '（8 路，id 用 jxntv-satellite 或 jxtv1 这类）');
  var key = 'jxntv_ticket_' + ch.ref;
  var fr = ku9.getQuery(u, 'fr') === '1';
  var diag = ku9.getQuery(u, 'diag') === '1';
  var url = ku9.ticket(key, TOKEN_TTL_MS, TOKEN_EARLY_MS,
    function () { return producer(ch, fr, diag); });
  if (!url) {
    var why = ku9.getCache('jxntv_err_' + ch.ref);
    throw new Error('江西台：' + ch.name + ' 暂无可用播放地址'
      + (why ? '（' + why + '）' : '（重取失败且无旧票可回落）'));
  }
  officialUrl(url);
  ku9.log('[jxntv] ' + ch.name + ' ticketLeft=' + ku9.ticketLeft(key, TOKEN_TTL_MS)
    + 'ms host=' + hostOf(url) + ' hls=' + (ku9.getQuery(u, 'raw') === '1' ? '0' : '1'));
  if (ku9.getQuery(u, 'raw') === '1') return { url: url };
  return { url: ku9.hls(url, {
    ua: UA,
    ref: PAGE,
    h: { Origin: ORIGIN, Referer: PAGE }
  }) };
}
