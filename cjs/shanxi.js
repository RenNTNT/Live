var PAGE = 'https://www.sxrtv.com/tv/index.shtml';
var ORIGIN = 'https://www.sxrtv.com';
var INFO_ORIGIN = 'https://livehhhttps.sxrtv.com';
var INFO_PATH = '/lsdream/336E7E6818120C00FA7E8129A9999A10/info.json';
var PROVINCE_HOST = 'livehhhttps.sxrtv.com';
var CITY_HOST = 'citymlive.sxrtv.com';
var CITY_API = 'https://dyhhplus.sxrtv.com/tapi/custom/huawei_live_secret.jsp?itemId=';
var UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 '
       + '(KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
var INFO_REFRESH_MS = 5 * 60 * 1000;
var INFO_HARD_MS = 24 * 60 * 60 * 1000;
var CITY_HARD_MS = 5 * 60 * 1000;
var CITY_EARLY_MS = 30 * 1000;
var MIDNIGHT_SKEW_MS = 5 * 60 * 1000;
var SHANGHAI_OFFSET_MS = 8 * 60 * 60 * 1000;
var DAY_MS = 24 * 60 * 60 * 1000;
var CODE_RE = /^[A-Za-z0-9]{7}$/;
var HW_SECRET_RE = /^[a-f0-9]{64}$/i;
var HW_TIME_RE = /^[a-f0-9]{1,16}$/i;

