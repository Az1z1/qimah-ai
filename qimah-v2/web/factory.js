export function render(g) {
  const {l,esc,head,region,field,button,factory}=g;
  const title=l("مصنع منتجات البيانات","Data product factory");
  const opts=(items)=>items.map(([v,t])=>`<option value="${v}">${t}</option>`).join("");
  const kinds=[["interview",l("مقابلة استكشافية","Discovery interview")],["usability",l("اختبار استخدام","Usability test")],["budget",l("إشارة ميزانية موثقة","Documented budget signal")],["pilot",l("اهتمام مكتوب بالتجربة","Written pilot interest")]];
  const schema="region,year,internet_access_pct";
  const labels=[l("اكتشاف الفرصة","Discover"),l("أدلة السوق","Market evidence"),l("الحوكمة","Governance"),l("بناء النموذج","Build"),l("التحقق","Verify")];
  return region(head("QIMAH / PRODUCT FACTORY",title,l("اختر نطاق البيانات، افحص أدلة الطلب والحقوق، وابنِ نموذجًا تختبره بدل ما توقف عند التقرير.","Choose your data scope, review demand evidence and rights, and build a prototype you can test."))+
    `<ol class="factory-steps">${labels.map((x,i)=>`<li><b>0${i+1}</b>${x}</li>`).join("")}</ol>
    <form id="factory-form" class="grid two">
    <article class="block"><div class="card-top">01 / DATA</div><h2>${l("فرصة أولى: الجاهزية الرقمية","First product: digital readiness")}</h2>
    <p class="muted">${l("لمكاتب البيانات وفرق تخطيط الخدمات الرقمية. المؤشر الوطني يعطي خط أساس؛ المقارنة الإقليمية تحتاج بيانات مصرحًا بها.","For data offices and service planners. National indicators give a baseline; comparing regions requires permitted data.")}</p>
    ${field(l("نطاق النموذج","Prototype scope"),`<select name="scope">${opts([["national",l("المرصد الوطني • بيانات ITU الحقيقية","National benchmark • real ITU data")],["regional",l("مقارنة المناطق • بيانات مصرّح بها","Regional benchmark • permitted data")]])}</select>`)}
    <div id="regional-fields" hidden>
    ${field(l("معرّف المصدر (بدون أسماء أو أسرار)","Source ID (no names or secrets)"),'<input name="source_id" placeholder="ICT-2025" maxlength="32" pattern="[a-zA-Z][a-zA-Z0-9_\\-]{2,31}">')}
    ${field(l("حقوق الاستخدام","Reuse rights"),`<select name="rights">${opts([["unknown",l("غير مؤكدة","Unconfirmed")],["authorized_internal",l("تصريح للاستخدام الداخلي","Authorized internal use")],["open_licensed",l("ترخيص مفتوح تمت مراجعته","Reviewed open licence")]])}</select>`)}
    ${field(l("جدول CSV مجمّع • نسب وصول الإنترنت لنفس التعريف والسنة","Aggregated CSV • internet access percentages with the same definition and year"),`<textarea name="regional_csv" rows="4" maxlength="12000" spellcheck="false" dir="ltr" placeholder="${schema}"></textarea>`)}
    <p class="note"><code>${schema}</code><br>${l("استخدم معرّفات المناطق مثل riyadh وmakkah؛ صفّان على الأقل للسنة نفسها. لا ترفع سجلات أشخاص.","Use region IDs such as riyadh and makkah, with at least two rows sharing a year. No personal records.")}</p>
    <label class="choice"><input name="permission" type="checkbox">${l("تحققت من الحق في الاستخدام المحلي ومن تجانس تعريف المؤشر","I checked internal-use rights and the indicator definition")}</label></div>
    </article>
    <article class="block"><div class="card-top">02 / MARKET</div><h2>${l("أدلة الطلب","Demand evidence")}</h2>
    <p class="muted">${l("توجه تنظيمي أو استخدام الإنترنت يعطي سياقًا، لكنه لا يثبت وجود عميل. سجّل ملاحظات اختبارك بمعرّفات مجهولة الهوية فقط.","Policy and internet usage provide context, not proof of a buyer. Record your own fieldwork using anonymous reference IDs only.")}</p>
    <div class="formgrid">${field(l("النوع","Type"),`<select id="signal-kind">${opts(kinds)}</select>`)}${field(l("المعرّف","Anonymized ID"),'<input id="signal-ref" placeholder="EVID-001" maxlength="32" autocomplete="off">')}${field(l("التاريخ","Date"),'<input id="signal-date" type="date">')}</div>
    <div class="actions"><button type="button" id="add-signal" class="ghost">${l("أضف إشارة","Add evidence")}</button></div>
    <div id="signal-list"></div>
    <details class="detail-line"><summary>${l("فرضيات نموذج العمل","Business model assumptions")}</summary><div class="formgrid detail-line">${[["customers",l("العملاء المحتملون","Potential customers"),3,0,1000000,1],["price",l("سعر شهري (ر.س.)","Monthly price (SAR)"),1500,0,1000000,.01],["adoption",l("التبني (%)","Adoption (%)"),50,0,100,.1],["development_cost",l("تكلفة التطوير","Development cost"),10000,0,100000000,.01],["monthly_cost",l("التشغيل الشهري","Monthly operating cost"),2000,0,100000000,.01],["months",l("عدد الأشهر","Period in months"),6,1,120,1]].map(([name,label,value,min,max,step])=>field(label,`<input name="${name}" type="number" value="${value}" min="${min}" max="${max}" step="${step}" required>`)).join("")}</div></details>
    </article>
    <div class="factory-command"><p class="muted">${l("تشغيل محلي فقط. لا تواصل مع جهات ولا إرسال بيانات لمزوّد AI.","Local run only. No outreach or data sent to an AI provider.")}</p>${button(l("ابنِ النموذج واختبره","Build and test prototype"))}</div>
    </form><div id="factory-output" tabindex="-1"></div>`);
}

