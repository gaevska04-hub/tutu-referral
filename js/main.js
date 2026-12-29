import { initI18n, t, th } from './i18n.js?v=20261228-i18n';
'use strict';
(() => {
  const countries = {
    tj: { city: 'Душанбе', code: 'DYU', routes: ['Душанбе — Москва', 'Худжанд — Москва'], name: 'Таджикистан' },
    uz: { city: 'Ташкент', code: 'TAS', routes: ['Ташкент — Москва', 'Самарканд — Москва'], name: 'Узбекистан' }
  };
  const roles = {
    cashier: {
      title: 'Клиенты возвращаются.<br>Пусть растут и привилегии.',
      description: 'Регулярно оформляете авиабилеты для разных пассажиров? Предлагаем учитывать именно авиазаказы при определении вашего уровня.',
      benefits: ['Уровень за привычную вам работу', 'Помощь с оформлением на серебряном уровне', 'Бонус за приглашение другого партнёра'],
      tag: 'ДЛЯ ВАШИХ КЛИЕНТОВ', context: 'Знакомые направления.<br>Новый подход к выгоде.', caption: 'Для тех, кто помогает людям<br>летать снова и снова'
    },
    organizer: {
      title: 'Вся бригада рассчитывает на вас.<br>Вы сможете рассчитывать на нас.',
      description: 'Собираете людей на работу и покупаете им билеты? Предлагаем условия за регулярные авиазаказы и помощь с групповыми заявками на золотом уровне.',
      benefits: ['Без обязательных покупок в других категориях', 'Помощь с групповыми заявками на золотом уровне', 'Бонус за приглашение знакомого организатора'],
      tag: 'ДЛЯ ВАШЕЙ КОМАНДЫ', context: 'Люди едут на работу.<br>Вы собираете всех в путь.', caption: 'Для тех, кому доверяют<br>поездку всей команды'
    }
  };
  let country = 'tj';
  let role = 'cashier';
  const dialog = document.getElementById('applicationDialog');
  let previousFocus = null;
  let applicationContext = null;

  function selectCountry(value) {
    if (!countries[value]) return;
    country = value;
    const data = countries[value];
    document.querySelectorAll('[data-country]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.country === value)));
    document.querySelector('[data-departure]').textContent = t(data.city);
    document.querySelector('[data-departure-code]').textContent = data.code;
    document.querySelectorAll('[data-route-pills] span').forEach((span, i) => { span.textContent = t(data.routes[i]); });
  }
  document.querySelectorAll('[data-country]').forEach(button => button.addEventListener('click', () => selectCountry(button.dataset.country)));

  function selectRole(value) {
    if (!roles[value]) return;
    role = value;
    const data = roles[value];
    document.querySelectorAll('[data-role]').forEach(button => {
      const active = button.dataset.role === value;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      if (active) document.getElementById('roleContent').setAttribute('aria-labelledby', button.id);
    });
    document.getElementById('roleTitle').innerHTML = th(data.title);
    document.getElementById('roleDescription').textContent = t(data.description);
    const benefits = document.getElementById('roleBenefits');
    benefits.replaceChildren(...data.benefits.map(text => { const li = document.createElement('li'); li.textContent = t(text); return li; }));
    document.getElementById('contextTag').textContent = t(data.tag);
    document.getElementById('contextTitle').innerHTML = th(data.context);
    document.getElementById('contextCaption').innerHTML = th(data.caption);
  }
  document.querySelectorAll('[data-role]').forEach(button => {
    button.addEventListener('click', () => selectRole(button.dataset.role));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 'cashier' : event.key === 'End' ? 'organizer' : role === 'cashier' ? 'organizer' : 'cashier';
      selectRole(next);
      document.querySelector(`[data-role="${next}"]`).focus();
    });
  });

  const range = document.getElementById('orderCount');
  function updateLevel() {
    const count = Number(range.value);
    const level = count >= 11 ? 'gold' : count >= 5 ? 'silver' : 'base';
    const label = t({ base: 'Базовый', silver: 'Серебро', gold: 'Золото' }[level]);
    const noun = t(count === 1 ? 'заказ' : count >= 2 && count <= 4 ? 'заказа' : 'заказов');
    document.getElementById('orderValue').textContent = count === 20 ? '20+' : count;
    document.getElementById('orderNoun').textContent = noun;
    document.getElementById('levelValue').textContent = `${t('Уровень')} «${label}»`;
    range.setAttribute('aria-valuetext', `${count === 20 ? '20 ' + t('и больше') : count} ${noun}, ${t('предлагаемый уровень')} ${label}`);
    document.querySelectorAll('[data-level]').forEach(card => card.classList.toggle('is-selected', card.dataset.level === level));
  }
  range.addEventListener('input', updateLevel);
  updateLevel();

  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobileNav');
  function closeMenu() { menuToggle.setAttribute('aria-expanded', 'false'); mobileNav.hidden = true; }
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded)); mobileNav.hidden = expanded;
  });
  mobileNav.querySelectorAll('a,button').forEach(item => item.addEventListener('click', closeMenu));

  function openApplication(interest = 'both') {
    previousFocus = document.activeElement;
    applicationContext = { country, role, interest };
    document.getElementById('applicationTitle').textContent = t(interest === 'referral' ? 'Приглашайте своих' : 'Давайте знакомиться');
    document.querySelector('.dialog-intro').textContent = t('Оставьте имя, фамилию и удобный контакт для связи.');
    closeMenu();
    document.getElementById('formSuccess').hidden = true;
    validateFields();
    dialog.showModal(); document.body.classList.add('dialog-open');
  }
  document.querySelectorAll('[data-open-application]').forEach(button => button.addEventListener('click', () => openApplication(button.dataset.interest || 'both')));
  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { document.body.classList.remove('dialog-open'); previousFocus?.focus(); });
  document.getElementById('applicationForm').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    validateFields();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const context = applicationContext || { country, role, interest: 'both' };
    if (!String(data.get('name')).trim() || !String(data.get('contact')).trim()) return;
    const content = [
      t('Предварительная заявка: программа Туту для партнёров'),
      t('Заявка не отправлена автоматически. Передайте этот файл вашему менеджеру Туту.'),
      '', `${t('Интерес')}: ${t({both:'Лояльность и реферальная программа', referral:'Реферальная программа', loyalty:'Уровни за авиазаказы'}[context.interest])}`, `${t('Имя и фамилия')}: ${String(data.get('name')).trim()}`, `${t('Страна')}: ${t(countries[context.country].name)}`,
      `${t('Роль')}: ${t(context.role === 'cashier' ? 'Авиакассир' : 'Организатор поездок / бригадир')}`,
      `${t('Контакт')}: ${String(data.get('contact')).trim()}`, '',
      t('Уровни и реферальные бонусы — предлагаемые условия. Участие возможно только после запуска и подтверждения правил.')
    ].join('\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + content], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = 'tutu-partner-application.txt'; document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    document.getElementById('formSuccess').hidden = false;
  });
  function validateFields() {
    for (const id of ['name','contact']) {
      const input = document.getElementById(id);
      const value = input.value.trim();
      input.setCustomValidity(!value ? t(id === 'name' ? 'Введите имя и фамилию.' : 'Укажите телефон или Telegram.') : value.length < (id === 'name' ? 3 : 5) ? t(id === 'name' ? 'Не менее 3 символов.' : 'Не менее 5 символов.') : '');
    }
  }
  ['name','contact'].forEach(id => document.getElementById(id).addEventListener('input',validateFields));
  initI18n(() => {
    selectCountry(country); selectRole(role); updateLevel(); validateFields();
    if (dialog.open) {
      document.getElementById('applicationTitle').textContent = t(applicationContext?.interest === 'referral' ? 'Приглашайте своих' : 'Давайте знакомиться');
    }
  });
  const footerMedia = matchMedia('(max-width: 650px)');
  const footerGroups = [...document.querySelectorAll('.partner-footer-group')];
  function syncFooterGroups() { footerGroups.forEach(group => { group.open = !footerMedia.matches; }); }
  footerGroups.forEach(group => group.querySelector('summary').addEventListener('click', event => { if (!footerMedia.matches) event.preventDefault(); }));
  footerMedia.addEventListener('change', syncFooterGroups);
  syncFooterGroups();
})();
