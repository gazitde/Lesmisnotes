'use strict';
(() => {
 const KEY='barricade-consent-v1',VERSION=4,DAYS=180;
 const OPTIONAL=['barricade-lang','barricade-listening','barricade-quiz-run','barricade-bookmarks','barricade-last-journey','barricade-last-reading','barricade-completed-chapters-v1','barricade-world-seen','barricade-door','barricade-which','barricade-sewers','barricade-quiz-seen','barricade-which-seen','barricade-sewers-seen','barricade-comfort'];
 const SESSION=['barricade-spoilers','barricade-after-consent','barricade-novel-consent','barricade-quiz-consent'];
 const memory=new Map(),subscribers=[];
 const raw=(key,session=false)=>{try{return (session?sessionStorage:localStorage).getItem(key)}catch{return null}};
 const write=(key,value,session=false)=>{try{(session?sessionStorage:localStorage).setItem(key,value);return true}catch{return false}};
 function readConsent(){try{const c=JSON.parse(raw(KEY)||'null');if(c&&[VERSION,3,2].includes(c.version)&&Number.isFinite(c.savedAt)&&Number.isFinite(c.expiresAt)&&c.savedAt<=Date.now()&&c.expiresAt>Date.now()&&c.expiresAt-c.savedAt===DAYS*86400000&&['functional','analytics','media'].every(k=>typeof c[k]==='boolean'))return c.version!==VERSION?{...c,version:VERSION,analytics:false,analyticsChoiceRequired:c.analytics===true}:c}catch{}return null}
 let consent=readConsent(),timer,optionalErasedAt=Number.isSafeInteger(consent?.optionalErasedAt)?consent.optionalErasedAt:0;
 // The visitor's own marks are remembered on the device from the start. Anyone who turned that off stays off, also after the record expires.
 // Without working browser storage there is nothing to remember with.
 const refused=()=>{let record;try{record=localStorage.getItem(KEY)}catch{return true}try{return JSON.parse(record||'null')?.functional===false}catch{return false}};
 // What holds right now, whether or not the visitor has chosen: so switching memory off always clears it.
 const inForce=()=>consent&&consent.expiresAt>Date.now()?{...consent}:{functional:allowed('functional'),analytics:false,media:false};
 let remembering;
 const allowed=purpose=>consent&&consent.expiresAt>Date.now()?Boolean(consent[purpose]):purpose==='functional'&&!refused();
 function flush(){if(!allowed('functional'))return;for(const [k,value]of memory){let v=value;if(k==='barricade-listening'){try{const prior=JSON.parse(raw(k)||'[]'),next=JSON.parse(value);if(Array.isArray(prior)&&Array.isArray(next))v=JSON.stringify([...new Set([...prior,...next].filter(x=>['stars','prayer','ensemble'].includes(x)))])}catch{}}memory.set(k,v);write(k,v)}}
 function schedule(){if(typeof clearTimeout==='function')clearTimeout(timer);if(consent&&typeof setTimeout==='function')timer=setTimeout(refresh,Math.max(1,Math.min(consent.expiresAt-Date.now(),86400000)))}
 function refresh(){const before={...inForce(),functional:remembering},previous=consent;consent=readConsent();optionalErasedAt=Math.max(optionalErasedAt,Number.isSafeInteger(consent?.optionalErasedAt)?consent.optionalErasedAt:0);if(JSON.stringify(previous)!==JSON.stringify(consent)){if(consent?.functional&&!previous?.functional)flush();for(const notify of subscribers)notify({previous:before,current:inForce()})}remembering=allowed('functional');schedule()}
 window.SitePrivacy={key:KEY,optionalKeys:OPTIONAL.slice(),sessionKeys:SESSION.slice(),days:DAYS,
  choice:()=>consent&&consent.expiresAt>Date.now()?{...consent}:null,allowed,refresh,subscribe:fn=>subscribers.push(fn),
  readFreshOptional(key){if(!OPTIONAL.includes(key)||!allowed('functional'))return {available:false,value:null};try{const value=localStorage.getItem(key);memory.delete(key);return {available:true,value}}catch{return {available:false,value:null}}},
  get(key,session=false){if(session)return SESSION.includes(key)?raw(key,true):null;if(!OPTIONAL.includes(key))return null;if(memory.has(key))return memory.get(key);return allowed('functional')?raw(key):null},
  save(key,value,session=false){if(session){if(SESSION.includes(key))write(key,value,true);return}if(!OPTIONAL.includes(key))return;memory.set(key,String(value));return allowed('functional')?write(key,value):false},
  // Explicit, narrowly scoped deletion must work even when optional remembering is off.
  remove(key,session=false){if(!(session?SESSION:OPTIONAL).includes(key))return false;if(!session)memory.delete(key);try{(session?sessionStorage:localStorage).removeItem(key);return true}catch{if(!session)memory.set(key,'null');return false}},
  choose(values,options={}){const now=Date.now(),previous={...inForce(),functional:remembering},latest=readConsent();optionalErasedAt=Math.max(optionalErasedAt,Number.isSafeInteger(latest?.optionalErasedAt)?latest.optionalErasedAt:0);const next={version:VERSION,savedAt:now,expiresAt:now+DAYS*86400000,functional:values.functional===true,analytics:values.analytics===true,media:values.media===true,...(optionalErasedAt?{optionalErasedAt}:{})};const persisted=write(KEY,JSON.stringify(next));if(options.requirePersistence&&!persisted)return {previous,current:previous,persisted:false};consent=next;if(!previous?.functional&&consent.functional)flush();remembering=consent.functional;schedule();return {previous,current:{...consent},persisted}},
  forgetMemory(){memory.clear()},
  eraseOptional(){const latest=readConsent();optionalErasedAt=Math.max(Date.now(),optionalErasedAt+1,(Number.isSafeInteger(latest?.optionalErasedAt)?latest.optionalErasedAt:0)+1);memory.clear();for(const key of OPTIONAL){try{localStorage.removeItem(key)}catch{}}},
  eraseSessionChoices(){for(const key of SESSION){try{sessionStorage.removeItem(key)}catch{}}}
 };
 window.addEventListener?.('storage',e=>{if(e.key===KEY||e.key===null)refresh()});
 window.addEventListener?.('focus',refresh);
 if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{if(document.visibilityState==='visible')refresh()});
 remembering=allowed('functional');
 schedule();
})();