var CHANNELS = [
  { ref:'shanxi-satellite', name:'山西卫视', kind:'province', code:'q8RVWgs', logo:'https://imagehhsitehttps.sxrtv.com/images/2023/4/27/20234271682583861470_33_s.png' },
  { ref:'shanxi-huanghe', name:'黄河电视台', kind:'province', code:'lce1mC4', logo:'https://imagehhsitehttps.sxrtv.com/images/2023/4/27/20234271682583913963_33_s.png' },
  { ref:'shanxi-economy-tech', name:'山西经济与科技', kind:'province', code:'4j01KWX', logo:'https://imagehhsitehttps.sxrtv.com/images/2023/4/27/20234271682584103769_33_s.png' },
  { ref:'shanxi-film', name:'山西影视', kind:'province', code:'Md571Kv', logo:'https://imagehhsitehttps.sxrtv.com/images/2023/4/27/20234271682583954980_33_s.png' },
  { ref:'shanxi-society-law', name:'山西社会与法治', kind:'province', code:'p4y5do9', logo:'https://imagehhsitehttps.sxrtv.com/images/2023/4/27/20234271682584068915_33_s.png' },
  { ref:'shanxi-culture-sports-life', name:'山西文体生活', kind:'province', code:'agmpyEk', logo:'https://imagehhsitehttps.sxrtv.com/images/2023/4/27/20234271682585551524_33_s.png' },
  { ref:'shanxi-taiyuan-1', name:'太原-1', kind:'city', itemId:11, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735638644669_600.jpg' },
  { ref:'shanxi-shuozhou-1', name:'朔州-1', kind:'city', itemId:6, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735638665329_600.jpg' },
  { ref:'shanxi-xinzhou-general', name:'忻州综合', kind:'city', itemId:3, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735638682362_600.jpg' },
  { ref:'shanxi-yangquan-news', name:'阳泉新闻综合', kind:'city', itemId:9, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735638693017_600.jpg' },
  { ref:'shanxi-lvliang-1', name:'吕梁-1', kind:'city', itemId:1, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735638703220_600.jpg' },
  { ref:'shanxi-jinzhong-general', name:'晋中综合', kind:'city', itemId:5, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735637532806_601.jpg' },
  { ref:'shanxi-changzhi-1', name:'长治-1', kind:'city', itemId:8, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735638720104_600.jpg' },
  { ref:'shanxi-jincheng-news', name:'晋城新闻综合', kind:'city', itemId:7, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735637570027_601.jpg' },
  { ref:'shanxi-linfen-1', name:'临汾-1', kind:'city', itemId:2, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735638731479_600.jpg' },
  { ref:'shanxi-yuncheng-1', name:'运城-1', kind:'city', itemId:4, logo:'https://imagehhsitehttps.sxrtv.com/images/2024/12/31/202412311735638742704_600.jpg' }
];

function main(o) {
  var u = (o && o.url) ? String(o.url) : '';
  var id = (o && o.id) ? String(o.id) : '';
  if (!id) id = ku9.getQuery(u, 'id') || 'shanxi-satellite';
  var ch = byRef(id);
  if (!ch) throw new Error('山西台：未知频道 ' + id + '（16 路，id 用 shanxi- 开头的 ref 或地市 itemId 数字）');
  var now = ku9.now();
  var key = 'shanxi_ticket_' + ch.ref;
  var ttl = ch.kind === 'province' ? Math.max(60 * 1000, shanghaiMidnight(now) + DAY_MS - now) : CITY_HARD_MS;
  var early = ch.kind === 'province' ? MIDNIGHT_SKEW_MS : CITY_EARLY_MS;
  var url = ku9.ticket(key, ttl, early, function () { return producer(ch, now); });
  if (!url) {
    var why = ku9.getCache('shanxi_err_' + ch.ref);
    throw new Error('山西台：' + ch.name + ' 暂无可用播放地址'
      + (why ? '（' + why + '）' : '（重签失败且无旧票可回落）'));
  }
  ku9.log('[shanxi] ' + ch.name + ' ticketLeft=' + ku9.ticketLeft(key, ttl)
    + 'ms host=' + hostOf(url) + ' kind=' + ch.kind);
  return { url: url };
}

function producer(ch, now) {
  var errKey = 'shanxi_err_' + ch.ref;
  var url;
  try {
    url = ch.kind === 'province' ? provinceStream(ch, now) : cityStream(ch, now);
  } catch (err) {
    ku9.setCache(errKey, String((err && err.message) || err || '取流失败')
      .replace(/^山西台：/, '').substring(0, 160), 60 * 1000);
    return '';
  }
  ku9.setCache(errKey, '', 1);
  return url;
}

function provinceStream(ch, now) {
  var info = provinceInfo(now);
  var current = info.channels[ch.code];
  if (!current) throw new Error('山西台：省级频道配置中没有' + ch.name);
  var times = [now, now - MIDNIGHT_SKEW_MS, now + MIDNIGHT_SKEW_MS];
  var candidates = [], i;
  for (i = 0; i < times.length; i++) {
    var k = info.dynamicPath ? provinceDailyKey(ch.code, times[i]) : 'live';
    var one = officialProvinceUrl(current.origin + '/lsdream/' + ch.code + '/'
      + current.rate + '/' + k + '.m3u8');
    if (candidates.indexOf(one) < 0) candidates.push(one);
  }
  if (candidates.length === 1) return candidates[0];
  for (i = 0; i < Math.min(2, candidates.length); i++) {
    if (isManifest(candidates[i])) return candidates[i];
  }
  ku9.log('[shanxi] ' + ch.name + ' 零点邻近：候选键均未通过清单探测，按当前时间键下发');
  return candidates[0];
}

function provinceInfo(now) {
  var raw = ku9.getCache('shanxi_info');
  var old = null;
  try { old = raw ? JSON.parse(raw) : null; } catch (e) { old = null; }
  if (old && old.value && old.refreshAt > now) return old.value;
  var value;
  try {
    value = loadInfo();
  } catch (err) {
    if (old && old.value && now - old.gotAt < INFO_HARD_MS) {
      ku9.log('[shanxi] 省级配置重取失败，硬期限内沿用上次成功值');
      return old.value;
    }
    throw err;
  }
  ku9.setCache('shanxi_info', JSON.stringify({ value: value, refreshAt: now + INFO_REFRESH_MS, gotAt: now }), INFO_HARD_MS);
  return value;
}

function loadInfo() {
  var ts = ku9.now();
  var url = INFO_ORIGIN + INFO_PATH + '?t=' + ts.toString(16)
    + '&token=' + ku9.md5(String(ts) + INFO_PATH + 'Dream');
  var body = textOf(ku9.request(url, 'GET', apiHeaders(), '', false), '省级频道配置');
  var data;
  try { data = JSON.parse(body); } catch (e) { throw new Error('山西广电省级频道配置没有返回有效 JSON'); }
  if (!data || !Array.isArray(data.channels) || !data.channels.length) {
    throw new Error('山西省级频道配置格式异常');
  }
  var channels = {}, n = 0, i;
  for (i = 0; i < data.channels.length; i++) {
    var item = data.channels[i];
    var code = String((item && item.i) || '');
    if (!CODE_RE.test(code)) continue;
    var rates = (item && Array.isArray(item.r)) ? item.r : [];
    var best = 0, j;
    for (j = 0; j < rates.length; j++) {
      var v = Number(rates[j] && rates[j].n);
      if (Math.floor(v) === v && v > best) best = v;
    }
    if (!best) continue;
    var origin = provinceOrigin(item && item.l);
    if (!origin) continue;
    channels[code] = { rate: best, origin: origin };
    n++;
  }
  if (!n) throw new Error('山西省级频道配置中没有有效频道');
  return { channels: channels, dynamicPath: Boolean(data.play && data.play.dl) };
}

function cityStream(ch, now) {
  var body = textOf(ku9.request(CITY_API + ch.itemId, 'GET', apiHeaders(), '', false), '地市签名接口');
  var data;
  try { data = JSON.parse(body); } catch (e) { throw new Error('山西广电地市签名接口没有返回有效 JSON'); }
  if (!data || Number(data.code) !== 200 || !data.data || typeof data.data.address !== 'string') {
    throw new Error(ch.name + '签名接口没有返回播放地址');
  }
  return parseCityAddress(data.data.address, ch.name);
}

function parseCityAddress(raw, name) {
  var m = /^(https:\/\/citymlive\.sxrtv\.com\/live\/[A-Za-z0-9_]{1,96}\.m3u8)\?(.+)$/
    .exec(String(raw || '').trim());
  if (!m) throw new Error('山西广电返回了非官方媒体地址');
  var q = m[2], params = {}, parts = q.split('&'), i;
  for (i = 0; i < parts.length; i++) {
    var p = parts[i], at = p.indexOf('=');
    var k = at < 0 ? p : p.slice(0, at), v = at < 0 ? '' : p.slice(at + 1);
    try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) {}
    params[k] = v;
  }
  if (!HW_SECRET_RE.test(params.hwSecret || '') || !HW_TIME_RE.test(params.hwTime || '')) {
    throw new Error(name + '播放地址缺少有效签名');
  }
  return m[1] + '?' + q;
}

function apiHeaders() {
  return {
    Accept: 'application/json, text/plain, */*',
    Referer: PAGE,
    Origin: ORIGIN
  };
}

function textOf(r, label) {
  var code = r ? Number(r.code) : 0;
  if (!(code >= 200 && code < 300)) throw new Error('山西广电' + label + ' HTTP ' + (code || 0));
  var body = String((r && r.body) || '');
  if (!body) throw new Error('山西广电' + label + ' 返回为空');
  return body;
}

function isManifest(url) {
  var r = ku9.request(url, 'GET', { 'User-Agent': UA }, '', false);
  var code = r ? Number(r.code) : 0;
  if (!(code >= 200 && code < 300)) return false;
  return String((r && r.body) || '').replace(/^\s+/, '').indexOf('#EXTM3U') === 0;
}

function shanghaiMidnight(now) {
  var d = new Date(now + SHANGHAI_OFFSET_MS);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - SHANGHAI_OFFSET_MS;
}

function provinceDailyKey(code, now) {
  if (!CODE_RE.test(String(code))) throw new Error('山西省级频道代码格式无效');
  var midnight = shanghaiMidnight(now);
  var weekday = new Date(midnight + SHANGHAI_OFFSET_MS).getUTCDay();
  var sum = 0, previous = -1, delta = 0, i;
  for (i = 0; i < code.length; i++) {
    var current = code.charCodeAt(i);
    sum += current;
    if (previous !== -1) delta += previous - current;
    previous = current;
  }
  sum += delta;
  var dateCode = midnight.toString(36), dateCodeSum = 0;
  for (i = 0; i < dateCode.length; i++) dateCodeSum += dateCode.charCodeAt(i);
  dateCode = dateCode.slice(5) + dateCode.slice(0, 5);
  var checksum = Math.abs(dateCodeSum - sum);
  var mixed = reverse(sum.toString(36)) + dateCode;
  var head = mixed.slice(0, 4), tail = mixed.slice(4);
  var parity = weekday % 2, result = [];
  for (i = 0; i < code.length; i++) {
    if (i % 2 === parity) { result.push(mixed.charAt(i % mixed.length)); continue; }
    var prior = code.charAt(i - 1);
    if (!prior) { result.push(head.charAt(i)); continue; }
    var position = head.indexOf(prior);
    result.push(position === -1 ? prior : tail.charAt(position));
  }
  return (reverse(checksum.toString(36)) + result.join('')).slice(0, code.length);
}

function reverse(s) { return String(s).split('').reverse().join(''); }

function provinceOrigin(raw) {
  var s = String(raw == null || raw === '' ? INFO_ORIGIN : raw).trim();
  var m = /^([a-z]+):\/\/([^\/?#]*)(?:[\/?#].*)?$/i.exec(s);
  if (!m || m[1].toLowerCase() !== 'https') return '';
  var authority = m[2];
  if (authority.indexOf('@') >= 0 || authority.indexOf(':') >= 0) return '';
  if (authority.toLowerCase() !== PROVINCE_HOST) return '';
  return 'https://' + authority;
}

function officialProvinceUrl(raw) {
  var m = /^https:\/\/livehhhttps\.sxrtv\.com(\/lsdream\/[A-Za-z0-9]{7}\/\d{1,5}\/(?:[A-Za-z0-9]{7}|live)\.m3u8)$/
    .exec(String(raw || '').trim());
  if (!m) throw new Error('山西广电返回了非官方媒体地址');
  return 'https://livehhhttps.sxrtv.com' + m[1];
}

function byRef(id) {
  var s = String(id || ''), i;
  for (i = 0; i < CHANNELS.length; i++) if (CHANNELS[i].ref === s) return CHANNELS[i];
  var m = /^(\d{1,8})$/.exec(s);
  if (m) {
    for (i = 0; i < CHANNELS.length; i++) {
      if (CHANNELS[i].kind === 'city' && String(CHANNELS[i].itemId) === m[1]) return CHANNELS[i];
    }
  }
  return null;
}

function hostOf(url) {
  var m = /^https?:\/\/([^\/:?#]+)/.exec(String(url || ''));
  return m ? m[1] : '';
}
