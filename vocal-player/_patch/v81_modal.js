/* =====================================================================
   v8.1 · 공용 팝업 — 캐릭터 · 샵 · 오각형 · 기록판 · 리듬 설명
   · YHModal.open({title, body, ok, onMount, onOk, onClose})
   · YHModal.setBody(html, onMount)
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var mask = $('#yhMask'), tEl = $('#yhModalTitle'), bEl = $('#yhModalBody');
  var okEl = $('#yhModalOk'), xEl = $('#yhModalX');
  if (!mask || !bEl) return;

  var CUR = null, prevFocus = null, hideT = 0, openAt = 0;

  function doClose() {
    clearTimeout(hideT);
    mask.classList.remove('on');
    hideT = setTimeout(function () { mask.hidden = true; }, 200);
    var c = CUR;
    CUR = null;
    try { if (c && c.onClose) c.onClose(); } catch (e) { /* noop */ }
    try { document.body.classList.remove('modal-on'); } catch (e) { /* noop */ }
    if (prevFocus && prevFocus.focus) { try { prevFocus.focus(); } catch (e) { /* noop */ } }
  }

  function open(o) {
    o = o || {};
    clearTimeout(hideT);
    prevFocus = document.activeElement;
    CUR = o;
    tEl.textContent = o.title || '';
    bEl.innerHTML = o.body || '';
    okEl.textContent = o.ok || '✅ OK';
    mask.hidden = false;
    openAt = Date.now();
    requestAnimationFrame(function () { mask.classList.add('on'); });
    try { document.body.classList.add('modal-on'); } catch (e) { /* noop */ }
    bEl.scrollTop = 0;
    if (o.onMount) { try { o.onMount(bEl); } catch (e) { /* noop */ } }
    setTimeout(function () { try { okEl.focus({ preventScroll: true }); } catch (e) { /* noop */ } }, 220);
  }

  function setBody(html, onMount) {
    bEl.innerHTML = html || '';
    if (onMount) { try { onMount(bEl); } catch (e) { /* noop */ } }
    else if (CUR && CUR.onMount) { try { CUR.onMount(bEl); } catch (e) { /* noop */ } }
  }

  function ok() {
    if (!CUR) return;
    var r = CUR.onOk ? CUR.onOk() : undefined;
    if (r === false) return;
    doClose();
  }

  okEl.addEventListener('click', ok);
  xEl.addEventListener('click', doClose);
  mask.addEventListener('click', function (e) {
    if (e.target === mask && Date.now() - openAt > 180) doClose();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !mask.hidden) { e.stopPropagation(); doClose(); }
  }, true);

  window.YHModal = { open: open, close: doClose, setBody: setBody, isOpen: function () { return !mask.hidden; } };
})();
