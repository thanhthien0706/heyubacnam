// Form đặt lịch lấy hàng.
// BẢN DEMO: không gửi đơn đi đâu, chỉ kiểm tra dữ liệu và hiện tóm tắt đơn.
//
// Gói "Cần tư vấn thêm" chỉ bắt buộc tên, số điện thoại, tuyến và đồng ý điều khoản.
(() => {
  const form = document.querySelector('[data-quote-form]');
  if (!form) return;

  const { hotline = '' } = form.dataset;
  const status = form.querySelector('[data-status]');
  const button = form.querySelector('button[type="submit"]');
  const field = (name) => form.elements.namedItem(name);
  const value = (name) => field(name).value.trim();
  const selectedText = (name) => field(name).options[field(name).selectedIndex]?.text.trim() ?? '';

  // Giờ lấy hàng muộn nhất của mỗi gói
  const CUTOFF = { 'trong-ngay': 9, 'hoa-toc-8h': 15, nhanh: 20 };

  // Ngày giờ hiện tại theo giờ Việt Nam
  const now = () => {
    const [date, time] = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).split(' ');
    return { date, hour: Number(time.slice(0, 2)) };
  };

  const isQuoteOnly = () => value('service') === 'tu-van';

  const syncRequired = () => {
    form.querySelectorAll('[data-optional]').forEach((el) => {
      el.hidden = !isQuoteOnly();
    });
    field('pickupDate').min = now().date;
  };

  const setError = (name, message) => {
    const box = form.querySelector(`[data-error="${name}"]`);
    field(name).setAttribute('aria-invalid', message ? 'true' : 'false');
    if (box) {
      box.textContent = message;
      box.hidden = !message;
    }
  };

  const setStatus = (kind, message) => {
    status.textContent = message;
    status.dataset.kind = kind;
  };

  const phoneError = (name, required) => {
    const phone = value(name).replace(/[\s.\-()]/g, '');
    if (!phone && !required) return '';
    return /^(0|\+?84)\d{9,10}$/.test(phone) ? '' : 'Số điện thoại chưa hợp lệ, ví dụ 0912 345 678.';
  };

  const validate = () => {
    const full = !isQuoteOnly();
    const need = (name, message) => (full && !value(name) ? message : '');
    const today = now();
    const date = value('pickupDate');
    const slot = value('pickupSlot');
    const [, slotEnd] = slot.split('-').map(Number);
    const weight = value('weight').replace(',', '.');

    let dateError = need('pickupDate', 'Vui lòng chọn ngày lấy hàng.');
    if (date && date < today.date) dateError = 'Ngày lấy hàng đã qua.';

    let slotError = need('pickupSlot', 'Vui lòng chọn khung giờ lấy.');
    const cutoff = CUTOFF[value('service')];
    if (slot && slotEnd > cutoff) {
      slotError = `Gói này cần lấy hàng trước ${cutoff}h00. Vui lòng chọn khung giờ sớm hơn hoặc đổi gói.`;
    } else if (slot && date === today.date && slotEnd <= today.hour) {
      slotError = 'Khung giờ này hôm nay đã qua. Vui lòng chọn giờ hoặc ngày khác.';
    }

    let weightError = need('weight', 'Vui lòng nhập cân nặng ước tính.');
    if (value('weight') && !(/^\d+(\.\d+)?$/.test(weight) && Number(weight) > 0 && Number(weight) <= 1000)) {
      weightError = 'Cân nặng từ 0,1 đến 1.000 kg.';
    }

    // Thứ tự ở đây cũng là thứ tự ô được đưa con trỏ tới
    const errors = {
      name: value('name') ? '' : 'Vui lòng nhập họ và tên.',
      phone: phoneError('phone', true),
      pickupAddress: need('pickupAddress', 'Vui lòng nhập địa chỉ lấy hàng.'),
      pickupDate: dateError,
      pickupSlot: slotError,
      to: value('from') === value('to') ? 'Vui lòng chọn nơi nhận khác nơi gửi.' : '',
      deliveryAddress: need('deliveryAddress', 'Vui lòng nhập địa chỉ giao hàng.'),
      receiverName: need('receiverName', 'Vui lòng nhập tên người nhận.'),
      receiverPhone: phoneError('receiverPhone', full),
      goodsType: need('goodsType', 'Vui lòng chọn loại hàng.'),
      weight: weightError,
      consent: field('consent').checked ? '' : 'Vui lòng đánh dấu xác nhận để gửi.',
    };
    Object.entries(errors).forEach(([name, message]) => setError(name, message));
    const firstInvalid = Object.keys(errors).find((name) => errors[name]);
    if (firstInvalid) field(firstInvalid).focus();
    return !firstInvalid;
  };

  const collect = () => {
    const city = (name, address) => [value(address), selectedText(name)].filter(Boolean).join(', ');
    return {
      name: value('name'),
      phone: value('phone'),
      route: `${selectedText('from')} → ${selectedText('to')}`,
      service: selectedText('service'),
      pickupAddress: city('from', 'pickupAddress'),
      pickupDate: value('pickupDate').split('-').reverse().join('/'),
      pickupSlot: value('pickupSlot') ? selectedText('pickupSlot') : '',
      deliveryAddress: city('to', 'deliveryAddress'),
      receiverName: value('receiverName'),
      receiverPhone: value('receiverPhone'),
      goodsType: value('goodsType') ? selectedText('goodsType') : '',
      weight: value('weight') ? `${value('weight')} kg` : '',
      goods: value('goods'),
    };
  };

  const toText = (order) => [
    ['Người gửi', `${order.name} – ${order.phone}`],
    ['Lấy tại', order.pickupAddress],
    ['Giờ lấy', [order.pickupSlot, order.pickupDate].filter(Boolean).join(', ngày ')],
    ['Người nhận', [order.receiverName, order.receiverPhone].filter(Boolean).join(' – ')],
    ['Giao đến', order.deliveryAddress],
    ['Gói', order.service],
    ['Loại hàng', order.goodsType],
    ['Cân nặng', order.weight],
    ['Ghi chú', order.goods],
  ].filter((line) => line.length === 1 || line[1])
    .map((line) => line.join(': '))
    .join('\n');

  const showDemo = (order) => {
    form.reset();
    syncRequired();
    setStatus('ok', `Đặt lịch thành công (bản demo, đơn chưa được gửi đi). Cần gửi hàng thật, Quý khách vui lòng gọi ${hotline}.\n\n${toText(order)}`);
  };

  // Điền sẵn khi khách đi từ trang khác (index.html?from=HAN&to=SGN&...)
  const params = new URLSearchParams(location.search);
  ['from', 'to', 'service'].forEach((name) => {
    const preset = params.get(name);
    if (Array.from(field(name).options).some((option) => option.value === preset)) {
      field(name).value = preset;
    }
  });
  ['weight', 'goods'].forEach((name) => {
    if (params.has(name)) field(name).value = params.get(name).slice(0, 200);
  });
  syncRequired();

  const clearError = (event) => {
    const { name } = event.target;
    if (!name || name === 'botcheck') return;
    setError(name === 'from' ? 'to' : name, '');
    if (name === 'service') {
      syncRequired();
      setError('pickupSlot', '');
    }
  };
  form.addEventListener('input', clearError);
  form.addEventListener('change', clearError);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    setStatus('', '');
    if (!validate()) return;
    showDemo(collect());
  });
})();
