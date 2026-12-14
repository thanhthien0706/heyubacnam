// Form liên hệ.
// BẢN DEMO: không gửi lời nhắn đi đâu, chỉ kiểm tra dữ liệu và báo thành công.
(() => {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const { hotline = '' } = form.dataset;
  const status = form.querySelector('[data-status]');
  const field = (name) => form.elements.namedItem(name);
  const value = (name) => field(name).value.trim();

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

  const validate = () => {
    const phone = value('phone').replace(/[\s.\-()]/g, '');
    const errors = {
      name: value('name') ? '' : 'Vui lòng nhập họ và tên.',
      phone: /^(0|\+?84)\d{9,10}$/.test(phone) ? '' : 'Số điện thoại chưa hợp lệ, ví dụ 0912 345 678.',
      email: !value('email') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email')) ? '' : 'Email chưa hợp lệ.',
      message: value('message') ? '' : 'Vui lòng nhập lời nhắn.',
    };
    Object.entries(errors).forEach(([name, message]) => setError(name, message));
    const firstInvalid = Object.keys(errors).find((name) => errors[name]);
    if (firstInvalid) field(firstInvalid).focus();
    return !firstInvalid;
  };

  form.addEventListener('input', ({ target }) => {
    if (form.querySelector(`[data-error="${target.name}"]`)) setError(target.name, '');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    setStatus('', '');
    if (!validate()) return;
    const phone = value('phone');
    form.reset();
    setStatus('ok', `Gửi thành công (bản demo, lời nhắn chưa được gửi đi). Số bạn nhập: ${phone}. Cần hỗ trợ thật, Quý khách vui lòng gọi ${hotline}.`);
  });
})();
