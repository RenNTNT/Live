var LIST_URL = 'https://p.cztv.com/api/paas/channel/tv';
var PLAY_URL = 'https://zlive-das.cztv.com/zapp/live/tv/channel/playInfo';
var SALT = 'CHWr9VybUeBZE1VB';
var REF = 'https://www.cztv.com/';
var UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 '
       + '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
var PLAY_TTL_MS = 5 * 60 * 1000;
var PLAY_EARLY_MS = 60 * 1000;
var CHOICE_TTL_MS = 15 * 1000;
var PROBE_BUDGET_MS = 10 * 1000;
var PROBE_MAX = 3;

var CHANNELS = [
  { id:'101', name:'浙江卫视' },
  { id:'102', name:'钱江都市' },
  { id:'103', name:'浙江经济生活' },
  { id:'104', name:'浙江教科影视' },
  { id:'106', name:'浙江民生休闲' },
  { id:'107', name:'浙江新闻' },
  { id:'108', name:'浙江少儿' },
  { id:'110', name:'浙江国际' },
  { id:'112', name:'之江纪录' }
];

function main(o) {
  var u = (o && o.url) ? String(o.url) : '';
  var id = (o && o.id) ? String(o.id) : '';
  if (!id) id = ku9.getQuery(u, 'id') || 'cztv-101';
  var ch = byRef(id);
  if (!ch) throw new Error('浙江台：未知频道 ' + id + '（9 路，id 用 cztv-101 或 101 这类频道号）');
  var start = ku9.now();
  var key = 'cztv_play_' + ch.id;
  var raw = ku9.ticket(key, PLAY_TTL_MS, PLAY_EARLY_MS, function () { return producer(ch); });
  if (!raw) {
    var why = ku9.getCache('cztv_err_' + ch.id);
    throw new Error('浙江台：' + ch.name + ' 暂无可用播放地址'
      + (why ? '（' + why + '）' : '（重签失败且无旧票可回落）'));
  }
  var data;
  try { data = JSON.parse(raw); } catch (e) { throw new Error('浙江台：播放信息缓存损坏'); }
  var candidates = streamCandidates(data);
  if (!candidates.length) throw new Error('浙江台：' + ch.name + ' 本轮没有可用的视频流');
  var chosen = choose(ch, candidates, start);
  var url = signStreamUrl(chosen.url, ku9.now());
  ku9.log('[cztv] ' + ch.name + ' ticketLeft=' + ku9.ticketLeft(key, PLAY_TTL_MS)
    + 'ms bitrate=' + chosen.bitrate + ' host=' + hostOf(url)
    + ' choice=' + (ku9.getCache('cztv_choice_hit_' + ch.id) === '1' ? 'cache' : 'probe'));
  return { url: url };
}

function producer(ch) {
  var errKey = 'cztv_err_' + ch.id;
  var data;
  try {
    var body = textOf(ku9.request(PLAY_URL + '?channelId=' + ch.id + '&platform=WEB',
      'GET', apiHeaders(), '', false), '播放信息接口');
    var payload = JSON.parse(body);
    if (!payload || payload.success !== true || Number(payload.code) !== 200 || !payload.data) {
      throw new Error('播放信息接口返回异常：' + String((payload && (payload.msg || payload.message || payload.code)) || '未知错误'));
    }
    if (!streamCandidates(payload.data).length) {
      throw new Error('本轮没有可用的视频流');
    }
    data = payload.data;
  } catch (err) {
    ku9.setCache(errKey, String((err && err.message) || err || '取流失败')
      .replace(/^浙江台：/, '').substring(0, 160), 60 * 1000);
    return '';
  }
  ku9.setCache(errKey, '', 1);
  return JSON.stringify(data);
}

