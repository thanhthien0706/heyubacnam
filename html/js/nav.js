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

  // Máy tính có chuột: rê vào là mở, rê ra là đóng
  const hover = window.matchMedia('(min-width: 861px) and (hover: hover)');
  menus.forEach((menu) => {
    let timer;
    menu.addEventListener('mouseenter', () => {
      if (!hover.matches) return;
      clearTimeout(timer);
      menu.open = true;
      closeMenus(menu);
    });
    menu.addEventListener('mouseleave', () => {
      if (!hover.matches) return;
      // chờ một chút để lỡ tay lệch chuột thì menu không tắt ngay
      timer = setTimeout(() => { menu.open = false; }, 150);
    });
    // Đã mở bằng hover thì bấm chuột không đóng lại. Bàn phím (detail = 0) vẫn bật/tắt như cũ.
    menu.querySelector('summary').addEventListener('click', (event) => {
      if (hover.matches && event.detail > 0) {
        event.preventDefault();
        menu.open = true;
      }
    });
  });

  // Xoay ngang màn hình hoặc phóng to cửa sổ: trả menu về trạng thái đóng
  window.matchMedia('(max-width: 860px)').addEventListener('change', () => setOpen(false));
})();
