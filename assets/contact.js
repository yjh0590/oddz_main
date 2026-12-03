// 이메일 숨김: 페이지 원문에는 주소를 넣지 않고(수집 봇 방지), 눌렀을 때만 조합해 보여 주고 메일 앱을 연다.
// <a data-contact-mail data-u="뒤집은 아이디" data-d="뒤집은 도메인">이메일 보기</a>
document.querySelectorAll('a[data-contact-mail]').forEach((a) => {
  const rev = (s) => [...(s || '')].reverse().join('');
  a.addEventListener('click', (e) => {
    const addr = rev(a.dataset.u) + '@' + rev(a.dataset.d);
    if (a.textContent !== addr) { e.preventDefault(); a.textContent = addr; a.href = 'mailto:' + addr; }
  });
});
