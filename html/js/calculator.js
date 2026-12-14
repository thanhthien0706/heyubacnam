// Tính cước ước tính từ dữ liệu trong pricing-data.js.
(() => {
  const root = document.querySelector('[data-calc]');
  const pricing = window.PRICING;
  if (!root || !pricing) return;

  const form = root.querySelector('form');
  const field = (name) => form.elements.namedItem(name);
  const message = root.querySelector('[data-message]');
  const result = root.querySelector('[data-result]');
  const output = (name) => result.querySelector(`[data-out="${name}"]`);

  root.querySelector('[data-demo]').hidden = !pricing.isSample;

  const kg = (value) => `${value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} kg`;
  const money = (value) => `${value.toLocaleString('vi-VN')} đ`;
  const selectedText = (name) => field(name).options[field(name).selectedIndex].text;

  // Chấp nhận cả "2,5" và "2.5". Ô trống trả về 0, sai định dạng trả về NaN.
  const number = (name) => {
    const text = field(name).value.trim().replace(',', '.');
    if (!text) return 0;
    return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
  };

  // Làm tròn lên 0,1 kg
  const roundUp = (value) => Math.ceil(value * 10 - 1e-9) / 10;

  const priceFor = (table, weight) => {
    const tier = table.tiers.find(([limit]) => weight <= limit);
    if (tier) return tier[1];
    const [lastLimit, lastPrice] = table.tiers[table.tiers.length - 1];
    return lastPrice + Math.ceil(weight - lastLimit - 1e-9) * table.extraPerKg;
  };

  const fail = (text, name) => {
    message.textContent = text;
    result.hidden = true;
    if (name) {
      field(name).setAttribute('aria-invalid', 'true');
      field(name).focus();
    }
  };

  const clear = () => {
    message.textContent = '';
    result.hidden = true;
    Array.from(form.elements).forEach((el) => el.removeAttribute('aria-invalid'));
  };

  form.addEventListener('input', clear);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clear();

    const from = field('from').value;
    const to = field('to').value;
    const service = field('service').value;
    if (from === to) return fail('Vui lòng chọn nơi nhận khác nơi gửi.', 'to');

    const actual = number('weight');
    if (!(actual > 0 && actual <= 1000)) {
      return fail('Vui lòng nhập cân nặng từ 0,1 đến 1.000 kg.', 'weight');
    }

    const sides = ['length', 'width', 'height'].map(number);
    const filled = sides.filter((side) => side !== 0);
    if (filled.length && !(filled.length === 3 && filled.every((side) => side > 0 && side <= 500))) {
      const bad = ['length', 'width', 'height'].find((_, i) => !(sides[i] > 0 && sides[i] <= 500));
      return fail('Kích thước cần đủ cả dài, rộng, cao (tối đa 500 cm), hoặc để trống cả ba.', bad);
    }

    const table = (pricing.routes[`${from}-${to}`] ?? pricing.routes[`${to}-${from}`])?.[service];
    if (!table) return fail('Tuyến này chưa có giá. Quý khách vui lòng gọi 0977 249 781.');

    const volumetric = filled.length ? (sides[0] * sides[1] * sides[2]) / pricing.volumeDivisor : 0;
    const chargeable = roundUp(Math.max(actual, volumetric));

    output('price').textContent = money(priceFor(table, chargeable));
    output('route').textContent = `${selectedText('from')} → ${selectedText('to')} · ${selectedText('service')}`;
    output('weight').textContent = volumetric > actual
      ? `Cân tính cước: ${kg(chargeable)} (tính theo kích thước vì hàng cồng kềnh)`
      : `Cân tính cước: ${kg(chargeable)}`;
    output('sample').hidden = !pricing.isSample;

    // Chuyển thông tin (không kèm giá) sang form báo giá ở trang chủ
    const size = filled.length ? `Kích thước ${sides.join(' × ')} cm` : '';
    const query = new URLSearchParams({ from, to, service, weight: String(actual).replace('.', ','), goods: size });
    result.querySelector('[data-quote-link]').href = `index.html?${query}#bao-gia`;

    result.hidden = false;
  });
})();
