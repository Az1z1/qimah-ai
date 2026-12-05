import { renderAccess } from "./access.js?v=studio-4";
import { render as renderFactory, connect as connectFactory } from "./factory.js?v=public-1";

const $=s=>document.querySelector(s), main=$("#main"), nav=$("#nav");
const hosted=document.documentElement.dataset.qimahMode==="public";
const keys=["overview","factory","sources","lab","economics","report","settings"];
const met=["internet_users_pct","fixed_broadband_per_100","mobile_subscriptions_per_100"];
let lang=localStorage.getItem("qimah-lang")==="en"?"en":"ar", current, result=null, national=null, info={}, catalogue=[], period="all", metric=0, eco=null, model=null, reference=null, assumptions={}, waiting=false, startError="";
const names={ar:["اكتشف فرصة","المرصد الوطني","مكتبة البيانات","مختبر الفرص","الجدوى","موجز الأدلة","الإعدادات"],en:["Discover","Benchmark","Sources","Opportunity lab","Economics","Evidence","Settings"]};
const l=(a,b)=>lang==="ar"?a:b, esc=v=>String(v??"").replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const labels=()=>[l("مستخدمو الإنترنت","Internet users"),l("اشتراكات النطاق الثابت","Fixed broadband subscriptions"),l("اشتراكات الجوال","Mobile subscriptions")];
const number=(v,d=2)=>v==null?"—":new Intl.NumberFormat("en",{maximumFractionDigits:d}).format(v);
const sar=x=>x==null?"—":number(x,0)+" SAR";
const safe=x=>{try{const u=new URL(x);return u.protocol==="https:"&&!u.username&&!u.password?esc(u.href):""}catch{return""}};
const busy=()=>l("جاري العمل…","Working…");
const active=()=>result?.variants?.[lang]||result;
function speak(msg){$("#announce").textContent=msg}
function notice(msg,bad=false){const n=$("#notice");if(n){n.classList.toggle("error",bad);n.textContent=msg}speak(msg)}
async function api(path,body){const r=await fetch("/api/"+path,body===undefined?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error||l("تعذّر تنفيذ الطلب","Request failed"));return d}
function region(body){return `<section class="workspace"><div class="wrap">${body}<div id="notice" class="notice" role="status"></div></div></section>`}
function head(k,a,b){return `<div class="pagehead"><span class="eyebrow">${k}</span><h1>${a}</h1><p>${b}</p></div>`}
function link(path,text,kind="ghost"){return `<a class="${kind}" href="#${path}">${text}<span aria-hidden="true">${l("←","→")}</span></a>`}
function source(s){let url=safe(s.url||s.source_url), date=s.updated||s.provider_updated_at;return `<li>${url?`<a href="${url}" target="_blank" rel="noreferrer noopener">${esc(s.name)} ↗</a>`:`<strong>${esc(s.name)}</strong>`}<small>${esc([s.publisher,s.license,date&&l("تحديث: ","Updated: ")+date].filter(Boolean).join(" · "))}</small></li>`}
function chart(rows,k=0,hero=false){
 if(!rows.length)return "";
 const X=600,H=hero?161:228,x=i=>42+i*542/Math.max(rows.length-1,1), max=k===0?100:Math.ceil(Math.max(...rows.map(r=>r[met[k]]))/50)*50||50,y=v=>13+(H-39)*(1-v/max);
 const p=rows.map((r,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(r[met[k]]).toFixed(1)).join(" "), bottom=H-26,id=hero?"areaHome":"areaReport";
 return `<svg class="chart" viewBox="0 0 ${X} ${H}" role="img" aria-label="${esc(labels()[k])} / ${rows[0].year}–${rows.at(-1).year}"><defs><linearGradient id="${id}" x1="0" x2="0" y2="100%"><stop stop-color="#756bff" stop-opacity=".31"/><stop offset="100%" stop-color="#756bff" stop-opacity=".02"/></linearGradient></defs><g font-family="Segoe UI, sans-serif" fill="#445777" font-size="12">${[0,.25,.5,.75,1].map(f=>`<line x1="42" x2="584" y1="${y(max*f)}" y2="${y(max*f)}" stroke="#dce3f5"/><text text-anchor="end" x="36" y="${y(max*f)+4}">${number(max*f,1)}${k?"":"%"}</text>`).join("")}<text x="42" y="${H-6}">${rows[0].year}</text><text x="584" y="${H-6}" text-anchor="end">${rows.at(-1).year}</text></g><path d="${p} L ${x(rows.length-1)} ${bottom} L 42 ${bottom} Z" fill="url(#${id})"/><path d="${p}" stroke="#4b43d7" stroke-width="3.6" stroke-linejoin="round" fill="none"/>${rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r[met[k]])}" r="${i===rows.length-1?5:3}" fill="#4b43d7" stroke="#fff"><title>${r.year} · ${number(r[met[k]])}${k?"":"%"}</title></circle>`).join("")}</svg>`
}
function gridTable(labels,rows){return `<div class="tablebox"><table><thead><tr>${labels.map(h=>`<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((v,i)=>i===0?`<th scope="row">${esc(v)}</th>`:`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
function field(text,control){return `<label class="field"><span>${text}</span>${control}</label>`}
function confirm(text=l("أوافق على هذا الطلب","I approve this request")){return `<label class="choice detail-line"><input name="consent" type="checkbox" required>${text}</label>`}
function button(text,cls="primary"){return `<div class="actions"><button class="${cls}">${text}</button></div>`}
const accessState={active:false,walk:900};
function overview(){return renderAccess({l,link,state:accessState});}

function sourcesView(){
 return region(head("01 / SOURCES",l("ابدأ من المصدر","Start with the source"),hosted?l("بيانات سعودية منشورة وأمثلة تعليمية منفصلة.","Published Saudi data and separate teaching examples."):l("بيانات سعودية موثقة، مثال تعليمي، أو بياناتك أنت.","Published Saudi data, a teaching example, or your own data."))+`
 <div class="grid two"><article class="block"><div class="card-top">ITU / WORLD BANK</div><h2>${l("المؤشرات السعودية","Saudi indicators")}</h2><p class="muted">${l("ثلاثة مؤشرات اتصال وطنية من 2015 إلى 2024.","Three national connectivity indicators, 2015 to 2024.")}</p><ul class="source-list">${catalogue.map(source).join("")}</ul><div class="actions"><button class="primary" data-source="public">${l("حلّل البيانات المنشورة","Analyze published data")}</button></div></article>
 <article class="block"><div class="card-top">SYNTHETIC / SEPARATE</div><h2>${l("مثال تعليمي","Synthetic example")}</h2><p class="muted">${l("مقارنة إقليمية مصطنعة للتجربة، وليست أرقامًا رسمية.","A synthetic regional comparison; not official statistics.")}</p><div class="actions"><button class="ghost" data-source="demo">${l("جرّب المثال","Run example")}</button></div></article></div>
 ${hosted?`<p class="note section-gap">${l("رفع الملفات وجلب الروابط متاحان فقط في النسخة المحلية.","Uploads and URL fetching are available in the local version only.")}</p>`:`<div class="grid two section-gap"><form id="upload-form" class="block"><h2>${l("ارفع جدولك","Upload your table")}</h2>${field(l("CSV أو XLSX أو JSON، بحد أقصى 5 MB","CSV, XLSX or JSON, max 5 MB"),'<input type="file" name="dataset" accept=".csv,.xlsx,.json" required>')}${button(l("تحليل محلي","Analyze locally"))}</form><form id="url-form" class="block"><h2>${l("رابط جدول عام","Public dataset link")}</h2>${field(l("رابط HTTPS مباشر","Direct HTTPS URL"),'<input type="url" name="url" required>')}${confirm(l("اجلب الملف العام وحلّله على هذا الجهاز","Fetch this public file and analyze it locally"))}${button(l("جلب وتحليل","Fetch and analyze"),"ghost")}</form></div>
 <form id="ref-form" class="block section-gap"><h2>${l("معاينة مصدر ويب","Preview a web source")}</h2><p class="muted">${l("معاينة نص صفحة عامة واحدة، بدون إرسال ملفاتك أو تمرير النص للنموذج.","Preview the text of one public page; no files or output are sent to an AI model.")}</p>
 <div class="formgrid detail-line">${field(l("القارئ","Reader"),`<select name="engine"><option value="local">Crawl4AI (${l("محلي","local")})</option><option value="firecrawl">Firecrawl</option></select>`)}${field(l("رابط الصفحة","Page URL"),'<input type="url" name="url" required>')}</div><p class="note">${l("الخيار المحلي يجلب الصفحة مباشرةً؛ Firecrawl يستلم رابطها فقط وقد يستخدم رصيدًا.","Local mode fetches directly. Firecrawl receives only the URL and may use credit.")}</p>${confirm()}${button(l("قراءة الصفحة","Read page"),"ghost")}${reference?`<p class="note">${esc(reference.engine)} / ${esc(reference.url)}</p><pre class="reference" dir="auto">${esc(reference.text)}</pre>`:""}</form>`}`)
}
function reportView(){
 const b=active()?.brief,r=result?.result;
 if(!b)return region(head("02 / BRIEF",l("موجز القرار","Decision brief"),esc(startError||l("لم تحلّل بيانات المرصد بعد. حمّل المؤشرات المنشورة لعرض المصادر والنتائج.","No national analysis yet. Load the published indicators to review the sources and results.")))+`<button class="primary" data-source="public">${l("تحميل البيانات المنشورة","Load published data")}</button>`);
 const publicRows=b.trend||[], p=period==="five"?publicRows.slice(-5):publicRows;
 const publicPart=publicRows.length?`<div class="grid three section-gap">${b.metrics.map((v,i)=>`<article class="block metric"><div class="card-top">0${i+1} / ITU-WDI</div><h3>${labels()[i]}</h3><bdi class="figure">${esc(v.value)}</bdi><p class="muted">${i?l("لكل ١٠٠ شخص","per 100 people"):l("من السكان","of population")}</p></article>`).join("")}</div><article class="block section-gap"><h2>${l("اتجاه الاتصال الرقمي","Digital connectivity trend")}</h2><div class="control-row">${field(l("المؤشر","Indicator"),`<select id="metric">${labels().map((n,i)=>`<option value="${i}" ${metric===i?"selected":""}>${n}</option>`).join("")}</select>`)}${field(l("الفترة","Time range"),`<select id="period"><option value="all" ${period==="all"?"selected":""}>${l("كل السنوات","All years")}</option><option value="five" ${period==="five"?"selected":""}>${l("أحدث ٥ سنوات","Last 5 years")}</option></select>`)}</div><div id="report-data">${reportData(p)}</div></article>`:`<article class="block section-gap"><h2>${l("جودة البيانات","Data quality")}</h2>${gridTable([l("المصدر","Source"),l("صفوف","Rows"),l("ناقص","Missing")],(r.profiles||[]).map(x=>[x.name,x.rows,x.missing_percent+"%"]))}</article>`;
 return region(head("02 / BRIEF",l("موجز القرار","Decision brief"),l("ما تثبته الأرقام، وما يظل بحاجة إلى التحقق.","What the data supports and what still needs validation."))+`<article class="block feature"><div class="action-row"><div><span class="pill">${esc(b.source_kind)}</span> <bdi>${esc(b.coverage)}</bdi></div><button id="download" class="ghost">${l("تنزيل تقرير HTML","Download HTML brief")} ↓</button></div><h2 class="detail-line">${esc(b.headline)}</h2><p>${esc(b.action)}</p></article>${publicPart}
 <div class="grid two section-gap"><article class="block"><h2>${esc(b.source_label)}</h2><ul class="source-list">${b.sources.map(source).join("")}</ul></article><article class="block"><h2>${esc(b.limitations_label)}</h2><ul>${b.limitations.map(v=>`<li>${esc(v)}</li>`).join("")}</ul><details><summary>${l("مراجعة الحوكمة","Governance review")}</summary><ul>${(r.findings||[]).map(x=>`<li>${esc(x.dataset)} · ${esc(x.status)}</li>`).join("")}</ul></details><div class="actions">${link("lab",l("انتقل للفرص","Explore opportunities"))}</div></article></div>`)
}
function reportData(p){return chart(p,metric)+`<details><summary>${l("القيم السنوية","Annual values")}</summary>${gridTable([l("السنة","Year"),...labels()],p.map(row=>[row.year,number(row[met[0]])+"%",number(row[met[1]]),number(row[met[2]])]))}</details>`}
function labView(){
 const r=result?.result, items=r?.opportunities||[];
 const names={"Dataset readiness and decision-support review":"مراجعة جاهزية البيانات","Digital service channel readiness assessment":"تقييم جاهزية القناة الرقمية","Regional service coverage review":"مراجعة التغطية الإقليمية"};
 return region(head("03 / OPPORTUNITIES",l("فرص قابلة للاختبار","Hypotheses to test"),l("فرضيات لا تثبت الطلب أو الاستعداد للاستثمار.","Hypotheses, not evidence of demand or investment approval."))+`<div class="grid two">${items.length?items.map((o,i)=>`<article class="block"><div class="card-top">OPPORTUNITY / 0${i+1}</div><h2>${esc(l(names[o.name]||o.name,o.name))}</h2><span class="pill">${l("أدلة إضافية مطلوبة","Additional evidence required")}</span><p class="detail-line muted">${esc(l(o.name.includes("Digital")?"اختبر قناة رقمية مع مستخدمين في مناطق مختلفة.":"تحقق من التغطية والترخيص قبل اعتماد الفرصة.",o.why))}</p><details><summary>${l("بيانات داعمة","Supporting datasets")}</summary><ul>${o.datasets.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details></article>`).join(""):link("sources",l("اختر بيانات","Choose data"))}</div>
 ${r?.regional_comparison?.length?`<article class="block section-gap"><h2>${l("تغطية الخدمات الإقليمية","Regional service coverage")}</h2>${gridTable([l("المنطقة","Region"),l("السنة","Year"),l("مراكز لكل ١٠٠ ألف","Centres per 100,000")],r.regional_comparison.map(x=>[x.region,x.year,x.centers_per_100k]))}</article>`:""}
 ${!hosted&&result?.source==="public"?`<form id="review-form" class="block section-gap"><h2>${l("راجع المؤشرات بالنموذج","Review indicators with a model")}</h2><p class="muted">${l("يُرسل المؤشرات الوطنية المنشورة فقط للمزوّد المضبوط، وليس ملفاتك.","Sends only the bundled published indicators to the configured provider, never your files.")}</p>${confirm()}${button(l("اطلب مراجعة","Request review"),"ghost")}${model?`<p class="note">${esc(model.provider+" / "+model.model)}</p><div class="grid three detail-line">${["observations","candidate_services","evidence_gaps"].map((k,i)=>`<div><h3>${[l("ملاحظات","Observations"),l("أفكار","Ideas"),l("فجوات الأدلة","Evidence gaps")][i]}</h3><ul>${model.review[k].map(v=>`<li>${esc(v)}</li>`).join("")}</ul></div>`).join("")}</div>`:""}</form>`:""}
 <div class="actions">${link("economics",l("اختبر الجدوى","Test the economics"))}</div>`)
}
const defs=[["customers","العملاء المحتملون","Potential customers",100],["price","السعر الشهري بالريال","Monthly price in SAR",500],["adoption","التبنّي (%)","Adoption (%)",20],["development_cost","تكلفة التطوير","Development cost",100000],["monthly_cost","التشغيل الشهري","Monthly cost",10000],["monthly_savings","الوفر الشهري","Monthly savings",0],["months","فترة التقييم (شهور)","Evaluation months",12]];
function economicsView(){const b=eco?.base;return region(head("04 / ECONOMICS",l("اختبر الأثر قبل الاستثمار","Test the economics before investing"),l("سيناريو توضيحي، وليس توقعًا ماليًا.","An illustrative scenario, not a financial forecast."))+`<div class="route-grid"><form id="eco-form" class="block"><h2>${l("الافتراضات","Assumptions")}</h2><div class="formgrid">${defs.map(([k,a,e,v])=>field(l(a,e),`<input type="number" name="${k}" value="${esc(assumptions[k]??v)}" min="${k==="months"?1:0}" step="any" required>`)).join("")}</div>${button(l("احسب السيناريو","Calculate scenario"))}</form><article class="block"><h2>${l("نتيجة السيناريو","Scenario outcome")}</h2>${b?`<div class="grid two"><div><small>${l("الصافي الشهري","Monthly net")}</small><div class="figure"><bdi>${sar(b.monthly_net_benefit)}</bdi></div></div><div><small>${l("ربح الفترة","Period profit")}</small><div class="figure"><bdi>${sar(b.profit)}</bdi></div></div></div><p class="detail-line">${l("التعادل","Break-even")}: <bdi>${number(b.break_even_month,1)}</bdi> ${l("شهر","months")}</p>${Object.entries(eco.scenarios).map(([k,v],i)=>`<div class="detail-line"><p>${[l("متحفّظ","Conservative"),l("أساسي","Base"),l("متفائل","Optimistic")][i]} · <bdi>${sar(v)}</bdi></p><div class="scenario-bar ${v<0?"negative":""}"><i data-width="${Math.abs(v)/Math.max(1,...Object.values(eco.scenarios).map(Math.abs))*100}%"></i></div></div>`).join("")}`:`<p class="muted">${l("احسب السيناريو لعرض الإيرادات والتكاليف والتعادل.","Calculate to see the net result and break-even.")}</p>`}</article></div>`)}
function settingsView(){if(hosted)return region(head("05 / PUBLIC MODE",l("حدود النسخة العامة","Public mode"),l("المؤشرات المنشورة والأمثلة فقط. لا رفع ملفات أو جلب روابط أو مزودي نماذج.","Published indicators and built-in examples only. No file uploads, URL fetching or model providers."))+`<p><a href="https://github.com/Az1z1/qimah-ai" rel="noopener noreferrer">${l("افتح مشروع GitHub لتشغيل النسخة المحلية","Open the GitHub project to run locally")}</a></p>`);return region(head("05 / SETTINGS",l("الإعدادات","Settings"),l("المفاتيح على الخادم المحلي ولا تُعرض في المتصفح.","Credentials remain on the local server and are never displayed."))+`<div class="grid three">${[[l("مزود النموذج","Model provider"),info.modelReady,[info.provider,info.model].filter(Boolean).join(" / ")],["Firecrawl",info.firecrawl,l("قارئ صفحات عبر الخدمة","Hosted page reader")],["Crawl4AI",info.crawl4ai,l("استخراج محلي دون مفتاح","Local extraction, no API key")]].map(([n,b,d])=>`<article class="block"><h2>${esc(n)}</h2><p>${esc(d)}</p><span class="pill detail-line">${b?l("جاهز","Ready"):l("غير مضبوط","Not configured")}</span></article>`).join("")}</div><div class="actions">${link("sources",l("انتقل لمستكشف المصادر","Open source explorer"))}</div>`)}

const factoryState={signals:[],fields:null,result:null};
const factoryContext=()=>({l,esc,head,region,hosted,field,button,gridTable,api,notice,form,state:factoryState});
const views={overview,factory:()=>renderFactory(factoryContext()),sources:sourcesView,report:reportView,lab:labView,economics:economicsView,settings:settingsView};
function paint(){
 const raw=location.hash.slice(1);
 current=keys.includes(raw)?raw:"overview";
 document.documentElement.lang=lang;document.documentElement.dir=l("rtl","ltr");
 document.title=l("قيمة | QIMAH","QIMAH | Data workspace");
 const brand=document.querySelector(".brand strong");brand.textContent=l("قيمة","QIMAH");
 $(".skip").textContent=l("تجاوز إلى المحتوى","Skip to content");
 $("[data-t=footer]").textContent=l("مشروع تعليمي مستقل. لا يمثل منتجًا رسميًا أو اعتمادًا من سدايا.","Independent educational project. Not an official SDAIA product or endorsement.");
 $("#lang").textContent=l("EN","العربية");$("#lang").setAttribute("aria-label",l("Switch to English","التبديل إلى العربية"));
 nav.setAttribute("aria-label",l("التنقل الرئيسي","Main navigation"));
 const mainNav = [["overview",l("اكتشف","Discover")],["report",l("راجع الأدلة","Evidence")],["economics",l("قيّم الأثر","Impact")]];
 const extras = ["factory","sources","lab","settings"];
 const navLink = (k,label)=>`<a href="#${k}" ${k===current?'aria-current="page"':""}>${label}</a>`;
 nav.innerHTML=mainNav.map(([k,label])=>navLink(k,label)).join("")+`<details class="more-nav"><summary>${l("المزيد","More")}</summary><div>${extras.map(k=>navLink(k,names[lang][keys.indexOf(k)])).join("")}</div></details>`;
 main.innerHTML=views[current]();
 bind();
}
function form(id, fn){const el=$("#"+id);if(!el)return;el.onsubmit=async e=>{e.preventDefault();const b=e.submitter||el.querySelector("button"), orig=b.textContent;b.disabled=true;b.textContent=busy();notice("");try{await fn(new FormData(el));}catch(err){notice(err.message,true)}finally{if(b.isConnected){b.disabled=false;b.textContent=orig}}}}
async function analyze(data,jump=true){
 if(waiting){if(jump){speak(busy());notice(busy())}return}
 waiting=true; try{
   const v=await api("analyze",{lang,...data});
   if(data.source==="public")national=v;
   if(jump||!result){result=v;model=null;period="all";metric=0}
   startError="";
   if(jump&&current!=="report") location.hash="report";else if(jump||current==="report")paint();
   speak(l("التحليل جاهز.","Analysis is ready."));
 }catch(err){startError=err.message;if(jump){throw err}else if(current==="report")paint()}finally{waiting=false}
}
function bind(){
 for(const bar of document.querySelectorAll(".scenario-bar i[data-width]"))bar.style.width=bar.dataset.width;
 if(current==='factory')connectFactory(factoryContext());
 const start=$("#access-start");
 if(start)start.onclick=e=>{e.preventDefault();const heading=$("#access-result")||$("#access-case");heading.focus({preventScroll:true});heading.scrollIntoView({block:"start"});};
 const access=$("#access-form");
 if(access)access.onsubmit=e=>{e.preventDefault();const value=Number(new FormData(access).get("walk"));
   if(![600,900,1200,1800].includes(value))return;
   accessState.walk=value;accessState.active=true;paint();const panel=$("#access-result");
   panel.focus({preventScroll:true});panel.scrollIntoView({block:"nearest"});speak(l("اكتمل ربط البيانات.","Data matching complete."));
 };
 for(const b of document.querySelectorAll("[data-source]"))b.onclick=async()=>{let old=b.textContent;b.disabled=true;b.textContent=busy();try{await analyze({source:b.dataset.source})}catch(e){notice(e.message,true)}finally{if(b.isConnected){b.disabled=false;b.textContent=old}}};
 for(const control of [$("#metric"),$("#period")])if(control)control.onchange=()=>{metric=Number($("#metric").value);period=$("#period").value;const items=active().brief.trend;$("#report-data").innerHTML=reportData(period==="five"?items.slice(-5):items);speak(l("تم تحديث التشارت","Chart updated"));};
 const down=$("#download");if(down)down.onclick=()=>{const href=URL.createObjectURL(new Blob([active().html],{type:"text/html;charset=UTF-8"}));const a=document.createElement("a");a.href=href;a.download="qimah-decision-brief-"+lang+".html";a.click();setTimeout(()=>URL.revokeObjectURL(href),1500)};
 form("upload-form",async f=>{const file=f.get("dataset");if(!file||file.size>5*1024*1024)throw new Error(l("الحد الأقصى 5 MB.","Maximum file size is 5 MB."));const url=await new Promise((resolve,reject)=>{const rd=new FileReader();rd.onload=()=>resolve(rd.result);rd.onerror=()=>reject(new Error("Could not read file."));rd.readAsDataURL(file)});await analyze({source:"upload",filename:file.name,file:url.split(",")[1]})});
 form("url-form",async f=>await analyze({source:"url",url:f.get("url")}));
 form("ref-form",async f=>{reference=await api("reference",{engine:f.get("engine"),url:f.get("url"),consent:f.has("consent")});paint();const newForm=$("#ref-form");newForm.elements.engine.value=f.get("engine");newForm.elements.url.value=f.get("url");newForm.scrollIntoView({block:"nearest"});notice(l("تمت قراءة الصفحة.","Page read."))});
 form("review-form",async f=>{model=await api("review",{lang,consent:f.has("consent")});paint();$("#review-form")?.scrollIntoView({block:"nearest"});notice(l("اكتملت مراجعة النموذج.","Model review finished."))});
 form("eco-form",async f=>{assumptions=Object.fromEntries(f);eco=await api("economics",assumptions);paint();notice(l("تم حساب السيناريو.","Scenario calculated."))});
}
$("#lang").onclick=()=>{lang=l("en","ar");localStorage.setItem("qimah-lang",lang);paint()};
window.addEventListener("hashchange",()=>{paint();window.scrollTo(0,0);main.focus({preventScroll:true})});
paint();
Promise.allSettled([api("settings").then(v=>info=v),api("sources").then(v=>catalogue=v)]).then(()=>{if(current==="settings"||current==="sources")paint()});
analyze({source:"public"},false);
