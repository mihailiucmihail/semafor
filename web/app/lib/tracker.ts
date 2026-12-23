// The storefront script ("Statistică"): works on any platform, pasted once in the shop's custom code box.
const COD = String.raw`// Cash on delivery (ramburs) hidden for red buyers, without an API key: the buyer's e-mail / phone typed in the checkout
// is checked when typed and again at the order button; the server answers only "hide or not".
var C=E.replace(/\/api\/t$/,'/api/c'),RED=0,pend=null,asked={},by=0;
try{RED=sessionStorage.getItem('_smf_h')==='1'}catch(e){}
var codRe=/ramburs|plat[aă]\s*(la|cu)\s*(livrare|primire|curier)|la\s+livrare|numerar\s+la|cash\s*on\s*delivery|\bcod\b|nachnahme|ut[aá]nv[eé]t|αντικαταβολ|наложен|dob[ií]rk|dobierk|pobrani|pouze[cć]|pouzeće/i,payRe=/pay|plat|metod|method|achit|πληρωμ|плащ|płat|fizet|platb/i;
function txt(r){var t='';try{if(r.id){var l=D.querySelector('label[for="'+(window.CSS&&CSS.escape?CSS.escape(r.id):r.id)+'"]');if(l)t+=' '+l.textContent}var lb=r.closest&&r.closest('label');if(lb)t+=' '+lb.textContent;if(!t.trim()){var p=r.parentElement;for(var i=0;i<3&&p;i++,p=p.parentElement){var x=(p.textContent||'').trim();if(x){t=x.slice(0,200);break}}}}catch(e){}return(t+' '+(r.value||'')).replace(/\s+/g,' ').slice(0,300)}
function isPay(r){var s=(r.name||'')+' '+(r.id||''),p=r;for(var i=0;i<5&&p;i++,p=p.parentElement)s+=' '+(typeof p.className==='string'?p.className:'')+' '+(p.id||'');return payRe.test(s)}
function isCod(r){var t=txt(r);return codRe.test(t)&&(isPay(r)||/plat|pay|livr|deliver|πληρωμ|плащ|płat|fizet|platb|dostav|doruč|παράδοσ/i.test(t))}
function box(r){var c=(r.closest&&r.closest('li,tr,label'))||r.parentElement,p=c;for(var i=0;i<5&&p&&p.parentElement&&p.parentElement!==D.body&&p.parentElement.tagName!=='FORM';i++){var q=p.parentElement;if(q.querySelectorAll('input[type=radio]').length>1)break;p=q;c=p}return c}
function hideCod(){if(!RED)return;var rs=D.querySelectorAll('input[type=radio]'),g={};for(var i=0;i<rs.length;i++){var r=rs[i];if(!r.name)continue;(g[r.name]=g[r.name]||{cod:[],other:[]})[isCod(r)?'cod':'other'].push(r)}
for(var n in g){var x=g[n];if(!x.cod.length||!x.other.length)continue;var was=0;
x.cod.forEach(function(r){if(r.checked){was=1;r.checked=false}r.disabled=true;var b=box(r);if(b&&!b.hasAttribute('data-smf-h')){b.setAttribute('data-smf-h','1');b.style.setProperty('display','none','important')}});
if(was){var o=x.other.filter(function(r){return!r.disabled})[0];if(o){o.click();if(!o.checked){o.checked=true;o.dispatchEvent(new Event('change',{bubbles:true}))}}}}}
function contact(){var c={};try{c=JSON.parse(sessionStorage.getItem('_smf_c')||'{}')}catch(e){}var ins=D.querySelectorAll('input');for(var i=0;i<ins.length;i++){var el=ins[i],n=((el.name||'')+' '+(el.id||'')+' '+(el.type||'')+' '+(el.autocomplete||'')).toLowerCase(),v=(el.value||'').trim();if(!v)continue;if(/mail/.test(n)&&/@/.test(v))c.email=v.slice(0,120);else if(/tel|phone|telefon/.test(n)&&v.replace(/\D/g,'').length>=9)c.phone=v.slice(0,30)}return c}
function smfCheck(){var c=contact();if(!c.email&&!c.phone)return pend;var key=(c.email||'')+'|'+(c.phone||'');if(asked[key])return pend;asked[key]=1;
pend=fetch(C,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({k:K,d:dev,u:L.href.slice(0,500),email:c.email,phone:c.phone,first:c.first,last:c.last,address:c.address,city:c.city})}).then(function(r){return r.json()}).then(function(j){if(j&&j.h){RED=1;try{sessionStorage.setItem('_smf_h','1')}catch(e){}hideCod()}}).catch(function(){});return pend}
function codOn(){return[].some.call(D.querySelectorAll('input[type=radio]:checked'),isCod)}
var buyRe=/trimite|plaseaz|finaliz|comand|place\s*order|confirm|cump[aă]r|send\s*order|ολοκλήρωσ|παραγγελ|поръч|objedn|zamaw|zamów|naru[čc]|megrendel|rendel[eé]s/i;
D.addEventListener('click',function(e){if(by)return;var el=e.target&&e.target.closest&&e.target.closest('button,input[type=submit],a');if(!el||!buyRe.test((el.textContent||'')+' '+(el.value||''))||!codOn())return;
var p=smfCheck();if(RED){e.preventDefault();e.stopImmediatePropagation();hideCod();return}if(!p)return;
e.preventDefault();e.stopImmediatePropagation();var done=0,go=function(){if(done)return;done=1;if(RED){hideCod();return}by=1;try{el.click()}finally{by=0}};p.then(go,go);setTimeout(go,3000)},true);
D.addEventListener('submit',function(e){if(RED&&codOn()){e.preventDefault();e.stopImmediatePropagation();hideCod()}},true);
try{var mo=new MutationObserver(function(){if(RED){clearTimeout(mo.t);mo.t=setTimeout(hideCod,60)}}),st=function(){if(D.body)mo.observe(D.body,{childList:true,subtree:true})};if(D.body)st();else D.addEventListener('DOMContentLoaded',st)}catch(e){}
var init=function(){hideCod();var rs=D.querySelectorAll('input[type=radio]');for(var i=0;i<rs.length;i++)if(isCod(rs[i])){smfCheck();break}};if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();`;

