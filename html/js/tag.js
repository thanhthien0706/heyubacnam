// The air waybill card: pick origin/destination, update the card and the quote form.
(() => {
  const tag = document.querySelector('[data-tag]');
  if (!tag) return;

  const radios = (name) => Array.from(tag.querySelectorAll(`input[name="${name}"]`));
  const fromInputs = radios('tag-from');
  const toInputs = radios('tag-to');
  const checked = (inputs) => inputs.find((input) => input.checked) ?? inputs[0];
  const setText = (selector, text) => {
    const el = tag.querySelector(selector);
    if (el) el.textContent = text;
  };
  const setValue = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.value = value;
  };

  const plane = tag.querySelector('[data-plane]');
  const fly = (delay = '0s') => {
    if (!plane) return;
    plane.style.animationDelay = delay;
    plane.classList.remove('is-flying');
    void plane.offsetWidth; // force reflow so the animation restarts
    plane.classList.add('is-flying');
  };

  if (plane && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      fly('0.4s');
    }, { threshold: 1 });
    observer.observe(plane);
  } else {
    fly();
  }

  let previous = { from: checked(fromInputs).value, to: checked(toInputs).value };

  const update = (changed) => {
    let from = checked(fromInputs);
    let to = checked(toInputs);

    // Origin and destination must differ: swap the other side to the previous choice.
    if (from.value === to.value) {
      if (changed === 'from') {
        to = toInputs.find((input) => input.value === previous.from) ?? to;
        to.checked = true;
      } else {
        from = fromInputs.find((input) => input.value === previous.to) ?? from;
        from.checked = true;
      }
    }
    previous = { from: from.value, to: to.value };

    setText('[data-from-code]', from.value);
    setText('[data-from-name]', from.dataset.name ?? '');
    setText('[data-to-code]', to.value);
    setText('[data-to-name]', to.dataset.name ?? '');
    setText('[data-to-area]', to.dataset.area ?? '');
    setValue('#quote-from', from.value);
    setValue('#quote-to', to.value);
    fly();
  };

  fromInputs.forEach((input) => input.addEventListener('change', () => update('from')));
  toInputs.forEach((input) => input.addEventListener('change', () => update('to')));
})();
