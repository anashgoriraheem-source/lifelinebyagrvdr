import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { GUIDES } from "../src/lib/firstAid.ts";
import { PREPAREDNESS_TOPICS } from "../src/data/preparedness.ts";

/**
 * Generates `public/offline.html`: a self-contained, public, CSP-hashed offline
 * reference page cached by `public/sw.js`.
 *
 * Public content only. It never embeds accounts, server responses, health
 * readings or contacts. Contacts saved on the device are read from
 * `lifeline:settings:v1` in the browser at view time and rendered with
 * `textContent`; they are not part of the cached HTML.
 */
export const OFFLINE_CACHE = "lifeline-public-offline-v2026.12.20";

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const COUNTRIES: Array<{ code: string; dial: string; label: string }> = [
  { code: "IN", dial: "112", label: "India / भारत · 112" },
  { code: "US", dial: "911", label: "United States / संयुक्त राज्य · 911" },
  { code: "GB", dial: "999", label: "United Kingdom / यूनाइटेड किंगडम · 999" },
  { code: "EU", dial: "112", label: "European Union / यूरोपीय संघ · 112" },
  { code: "AU", dial: "000", label: "Australia / ऑस्ट्रेलिया · 000" },
];

const style = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#060606;color:#f2f0e9;font:1rem/1.65 system-ui,sans-serif}main{max-width:55rem;margin:auto;padding:1rem 1rem 4rem;overflow-wrap:anywhere}h1{font-size:2rem;line-height:1.2}h2{font-size:1.2rem;margin-block:1.4rem .6rem}a{color:#ffd9a0}button,select,input{font:inherit;min-height:48px;max-width:100%;padding:.65rem;border:1px solid #777;background:#171717;color:inherit;border-radius:.5rem}button,a,select,summary,input{touch-action:manipulation}summary{cursor:pointer;min-height:48px;padding:.5rem}details,section,.note{border:1px solid #666;padding:1rem;border-radius:.65rem;margin-block:1rem}li{margin-block:.55rem}select,input{width:100%}:focus-visible{outline:3px solid #ffd9a0;outline-offset:4px}.skip{position:absolute;left:-10000px}.skip:focus{left:1rem;background:#060606}label{display:block;margin-block:.7rem}a.call{display:inline-flex;align-items:center;min-height:48px;padding:.6rem 1rem;border:1px solid #ffb020;border-radius:.5rem;font-weight:700}a.call--red{background:#b31212;border-color:#ff2e2e;color:#fff!important;margin-block:.4rem}input[type="search"]{margin-block:.4rem}[hidden]{display:none!important}ol{margin:.4rem 0;padding-inline-start:1.3rem}.tag{display:inline-block;font-size:.78rem;padding:.15rem .5rem;border:1px solid #777;border-radius:.4rem;color:#cfcfcf}.contact-list button{margin:.25rem 0;min-height:44px;padding:.4rem .8rem}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}`;

