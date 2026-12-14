// Menu đầu trang: nút ☰ trên điện thoại và mục "Thông tin" xổ xuống.
(() => {
  const toggle = document.querySelector('.header__toggle');
  const nav = document.querySelector('.header__nav');
  const menu = document.querySelector('.header__menu');
  if (!toggle || !nav || !menu) return;

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) menu.open = false;
  };

  toggle.hidden = false; // chỉ hiện nút khi JavaScript chạy được
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));

  document.addEventListener('click', (event) => {
    const { target } = event;
    if (toggle.contains(target)) return;
    if (target.closest('a') || !nav.contains(target)) setOpen(false);
    else if (!menu.contains(target)) menu.open = false;
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    } else if (menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  // Tab ra khỏi menu thì đóng lại
  nav.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget && relatedTarget !== toggle && !nav.contains(relatedTarget)) setOpen(false);
  });

  // Xoay ngang màn hình hoặc phóng to cửa sổ: trả menu về trạng thái đóng
  window.matchMedia('(max-width: 860px)').addEventListener('change', () => setOpen(false));
})();
