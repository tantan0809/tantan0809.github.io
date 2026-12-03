import strings from '../data/translations.json';
const translations: Record<string, string> = strings;

const textOriginals = new WeakMap<Text, string>();
const attributeOriginals = new WeakMap<Element, Map<string, { original: string; rendered: string }>>();
const ignored = 'script,style,code,pre,textarea';
let language: 'en'|'vi' = 'en';
let updating = false;
const originalTitle = document.title;
try { if (localStorage.getItem('portfolio-language') === 'vi') language = 'vi'; } catch {}

function translate(value: string): string {
 const trimmed = value.trim();
 let translated = translations[trimmed] ?? (trimmed.match(/^(\d+) projects?$/) ? trimmed.replace(/^(\d+) projects?$/, '$1 dự án') : undefined);
 if (!translated && trimmed.startsWith('Read case study: ')) translated = 'Xem chi tiết: ' + (translations[trimmed.slice(17)] ?? trimmed.slice(17));
 if (!translated && trimmed.startsWith('— ') && translations[trimmed.slice(2)]) translated = '— ' + translations[trimmed.slice(2)];
 if (!translated) return value;
 return value.replace(trimmed, translated);
}
function renderLanguage() {
 updating = true;
 document.documentElement.lang = language;
 const [pageTitle, ...titleSuffix] = originalTitle.split(' — ');
 document.title = (language === 'vi' ? translate(pageTitle ?? '') : pageTitle) + (titleSuffix.length ? ' — ' + titleSuffix.join(' — ') : '');
 const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
 let current: Node|null;
 while ((current = walker.nextNode())) {
  const node = current as Text;
  if (node.parentElement?.closest(ignored)) continue;
  const last = textOriginals.get(node);
  if (last === undefined) textOriginals.set(node, node.data);
  const original = textOriginals.get(node)!;
  const wanted = language === 'vi' ? translate(original) : original;
  if (node.data !== wanted) node.data = wanted;
 }
 document.querySelectorAll('[aria-label], [title], [alt]').forEach(element => {
  let originals=attributeOriginals.get(element); if(!originals){originals=new Map();attributeOriginals.set(element,originals);}
  for (const name of ['aria-label','title','alt']) {
   const value=element.getAttribute(name); if(value===null)continue;
   const previous = originals.get(name);
   const original = previous && previous.rendered === value ? previous.original : value;
   const desired = language === 'vi' ? translate(original) : original;
   originals.set(name, { original, rendered: desired });
   if(value!==desired) element.setAttribute(name,desired);
  }
 });
 document.querySelectorAll<HTMLButtonElement>('[data-language]').forEach(button=>{
  button.setAttribute('aria-pressed',String(button.dataset.language===language));
 });
 updating = false;
}

const controls = document.querySelector('.header-controls');
if (controls) {
 const switcher=document.createElement('div');
 switcher.className='language-switch';
 switcher.setAttribute('role','group');
 switcher.setAttribute('aria-label','Language / Ngôn ngữ');
 for (const code of ['en','vi'] as const) {
  const button=document.createElement('button'); button.type='button'; button.dataset.language=code; button.textContent=code.toUpperCase();
  button.addEventListener('click',()=>{language=code;try{localStorage.setItem('portfolio-language',code);}catch{}renderLanguage();});
  switcher.append(button);
 }
 controls.prepend(switcher);
}
renderLanguage();
const observerOptions = {
  subtree: true, childList: true, characterData: true,
  attributeFilter: ['aria-label', 'title', 'alt'],
};
const observer = new MutationObserver(records => {
 if(updating)return;
 for(const record of records) {
  if(record.type==='characterData' && record.target.nodeType===Node.TEXT_NODE) {
   const node=record.target as Text;
   const saved=textOriginals.get(node);
   if(saved!==undefined && node.data!==saved && node.data!==translate(saved)) textOriginals.set(node,node.data);
  }
 }
 observer.disconnect();renderLanguage();observer.observe(document.body, observerOptions);
});
observer.observe(document.body, observerOptions);