const script = `const CACHE_NAME='${OFFLINE_CACHE}';
const DIAL={IN:'112',US:'911',GB:'999',EU:'112',AU:'000'};
const copy={
en:{title:'Offline first-aid and preparedness',notice:'Draft English first-aid content, awaiting clinical review. Hindi safety translation and local jurisdiction review are still pending. This page is a reference, not a diagnosis or a promise that help will arrive. Saved as public content only.',urgent:'If someone may be in immediate danger, call local emergency services now and ask a nearby capable person to help. Do not wait for this app. Follow the emergency operator.',india:'India: 112 is the all-in-one emergency number (ERSS). 108 ambulance, 100 police, 101 fire. Calling is the reliable option; if you text 112 and get no reply, call.',country:'Choose your country before calling',call:'Open phone to call ',language:'Language',home:'Return to Lifeline',scope:'Adult lay-rescuer drafts, English only, not paediatric instructions. Ask the emergency operator for guidance in your language.',ready:'Offline public reference saved on this device. Calls need phone service; delivery is not confirmed.',saving:'Trying to save this public page for offline use…',failed:'Offline saving could not be confirmed. Keep another source of first-aid information available.',searchLabel:'Search first aid and preparedness',searchPlaceholder:'e.g. bleeding, choking, heat, flood',searchAll:'Showing all guides. Type to filter.',searchNone:'No guide matched that search.',searchCount:' guides shown out of ',prepTitle:'Preparedness',prepNote:'Practical planning prompts, not operational fire or disaster instructions.',contactsTitle:'Your saved emergency contacts',contactsNote:'Read from this device only and never stored in the offline cache. Numbers are not verified by Lifeline.',contactsEmpty:'No contacts are saved on this device. Add them in Contacts while online.',callContact:'Call ',offlineOnly:'Online only: AI answers, account sync, live maps and automatic contact alerts need a connection. Offline you can still read these guides, call your local emergency number and use contacts saved on this device.',saveSection:'Saved offline status',searchTitle:'Offline search'},
hi:{title:'ऑफलाइन प्राथमिक चिकित्सा और तैयारी',notice:'अंग्रेज़ी प्राथमिक चिकित्सा सामग्री का मसौदा है, चिकित्सा समीक्षा बाकी है। हिन्दी सुरक्षा अनुवाद और स्थानीय क्षेत्राधिकार समीक्षा अभी बाकी है। यह पेज केवल संदर्भ है, निदान नहीं और मदद पहुँचने की गारंटी नहीं। केवल सार्वजनिक सामग्री सहेजी गई है।',urgent:'जान को तुरंत खतरा हो सकता है तो स्थानीय आपातकालीन सेवाओं को अभी कॉल करें और पास के सक्षम व्यक्ति से मदद माँगें। ऐप का इंतज़ार न करें। ऑपरेटर के निर्देश मानें।',india:'भारत: 112 सभी आपात सेवाओं का नंबर है (ERSS)। 108 एम्बुलेंस, 100 पुलिस, 101 फायर। कॉल करना भरोसेमंद विकल्प है; 112 पर मैसेज का जवाब न मिले तो कॉल करें।',country:'कॉल से पहले अपना देश चुनें',call:'कॉल के लिए फोन खोलें: ',language:'भाषा',home:'लाइफलाइन पर वापस जाएँ',scope:'वयस्कों के लिए केवल अंग्रेज़ी मसौदे, बच्चों के लिए नहीं। अपनी भाषा में निर्देश के लिए आपातकालीन ऑपरेटर से बात करें।',ready:'ऑफलाइन सार्वजनिक संदर्भ इस डिवाइस में सहेजा गया है। कॉल के लिए फोन सेवा चाहिए; पहुँचने की पुष्टि नहीं है।',saving:'सार्वजनिक पेज को ऑफलाइन सहेजने की कोशिश हो रही है…',failed:'ऑफलाइन सहेजने की पुष्टि नहीं हुई। प्राथमिक चिकित्सा का दूसरा साधन भी रखें।',searchLabel:'प्राथमिक चिकित्सा और तैयारी खोजें',searchPlaceholder:'जैसे bleeding, choking, heat, flood',searchAll:'सभी निर्देश दिख रहे हैं। छानने के लिए लिखें।',searchNone:'इस खोज से कोई निर्देश नहीं मिला।',searchCount:' में से दिख रहे निर्देश: ',prepTitle:'तैयारी',prepNote:'व्यावहारिक योजना के बिंदु, आग या आपदा के लिए परिचालन निर्देश नहीं।',contactsTitle:'आपके सहेजे गए आपात संपर्क',contactsNote:'केवल इस डिवाइस से पढ़े जाते हैं और ऑफलाइन कैश में कभी नहीं रखे जाते। लाइफलाइन नंबरों की पुष्टि नहीं करता।',contactsEmpty:'इस डिवाइस में कोई संपर्क सहेजा नहीं है। ऑनलाइन रहते हुए संपर्क पेज पर जोड़ें।',callContact:'कॉल करें: ',offlineOnly:'केवल ऑनलाइन: AI उत्तर, अकाउंट सिंक, लाइव नक्शा और स्वतः संपर्क अलर्ट के लिए इंटरनेट चाहिए। ऑफलाइन आप ये निर्देश पढ़ सकते हैं, स्थानीय आपात नंबर पर कॉल कर सकते हैं और इस डिवाइस के संपर्क देख सकते हैं।',saveSection:'ऑफलाइन सहेजने की स्थिति',searchTitle:'ऑफलाइन खोज'}
};
let lang='en',saved=false,failed=false;
try{
 const raw=localStorage.getItem('lifeline:settings:v1');
 const stored=raw?JSON.parse(raw):null;
 if(stored&&(stored.language==='hi'||stored.language==='en'))lang=stored.language;
 else lang=localStorage.getItem('lifeline:locale')==='hi'?'hi':'en';
}catch{try{lang=localStorage.getItem('lifeline:locale')==='hi'?'hi':'en'}catch{}}
const picker=document.querySelector('#language');
const country=document.querySelector('#country');
const call=document.querySelector('#call');
const search=document.querySelector('#offline-search');
const searchState=document.querySelector('#search-state');
const entries=Array.from(document.querySelectorAll('[data-search]'));
function applySearch(){
 const q=(search.value||'').toLowerCase().replace(/[^\\p{L}\\p{N}\\s]/gu,' ').replace(/\\s+/g,' ').trim();
 const terms=q.split(' ').filter(Boolean);
 let shown=0;
 entries.forEach(function(el){
  const text=(el.getAttribute('data-search')||'').toLowerCase();
  const match=terms.every(function(t){return text.indexOf(t)!==-1});
  el.hidden=!match;
  if(match)shown+=1;
 });
 if(!terms.length){searchState.textContent=copy[lang].searchAll;return}
 searchState.textContent=shown?shown+copy[lang].searchCount+entries.length:copy[lang].searchNone;
}
function render(){
 document.documentElement.lang=lang==='hi'?'hi-IN':'en-IN';
 picker.value=lang;
 document.querySelectorAll('[data-text]').forEach(function(e){e.textContent=copy[lang][e.dataset.text]});
 search.placeholder=copy[lang].searchPlaceholder;
 const dial=country.value?DIAL[country.value]:'';
 call.hidden=!dial;
 if(dial){call.textContent=copy[lang].call+dial;call.href='tel:'+dial}
 document.querySelector('#save-state').textContent=copy[lang][saved?'ready':failed?'failed':'saving'];
 applySearch();
}
function digitsOnly(value){return String(value||'').replace(/[^\\d+]/g,'')}
function loadLocalContacts(){
 const list=document.querySelector('#local-contacts-list');
 const empty=document.querySelector('#local-contacts-empty');
 list.textContent='';
 empty.hidden=true;
 let contacts=[];
 try{
  const raw=localStorage.getItem('lifeline:settings:v1');
  if(raw){const parsed=JSON.parse(raw);if(parsed&&Array.isArray(parsed.contacts))contacts=parsed.contacts.filter(function(c){return c&&typeof c.name==='string'&&typeof c.phone==='string'})}
 }catch{contacts=[]}
 if(!contacts.length){empty.hidden=false;return}
 contacts.slice(0,20).forEach(function(c){
  const li=document.createElement('li');
  const name=document.createElement('span');
  name.textContent=c.name.slice(0,80)+' · ';
  const link=document.createElement('a');
  const dial=digitsOnly(c.phone);
  link.textContent=copy[lang].callContact+c.phone.slice(0,40);
  if(dial)link.href='tel:'+dial;
  li.appendChild(name);li.appendChild(link);list.appendChild(li);
 });
}
picker.addEventListener('change',function(){
 lang=picker.value;
 try{localStorage.setItem('lifeline:locale',lang)}catch{}
 try{
  const raw=localStorage.getItem('lifeline:settings:v1');
  const stored=raw?JSON.parse(raw):null;
  if(stored&&typeof stored==='object'&&!Array.isArray(stored)){stored.language=lang;stored.languageChosen=true;localStorage.setItem('lifeline:settings:v1',JSON.stringify(stored))}
 }catch{}
 loadLocalContacts();render();
});
country.addEventListener('change',render);
search.addEventListener('input',applySearch);
render();
loadLocalContacts();
(async function(){
 try{
  if(!('serviceWorker' in navigator))throw Error();
  await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;
  const c=await caches.open(CACHE_NAME);
  saved=!!(await c.match('/offline.html'));
  if(!saved)throw Error();
 }catch{failed=true}
 render();
})();`;

