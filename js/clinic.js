(() => {
  const $ = selector => document.querySelector(selector);
  const updateMap = () => document.documentElement.classList.toggle('offline', !navigator.onLine);
  window.addEventListener('offline', updateMap);
  window.addEventListener('online', updateMap);
  updateMap();
  $('#show-map').onclick = e => {
    const map = $('.map iframe');
    map.src = map.dataset.src;
    map.hidden = false;
    e.currentTarget.hidden = true;
  };
  const dialog = $('#detail');
  const body = $('#detail-body');
  const service = $('#f-svc');
  const doctor = $('#f-doctor');

  // Разделы соответствуют прайсу клиники. Для ЛОР-приёма нет опубликованных цен.
  const groups = [
    ['therapy', 'Лечение зуба', 'Болит зуб', 0],
    ['child', 'Детский приём', 'Приём для ребёнка', 0],
    ['hygiene', 'Гигиена', 'Нужна чистка', 0],
    ['implant', 'Имплантация', 'Нет зуба', 2],
    ['surgery', 'Хирургия', 'Удалить зуб', 0],
    ['white', 'Отбеливание', 'Осветлить эмаль', 2],
    ['prosthetic', 'Протезирование', 'Нужен протез', 0],
    ['ortho', 'Исправление прикуса', 'Выровнять зубы', 0],
    ['ent', 'ЛОР', 'Нужен ЛОР']
  ].map(([key, title, prompt, example], index) => {
    const [category, rows] = Object.entries(clinicPrices)[index] || ['Оториноларингология', []];
    return {key, title, prompt, category, rows, example: rows[example]};
  });

  // Профили и портреты из comfortnk.ru/team
  const kazan = 'Казанский государственный медицинский университет';
  const perm = 'Пермский государственный медицинский университет им. Е. А. Вагнера';
  const team = [
    ['vaziev','Рамиль Фирдависович Вазиев','Главный врач, стоматолог-ортопед',1995,'prosthetic','Протезирование и восстановление зубов','Казанский государственный медицинский институт'],
    ['islamova','Айгуль Флусовна Исламова','Стоматолог-терапевт',2016,'therapy white','Лечение и эстетическая реставрация зубов',perm],
    ['pilschikov','Денис Олегович Пильщиков','Стоматолог-хирург, имплантолог',2014,'implant surgery','Хирургическая стоматология и имплантация',kazan],
    ['rangulova','Айгуль Ригелевна Рангулова','Детский стоматолог-терапевт',2018,'child','Профилактика и лечение зубов у детей',perm],
    ['shai','Тимур Артурович Шайдуллин','Стоматолог-ортодонт',2013,'ortho','Исправление прикуса и выравнивание зубов',kazan],
    ['fat','Альфия Ахнафетдиновна Фатыхова','Стоматологический гигиенист',2022,'hygiene','Профессиональная гигиена полости рта'],
    ['ani','Николай Геннадьевич Анисимов','Стоматолог-терапевт',2013,'therapy','Лечение сложных корневых каналов и извлечение штифтов',kazan],
    ['zac','Алексей Юрьевич Зацепилин','Стоматолог-ортопед',2015,'prosthetic','Съёмные и несъёмные протезы, протезирование на имплантах','Ижевская государственная медицинская академия'],
    ['pol','Александр Станиславович Польский','Стоматолог-терапевт',2002,'therapy','Лечение кариеса и корневых каналов',kazan],
    ['tai','Тимур Эркинович Тайганов','Стоматолог-хирург',2020,'surgery implant','Хирургическая стоматология и имплантация','Самарский государственный медицинский университет'],
    ['anisl','Людмила Радиковна Анисимова','Стоматологический гигиенист',2026,'hygiene','Профессиональная гигиена полости рта'],
    ['gatin','Фарит Галиевич Гатин','Стоматолог-ортопед',1996,'prosthetic','Протезирование зубов'],
    ['dub','Полина Сергеевна Дубских','Стоматолог',2020,'therapy','Терапевтическое лечение с применением микроскопа',perm],
    ['min','Айнур Рамзилевич Мингазутдинов','Стоматолог-хирург',null,'surgery implant','Хирургическая стоматология и имплантация'],
    ['gar','Лилия Рустамовна Гарифуллина','Детский стоматолог-терапевт',null,'child','Лечение зубов у детей'],
    ['luk','Диляра Юрьевна Лукьянова','Стоматолог-хирург, пародонтолог',2007,'surgery child','Хирургическая стоматология для взрослых и детей, пародонтология']
  ].map(([id,name,role,year,keys,focus,education]) => {
    const [first,,last] = name.split(' ');
    const portrait = ['gar','luk'].includes(id)
      ? `<span class="monogram">${first[0]}${last[0]}</span>`
      : `<img loading="lazy" src="img/comfort/${id}.webp" alt="${name}">`;
    return {id,name,role,year,keys:keys.split(' '),focus,education,portrait,short:first+' '+last};
  });
  const forService = key => team.filter(person => person.keys.includes(key));
  const refresh = () => {
    window.lenis?.resize();
    window.ScrollTrigger?.refresh();
  };
  function openDetail(markup) {
    body.innerHTML = markup;
    if (!dialog.open) dialog.showModal();
    else $('.dismiss').focus();
    dialog.scrollTop = 0;
  }
  dialog.addEventListener('close', () => {
    if (!dialog.open) body.replaceChildren();
  });
  $('.dismiss').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target === dialog) dialog.close();
  };

  $('#team').innerHTML = team.map((d,i) => `
    <li class="doc" ${i >= 4 ? 'hidden' : ''}>
      <button data-profile="${d.id}">
        <span class="doc__photo">${d.portrait}
          ${d.year ? `<span class="pill doc__badge">Практика с ${d.year} года</span>` : ''}
        </span>
        <span class="doc-name">${d.short} ↗</span>
        <span class="doc__role">${d.role}</span>
      </button>
    </li>`).join('');
  $('#expand-team').onclick = e => {
    const button = e.currentTarget;
    const expand = button.getAttribute('aria-expanded') === 'false';
    document.querySelectorAll('#team li:nth-child(n+5)').forEach(li => li.hidden = !expand);
    button.setAttribute('aria-expanded', expand);
    button.textContent = expand ? 'Свернуть' : 'Все специалисты (16)';
    refresh();
    if (!expand) $('#doctors').scrollIntoView();
  };
  function example(g) {
    const price = g.example.join(' · ');
    if (g.key !== 'implant') return price;
    const restoration = groups.find(group => group.key === 'prosthetic').rows[5][1];
    return `${price}<br>Протезирование на импланте — отдельно, ${restoration}`;
  }
  function profile(id, selected) {
    const d = team.find(item => item.id === id);
    const key = selected || d.keys[0];
    const g = groups.find(item => item.key === key);
    openDetail(`<div class="profile">
      <div class="doc__photo">${d.portrait}</div>
      <div><p>${d.role}</p><h2 id="detail-title">${d.name}</h2>
      ${d.year ? `<b>Практика с ${d.year} года</b>` : ''}
      <p>${d.focus}</p>
      ${d.education ? `<b>Образование</b><p>${d.education}</p>` : ''}
      <p>${example(g)}</p>
      <a class="btn btn--lime" href="#booking" data-book="${key}" data-doctor="${id}">Записаться к врачу ↗</a></div>
    </div>`);
  }

  $('#options').innerHTML = groups.map(g => `<button data-find="${g.key}">${g.prompt}</button>`).join('');
  function find(key) {
    const g = groups.find(group => group.key === key);
    const d = forService(key)[0];
    document.querySelectorAll('#options button').forEach(b => b.setAttribute('aria-pressed', b.dataset.find === key));
    $('#match').innerHTML = d ? `
      <button data-profile="${d.id}" data-key="${key}">${d.portrait}<span>${d.short} ↗<small>${d.role}</small></span></button>
      <h3>${g.category}</h3>
      <p>${example(g)}</p>
      <a class="btn btn--lime" href="#booking" data-book="${key}" data-doctor="${d.id}">Записаться ↗</a>` :
      `<h3>ЛОР-приём</h3><p>Расписание оториноларинголога и стоимость консультации уточните у администратора.</p>
      <a class="btn btn--lime" href="tel:+79874174455">+7 (987) 417-44-55</a>`;
  }
  find('therapy');

  const normalize = value => value.toLowerCase().replaceAll('ё','е').trim()
    .replace(/брекет(ы|ов|ами|ах)/gu,'брекет').replace(/имплант(ы|ов)/gu,'имплант')
    .replace(/винир(ы|ов)/gu,'винир').replace(/\s+/gu,' ');
  function matchesQuery(text, query) {
    const source = normalize(text);
    return query.split(' ').every(word => source.includes(word));
  }
  function prices() {
    openDetail(`<div class="price-list">
      <h2 id="detail-title">Услуги и цены</h2>
      <input type="search" aria-label="Поиск по прайсу" placeholder="Например, кариес или брекеты">
      <p class="empty" role="status"></p>
      ${groups.filter(g => g.rows.length).map((g,i) => `
        <details ${i === 0 ? 'open' : ''}><summary>${g.category}</summary>
        ${g.rows.map(([name,price],j) => `
          <a href="#booking" data-book="${g.key}" data-row="${j}" aria-label="Записаться — ${name}, ${price}">
          <span>${name}</span><b>${price} ↗</b></a>`).join('')}
        </details>`).join('')}
      <p>ЛОР-приём и актуальные цены уточняйте по телефону <a href="tel:+79874174455">+7 (987) 417-44-55</a>.</p>
    </div>`);
    body.querySelector('input').oninput = e => {
      const q = normalize(e.target.value);
      let count = 0;
      body.querySelectorAll('details').forEach((section,i) => {
        const category = normalize(section.querySelector('summary').textContent);
        let matches = 0;
        section.querySelectorAll('a').forEach(link => {
          link.hidden = !matchesQuery(category+' '+link.textContent,q);
          if (!link.hidden) matches++;
        });
        section.hidden = !matches;
        section.open = q ? !!matches : i === 0;
        count += matches;
      });
      $('.empty').textContent = !q ? '' : count ? `Найдено: ${count}` : 'Ничего не нашли. Попробуйте другое название.';
    };
  }

  groups.filter(g => g.rows.length).forEach(g => service.add(new Option(g.title,g.key)));
  function choose(key = '', id = '', row) {
    service.value = key;
    doctor.replaceChildren(new Option('Подберёт администратор',''));
    (key ? forService(key) : team).forEach(d => doctor.add(new Option(d.short,d.id)));
    doctor.value = id;
    updateLabel();
    const item = groups.find(g => g.key === key)?.rows[row];
    $('#picked').hidden = !item;
    $('#picked').textContent = item ? item.join(' · ') : '';
    $('#form-ok').hidden = true;
  }
  function updateLabel() {
    const label = $('#choice-label');
    label.textContent = service.value ? [service.selectedOptions[0].text, doctor.value && doctor.selectedOptions[0].text]
      .filter(Boolean).join(' · ') + '.' : 'Выберите направление и специалиста.';
    label.classList.toggle('selected', !!service.value);
  }
  choose();
  service.onchange = () => choose(service.value);
  doctor.onchange = () => {
    if (!service.value && doctor.value) choose(team.find(d => d.id === doctor.value).keys[0], doctor.value);
    else updateLabel();
  };
  $('#booking-form').addEventListener('input', () => $('#form-ok').hidden = true);

  const reviews = [
    ['13 августа 2025','«Айгуль Флусовна — отличный специалист»','Пациентка отметила аккуратность врача и подробные объяснения во время лечения.'],
    ['31 марта 2025','«Спасибо Вам за советы, добрые слова, понимание»','На первом приёме Рамиль Фирдависович объяснил пациентке этапы лечения от удаления до протезирования.'],
    ['27 апреля 2026','«Медсестра очень добрая, вежливая»','В отзыве о приёме у Тимура Эркиновича пациентка поблагодарила команду за поддержку и рекомендации после процедуры.']
  ];
  let current = 0;
  function showReview(step) {
    current = (current + step + reviews.length) % reviews.length;
    const [date,quote,summary] = reviews[current];
    $('.review-nav span').textContent = `0${current+1} / 0${reviews.length}`;
    $('.review__lead').textContent = quote;
    $('.review blockquote p+p').textContent = summary;
    $('.review figcaption span').textContent = date;
  }
  showReview(0);

  const photos = Array.from(document.querySelectorAll('.clinic__cell'));
  function gallery(index) {
    const figure = photos[index];
    const src = figure.querySelector('img').src.replace('-gallery.webp','.webp');
    openDetail(`<div class="gallery">
      <img src="${src}" alt="${figure.querySelector('img').alt}">
      <div class="review-nav">
        <button class="icon-btn" aria-label="Предыдущее фото">←</button>
        <h2 id="detail-title">${figure.querySelector('figcaption').textContent}</h2>
        <button class="icon-btn" aria-label="Следующее фото">→</button>
      </div></div>`);
    body.querySelectorAll('button').forEach((button,i) => button.onclick = () => {
      gallery((index + (i ? 1 : -1) + photos.length) % photos.length);
      body.querySelectorAll('button')[i].focus();
    });
  }
  photos.forEach((figure,i) => {
    const button = document.createElement('button');
    figure.prepend(button);
    button.append(figure.querySelector('img'));
    button.onclick = () => gallery(i);
  });

  function survey() {
    openDetail($('#survey').innerHTML);
    const form = body.querySelector('form');
    const fields = [...form.querySelectorAll('select')];
    const result = form.querySelector('[role=status]');
    fields.forEach(field => {
      field.add(new Option('Выберите оценку',''));
      for (let score = 1; score <= 5; score++) field.add(new Option(score,score));
    });
    form.onchange = () => { result.hidden = true; };
    form.onsubmit = event => {
      event.preventDefault();
      const text = fields.map(field => `${field.parentElement.firstChild.textContent}: ${field.value}/5`).join('\n');
      $('#survey-text').textContent = text;
      $('#survey-email').href = `mailto:stomus_nk@mail.ru?subject=${encodeURIComponent('Оценка условий приёма')}&body=${encodeURIComponent(text)}`;
      result.hidden = false;
      $('#survey-email').focus();
    };
  }

  function directory() {
    openDetail(`<div class="price-list directory">
      <h2 id="detail-title">Карта сайта и поиск</h2>
      <input type="search" aria-label="Поиск по сайту" placeholder="Услуга, врач или вопрос">
      <div role="status"></div><nav aria-label="Карта сайта"></nav></div>`);
    const input = body.querySelector('input');
    const list = body.querySelector('nav');
    const entries = [];
    function add(label, href, keywords = '', data = {}, searchOnly = false) {
      const item = document.createElement(href ? 'a' : 'button');
      if (href) item.href = href;
      item.textContent = label;
      Object.assign(item.dataset, data);
      list.append(item);
      entries.push({item, text: label+' '+keywords, searchOnly});
    }
    const sections = {
      main:'Главная', problems:'С чем обращаются', finder:'Подбор врача', services:'Услуги и цены',
      implants:'Имплантация', offers:'Акции', steps:'Этапы лечения', doctors:'Врачи', cases:'Эстетика улыбки',
      reviews:'Отзывы', clinic:'О клинике', faq:'Частые вопросы', booking:'Запись на приём',
      contacts:'Контакты, адрес и часы работы', patients:'Пациентам'
    };
    for (const [id,label] of Object.entries(sections)) {
      const section = id === 'main' ? $('.hero') : document.getElementById(id);
      const text = id === 'doctors' || id === 'faq' ? '' : section.textContent;
      add(label, '#'+id, text + (id === 'contacts' ? ' телефон график режим работы проезд 79874174455' : ''));
      if (id === 'services') add('Полный прайс',null,'стоимость цен',{prices:''});
    }
    add('Оценить условия приёма', null, 'анкета качество услуг', {survey:''});
    add('Политика конфиденциальности','privacy.html','персональные данные');
    add('Условия оказания услуг','privacy.html#terms','договор');
    team.forEach(d => add(`${d.name} · ${d.role}`, null, `${d.focus} ${d.education || ''}`, {profile:d.id},true));
    groups.forEach(g => g.rows.forEach(([name,price],row) => {
      add(`${name} · ${price} — к записи`, '#booking', g.category+' '+g.title, {book:g.key,row},true);
    }));
    document.querySelectorAll('#faq details').forEach((detail,i) => {
      detail.id = `question-${i}`;
      add(detail.querySelector('summary').textContent+'?', '#'+detail.id,detail.textContent,{},true);
    });
    function filter() {
      const q = normalize(input.value);
      let total = 0;
      entries.forEach(({item,text,searchOnly}) => {
        item.hidden = q ? !matchesQuery(text,q) : searchOnly;
        if (!item.hidden) total++;
      });
      body.querySelector('[role=status]').textContent = !q ? '' : total ? `Найдено: ${total}` : 'Ничего не нашли. Попробуйте другой запрос.';
    }
    input.oninput = filter;
    filter();
    input.focus();
  }
  if (location.hash === '#directory') directory();

  document.addEventListener('click', e => {
    const link = e.target.closest('button,a');
    if (!link || e.defaultPrevented) return;
    const data = link.dataset;
    if (link.closest('.directory') && link.hash?.startsWith('#question-')) $(link.hash).open = true;
    if (link.closest('.directory') && link.getAttribute('href')?.startsWith('#')) dialog.close();
    if ('directory' in data) directory();
    if ('survey' in data) survey();
    if (data.find) find(data.find);
    if (data.profile) profile(data.profile, data.key);
    if ('prices' in data) prices();
    if (data.step) showReview(Number(data.step));
    if (link.hash === '#booking') {
      if (dialog.open) dialog.close();
      const match = $('#match').getBoundingClientRect();
      const selection = link.closest('#sticky') && match.bottom > 0 && match.top < innerHeight
        ? $('#match [data-book]')?.dataset : null;
      choose(selection?.book || data.book || link.closest('[data-service]')?.dataset.service, selection?.doctor || data.doctor, data.row);
      window.lenis?.resize();
    }
  });
})();
