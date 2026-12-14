// Tra cứu vận đơn.
//
// data-endpoint rỗng: dùng dữ liệu mẫu bên dưới.
// data-endpoint="/api/track": gọi GET /api/track?code=MÃ, máy chủ trả về
//   200 { "code": "...", "from": "Hà Nội", "to": "TP.HCM",
//         "status": "picked_up" | "in_transit" | "delivering" | "delivered",
//         "times": { "picked_up": "2026-12-14T08:30:00+07:00", ... } }
//   404 nếu không có mã.
(() => {
  const root = document.querySelector('[data-track]');
  if (!root) return;

  const STEPS = ['picked_up', 'in_transit', 'delivering', 'delivered'];
  const SAMPLES = {
    DEMO001: { from: 'Hà Nội', to: 'TP.HCM', status: 'picked_up' },
    DEMO002: { from: 'TP.HCM', to: 'Đà Nẵng', status: 'in_transit' },
    DEMO003: { from: 'Đà Nẵng', to: 'Hà Nội', status: 'delivering' },
    DEMO004: { from: 'Hà Nội', to: 'Đà Nẵng', status: 'delivered' },
  };

  const { endpoint = '', hotline = '' } = root.dataset;
  const form = root.querySelector('form');
  const input = form.elements.namedItem('code');
  const button = form.querySelector('button');
  const message = root.querySelector('[data-message]');
  const result = root.querySelector('[data-result]');
  let latest = 0; // bỏ qua phản hồi của lần tra cũ

  root.querySelector('[data-demo]').hidden = Boolean(endpoint);

  const showMessage = (text) => {
    message.textContent = text;
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
  };

  const formatTime = (value) => {
    const date = new Date(value ?? '');
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('vi-VN', {
      hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit',
      timeZone: 'Asia/Ho_Chi_Minh',
    });
  };

  // Trả về null khi không tìm thấy mã.
  const lookup = async (code) => {
    if (!endpoint) return SAMPLES[code] ?? null;
    const response = await fetch(`${endpoint}?code=${encodeURIComponent(code)}`, {
      headers: { Accept: 'application/json' },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!STEPS.includes(data.status)) throw new Error('Unknown status');
    return data;
  };

  const render = (code, data) => {
    result.querySelector('[data-code]').textContent = code;
    result.querySelector('[data-route]').textContent =
      data.from && data.to ? `${data.from} → ${data.to}` : '';

    const current = STEPS.indexOf(data.status);
    result.querySelectorAll('[data-step]').forEach((item, index) => {
      const isDone = index < current || data.status === 'delivered';
      const isCurrent = index === current;
      item.classList.toggle('is-done', isDone);
      item.classList.toggle('is-current', isCurrent && !isDone);
      if (isCurrent) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');

      const state = isCurrent && !isDone ? 'Hiện tại' : isDone ? 'Hoàn tất' : 'Chưa tới';
      const time = index <= current ? formatTime(data.times?.[STEPS[index]]) : '';
      item.querySelector('span').textContent = time ? `${state} · ${time}` : state;
    });
    result.hidden = false;
  };

  const track = async () => {
    const code = input.value.replace(/\s/g, '').toUpperCase();
    input.value = code;
    result.hidden = true;
    const request = ++latest;

    if (!/^[A-Z0-9-]{4,30}$/.test(code)) {
      showMessage('Vui lòng nhập mã vận đơn (4–30 ký tự, gồm chữ, số hoặc dấu gạch ngang).');
      input.focus();
      return;
    }
    showMessage('');
    button.disabled = true;
    button.textContent = 'Đang tra…';

    try {
      const data = await lookup(code);
      if (request !== latest) return;
      if (data) {
        render(code, data);
        history.replaceState(null, '', `?ma=${encodeURIComponent(code)}`);
      } else {
        showMessage(`Không tìm thấy vận đơn ${code}. Quý khách vui lòng kiểm tra lại mã hoặc gọi ${hotline}.`);
      }
    } catch {
      if (request === latest) {
        showMessage(`Chưa tra cứu được. Quý khách vui lòng thử lại hoặc gọi ${hotline}.`);
      }
    } finally {
      if (request === latest) {
        button.disabled = false;
        button.textContent = 'Tra cứu';
      }
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    track();
  });
  input.addEventListener('input', () => showMessage(''));

  // Cho phép gửi link dạng tra-cuu.html?ma=DEMO002
  const shared = new URLSearchParams(location.search).get('ma');
  if (shared) {
    input.value = shared;
    track();
  }
})();