function streamCandidates(data) {
  var streams = (data && Array.isArray(data.multiBitrateStreamList))
    ? data.multiBitrateStreamList : [];
  var byCode = {}, i, j;
  for (i = 0; i < streams.length; i++) {
    var s = streams[i];
    byCode[String((s && s.bitrateCode) || '').toUpperCase()] = s;
  }
  var wanted = ['1080P', '720P'];
  var ordered = [], seenCode = {};
  for (i = 0; i < wanted.length; i++) {
    if (byCode[wanted[i]]) { ordered.push(byCode[wanted[i]]); seenCode[wanted[i]] = 1; }
  }
  for (i = 0; i < streams.length; i++) {
    var code = String((streams[i] && streams[i].bitrateCode) || '').toUpperCase();
    if (code === 'AUDIO' || seenCode[code]) continue;
    seenCode[code] = 1;
    ordered.push(streams[i]);
  }
  var out = [], seenUrl = {};
  for (i = 0; i < ordered.length; i++) {
    var urls = (ordered[i] && Array.isArray(ordered[i].urlList)) ? ordered[i].urlList : [];
    for (j = 0; j < urls.length; j++) {
      var url = String(urls[j] || '').trim();
      if (!/^https?:\/\/.*\.m3u8(?:$|[?#])/i.test(url) || seenUrl[url]) continue;
      seenUrl[url] = 1;
      out.push({ url: url, bitrate: String((ordered[i] && ordered[i].bitrateCode) || '') });
    }
  }
  return out;
}

function choose(ch, candidates, start) {
  var ck = 'cztv_choice_' + ch.id;
  var cached = null;
  var raw = ku9.getCache(ck);
  try { cached = raw ? JSON.parse(raw) : null; } catch (e) { cached = null; }
  var cachedHit = null, i;
  if (cached && cached.url && start - cached.at < CHOICE_TTL_MS) {
    for (i = 0; i < candidates.length; i++) if (candidates[i].url === cached.url) cachedHit = candidates[i];
  }
  ku9.setCache('cztv_choice_hit_' + ch.id, cachedHit ? '1' : '0', 60 * 1000);
  if (cachedHit) return cachedHit;

  var ordered = [];
  if (cached && cached.url) {
    for (i = 0; i < candidates.length; i++) if (candidates[i].url === cached.url) ordered.push(candidates[i]);
  }
  for (i = 0; i < candidates.length; i++) {
    if (ordered.indexOf(candidates[i]) < 0) ordered.push(candidates[i]);
  }
  var limit = Math.min(ordered.length, PROBE_MAX);
  for (i = 0; i < limit; i++) {
    if (ku9.now() - start > PROBE_BUDGET_MS) break;
    if (probe(signStreamUrl(ordered[i].url, ku9.now()))) {
      ku9.setCache(ck, JSON.stringify({ url: ordered[i].url, at: ku9.now() }), CHOICE_TTL_MS);
      return ordered[i];
    }
  }
  if (cached && cached.url) {
    for (i = 0; i < candidates.length; i++) if (candidates[i].url === cached.url) return candidates[i];
  }
  return ordered[0];
}

function probe(signed) {
  var r = ku9.request(signed, 'GET', {
    'User-Agent': UA,
    Referer: REF,
    Accept: 'application/vnd.apple.mpegurl'
  }, '', false);
  var code = r ? Number(r.code) : 0;
  if (!(code >= 200 && code < 300)) return false;
  return String((r && r.body) || '').replace(/^\s+/, '').indexOf('#EXTM3U') === 0;
}

function signStreamUrl(raw, now) {
  var m = /^(https?:\/\/[^\/?#]+)(\/[^?#]*)(\?[^#]*)?$/.exec(String(raw || '').trim());
  if (!m || !/\.m3u8$/i.test(m[2])) throw new Error('播放地址不是 HTTP(S) HLS');
  var ts = String(Math.floor(Number(now)));
  if (!/^\d{10,16}$/.test(ts)) throw new Error('签名时间无效');
  var digest = ku9.md5(m[2] + '-' + ts + '-0-0-' + SALT);
  var parts = (m[3] || '').replace(/^\?/, '').split('&'), keep = [], i;
  for (i = 0; i < parts.length; i++) {
    if (parts[i] && parts[i].indexOf('auth_key=') !== 0) keep.push(parts[i]);
  }
  keep.push('auth_key=' + ts + '-0-0-' + digest);
  return m[1] + m[2] + '?' + keep.join('&');
}

function apiHeaders() {
  return { 'User-Agent': UA, Referer: REF, Accept: 'application/json' };
}

function textOf(r, label) {
  var code = r ? Number(r.code) : 0;
  if (!(code >= 200 && code < 300)) throw new Error('浙江新蓝网' + label + ' HTTP ' + (code || 0));
  var body = String((r && r.body) || '');
  if (!body) throw new Error('浙江新蓝网' + label + ' 返回为空');
  return body;
}

function byRef(id) {
  var s = String(id || ''), m = /^(?:cztv-)?(\d{1,8})$/.exec(s), i;
  if (!m) return null;
  for (i = 0; i < CHANNELS.length; i++) if (CHANNELS[i].id === m[1]) return CHANNELS[i];
  return null;
}

function hostOf(url) {
  var m = /^https?:\/\/([^\/:?#]+)/.exec(String(url || ''));
  return m ? m[1] : '';
}
