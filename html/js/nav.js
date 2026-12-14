// Menu đầu trang: nút ☰ trên điện thoại và các mục xổ xuống.
(() => {
  const toggle = document.querySelector('.header__toggle');
  const nav = document.querySelector('.header__nav');
  const menus = [...document.querySelectorAll('.header__menu')];
  if (!toggle || !nav) return;

  const closeMenus = (except) => {
    menus.forEach((menu) => { if (menu !== except) menu.open = false; });
  };
  // Mỗi lần chỉ mở một mục
  menus.forEach((menu) => {
    menu.addEventListener('toggle', () => { if (menu.open) closeMenus(menu); });
  });

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) closeMenus();
  };

  toggle.hidden = false; // chỉ hiện nút khi JavaScript chạy được
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));

  document.addEventListener('click', (event) => {
    const { target } = event;
    if (toggle.contains(target)) return;
    if (target.closest('a') || !nav.contains(target)) setOpen(false);
    else closeMenus(target.closest('.header__menu'));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
      return;
    }
    const open = menus.find((menu) => menu.open);
    if (open) {
      open.open = false;
      open.querySelector('summary').focus();
    }
  });

  // Tab ra khỏi menu thì đóng lại
  nav.addEventListener('focusout', ({ relatedTarget }) => {
    if (relatedTarget && relatedTarget !== toggle && !nav.contains(relatedTarget)) setOpen(false);
  });

  // Máy tính: Tab ra khỏi một mục xổ xuống thì đóng mục đó
  menus.forEach((menu) => {
    menu.addEventListener('focusout', ({ relatedTarget }) => {
      if (relatedTarget && !menu.contains(relatedTarget) && !nav.classList.contains('is-open')) menu.open = false;
    });
  });

  // Xoay ngang màn hình hoặc phóng to cửa sổ: trả menu về trạng thái đóng
  window.matchMedia('(max-width: 860px)').addEventListener('change', () => setOpen(false));
})();
