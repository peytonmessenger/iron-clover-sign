// The customer's quote page. It knows one thing: the code in its own link. The server answers with that one quote, or nothing.
// It draws the quote with quotepage.js, the same page the app shows Sales before it goes out.
(()=>{const A=document.getElementById('app'),raw=location.hash.slice(1),code=(raw.match(/^[0-9a-f]{64}/)||[''])[0],S=window.SIGN||{},st={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
if(/\.ours$/.test(raw)){st.set('hm-ours','1');history.replaceState(null,'','#'+code)}   // opened from our own app: this device never counts
const rpc=async(fn,b)=>{const r=await fetch(S.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'content-type':'application/json',apikey:S.key,authorization:'Bearer '+S.key},body:JSON.stringify(b),referrerPolicy:'no-referrer',cache:'no-store',keepalive:fn==='quote_seen'});if(!r.ok)throw new Error(r.status);return r.status===204?null:r.json()};
const say=(h,t,again)=>{A.innerHTML='<div class="p"><h1></h1><p></p></div>';A.querySelector('h1').textContent=h;A.querySelector('p').textContent=t;if(again){const b=document.createElement('button');b.textContent='Try again';b.onclick=load;A.firstChild.append(b)}};
let vis=st.get('hm-visit');if(!/^[0-9a-f]{32}$/.test(vis||'')){vis=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');st.set('hm-visit',vis)}
// A look counts once a person touches, scrolls or types, or has had the page in front of them for 15 seconds. Mail programs that only fetch the link do neither.
let shown=false,sent=0,human=false,front=0;
const seen=()=>{if(!shown||document.visibilityState!=='visible'||Date.now()-sent<30*6e4||!(human||front>=15))return;sent=Date.now();rpc('quote_seen',{p_code:code,p_visitor:vis,p_ours:st.get('hm-ours')==='1'}).catch(()=>{sent=0})};
for(const e of['pointerdown','touchstart','wheel','keydown','scroll'])addEventListener(e,x=>{if(x.isTrusted){human=true;seen()}},{passive:true,capture:true});
setInterval(()=>{if(shown&&document.visibilityState==='visible'){front++;seen()}},1000);
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){human=false;front=0;if(shown)load(true)}});   // a tab left open shows the newest version when they come back
async function load(quiet){let r;try{r=code?await rpc('quote_open',{p_code:code}):{state:'gone'}}catch(e){if(quiet!==true)say('We can’t open your quote right now','Check your internet connection and try again, or call us at 918-236-4843.',1);return}
 if(r.state!=='open'){shown=false;return say('This link doesn’t work any more','Call Hillary Machinery at 918-236-4843 or email sales@hillaryllc.com and we’ll send you a new one.')}
 const y=scrollY;A.innerHTML='<style>'+HMQPAGE.css+'</style>'+HMQPAGE.html(r.doc)+'<div class="row no"><small>Hillary Machinery can see when this page is opened.</small><button type="button" class="b" id="pr">Print or save</button></div>';document.getElementById('pr').onclick=()=>print();if(quiet===true)scrollTo(0,y);shown=true}
load()})();
