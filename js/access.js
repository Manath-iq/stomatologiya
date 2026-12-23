(() => {
  const root = document.documentElement;
  const key = 'comfort.vision';
  const nav = document.querySelector('.nav');
  const tools = nav.querySelector('.nav__side');
  tools.insertAdjacentHTML('afterbegin', `
    <button type="button" class="tool-button" data-vision aria-label="Версия для слабовидящих" title="Версия для слабовидящих">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M1.5 12Q12 -4.5 22.5 12Q12 28.5 1.5 12Z"/><circle cx="12" cy="12" r="3.5"/>
      </svg>
    </button>`);
  nav.insertAdjacentHTML('beforebegin', `
    <section class="vision-controls" aria-label="Версия для слабовидящих" hidden>
      <label>Шрифт<select id="type-size">
        <option value="large">125 %</option><option value="larger">150 %</option><option value="largest">200 %</option>
      </select></label>
      <label>Фон<select id="contrast">
        <option value="light">Белый</option><option value="dark">Чёрный</option><option value="sand">Бежевый</option>
      </select></label>
      <label><input type="checkbox" id="wide-text"> Увеличить интервалы</label>
      <button type="button" data-vision>Обычная версия</button>
    </section>`);
  const panel = document.querySelector('.vision-controls');
  const size = panel.querySelector('#type-size');
  const contrast = panel.querySelector('#contrast');
  const wide = panel.querySelector('#wide-text');
  const design = document.querySelectorAll('[data-design]');
  const patientButton = document.querySelector('#patients [data-vision]');

  function apply(enabled) {
    panel.hidden = !enabled;
    root.classList.toggle('vision', enabled);
    design.forEach(sheet => { sheet.media = enabled ? 'not all' : 'all'; });
    root.dataset.size = size.value;
    root.dataset.contrast = contrast.value;
    root.classList.toggle('wide-text', enabled && wide.checked);
    if (patientButton) patientButton.textContent = enabled ? 'Обычная версия' : 'Версия для слабовидящих';
    window.dispatchEvent(new Event('resize'));
  }

  function save(enabled) {
    apply(enabled);
    try {
      if (enabled) localStorage.setItem(key, JSON.stringify([size.value, contrast.value, wide.checked]));
      else localStorage.removeItem(key);
    } catch { /* Режим работает и без хранилища. */ }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) {
      size.value = saved[0]; contrast.value = saved[1]; wide.checked = !!saved[2];
      apply(true);
    }
  } catch { /* Хранилище недоступно. */ }

  panel.onchange = () => save(true);
  document.querySelectorAll('[data-vision]').forEach(button => {
    button.onclick = () => {
      const enable = panel.hidden;
      const menu = document.getElementById('burger');
      if (menu?.getAttribute('aria-expanded') === 'true') menu.click();
      save(enable);
      nav.classList.remove('is-hidden');
      window.scrollTo({top: 0, behavior:'instant'});
      (enable ? size : tools.querySelector('[data-vision]')).focus({preventScroll:true});
    };
  });
})();
