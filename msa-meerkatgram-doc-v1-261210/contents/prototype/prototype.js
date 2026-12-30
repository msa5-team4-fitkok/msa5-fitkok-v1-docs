/* 시안 조작 스크립트
   - 화면 설계서의 상태와 표시 조건을 눌러 바꿔 보는 용도이며, 서버와 통신하지 않는다.
   - 현재 값은 <html>의 data-* 속성에 둔다. 예: data-role="guest"
   - 요소는 data-when-<이름>="값 값"으로 조건을 적는다. 조건이 맞지 않으면 숨긴다. */
(function () {
  var root = document.documentElement;
  var KEEP = ['role', 'width', 'sidebar']; // 화면을 옮겨도 유지하는 값

  // 1. 주소의 쿼리 값을 현재 값으로 쓴다
  var params = new URLSearchParams(location.search);
  params.forEach(function (value, key) { root.dataset[key] = value; });

  // 2. 현재 값에 맞는 data-redirect-<값>이 있으면 중간 안내 없이 곧바로 그 화면으로 이동한다
  //    예: <html data-redirect-guest="SCR-AUTH-01.html?msg=need-login"> (비로그인이면 로그인 화면으로)
  function redirect() {
    var values = [root.dataset.role, root.dataset.state];
    for (var i = 0; i < values.length; i++) {
      if (!values[i]) continue;
      var name = 'redirect' + values[i].replace(/(^|-)([a-z])/g, function (m, d, c) { return c.toUpperCase(); });
      var to = root.dataset[name];
      if (!to) continue;
      var parts = to.split('?');
      var q = new URLSearchParams(parts[1] || '');
      KEEP.forEach(function (key) { if (root.dataset[key] && !q.has(key)) q.set(key, root.dataset[key]); });
      location.href = parts[0] + '?' + q.toString();
      return true;
    }
    return false;
  }

  // 3. 조건에 맞는 요소만 보인다
  var targets = Array.prototype.filter.call(document.body.querySelectorAll('*'), function (el) {
    return Array.prototype.some.call(el.attributes, function (a) { return a.name.indexOf('data-when-') === 0; });
  });
  function render() {
    if (redirect()) return;
    // data-disabled-busy="값": 요청 중인 항목의 버튼은 누를 수 없다
    Array.prototype.forEach.call(document.querySelectorAll('[data-disabled-busy]'), function (el) {
      el.disabled = el.getAttribute('data-disabled-busy') === root.dataset.busy;
    });
    targets.forEach(function (el) {
      var show = true;
      Array.prototype.forEach.call(el.attributes, function (a) {
        if (a.name.indexOf('data-when-') !== 0) return;
        var key = a.name.slice('data-when-'.length);
        if (a.value.split(/\s+/).indexOf(root.dataset[key]) < 0) show = false;
      });
      el.hidden = !show;
    });
    // 화면 이동 링크에 유지할 값을 붙인다
    Array.prototype.forEach.call(document.querySelectorAll('a[href*=".html"]'), function (a) {
      var file = a.getAttribute('href').split('?')[0];
      var q = new URLSearchParams();
      KEEP.forEach(function (key) { if (root.dataset[key]) q.set(key, root.dataset[key]); });
      var after = a.getAttribute('data-role-after'); // 이동하면 로그인 상태가 바뀌는 링크
      if (after) q.set('role', after);
      var msg = a.getAttribute('data-msg-after'); // 이동한 화면에서 처음 보일 안내
      if (msg) q.set('msg', msg);
      a.setAttribute('href', file + (q.toString() ? '?' + q.toString() : ''));
    });
  }

  // 4. 조작 패널의 선택 상자 → 현재 값
  Array.prototype.forEach.call(document.querySelectorAll('[data-proto-key]'), function (select) {
    var key = select.getAttribute('data-proto-key');
    if (root.dataset[key]) select.value = root.dataset[key];
    select.addEventListener('change', function () { root.dataset[key] = select.value; render(); });
  });

  // 5. data-set="이름=값" 요소를 누르면 현재 값을 바꾼다(확인창 열기·닫기 등)
  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-set]');
    if (!el) return;
    var pair = el.getAttribute('data-set').split('=');
    root.dataset[pair[0]] = pair[1];
    render();
  });

  render();
})();
