// Form liên hệ.
//
// data-endpoint có link (Google Apps Script): gửi lời nhắn thẳng về bên nhận.
// data-endpoint rỗng: sao chép lời nhắn, mở Zalo, kèm link gửi bằng email.
(() => {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const { endpoint = '', zalo = '', email = '', hotline = '' } = form.dataset;
  const status = form.querySelector('[data-status]');
  const button = form.querySelector('button[type="submit"]');
  const field = (name) => form.elements.namedItem(name);
  const value = (name) => field(name).value.trim();

  const buttonLabel = endpoint ? 'Gửi lời nhắn' : 'Tạo lời nhắn và gửi';
  button.textContent = buttonLabel;

  const setError = (name, message) => {
    const box = form.querySelector(`[data-error="${name}"]`);
    field(name).setAttribute('aria-invalid', message ? 'true' : 'false');
    if (box) {
      box.textContent = message;
      box.hidden = !message;
    }
  };

  const setStatus = (kind, message, links = []) => {
    status.textContent = message;
    status.dataset.kind = kind;
    links.forEach(({ href, text }) => {
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.textContent = text;
      if (href.startsWith('http')) {
        anchor.target = '_blank';
        anchor.rel = 'noopener';
      }
      status.append(anchor);
    });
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

  const sendManually = async (data) => {
    const text = [
      `Liên hệ từ website – ${data.topic}`,
      `Họ và tên: ${data.name}`,
      `Số điện thoại: ${data.phone}`,
      data.email && `Email: ${data.email}`,
      `Lời nhắn: ${data.message}`,
    ].filter(Boolean).join('\n');
    const links = [
      { href: zalo, text: 'Mở Zalo' },
      { href: `mailto:${email}?subject=${encodeURIComponent(`Liên hệ: ${data.topic}`)}&body=${encodeURIComponent(text)}`, text: 'Gửi bằng email' },
    ];
    // Mở ngay trong lúc còn thao tác bấm, tránh bị trình duyệt chặn
    const copy = navigator.clipboard?.writeText(text);
    const opened = window.open(zalo, '_blank');
    if (opened) opened.opener = null;
    try {
      if (!copy) throw new Error('No clipboard');
      await copy;
      setStatus('ok', 'Lời nhắn chưa được gửi. Nội dung đã sao chép, Quý khách dán vào khung chat Zalo rồi bấm gửi, hoặc gửi bằng email.\n', links);
    } catch {
      setStatus('ok', `Lời nhắn chưa được gửi. Quý khách vui lòng chép nội dung dưới đây để gửi:\n\n${text}\n\n`, links);
    }
  };

  const sendOnline = async (data) => {
    button.disabled = true;
    button.textContent = 'Đang gửi…';
    try {
      // text/plain để trình duyệt không gửi preflight, Apps Script không hỗ trợ preflight
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ type: 'contact', botcheck: field('botcheck').checked, ...data }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message);
      form.reset();
      setStatus('ok', `Đã nhận lời nhắn. Chúng tôi sẽ liên hệ qua số ${data.phone}.`);
    } catch {
      setStatus('error', `Chưa gửi được. Quý khách vui lòng thử lại hoặc gọi hotline ${hotline}.`);
    } finally {
      button.disabled = false;
      button.textContent = buttonLabel;
    }
  };

  form.addEventListener('input', ({ target }) => {
    if (form.querySelector(`[data-error="${target.name}"]`)) setError(target.name, '');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    setStatus('', '');
    if (!validate()) return;
    const data = Object.fromEntries(['name', 'phone', 'email', 'topic', 'message'].map((name) => [name, value(name)]));
    if (endpoint) sendOnline(data);
    else sendManually(data);
  });
})();