export const trackerJs = (endpoint: string, key: string) => `(function(){
if(window.__smf)return;window.__smf=1;
var E=${JSON.stringify(endpoint)},K=${JSON.stringify(key)},L=location,D=document,T0=Date.now();
function id(n,store){try{var v=store.getItem(n);if(!v){v=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36)).replace(/-/g,'');store.setItem(n,v)}return v}catch(e){return 'x'}}
var dev=id('_smf_dev',localStorage),ses=id('_smf_ses',sessionStorage);
function utm(){var p=new URLSearchParams(L.search),o={};['utm_source','utm_medium','utm_campaign','utm_content','fbclid','gclid'].forEach(function(k){if(p.get(k))o[k]=p.get(k).slice(0,120)});return Object.keys(o).length?o:null}
function send(ev,data){try{var b=JSON.stringify({k:K,d:dev,s:ses,e:ev,u:L.href.slice(0,500),t:D.title.slice(0,200),r:D.referrer.slice(0,300),m:utm(),x:data||null});if(!(navigator.sendBeacon&&navigator.sendBeacon(E,new Blob([b],{type:'text/plain'}))))fetch(E,{method:'POST',body:b,keepalive:true,headers:{'Content-Type':'text/plain'}})}catch(e){}}
function product(){try{var s=D.querySelectorAll('script[type="application/ld+json"]');for(var i=0;i<s.length;i++){var j=JSON.parse(s[i].textContent),a=[].concat(j['@graph']||j);for(var k=0;k<a.length;k++)if(a[k]&&/Product/.test(a[k]['@type'])){var of=[].concat(a[k].offers||{})[0]||{};return{name:String(a[k].name||'').slice(0,150),price:of.price||of.lowPrice||null,cur:of.priceCurrency||null}}}}catch(e){}var og=D.querySelector('meta[property="og:type"]');if(og&&/product/i.test(og.content)){var t=D.querySelector('meta[property="og:title"]');return{name:(t&&t.content||D.title).slice(0,150)}}return null}
var path=L.pathname.toLowerCase();
var kind=/order-received|multumim|thank|success|confirmare|finalizata|comanda-plasata/.test(path)?'order':/checkout|finalizare|comanda|onepage/.test(path)?'checkout':/\\/(cart|cos|cos-de-cumparaturi|basket)(\\/|$)/.test(path)?'cart':'view';
var p=kind==='view'?product():null;
// purchase event of the shop's dataLayer (Gomag Tag Manager app, GA4 / UA ecommerce): order number + buyer data when the shop sends them
var dl=0;function scan(o,c,dep){if(!o||typeof o!=='object'||dep>5)return;for(var k in o){var v=o[k],lk=k.toLowerCase();if(v&&typeof v==='object'){scan(v,c,dep+1);continue}if(v==null||v==='')continue;v=String(v);
if(!c.orderNo&&/^(transaction_?id|order_?id|order_?number|id)$/.test(lk)&&dep<=2&&/\\d/.test(v))c.orderNo=v.slice(0,40);
else if(!c.email&&/e?_?mail/.test(lk)&&/@/.test(v))c.email=v.slice(0,120);else if(!c.phone&&/phone|telefon/.test(lk)&&v.replace(/\\D/g,'').length>=9)c.phone=v.slice(0,30);
else if(!c.first&&/first_?name|prenume/.test(lk))c.first=v.slice(0,60);else if(!c.last&&/last_?name|^nume$|surname/.test(lk))c.last=v.slice(0,60);
else if(!c.address&&/^(street|address|address1|adresa)$/.test(lk))c.address=v.slice(0,150);else if(!c.city&&/^(city|oras|localitate)$/.test(lk))c.city=v.slice(0,60)}}
function purchase(e){try{if(!e||typeof e!=='object')return;var ev=String(e.event||'');var ec=e.ecommerce||{};if(!/purchase|order|conversion|tranzactie/i.test(ev)&&!ec.purchase&&!ec.transaction_id&&!e.transactionId)return;
var c={};try{c=JSON.parse(sessionStorage.getItem('_smf_c')||'{}')}catch(x){}scan(e,c,0);if(!c.orderNo&&e.transactionId)c.orderNo=String(e.transactionId).slice(0,40);
var tv=e.value!=null?e.value:(ec.value!=null?ec.value:(ec.purchase&&ec.purchase.actionField&&ec.purchase.actionField.revenue));if(tv!=null&&!isNaN(parseFloat(tv)))c.total=String(parseFloat(tv));var cu=e.currency||ec.currency||ec.currencyCode;if(cu)c.currency=String(cu).slice(0,5);
var key='_smf_o_'+(c.orderNo||'x');if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1');dl=1;
// the shop may push the buyer (user_data, customer…) as its own entry, before or just after the purchase: wait, then read them all
setTimeout(function(){try{var L=window.dataLayer||[];for(var i=0;i<L.length;i++){var o=L[i];if(o&&typeof o==='object'&&!o.ecommerce)scan(o,c,1)}}catch(x){}send('order',c)},1500)}catch(x){}}
try{var DL=window.dataLayer=window.dataLayer||[];for(var i=0;i<DL.length;i++)purchase(DL[i]);var op=DL.push;DL.push=function(){for(var j=0;j<arguments.length;j++)purchase(arguments[j]);return op.apply(DL,arguments)}}catch(e){}
if(kind==='order'){var once=function(){if(dl)return;var c={};try{c=JSON.parse(sessionStorage.getItem('_smf_c')||'{}')}catch(e){}
var q=new URLSearchParams(L.search),no=q.get('order')||q.get('order_id')||q.get('orderId')||q.get('id')||q.get('comanda')||null;
if(!no){var m=(D.body&&D.body.innerText||'').match(/(?:comand[aă]|order)[^0-9\\n]{0,25}(?:nr\\.?|#|num[aă]r(?:ul)?|no\\.?|number)?\\s*[:#]?\\s*([A-Z]{0,4}-?\\d{3,12})/i);if(m)no=m[1]}
c.orderNo=no?String(no).slice(0,40):null;send('order',c);try{sessionStorage.removeItem('_smf_c')}catch(e){}};
if(D.readyState==='complete')setTimeout(once,800);else addEventListener('load',function(){setTimeout(once,800)})}
else send(p?'product':kind,p);
var cartRe=/add.?to.?cart|adaug[aă].{0,6}(in|în).{0,3}co[sș]|în co[sș]|in co[sș]|cump[aă]r[aă]|buy|add_to_cart|single_add_to_cart|btn-cart|addtocart/i;
D.addEventListener('click',function(e){var el=e.target&&e.target.closest&&e.target.closest('button,a,input[type=submit]');if(!el)return;var s=(el.textContent||'')+' '+(el.className||'')+' '+(el.name||'')+' '+(el.getAttribute('href')||'')+' '+(el.value||'');if(cartRe.test(s))send('add_to_cart',p||product()||{label:(el.textContent||'').trim().slice(0,60)})},true);
if(window.jQuery)try{jQuery(D.body).on('added_to_cart',function(){send('add_to_cart',p||product())})}catch(e){}
var sent={};function keep(o){try{var c=JSON.parse(sessionStorage.getItem('_smf_c')||'{}');for(var k in o)c[k]=o[k];sessionStorage.setItem('_smf_c',JSON.stringify(c))}catch(e){}}
function field(el){var n=((el.name||'')+' '+(el.id||'')+' '+(el.type||'')+' '+(el.autocomplete||'')).toLowerCase(),v=(el.value||'').trim();if(!v)return;
var o=null;if(/mail/.test(n)&&/@/.test(v))o={email:v.slice(0,120)};else if(/tel|phone|telefon/.test(n)&&v.replace(/\\D/g,'').length>=9)o={phone:v.slice(0,30)};
else if(/user|company|firma|card|cupon|coupon|search|cauta/.test(n))o=null;else if(/first|prenume|given/.test(n))o={first:v.slice(0,60)};else if(/last|family|surname|nume/.test(n))o={last:v.slice(0,60)};else if(/name/.test(n))o={name:v.slice(0,80)};
else if(/address|adres|strada|street/.test(n)&&!/mail/.test(n))o={address:v.slice(0,150)};else if(/city|oras|ora[sș]|localitate/.test(n))o={city:v.slice(0,60)};
if(!o)return;keep(o);if(o.email||o.phone)smfCheck();var key=JSON.stringify(o);if(sent[key])return;sent[key]=1;send('contact',o)}
D.addEventListener('change',function(e){var el=e.target;if(el&&el.tagName==='INPUT')field(el)},true);
D.addEventListener('blur',function(e){var el=e.target;if(el&&el.tagName==='INPUT')field(el)},true);
${COD}
var left=0;function leave(){if(left)return;left=1;send('leave',{seconds:Math.round((Date.now()-T0)/1000),scroll:Math.round(100*(scrollY+innerHeight)/Math.max(1,D.documentElement.scrollHeight))})}
addEventListener('pagehide',leave);D.addEventListener('visibilitychange',function(){if(D.visibilityState==='hidden')leave()});
})();`;
