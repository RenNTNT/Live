/* 齐鲁网 / 闪电新闻（iqilu）直播源解析，适配 iLaTV 的 js: 取址契约。
   契约：main(item) → {url: 直链}，失败抛异常（JsResolver 会展示 reason）。
   运行环境：iLaTV 的离屏 WebView 提供 ku9.get(url, headers) 同步取文本，
   并调用 main({url: 频道地址})。本脚本与社区 plsy1/iqilu 的 ku9/iqilu.js 同源，
   仅按 iLaTV 契约改写（ku9.request→ku9.get、item.orgid/num→从 item.url 解析）。

   用法（orgid / num 均为纯 ASCII，符合 iLaTV 对 js: 地址的 ASCII 校验）：
     js:https://<host>/iqilu.js?orgid=5&num=0     —— 取该台第 0 路（社区 iqilu-ku9.m3u 同款）
     js:https://<host>/iqilu.js?orgid=5&num=1     —— 取第 1 路
     js:https://<host>/iqilu.js                    —— 不带参数时默认山东台 orgid=21 / num=0
     js:https://<host>/iqilu.js?orgid=5&name=%E7%94%9F%E6%B4%BB%E9%A2%91%E9%81%93
                                                 —— 按频道名取（名字需百分号编码）
   容错：全角 ？／＆、&amp;、%3F/%26、参数旁空格都会自动归一化后再解析。

   取流链：ku9.get 调 https://app.litenews.cn/v1/app/play/tv/live?orgid=… ，
   返回 data[] 每项带 stream（带 k/t 签名的 m3u8，每次起播现拉，时效内有效）。
   无 md5 / 无 wsSecret，比虎牙简单。 */
function main(item) {
    var u = item && item.url ? String(item.url) : String(item || '');
    var orgid = qs(u, 'orgid');
    if (!orgid) orgid = '21';       // 未带参数时默认山东台（山东卫视 = num 0）
    var num = qs(u, 'num');
    if (!num) num = '0';
    var name = qs(u, 'name');

    var headers = {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 12; SM-G9910) AppleWebKit/537.36 '
            + '(KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36',
        'Referer': 'https://app.litenews.cn/'
    };
    var body = ku9.get('https://app.litenews.cn/v1/app/play/tv/live?orgid='
        + encodeURIComponent(orgid), headers);
    if (!body) throw new Error('齐鲁网直播接口没有返回数据');

    var data;
    try { data = JSON.parse(body); } catch (e) { throw new Error('接口返回解析失败'); }
    var list = data && data.data;
    if (!(list instanceof Array) || list.length === 0) throw new Error('该 orgid 无可用直播流');

    var pick = -1;
    if (name) {
        for (var i = 0; i < list.length; i++) {
            if (String(list[i].name || '') === name) { pick = i; break; }
        }
        if (pick < 0) throw new Error('找不到频道：' + name);
    } else {
        pick = parseInt(num, 10);
        if (isNaN(pick) || pick < 0 || pick >= list.length) {
            throw new Error('num 超出范围 0-' + (list.length - 1));
        }
    }

    var url = list[pick].stream;
    if (!/^https?:\/\//i.test(url || '')) throw new Error('没有取到有效的直播流地址');
    return { url: url };
}

function qs(u, k) {
    var s = String(u || '');
    // 兼容真机上常见的输入污染：全角 ?/&、HTML 实体、URL 编码的 ?/&、参数名旁的空格
    s = s.replace(/？/g, '?').replace(/＆/g, '&')
         .replace(/&amp;/gi, '&').replace(/%3F/gi, '?').replace(/%26/gi, '&');
    var m = s.match(new RegExp('[?&]\\s*' + k + '\\s*=\\s*([^&#]+)'));
    if (!m) return '';
    var v = m[1].trim();
    try { return decodeURIComponent(v); } catch (e) { return v; }
}
