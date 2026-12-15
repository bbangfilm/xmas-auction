// 휴대폰 입찰 설정 — 경매 큰 화면(auction.html)과 휴대폰 입찰 화면(phone/index.html)이 함께 읽는다.
// 수퍼베이스 개인 프로젝트 > Project Settings > API(또는 Connect)에서 두 값을 옮겨 적는다.
// key는 Publishable(anon) 키다. 브라우저에 공개되는 용도의 키라 저장소에 올라가도 된다(secret/service_role 키는 절대 넣지 않는다).
window.YE_ONLINE = {
  url: 'https://gasirlvjxfsyachndwds.supabase.co',     // 개인 조직 「bbangfilm 개인」 › xmas-auction (서울)
  key: 'sb_publishable_D570JvHvibevlkFizvygUA_xwh8x-fJ',
  bidUrl: 'https://bbangfilm.github.io/xmas-auction/'   // 휴대폰 입찰 주소(GitHub Pages, 개인 계정 bbangfilm)
};
window.YE_SB_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
window.YE_QR_CDN = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
window.yeLoad = (function () {
  var done = {};
  return function (src) {
    if (!done[src]) done[src] = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = function () { delete done[src]; no(new Error('load ' + src)) };
      document.head.appendChild(s);
    });
    return done[src];
  };
})();
