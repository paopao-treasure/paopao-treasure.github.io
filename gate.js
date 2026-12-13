/* ===== 泡泡的宝藏基地 · 密码门（软门）=====
   设计：页面正常显示，只有点「复制/打开」时才弹密码框。
   暗号由泡泡手动指定，不自动周更。想换暗号改下面的 PASS_HASH 即可。
   PASS_HASH 算法：hash('paopao') = 339401605
*/
(function(){
  'use strict';

  var PASS_HASH = 339401605;          // 当前暗号：paopao
  var KEY = 'pp_gate_ok_' + PASS_HASH;

  function hash(s){
    var x = 5381, i;
    for (i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) >>> 0;
    return x >>> 0;
  }
  function isUnlocked(){
    try { return sessionStorage.getItem(KEY) === '1'; }
    catch(e){ return window.__ppok === true; }
  }
  function setUnlocked(){
    try { sessionStorage.setItem(KEY, '1'); } catch(e){ window.__ppok = true; }
  }
  function revealAll(){
    document.body.classList.remove('pp-locked');
    var els = document.querySelectorAll('.rurl,.url');
    for (var i = 0; i < els.length; i++) els[i].classList.add('pp-show');
  }

  /* ---- 注入样式 ---- */
  var css = ''
    + 'body.pp-locked .rurl,body.pp-locked .url{filter:blur(4px);user-select:none;pointer-events:none}'
    + '.rurl.pp-show,.url.pp-show{filter:none!important;user-select:auto!important;pointer-events:auto!important}'
    + '.pp-mask{position:fixed;inset:0;background:rgba(74,48,64,.42);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;z-index:9999;padding:24px}'
    + '.pp-mask.show{display:flex}'
    + '.pp-box{width:100%;max-width:340px;background:#fff;border-radius:22px;padding:26px 22px 22px;box-shadow:0 20px 60px rgba(120,60,90,.3);text-align:center;animation:pppop .22s ease}'
    + '@keyframes pppop{from{transform:scale(.92);opacity:0}to{transform:scale(1);opacity:1}}'
    + '.pp-lock{font-size:34px;margin-bottom:10px}'
    + '.pp-box h3{font-size:17px;font-weight:800;color:#4a3040;margin:0 0 6px}'
    + '.pp-box p{font-size:12.5px;color:#a07d8f;margin:0 0 16px;line-height:1.7}'
    + '.pp-in{width:100%;border:1.5px solid #f3d6e3;border-radius:12px;padding:12px 14px;font-size:16px;text-align:center;outline:none;font-family:inherit;color:#4a3040;letter-spacing:1px;box-sizing:border-box}'
    + '.pp-in:focus{border-color:#ff7eb6}'
    + '.pp-err{color:#e0557f;font-size:12px;margin-top:10px;min-height:16px;font-weight:600}'
    + '.pp-ok{width:100%;margin-top:4px;border:none;border-radius:12px;padding:13px;font-size:15px;font-weight:700;color:#fff;background:linear-gradient(135deg,#ff7eb6,#ff9ec4);cursor:pointer;font-family:inherit}'
    + '.pp-ok:active{opacity:.88}'
    + '.pp-cancel{margin-top:10px;font-size:12.5px;color:#a07d8f;background:none;border:none;cursor:pointer;font-family:inherit}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ---- 注入弹窗 ---- */
  var mask = document.createElement('div');
  mask.className = 'pp-mask';
  mask.innerHTML =
    '<div class="pp-box">'
    + '<div class="pp-lock">🔒</div>'
    + '<h3>本周暗号</h3>'
    + '<p>输入泡泡给的每周暗号<br>即可查看资源链接</p>'
    + '<input type="password" class="pp-in" id="ppInput" placeholder="请输入暗号" autocomplete="off" inputmode="text">'
    + '<div class="pp-err" id="ppErr"></div>'
    + '<button class="pp-ok" id="ppOk">解锁</button>'
    + '<button class="pp-cancel" id="ppCancel">取消</button>'
    + '</div>';
  document.body.appendChild(mask);

  var input = document.getElementById('ppInput');
  var err = document.getElementById('ppErr');
  var pending = null;

  function openMask(action){
    pending = action;
    err.textContent = '';
    input.value = '';
    mask.classList.add('show');
    setTimeout(function(){ try{ input.focus(); }catch(e){} }, 150);
  }
  function closeMask(){
    mask.classList.remove('show');
    pending = null;
  }
  document.getElementById('ppCancel').onclick = closeMask;
  mask.addEventListener('click', function(e){ if (e.target === mask) closeMask(); });

  function toast(msg){
    var t = document.getElementById('ppToast');
    if (!t){
      t = document.createElement('div');
      t.id = 'ppToast';
      t.style.cssText = 'position:fixed;left:50%;bottom:40px;transform:translateX(-50%) translateY(12px);background:rgba(74,48,64,.93);color:#fff;font-size:13px;padding:9px 18px;border-radius:999px;opacity:0;pointer-events:none;transition:.22s;z-index:10000';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    t.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(t._tm);
    t._tm = setTimeout(function(){
      t.style.opacity = '0';
      t.style.transform = 'translateX(-50%) translateY(12px)';
    }, 1600);
  }

  function tryUnlock(){
    var v = input.value.trim().toLowerCase();
    if (!v){ err.textContent = '请输入暗号'; return; }
    if (hash(v) === PASS_HASH){
      setUnlocked();
      revealAll();
      var act = pending;
      closeMask();
      toast('解锁成功 ✓');
      if (act) setTimeout(act, 120);
    } else {
      err.textContent = '暗号不对哦，去找泡泡要这周的～';
      input.value = '';
      try{ input.focus(); }catch(e){}
    }
  }
  document.getElementById('ppOk').onclick = tryUnlock;
  input.addEventListener('keydown', function(e){ if (e.key === 'Enter') tryUnlock(); });

  /* ---- 对外接口 ---- */
  window.ppGate = function(action){
    if (isUnlocked()){ action(); return; }
    openMask(action);
  };
  window.ppIsUnlocked = isUnlocked;
  window.ppReveal = revealAll;

  /* ---- 初始状态 ---- */
  if (isUnlocked()){
    revealAll();
  } else {
    document.body.classList.add('pp-locked');
  }
})();
