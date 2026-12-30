// 파일로 직접 열어도 동작하도록 모듈과 fetch를 쓰지 않는다.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // 코드 복사
  $$('.copy').forEach((button) => button.addEventListener('click', () => {
    const text = button.closest('.code').querySelector('code').innerText;
    const done = (ok) => {
      button.textContent = ok ? '복사함' : '복사 실패';
      setTimeout(() => { button.textContent = '복사'; }, 1500);
    };
    const fallback = () => {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      done(ok);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => done(true), fallback);
    else fallback();
  }));

  // 확인 목록의 표시를 이 브라우저에 저장
  $$('input[data-check]').forEach((box) => {
    const key = 'meerkat-doc:' + box.dataset.check;
    try { box.checked = localStorage.getItem(key) === '1'; } catch (e) { /* 저장을 못 하는 환경 */ }
    box.addEventListener('change', () => {
      try { localStorage.setItem(key, box.checked ? '1' : '0'); } catch (e) { /* 저장을 못 하는 환경 */ }
    });
  });

  // 주소가 가리키는 위치로 이동 (그림을 그리면 위치가 밀리므로 다시 맞춘다)
  const reveal = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (!target) return;
    target.scrollIntoView();
  };
  window.addEventListener('hashchange', reveal);

  // 좁은 화면의 문서 목록
  const menu = $('.menu');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String($('#side').classList.toggle('open'))));

  // 지금 보는 위치를 목차에 표시
  const links = $$('.toc a');
  const targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const mark = () => {
    let current = -1;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < 120) current = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === current));
  };
  if (links.length) { document.addEventListener('scroll', mark, { passive: true }); mark(); }

  // 검색: 모든 낱말이 들어 있는 절을 찾는다
  const input = $('#q');
  const results = $('#results');
  const search = () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { results.hidden = true; return; }
    const found = [];
    for (const entry of window.SEARCH_INDEX || []) {
      const head = entry.h.toLowerCase();
      const all = head + ' ' + entry.t.toLowerCase();
      if (!words.every((w) => all.includes(w))) continue;
      found.push({ entry, score: words.reduce((n, w) => n + (head.includes(w) ? 10 : 0) + Math.min(all.split(w).length - 1, 5), 0) });
    }
    found.sort((a, b) => b.score - a.score);
    const snippet = (text) => {
      const at = Math.max(0, text.toLowerCase().indexOf(words[0]) - 40);
      let part = escapeHtml(text.slice(at, at + 120));
      for (const w of words) part = part.replace(new RegExp(escapeHtml(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), (m) => '<mark>' + m + '</mark>');
      return (at ? '…' : '') + part + '…';
    };
    results.innerHTML = found.length
      ? found.slice(0, 30).map(({ entry }) => `<a href="${document.body.dataset.base || ''}${entry.u}"><strong>${escapeHtml(entry.h)}</strong><small>${escapeHtml(entry.d)}</small><small>${snippet(entry.t)}</small></a>`).join('')
      : '<p>검색 결과가 없습니다.</p>';
    results.hidden = false;
  };
  input.addEventListener('input', search);
  input.addEventListener('focus', search);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') results.hidden = true;
    if (e.key === 'Enter') { const first = $('a', results); if (first) first.click(); }
  });
  results.addEventListener('click', () => { results.hidden = true; });
  document.addEventListener('click', (e) => { if (!e.target.closest('.search')) results.hidden = true; });

  // 그림 그리기
  if (window.mermaid) {
    window.mermaid.initialize({
      startOnLoad: false, theme: 'neutral', securityLevel: 'strict',
      fontFamily: 'Pretendard, "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
      themeVariables: { fontSize: '14px' },
      flowchart: { nodeSpacing: 36, rankSpacing: 34, padding: 8, wrappingWidth: 220 },
      // 칸 나눈 그림: 칸을 넘는 화살표도 순서 계산에 넣어 시간이 위에서 아래로 맞게 함
      swimlane: { ignoreCrossLaneEdges: false, optimizeRanksByCrossings: true },
      // 주고받는 그림: 칸을 좁히고, 아래쪽의 되풀이 이름 줄은 두지 않아 한 화면에 더 들어오게 함
      sequence: { width: 130, actorMargin: 24, mirrorActors: false },
    });
    // 글자를 읽을 수 있도록 원래 크기의 75%보다 작게 줄이지 않고, 넘치면 좌우로 스크롤
    const keepReadable = () => $$('pre.mermaid svg').forEach((svg) => {
      svg.style.minWidth = Math.round(svg.viewBox.baseVal.width * 0.75) + 'px';
    });
    window.mermaid.run({ querySelector: 'pre.mermaid' }).then(() => { keepReadable(); reveal(); }, (error) => console.error(error));
  } else {
    reveal();
  }
})();
