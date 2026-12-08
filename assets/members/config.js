// レンスペ記事の会員の設定(2026-12-08)。12/8 Stripe本番のリンクに切りかえ(テストのリンクは 設計_レンスペ記事の会員の仕組み_20261208.md)
window.RSM_CONFIG = {
  // 手元の試験だけ localStorage.rsm_api='http://localhost:8797' で手元のWorkerに向けられる
  api: (window.localStorage && localStorage.getItem('rsm_api')) || 'https://rensupe-members.kikurin.workers.dev',
  links: {
    monthly: 'https://buy.stripe.com/00w5kCaDs2PN19NfMZ67T0E',     // 月980円(サブスク)
    yearly: 'https://buy.stripe.com/fZu6oGaDsfCz8Cf58l67T0F',      // 年9,800円(サブスク)
    article300: 'https://buy.stripe.com/5kQ14mdPE2PN19N6cp67T0G',  // 1本300円
    article500: 'https://buy.stripe.com/aFa14m9zo0HF6u7gR367T0H',  // 1本500円(長い保存版)
  },
  portal: 'https://billing.stripe.com/p/login/00weVc8vk8a76u79oB67S00',        // Stripeの「お支払い・解約」画面のログインリンク(billing.stripe.com/p/login/...)
};
