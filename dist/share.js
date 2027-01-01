/* One share bar for the whole site. WhatsApp first, then the phone's own share menu, or a copied link on a computer.
   It is a plain link and two buttons: no outside script, no counter, and nothing leaves the page until the visitor presses. */
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const origin=()=>window.SITE_METADATA?.origin||'https://www.lesmisnotes.com';
const WA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6a9.3 9.3 0 0 0-8 14l-1.2 4.6 4.7-1.2A9.3 9.3 0 1 0 12 2.6Z"/><path d="M8.6 7.5c.5-.3 1 0 1.2.5l.5 1.2c.2.5-.5 1-.7 1.4.6 1.5 1.8 2.6 3.3 3.3.5-.2.9-1 1.4-.8l1.4.6c.5.2.8.7.5 1.2-.5 1.1-1.6 1.7-2.8 1.4-3-.7-5.4-3-6.2-6.1-.2-1 .4-2.2 1.4-2.7Z" fill="currentColor" stroke="none"/></svg>';
const MORE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7l4-3.8L16 7M5.5 11.5V20h13v-8.5"/></svg>';
const LINK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3.6-3.6a4 4 0 0 0-5.7-5.7L12.5 5.8M14 10a4 4 0 0 0-5.7 0l-3.6 3.6a4 4 0 0 0 5.7 5.7l1.1-1.1"/></svg>';
const phone=()=>!window.__PRERENDER_STATIC&&typeof navigator!=='undefined'&&!!navigator.share&&!!window.matchMedia?.('(pointer:coarse)').matches;
// path: the address of the very thing being shared. text: one plain line (it may hold line breaks, as the riddle's grid does).
function html({kind,lang='he',path,text,label='',tone=''}){const he=lang==='he',url=origin()+path,t=(a,b)=>he?a:b,native=phone();
 return `<div class="share-bar${tone?' is-'+tone:''}" role="group" aria-label="${esc(label||t('לשתף','Share'))}" data-share-kind="${esc(kind)}" data-share-url="${esc(url)}" data-share-text="${esc(text)}" data-share-lang="${he?'he':'en'}">${label?`<b>${esc(label)}</b>`:''}<a class="share-wa" data-share="whatsapp" href="https://wa.me/?text=${encodeURIComponent(text+'\n'+url)}" target="_blank" rel="noopener noreferrer">${WA}<span>${t('לשלוח בוואטסאפ','Send on WhatsApp')}</span></a><button type="button" class="share-more" data-share="${native?'native':'copy'}">${native?MORE:LINK}<span aria-live="polite">${native?t('עוד דרכים','More ways'):t('להעתיק קישור','Copy link')}</span></button></div>`}
async function click(e){const b=e.target.closest?.('[data-share]');if(!b)return;const bar=b.closest('.share-bar');if(!bar)return;const {shareKind:kind,shareUrl:url,shareText:text,shareLang:l}=bar.dataset,t=(a,c)=>l==='he'?a:c,how=b.dataset.share,done=method=>window.SiteAnalytics?.track?.('share',{content_type:kind,method});
 if(how==='whatsapp'){done('whatsapp');return}
 const say=b.querySelector('span'),was=b.dataset.was??=say.textContent;
 if(how==='native'){try{await navigator.share({text,url});done('native')}catch(x){if(x?.name!=='AbortError'){b.dataset.share='copy';say.textContent=t('להעתיק קישור','Copy link');b.dataset.was=say.textContent}}return}
 try{await navigator.clipboard.writeText(text+'\n'+url);done('clipboard');say.textContent=t('הועתק','Copied');clearTimeout(b._t);b._t=setTimeout(()=>{say.textContent=was},2600)}catch{let f=bar.querySelector('input');if(!f){f=document.createElement('input');f.readOnly=true;f.dir='ltr';f.setAttribute('aria-label',t('הקישור','The link'));bar.append(f)}f.value=url;f.focus();f.select()}}
if(!window.__PRERENDER_STATIC&&typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',click);
window.ShareBar={html};
})();
