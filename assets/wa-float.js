
/* Floating WhatsApp button — self-contained (injects its own CSS) */
(function () {
  var b = document.body;
  if (!b || document.querySelector('.wa-float')) return;
  var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
  var msg, label;
  if (lang.indexOf('fa') === 0 || b.classList.contains('fa')) {
    msg = 'سلام، می\u200cخواهم برای حمل بار از چین به ایران استعلام بگیرم. انبار مبدأ: ؛ گمرک مقصد: ؛ کد HS: ؛ وزن kg: ؛ حجم CBM:';
    label = 'واتساپ';
  } else if (lang.indexOf('en') === 0 || b.classList.contains('en')) {
    msg = "Hello, I'd like a China\u2013Iran freight quote. Origin: ; Destination customs: ; HS code: ; Gross kg: ; CBM:";
    label = 'WhatsApp';
  } else {
    msg = '你好，想询中国到伊朗运输。始发仓：；目的海关：；HS：；毛重 KG：；体积 CBM：';
    label = 'WhatsApp';
  }
  var style = document.createElement('style');
  style.textContent = '.wa-float{position:fixed;bottom:22px;inset-inline-end:22px;z-index:60;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:#25d366;color:#fff;box-shadow:0 4px 16px rgba(0,0,0,.22);transition:transform .18s ease,box-shadow .18s ease}.wa-float:hover{transform:scale(1.08);box-shadow:0 6px 22px rgba(0,0,0,.3)}.wa-float svg{width:30px;height:30px;fill:currentColor}@media(max-width:680px){.wa-float{width:48px;height:48px;bottom:16px;inset-inline-end:16px}.wa-float svg{width:26px;height:26px}}';
  document.head.appendChild(style);
  var a = document.createElement('a');
  a.className = 'wa-float';
  a.href = 'https://wa.me/8615876207182?text=' + encodeURIComponent(msg);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.setAttribute('aria-label', label);
  a.title = label;
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  b.appendChild(a);

  // Keep the fixed button's box measurable while yielding to links and form controls.
  var controls = document.querySelectorAll('a:not(.wa-float), button, label, input, select, textarea, summary');
  var pending = false;
  function avoidOverlap() {
    pending = false;
    var box = a.getBoundingClientRect();
    var blocked = Array.prototype.some.call(controls, function (control) {
      return Array.prototype.some.call(control.getClientRects(), function (rect) {
        return rect.right > box.left - 6 && rect.left < box.right + 6 &&
          rect.bottom > box.top - 6 && rect.top < box.bottom + 6;
      });
    });
    a.style.visibility = blocked ? 'hidden' : 'visible';
  }
  function scheduleCheck() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(avoidOverlap);
    }
  }
  avoidOverlap();
  window.addEventListener('scroll', scheduleCheck, { passive: true, capture: true });
  window.addEventListener('resize', scheduleCheck);
  document.addEventListener('toggle', scheduleCheck, true);
  if (window.ResizeObserver) new ResizeObserver(scheduleCheck).observe(b);
})();