export function connect(g) {
  const {l,esc,field,gridTable,api,notice,form}=g;
  const el=document.querySelector("#factory-form"); if(!el)return;
  const $=s=>document.querySelector(s);
  const status=x=>({ready:l("جاهز","Ready"),unvalidated:l("غير مثبت","Unvalidated"),review_required:l("يحتاج مراجعة بشرية","Requires human review"),blocked:l("محجوب","Blocked"),prototype_built:l("تم البناء","Built"),passed:l("اجتاز الفحص","Passed"),failed:l("لم يجتز الفحص","Failed")})[x]||x;
  const kinds={interview:l("مقابلة","Interview"),usability:l("اختبار استخدام","Usability"),budget:l("ميزانية","Budget"),pilot:l("تجربة","Pilot")};
  const mem=g.state;
  if(mem.fields)for(const [k,v] of Object.entries(mem.fields)){if(el.elements[k])el.elements[k].type==="checkbox"?el.elements[k].checked=v:(el.elements[k].value=v);}
  function snapshot(){mem.fields={...Object.fromEntries(new FormData(el)),permission:el.elements.permission.checked};}
  el.addEventListener("change",snapshot);
  el.elements.scope.onchange=()=>{$("#regional-fields").hidden=el.elements.scope.value!=="regional";snapshot()};
  $("#regional-fields").hidden=el.elements.scope.value!=="regional";
  function signalList(){
    $("#signal-list").innerHTML=mem.signals.length?`<ul class="factory-signals">${mem.signals.map((x,i)=>`<li><span>${kinds[x.kind]} · <bdi>${esc(x.ref)} / ${esc(x.observed)}</bdi></span><button class="ghost" type="button" data-remove="${i}" aria-label="${l("احذف الإشارة","Remove evidence")}">${l("حذف","Remove")}</button></li>`).join("")}</ul>`:`<p class="note">${l("لا توجد أدلة طلب مضافة.","No direct demand evidence added.")}</p>`;
    for(const b of el.querySelectorAll("[data-remove]"))b.onclick=()=>{mem.signals.splice(Number(b.dataset.remove),1);signalList()};
  }
  signalList();
  $("#add-signal").onclick=()=>{
    let ref=$("#signal-ref").value.trim(),observed=$("#signal-date").value;
    const now=new Date(), today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
    if(!/^[a-z][a-z0-9_-]{2,31}$/i.test(ref)||!observed||observed<"2020-01-01"||observed>today||mem.signals.length>=30||mem.signals.some(x=>x.ref.toLowerCase()===ref.toLowerCase())){
      notice(l("اكتب معرّفًا جديدًا من 3 أحرف أو أكثر وتاريخًا صحيحًا.","Use a new ID of at least 3 characters and a valid date."),true);return;
    }
    mem.signals.push({ref,observed,kind:$("#signal-kind").value});$("#signal-ref").value="";$("#signal-date").value="";notice(l("سُجلت الإشارة محليًا.","Evidence recorded locally."));signalList();
  };
  function output(){
    const packet=mem.result,v=packet?.factory,root=$("#factory-output"); if(!root||!v)return;
    const product=v.product, lang=l("ar","en");
    const month=n=>new Intl.NumberFormat("en",{maximumFractionDigits:2}).format(n);
    root.innerHTML=`<article class="block feature section-gap"><div class="action-row"><span class="pill">${product?v.checks.status==="technically_checked"?l("نموذج اختُبر تقنيًا","Technically checked prototype"):l("فشل الفحص","Checks failed"):l("البناء محجوب","Build blocked")}</span>${packet.download?.[lang]?`<button type="button" id="factory-download" class="ghost">${l("نزّل النموذج HTML","Download HTML prototype")}</button>`:""}</div>
    <h2 class="detail-line">${esc(v.opportunity[lang])}</h2>
    <p>${product?l("الاختبار التقني لا يثبت الطلب، ولا يعني إذن النشر أو قبول سدايا.","Technical checks do not establish demand, release approval, or SDAIA acceptance."):l("ما بُني نموذج: أضف بيانات صالحة ومعرّف مصدر وحدد الحقوق بعد التحقق منها.","No prototype was built. Supply valid data and a source ID, and confirm reuse rights.")}</p>
    ${product?`<div class="factory-result"><div><h3>${product.unit==="pct"?l("الوصول للإنترنت حسب المنطقة (%)","Internet access by region (%)"):l("اشتراكات النطاق الثابت لكل 100 شخص","Fixed broadband subscriptions per 100 people")}</h3>${product.scope==="regional"?field(l("سنة المقارنة","Comparison year"),`<select id="factory-year">${[...new Set(product.rows.map(x=>x.year))].reverse().map(y=>`<option>${y}</option>`).join("")}</select>`):`<p class="note">${l("بيانات وطنية، وليست إقليمية","National, not regional data")} · <a href="https://data.worldbank.org/indicator/IT.NET.BBND.P2?locations=SA" target="_blank" rel="noopener noreferrer">ITU / WDI</a> · CC BY 4.0</p>`}<div id="factory-chart"></div></div>
    <div><h3>${l("فرضية نموذج العمل","Business model hypothesis")}</h3><p>${l("ترخيص خدمة التحليل والدعم، لا بيع البيانات الخام.","Licence the analytics service and support, not raw-data resale.")}</p><div class="card-top">${l("صافي الفترة المفترض","Illustrative period net")}</div><div class="figure"><bdi>${month(product.economics.profit)} SAR</bdi></div><p class="note">${l("حساب من المدخلات، ليس توقعًا ماليًا. بيانات المناطق تبقى محلية ولا يتيح النظام تصديرها.","Input-based scenario, not a financial forecast. Regional results remain local and cannot be exported here.")}</p></div></div>`:""}</article>
    <div class="grid two section-gap"><article class="block"><h2>${l("ما عندنا من أدلة","Evidence on hand")}</h2><span class="pill">${status(v.market.status)}</span>
    <ul class="source-list">${v.market.context.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x[lang])}</a><small>${l("سياق فقط، وليس تحققًا من الطلب.","Context only, not customer validation.")}</small></li>`).join("")}</ul>
    <p>${Object.entries(v.market.counts).map(([k,val])=>`${kinds[k]}: ${val}`).join(" · ")}</p></article>
    <article class="block"><h2>${l("سجل الوكلاء والفحص","Agent and verification trace")}</h2>${gridTable([l("المرحلة","Stage"),l("الحالة","Status"),l("الوقت (ms)","Elapsed (ms)")],v.trace.map((x,i)=>[[l("الاكتشاف","Discovery"),l("السوق","Market"),l("الحوكمة","Governance"),l("البناء","Builder"),l("التحقق","Verification")][i],status(x.status),x.elapsed_ms]))}${v.checks?`<p class="note">${Object.values(v.checks.tests).filter(Boolean).length}/4 ${l("فحوص: التغطية، القيم، عدم التكرار، وإسناد المصدر","checks: coverage, measurement bounds, uniqueness, attribution")}</p>`:""}</article></div>
    ${product?`<form id="pilot-form" class="block section-gap"><h2>${l("قيّم التجربة الفعلية","Measure a real pilot")}</h2><p class="muted">${l("بعد التجربة على نفس المهمة، أدخل الوقت وعدد الادعاءات التي قدرت ترجعها لمصدرها. الرقم لا يُحفظ بعد إغلاق الصفحة.","After the same task, enter measured timings and the number of claims you could trace. Measurements are not retained after closing the page.")}</p><div class="formgrid">${[["manual",l("الزمن اليدوي (دقائق)","Manual time (minutes)"),.1,.1],["prototype",l("زمن النموذج (دقائق)","Prototype time (minutes)"),.1,.1],["claims",l("الادعاءات الرقمية (عدد)","Quantitative claims (count)"),1,1],["traceable",l("الموثّق منها (عدد)","Traceable claims (count)"),0,1]].map(([k,t,m,s])=>field(t,`<input type="number" name="${k}" min="${m}" step="${s}" required>`)).join("")}</div>${g.button(l("احسب نتائج التجربة","Calculate pilot results"),"ghost")}<p id="pilot-result" role="status"></p></form>`:""}`;
    function chart(){
      const target=$("#factory-chart");if(!target)return;
      const y=$("#factory-year")?.value, rows=y?product.rows.filter(x=>String(x.year)===y):product.rows;
      const limit=product.unit==="pct"?100:Math.max(1,...rows.map(x=>x.value));
      target.innerHTML=`<ul class="benchmark-list">${rows.map(x=>`<li><span>${esc(x[lang])}</span><meter min="0" max="${limit}" value="${x.value}" aria-label="${esc(x[lang])}"></meter><bdi>${month(x.value)}${product.unit==="pct"?"%":""}</bdi></li>`).join("")}</ul>`;
    }
    chart();if($("#factory-year"))$("#factory-year").onchange=chart;
    if($("#factory-download"))$("#factory-download").onclick=()=>{
      const blob=URL.createObjectURL(new Blob([packet.download[lang]],{type:"text/html;charset=utf-8"}));
      const a=document.createElement("a");a.href=blob;a.download="qimah-product-"+lang+".html";a.click();setTimeout(()=>URL.revokeObjectURL(blob),1500);
    };
    form("pilot-form",async f=>{
      const a=Number(f.get("manual")),b=Number(f.get("prototype")),n=Number(f.get("claims")),k=Number(f.get("traceable"));
      if(![a,b,n,k].every(Number.isFinite)||a<=0||b<=0||!Number.isInteger(n)||!Number.isInteger(k)||n<1||k<0||k>n)throw Error(l("تأكد أن الموثّق لا يزيد عن الإجمالي.","Traceable claims cannot exceed total claims."));
      $("#pilot-result").textContent=`${l("وفر الوقت","Time saved")}: ${month(a-b)} ${l("دقيقة","min")} · ${l("قابلية التتبع","Traceability")}: ${month(k/n*100)}%`;
    });
  }
  output();
  form("factory-form", async f=>{
    snapshot();const scope=f.get("scope"),regional=scope==="regional";
    const scenario=Object.fromEntries(["customers","price","adoption","development_cost","monthly_cost","months"].map(k=>[k,Number(f.get(k))]));
    mem.result=await api("factory",{scope,scenario,signals:mem.signals,...(regional?{regional_csv:f.get("regional_csv").replace(/^\uFEFF/,""),source_id:f.get("source_id"),rights:f.get("rights"),permission_confirmed:f.has("permission")}:{})});
    output();$("#factory-output")?.focus();notice(mem.result.factory.product?l("اكتمل بناء النموذج.","Prototype build completed."):l("أوقفت الحوكمة البناء.","Governance blocked the build."));
  });
}