const hash = (s: string) => `'sha256-${createHash("sha256").update(s).digest("base64")}'`;

const searchText = (parts: string[]) => escape(parts.join(" ").toLowerCase());

const guides = GUIDES.map((g) => {
  const body = [
    g.title,
    g.intro,
    ...g.keywords,
    ...g.steps,
    ...(g.avoid ?? []),
  ];
  return `<details lang="en-IN" data-search="${searchText(body)}"><summary>${escape(g.title)}</summary><p>${escape(g.intro)}</p>${g.call === "always" ? `<p class="note"><strong>Call emergency services first.</strong> Follow the emergency operator&rsquo;s instructions.</p>` : ""}<ol>${g.steps.map((s) => `<li>${escape(s)}</li>`).join("")}</ol>${(g.avoid ?? []).map((s) => `<p>${escape(s)}</p>`).join("")}<p><span class="tag">Draft v2026.11-rc1 · Adult scope · English only · Clinical reviewer: none · Review date: none</span></p></details>`;
}).join("");

const preparedness = PREPAREDNESS_TOPICS.map((topic) => {
  const body = [topic.title, topic.summary, ...topic.checklist];
  return `<details lang="en-IN" data-search="${searchText(body)}"><summary>${escape(topic.title)}</summary><p>${escape(topic.summary)}</p><ul>${topic.checklist.map((item) => `<li>${escape(item)}</li>`).join("")}</ul></details>`;
}).join("");

