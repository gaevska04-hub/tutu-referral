import { entries, rewardRule } from './translations.js?v=20261228-i18n';
let language = 'ru';
const normalize = value => value.replace(/\s+/g, ' ').trim();
const maps = { tg: new Map(entries.map(row => [row[0], row[1]])), uz: new Map(entries.map(row => [row[0], row[2]])) };
export const getLanguage = () => language;
export function t(source) { return language === 'ru' ? source : (maps[language].get(normalize(source)) ?? source); }
export function th(source) { return source.split(/(<br\s*\/?>)/i).map(part => /^<br/i.test(part) ? part : t(part)).join(''); }
export function initI18n(onChange) {
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  const textBindings = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement || node.parentElement.closest('script,style,[data-i18n-reward],.language-picker')) continue;
    if (/[А-Яа-яЁё]/.test(node.nodeValue)) {
      const original = node.nodeValue;
      textBindings.push({ node, source: normalize(original), before: original.match(/^\s*/)[0], after: original.match(/\s*$/)[0] });
    }
  }
  const attributes = [];
  document.querySelectorAll('*').forEach(element => {
    for (const name of ['alt','title','placeholder','aria-label','content']) {
      const source = element.getAttribute(name);
      if (source && /[А-Яа-яЁё]/.test(source)) attributes.push({ element, name, source });
    }
  });
  const selector = document.getElementById('languageSelect');
  function apply(value) {
    language = ['ru','tg','uz'].includes(value) ? value : 'ru';
    document.documentElement.lang = language;
    textBindings.forEach(({node,source,before,after}) => { if (node.isConnected) node.nodeValue = before + t(source) + after; });
    attributes.forEach(({element,name,source}) => element.setAttribute(name,t(source)));
    document.querySelector('[data-i18n-reward]').innerHTML = rewardRule[language];
    selector.value = language;
    selector.setAttribute('aria-label', t('Язык страницы'));
    selector.closest('label').querySelector('span').textContent = t('Язык страницы');
    try { localStorage.setItem('tutuPartnerLanguage',language); } catch {}
    onChange();
  }
  selector.addEventListener('change', () => {
    apply(selector.value);
    const url = new URL(location.href); url.searchParams.set('lang', language); history.replaceState(null,'',url);
  });
  let saved; try { saved = localStorage.getItem('tutuPartnerLanguage'); } catch {}
  apply(new URLSearchParams(location.search).get('lang') || saved || 'ru');
}
