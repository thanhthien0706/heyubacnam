// Bảng giá tham khảo đường hàng không, dựng từ pricing-data.js.
(() => {
  const root = document.querySelector('[data-price-table]');
  const pricing = window.PRICING;
  if (!root || !pricing) return;

  const CITIES = { HAN: 'Hà Nội', DAD: 'Đà Nẵng', SGN: 'TP.HCM' };
  const SERVICES = [['trong-ngay', 'Hoả tốc trong ngày'], ['hoa-toc-8h', 'Hoả tốc 8h sáng'], ['nhanh', 'Chuyển phát nhanh']];
  const money = (value) => `${value.toLocaleString('vi-VN')} đ`;
  const cell = (row, tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (tag === 'th') el.scope = row.parentNode.tagName === 'THEAD' ? 'col' : 'row';
    row.append(el);
  };

  root.textContent = '';
  if (pricing.isSample) {
    document.querySelector('[data-price-sample]').hidden = false;
  }

  Object.entries(pricing.routes).forEach(([route, services]) => {
    const wrap = document.createElement('div');
    wrap.className = 'detail__scroll';
    const table = wrap.appendChild(document.createElement('table'));
    const [from, to] = route.split('-');
    table.createCaption().textContent = `${CITIES[from]} ⇄ ${CITIES[to]}`;

    const head = table.createTHead().insertRow();
    cell(head, 'th', 'Cân nặng');
    SERVICES.forEach(([, name]) => cell(head, 'th', name));

    const body = table.createTBody();
    const tiers = services[SERVICES[0][0]].tiers;
    tiers.forEach(([limit], index) => {
      const row = body.insertRow();
      cell(row, 'th', index ? `Trên ${tiers[index - 1][0]} đến ${limit} kg` : `Đến ${limit} kg`);
      SERVICES.forEach(([key]) => cell(row, 'td', money(services[key].tiers[index][1])));
    });
    const extra = body.insertRow();
    cell(extra, 'th', `Mỗi kg trên ${tiers[tiers.length - 1][0]} kg`);
    SERVICES.forEach(([key]) => cell(extra, 'td', `+ ${money(services[key].extraPerKg)}`));
    root.append(wrap);
  });

  // Mỗi lần chỉ xem một tuyến
  const wraps = [...root.children];
  const tabs = document.createElement('div');
  tabs.className = 'detail__tabs';
  const show = (active) => {
    wraps.forEach((wrap, index) => { wrap.hidden = index !== active; });
    [...tabs.children].forEach((tab, index) => tab.setAttribute('aria-pressed', String(index === active)));
  };
  wraps.forEach((wrap, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = wrap.querySelector('caption').textContent;
    tab.addEventListener('click', () => show(index));
    tabs.append(tab);
  });
  root.prepend(tabs);
  show(0);
})();