const countryOptions = COUNTRIES.map(
  (country) => `<option value="${country.code}">${escape(country.label)}</option>`,
).join("");

const html = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${hash(script)}; style-src ${hash(style)}; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'"><meta name="theme-color" content="#060606"><title>Lifeline offline first aid</title><style>${style}</style></head><body><a class="skip" href="#main-content">Skip to content / मुख्य सामग्री पर जाएँ</a><main id="main-content" tabindex="-1"><label for="language" data-text="language">Language</label><select id="language"><option value="en">English</option><option value="hi">हिन्दी</option></select><h1 data-text="title">Offline first-aid and preparedness</h1><p class="note" data-text="notice"></p><section><p data-text="urgent"></p><a class="call call--red" href="tel:112">India / भारत · 112</a><p data-text="india"></p><label for="country" data-text="country"></label><select id="country"><option value="">—</option>${countryOptions}</select><p><a hidden class="call" id="call"></a></p></section><section><h2 data-text="searchTitle">Offline search</h2><label for="offline-search" data-text="searchLabel">Search first aid and preparedness</label><input id="offline-search" type="search" autocomplete="off" placeholder="e.g. bleeding, choking, heat, flood"><p id="search-state" role="status" aria-live="polite"></p></section><section><h2 data-text="contactsTitle">Your saved emergency contacts</h2><p data-text="contactsNote"></p><ul class="contact-list" id="local-contacts-list"></ul><p id="local-contacts-empty" class="note" data-text="contactsEmpty"></p></section><p class="note" data-text="offlineOnly"></p><h2 data-text="prepTitle">Preparedness</h2><p data-text="prepNote"></p>${preparedness}<h2>First aid guides</h2><p data-text="scope"></p>${guides}<section><h2 data-text="saveSection">Saved offline status</h2><p id="save-state" role="status" aria-live="polite"></p></section><section lang="en-IN"><h2>Source and review register</h2><p>Sources are background references, not evidence of approval of this adaptation.</p><a href="https://www.globalfirstaidcentre.org/international-first-aid-resuscitation-and-education-guidelines/">IFRC first-aid guidelines (Global)</a><br><a href="https://www.indianredcross.org/">Indian Red Cross (India)</a><br><a href="https://www.nhs.uk/conditions/">NHS (United Kingdom)</a><br><a href="https://112.gov.in/">ERSS 112 (India)</a></section><a data-text="home" href="/">Return to Lifeline</a></main><script>${script}</script></body></html>`;

writeFileSync(new URL("../public/offline.html", import.meta.url), html);
console.log(
  `Generated public offline reference: ${GUIDES.length} English draft guides, ${PREPAREDNESS_TOPICS.length} preparedness topics; no private data; cache ${OFFLINE_CACHE}`,
);
