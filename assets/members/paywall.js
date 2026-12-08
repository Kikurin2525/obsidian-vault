// レンスペ記事の「続きは会員限定」(2026-12-08 まやたん)
// 記事の <section class="rsm-paywall" data-slug="..." data-price="300|500"> を見て:
//   会員(またはこの記事を買った人) → 続きの本文を会員Workerから読みこんで差しこむ
//   それ以外 → 申しこみのボタンに Stripe の支払いリンクを付ける(記事のslugを付けて、決済のあとこの記事に戻す)
(function () {
  var box = document.querySelector('.rsm-paywall');
  if (!box) return;
  var C = window.RSM_CONFIG || {};
  var slug = box.getAttribute('data-slug');
  var price = box.getAttribute('data-price') || '300';
  var token = null;
  try { token = localStorage.getItem('rsm_token'); } catch (e) {}
  var email = null;
  try { email = localStorage.getItem('rsm_email'); } catch (e) {}

  function withParams(base, extra) {
    if (!base) return '/members/?plan=' + encodeURIComponent(extra.plan || '') + '&next=' + encodeURIComponent(slug);
    var u = new URL(base);
    u.searchParams.set('client_reference_id', slug);
    if (email) u.searchParams.set('prefilled_email', email);
    return u.toString();
  }
  function wire() {
    var L = C.links || {};
    var map = { monthly: L.monthly, yearly: L.yearly, article: price === '500' ? L.article500 : L.article300 };
    box.querySelectorAll('[data-plan]').forEach(function (a) {
      var plan = a.getAttribute('data-plan');
      a.setAttribute('href', withParams(map[plan], { plan: plan }));
      a.addEventListener('click', function () {
        try { localStorage.setItem('rsm_last_slug', slug); } catch (e) {}
        if (window.gtag) window.gtag('event', 'rsm_checkout_click', { plan: plan, slug: slug });
      });
    });
    var login = box.querySelector('[data-rsm-login]');
    if (login) login.setAttribute('href', '/members/?next=' + encodeURIComponent(slug));
  }
  function unlock() {
    var body = document.querySelector('.article-body');
    var fade = document.querySelector('.rsm-fade');
    var holder = document.createElement('div');
    holder.className = 'rsm-loading';
    holder.textContent = '続きを読みこんでいます…';
    box.hidden = true;
    box.parentNode.insertBefore(holder, box);
    return fetch(C.api + '/api/article/' + encodeURIComponent(slug), { headers: { authorization: 'Bearer ' + token } })
      .then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      })
      .then(function (html) {
        if (fade) fade.classList.remove('rsm-fade');
        var wrap = document.createElement('div');
        wrap.className = 'rsm-body';
        wrap.innerHTML = html;
        holder.replaceWith(wrap);
        if (location.hash === '#rsm-continue') wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (window.gtag) window.gtag('event', 'rsm_unlocked', { slug: slug });
      })
      .catch(function () {
        holder.remove();
        box.hidden = false;
      });
  }

  wire();
  if (!token) return;
  fetch(C.api + '/api/me', { headers: { authorization: 'Bearer ' + token } })
    .then(function (r) {
      if (r.status === 401) { try { localStorage.removeItem('rsm_token'); } catch (e) {} return null; }
      return r.ok ? r.json() : null;
    })
    .then(function (me) {
      if (!me) return;
      if (me.email) { email = me.email; wire(); }
      if (me.member || (me.slugs || []).indexOf(slug) >= 0) unlock();
    })
    .catch(function () {});
})();
