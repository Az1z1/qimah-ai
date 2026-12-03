export function render(g) {
  const {l,head,region,field}=g;
  const title=l("مصنع منتجات البيانات","Data product factory");
  const opts=(items)=>items.map(([v,t])=>`<option value="${v}">${t}</option>`).join("");
  const kinds=[["interview",l("مقابلة استكشافية","Discovery interview")],["usability",l("اختبار استخدام","Usability test")],["budget",l("إشارة ميزانية موثقة","Documented budget signal")],["pilot",l("اهتمام مكتوب بالتجربة","Written pilot interest")]];
  const schema="region,year,internet_access_pct";
  const labels=[l("اختر البيانات","Choose data"),l("ابنِ النموذج","Build prototype"),l("راجع القرار","Review decision")];
  return region(head("QIMAH / PRODUCT FACTORY",title,l("جرّب نموذج الجاهزية الرقمية ببيانات سعودية منشورة، أو قارن المناطق ببيانات مصرّح باستخدامها.","Try digital readiness with published Saudi indicators, or compare regions using authorized data."))+
    `<ol class="factory-steps" aria-label="${l("خطوات الاستخدام","Workflow steps")}">${labels.map((x,i)=>`<li><b>0${i+1}</b>${x}</li>`).join("")}</ol>
    <form id="factory-form" class="factory-form">
    <article class="block factory-start"><div class="card-top">01 / DATA</div><h2>${l("ابدأ بنطاق البيانات","Choose your data scope")}</h2>
    ${field(l("نطاق النموذج","Prototype scope"),`<select name="scope">${opts([["national",l("المرصد الوطني • بيانات ITU المنشورة","National benchmark • published ITU data")],["traffic_demo",l("مثال المرور • بيانات اصطناعية","Traffic walkthrough • synthetic data")],["metadata_demo",l("اختلاف تعريف المؤشر • مثال اصطناعي","Metric definition mismatch • synthetic example")],["regional",l("مقارنة المناطق • بيانات مصرّح بها","Regional benchmark • authorized data")]])}</select>`)}
    <aside id="traffic-context" class="note detail-line" hidden><strong>${l("سؤال التجربة: أين نختبر خدمة مرورية رقمية؟","Pilot question: where could we test a digital traffic service?")}</strong><p>${l("المؤشر الوطني يعطي سياقًا فقط. قبل اختيار منطقة فعليًا نحتاج مجاميع استخدام الخدمة حسب القناة والمنطقة، ومؤشر اتصال إقليمي بتعريف وفترة متطابقين وحقوق استخدام مؤكدة. الأرقام هنا تعليمية وليست من المرور.","The national indicator is context only. A real decision needs authorized service volumes by channel and region, plus a comparable regional connectivity measure. The figures here are synthetic, not traffic department data.")}</p></aside>
    <div id="regional-fields" hidden>
    ${field(l("معرّف المصدر (بدون أسماء أو أسرار)","Source ID (no names or secrets)"),'<input name="source_id" placeholder="ICT-2025" maxlength="32" pattern="[a-zA-Z][a-zA-Z0-9_\\-]{2,31}">')}
    ${field(l("حقوق الاستخدام","Reuse rights"),`<select name="rights">${opts([["unknown",l("غير مؤكدة","Unconfirmed")],["authorized_internal",l("تصريح للاستخدام الداخلي","Authorized internal use")],["open_licensed",l("ترخيص مفتوح تمت مراجعته","Reviewed open licence")]])}</select>`)}
    ${field(l("جدول CSV مجمّع • نسب وصول الإنترنت لنفس التعريف والسنة","Aggregated CSV • internet access percentages with the same definition and year"),`<textarea name="regional_csv" rows="4" maxlength="12000" spellcheck="false" dir="ltr" placeholder="${schema}"></textarea>`)}
    <p class="note"><code>${schema}</code><br>${l("استخدم معرّفات المناطق مثل riyadh وmakkah؛ صفّان على الأقل للسنة نفسها. لا ترفع سجلات أشخاص.","Use region IDs such as riyadh and makkah, with at least two rows sharing a year. No personal records.")}</p>
    ${field(l("بطاقات المصادر (CSV)","Source metadata (CSV)"),'<textarea name="metadata_csv" rows="4" maxlength="24000" spellcheck="false" dir="ltr" placeholder="region,year,definition,publisher,source_ref"></textarea>')}
    <p class="note"><code>region,year,definition,publisher,source_ref</code><br>${l("أضف بطاقة لكل منطقة وسنة. اختر people_using لاستخدام الأفراد، أو households_connected لاتصال الأسر. اكتب اسم الجهة الناشرة ومرجعًا علنيًا أو معرّفًا غير حساس. لا تخلط التعريفين.","Add one card per region and year. Use people_using for individual usage or households_connected for household access. Enter the publisher and a public reference or non-sensitive ID. Do not mix definitions.")}</p>
    <label class="choice"><input name="permission" type="checkbox">${l("تحققت من الحق في الاستخدام المحلي ومن تجانس تعريف المؤشر","I checked internal-use rights and the indicator definition")}</label></div>
    <div class="factory-command"><button type="submit" id="factory-build" class="primary">${l("جرّب النموذج الوطني","Try the national prototype")}</button>
    <span class="muted">${l("بدون مفاتيح API أو مشاركة بيانات.","No API keys or external data sharing.")}</span></div>
    <p id="factory-status" class="factory-status" role="status" aria-live="polite"></p>
    </article>
    <details class="block factory-options"><summary>${l("أدلة الطلب والجدوى (اختياري)","Demand evidence and economics (optional)")}</summary>
    <div class="detail-line"><h3>${l("أدلة الطلب","Demand evidence")}</h3>
    <p class="muted">${l("توجه تنظيمي أو استخدام الإنترنت يعطي سياقًا، لكنه لا يثبت وجود عميل. سجّل ملاحظات اختبارك بمعرّفات مجهولة الهوية فقط.","Policy and internet usage provide context, not proof of a buyer. Record your own fieldwork using anonymous reference IDs only.")}</p>
    <div class="formgrid">${field(l("النوع","Type"),`<select id="signal-kind">${opts(kinds)}</select>`)}${field(l("المعرّف","Anonymized ID"),'<input id="signal-ref" placeholder="EVID-001" maxlength="32" autocomplete="off">')}${field(l("التاريخ","Date"),'<input id="signal-date" type="date">')}</div>
    <div class="actions"><button type="button" id="add-signal" class="ghost">${l("أضف إشارة","Add evidence")}</button></div>
    <div id="signal-list"></div>
    <details class="detail-line"><summary>${l("فرضيات نموذج العمل","Business model assumptions")}</summary><div class="formgrid detail-line">${[["customers",l("العملاء المحتملون","Potential customers"),3,0,1000000,1],["price",l("سعر شهري (ر.س.)","Monthly price (SAR)"),1500,0,1000000,.01],["adoption",l("التبني (%)","Adoption (%)"),50,0,100,.1],["development_cost",l("تكلفة التطوير","Development cost"),10000,0,100000000,.01],["monthly_cost",l("التشغيل الشهري","Monthly operating cost"),2000,0,100000000,.01],["months",l("عدد الأشهر","Period in months"),6,1,120,1]].map(([name,label,value,min,max,step])=>field(label,`<input name="${name}" type="number" value="${value}" min="${min}" max="${max}" step="${step}" required>`)).join("")}</div></details>
    </div></details>
    </form><div id="factory-output" tabindex="-1"></div>`);
}

export function connect(g) {
  const {l,esc,field,gridTable,api,form}=g;
  const el=document.querySelector("#factory-form"); if(!el)return;
  const $=s=>document.querySelector(s);
  const status=x=>({ready:l("جاهز","Ready"),unvalidated:l("غير مثبت","Unvalidated"),review_required:l("يحتاج مراجعة بشرية","Requires human review"),blocked:l("محجوب","Blocked"),prototype_built:l("تم البناء","Built"),passed:l("اجتاز الفحص","Passed"),failed:l("لم يجتز الفحص","Failed")})[x]||x;
  const kinds={interview:l("مقابلة","Interview"),usability:l("اختبار استخدام","Usability"),budget:l("ميزانية","Budget"),pilot:l("تجربة","Pilot")};
  const mem=g.state;
  if(mem.fields)for(const [k,v] of Object.entries(mem.fields)){if(el.elements[k])el.elements[k].type==="checkbox"?el.elements[k].checked=v:(el.elements[k].value=v);}
  function snapshot(){mem.fields={...Object.fromEntries(new FormData(el)),permission:el.elements.permission.checked};}
  const buildButton=$("#factory-build"), guidance=$("#factory-status");
  const say=(message,error=false)=>{
    guidance.textContent=message;
    guidance.classList.toggle("error",error);
  };
  const working=()=>l("جارٍ بناء النموذج…","Building the prototype…");
  function updateScope(){
    const regional=el.elements.scope.value==="regional";
    const mismatch=el.elements.scope.value==="metadata_demo";
    const demo=el.elements.scope.value==="traffic_demo"||mismatch;
    $("#regional-fields").hidden=!regional;
    $("#traffic-context").hidden=!demo;
    buildButton.textContent=mem.pending?working():mismatch?l("جرّب اختلاف التعريف","Test mismatched definitions"):demo?l("شغّل مثال المرور","Run the traffic walkthrough"):regional?l("ابنِ المقارنة الإقليمية","Build the regional comparison"):l("جرّب النموذج الوطني","Try the national prototype");
    buildButton.disabled=!!mem.pending;
  }
  function invalidate(){
    const hadRun=Boolean(mem.result||mem.pending||mem.dirty);
    mem.revision=(mem.revision||0)+1;
    mem.result=null;
    mem.pending=false;
    mem.dirty=hadRun;
    mem.feedback=null;
    output();
    updateScope();
    if(hadRun)say(l("تغيّرت المدخلات. شغّل النموذج مرة ثانية لعرض نتيجة محدثة.","Inputs changed. Run the prototype again to see an updated result."));
    else say("");
  }
  function changed(e){
    if(!e.target.name)return;
    const previous=JSON.stringify(mem.fields);
    snapshot();
    if(previous!==JSON.stringify(mem.fields))invalidate();
  }
  if(!mem.fields)snapshot();
  el.addEventListener("input",changed);
  el.addEventListener("change",changed);
  updateScope();
  const feedback=()=>({
    success:l("اكتمل بناء النموذج.","Prototype build completed."),
    blocked:l("أوقفت الحوكمة البناء. راجع البيانات والموافقة.","Governance blocked the build. Check data and permission."),
    needs_evidence:l("البيانات غير كافية للمقارنة. راجع بطاقة القرار.","There is not enough comparable data. Review the decision card."),
    invalid_csv:l("تعذّرت قراءة CSV. تأكد من الأعمدة المطلوبة، ونسب من 0 إلى 100، ومنطقتين على الأقل في السنة نفسها بدون تكرار.","Invalid CSV. Check the required columns, use values from 0 to 100, and include two distinct regions in the same year."),
    error:l("تعذّر بناء النموذج. راجع المدخلات وحاول مرة ثانية.","The prototype could not be built. Check the inputs and try again."),
  })[mem.feedback];
  function updateFeedback(){
    if(mem.pending)say(working());
    else if(mem.dirty)say(l("تغيّرت المدخلات. شغّل النموذج مرة ثانية لعرض نتيجة محدثة.","Inputs changed. Run the prototype again to see an updated result."));
    else say(feedback()||"",mem.feedback==="invalid_csv"||mem.feedback==="error");
  }
  function signalList(){
    $("#signal-list").innerHTML=mem.signals.length?`<ul class="factory-signals">${mem.signals.map((x,i)=>`<li><span>${kinds[x.kind]} · <bdi>${esc(x.ref)} / ${esc(x.observed)}</bdi></span><button class="ghost" type="button" data-remove="${i}" aria-label="${l("احذف الإشارة","Remove evidence")}">${l("حذف","Remove")}</button></li>`).join("")}</ul>`:`<p class="note">${l("لا توجد أدلة طلب مضافة.","No direct demand evidence added.")}</p>`;
    for(const b of el.querySelectorAll("[data-remove]"))b.onclick=()=>{mem.signals.splice(Number(b.dataset.remove),1);invalidate();signalList()};
  }
  signalList();
  $("#add-signal").onclick=()=>{
    let ref=$("#signal-ref").value.trim(),observed=$("#signal-date").value;
    const now=new Date(), today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
    if(!/^[a-z][a-z0-9_-]{2,31}$/i.test(ref)||!observed||observed<"2020-01-01"||observed>today||mem.signals.length>=30||mem.signals.some(x=>x.ref.toLowerCase()===ref.toLowerCase())){
      say(l("اكتب معرّفًا جديدًا من 3 أحرف أو أكثر وتاريخًا صحيحًا.","Use a new ID of at least 3 characters and a valid date."),true);return;
    }
    mem.signals.push({ref,observed,kind:$("#signal-kind").value});$("#signal-ref").value="";$("#signal-date").value="";invalidate();say(l("سُجّلت الإشارة محليًا. أعد البناء لتضمينها في النتيجة.","Evidence saved locally. Run again to include it in the result."));signalList();
  };
  function output(){
    const packet=mem.result,v=packet?.factory,root=$("#factory-output"); if(!root)return;
    if(!v){root.replaceChildren();return;}
    const product=v.product, lang=l("ar","en");
    const month=n=>new Intl.NumberFormat("en",{maximumFractionDigits:2}).format(n);
    const checked=v.checks?.status==="technically_checked";
    const demo=v.governance.synthetic, blocked=v.decision==="blocked", review=v.review;
    const decisionTitle={
      blocked:l("متوقف","Blocked"),
      limited_trial:l("جاهز لتجربة محدودة","Ready for a limited trial"),
      needs_evidence:l("يحتاج أدلة","Needs evidence"),
    }[v.decision];
    const stages={discovery:l("الاكتشاف","Discovery"),market:l("السوق","Market"),governance:l("الحوكمة","Governance"),metadata:l("الميتاداتا","Metadata"),builder:l("البناء","Builder"),verification:l("التحقق","Verification"),reflection:l("المراجعة والتصحيح","Review and correction")};
    const retryStatus={retry_planned:l("إعادة بناء مرة واحدة","One rebuild planned"),needs_input:l("بيانات مكملة مطلوبة","Additional data required")};
    const rows=product?.rows||[], latest=rows.at(-1);
    const md=v.metadata;
    const metaIssue={
      missing_metadata:l("بيانات وصفية ناقصة: ما نقدر نخمن تعريف المؤشر أو مصدره.","Metadata is missing; the metric definition or source cannot be assumed."),
      invalid_metadata:l("بطاقات المصدر فيها صف غير صالح أو مكرر أو لا يطابق بيانات القياس.","Source cards contain an invalid, duplicate, or unmatched row."),
      unsupported_definition:l("تعريف المؤشر غير مدعوم لهذا النموذج.","The metric definition is not supported by this prototype."),
      definition_conflict:l("التعريفات مختلفة: استخدام الأفراد للإنترنت لا يساوي اتصال الأسر، حتى لو تطابقت السنة.","Definitions differ: internet use by individuals is not internet access by households, even if the year matches."),
    }[md?.status];
    const metricLabel={
      people_using:l("الأفراد الذين يستخدمون الإنترنت (%)","Individuals using the internet (%)"),
      households_connected:l("الأسر التي لديها اتصال بالإنترنت (%)","Households with internet access (%)"),
      fixed_broadband:l("اشتراكات النطاق الثابت لكل 100 شخص","Fixed broadband subscriptions per 100 people"),
    }[md?.metric];
    const metaStatus={compatible:l("متوافق حسب البيانات الوصفية","Compatible on stated metadata"),
      missing_metadata:l("بيانات وصفية ناقصة","Metadata missing"),invalid_metadata:l("بطاقات غير صالحة","Invalid source cards"),
      unsupported_definition:l("تعريف غير مدعوم","Unsupported definition"),definition_conflict:l("اختلاف التعريف","Definition mismatch")};
    const evidence=blocked?l("توقف البناء قبل استخدام البيانات لعدم اكتمال متطلبات الحوكمة.","Build stopped before using the data because governance requirements were incomplete."):
      metaIssue?metaIssue:
      !checked?l("لا توجد منطقتان قابلتان للمقارنة في سنة واحدة، أو لم تجتز البيانات التحقق.","No comparable pair shares a year, or the data did not pass verification."):
      demo?l("اجتاز المثال الاصطناعي الفحص، لكنه لا يوصي بمنطقة حقيقية.","The synthetic example passed its checks; it does not recommend a real region."):
      product.scope==="national"?l(`المؤشر الوطني: ${month(latest.value)} اشتراك نطاق ثابت لكل 100 شخص في ${latest.year}.`,`National evidence: ${month(latest.value)} fixed broadband subscriptions per 100 people in ${latest.year}.`):
      l("المناطق قابلة للمقارنة ضمن السنة نفسها حسب البيانات المدخلة؛ التصريح ليس تحققًا مستقلاً.","Input regions are comparable within the same year; declared rights are not independently verified.");
    const gap=v.market.status==="review_required"?
      l("إشارات الميزانية أو التجربة مسجّلة، لكنها تحتاج مراجعة بشرية.","Reported budget or pilot signals need human review."):
      l("الطلب والاستعداد للدفع غير مثبتين.","Demand and willingness to pay remain unproven.");
    const next=blocked?l("اختر بيانات مصرح بها، وأكمل معرّف المصدر وإقرار الاستخدام.","Provide authorized data, a source ID, and a rights declaration."):
      metaIssue?(md.basis==="manifest"?l("راجع ملف توثيق المصدر الوطني وتطابقه مع البيانات المرفقة.","Check the national manifest against the bundled observations."):l("استخدم تعريفًا موحّدًا وأكمل بطاقة المصدر لكل منطقة وسنة ثم أعد التشغيل.","Use a consistent definition and provide a source card for each region and year, then run again.")):
      demo?l("اطلب بيانات مجمّعة مصرّح بها عن استخدام الخدمة حسب القناة والمنطقة ومؤشر اتصال قابل للمقارنة.","Obtain authorized regional service volumes by channel and comparable connectivity data."):
      !checked?l("أضف منطقتين على الأقل ضمن سنة واحدة وتعريف موحّد للمؤشر.","Supply at least two regions in the same year and use a consistent indicator definition."):
      l("قارن مع فريق واحد زمن إنجاز المهمة ونسبة الأرقام المرتبطة بمصادرها. ليست موافقة إطلاق.","With one team, compare task time and the share of figures traceable to a source. This is not release approval.");
    const source=demo?l("مثال اصطناعي داخلي، ليس بيانات حكومية","Bundled synthetic fixture, not government data"):v.governance.source_id||l("لم يقدم معرّف مصدر","No source ID supplied");
    const reviewNote=review?.attempts?l(`استبعدت المراجعة ${review.excluded_rows} من الصفوف للسنوات غير القابلة للمقارنة (${review.excluded_years.join("، ")}) وأعادت البناء مرة واحدة دون تغيير القيم.`,`Review excluded ${review.excluded_rows} row(s) for incomplete years (${review.excluded_years.join(", ")}) and rebuilt once without changing values.`):
      review?l("توقفت المراجعة دون إعادة بناء: لا يمكن إنشاء مقارنة من المدخلات المتاحة.","Review stopped without a rebuild: the supplied data could not support a comparison."):"";
    root.innerHTML=`<article class="block feature section-gap"><div class="action-row"><span class="pill">${demo?l("بيانات اصطناعية","Synthetic data"):l("بطاقة قرار التجربة","Pilot decision card")}</span>${packet.download?.[lang]?`<button type="button" id="factory-download" class="ghost">${l("نزّل النموذج HTML","Download HTML prototype")}</button>`:""}</div>
    <div class="card-top detail-line">${esc(v.opportunity[lang])}</div>
    <h2 class="detail-line">${esc(decisionTitle)}</h2>
    <dl class="factory-decision"><div><dt>${l("السبب","Reason")}</dt><dd>${esc(evidence)}</dd></div><div><dt>${l("المصدر","Source")}</dt><dd>${esc(source)}</dd></div><div><dt>${l("ما الذي لم يثبت؟","What is unproven?")}</dt><dd>${esc(gap)}</dd></div><div><dt>${l("الخطوة التالية","Next step")}</dt><dd>${esc(next)}</dd></div></dl>
    ${md?.status==="compatible"?`<p class="note detail-line">${esc(metricLabel||"")} · ${md.basis==="manifest"?esc(md.publisher):md.basis==="synthetic"?l("بطاقات مصادر اصطناعية","Synthetic source cards"):l("التوافق مبني على الإفادات، وليس تحققًا مستقلًا من طريقة القياس.","Compatibility is based on declarations, not independent verification of methodology.")}</p>`:""}
    ${reviewNote?`<p class="note detail-line">${esc(reviewNote)}</p>`:""}
    ${product?`<div class="factory-result"><div><h3>${esc(metricLabel||"")}</h3>${product.scope==="regional"?field(l("سنة المقارنة","Comparison year"),`<select id="factory-year">${[...new Set(product.rows.map(x=>x.year))].reverse().map(y=>`<option>${y}</option>`).join("")}</select>`):`<p class="note">${l("بيانات وطنية، وليست إقليمية","National, not regional data")} · <a href="https://data.worldbank.org/indicator/IT.NET.BBND.P2?locations=SA" target="_blank" rel="noopener noreferrer">ITU / WDI</a> · CC BY 4.0</p>`}<div id="factory-chart"></div></div>
    </div><details class="factory-scenario detail-line"><summary>${l("عرض سيناريو الجدوى الافتراضي","Show illustrative economics")}</summary><p>${l("النموذج المقترح: ترخيص التحليل والدعم، لا بيع البيانات الخام. الأرقام التالية افتراضات فقط، وليست إيرادات فعلية.","Proposed model: license analytics and support rather than reselling raw data. These are assumptions, not actual revenue.")}</p><p>${l("صافي الفترة المفترض","Illustrative period net")}: <strong><bdi>${month(product.economics.profit)} SAR</bdi></strong></p></details>`:""}</article>
    <div class="grid two section-gap"><article class="block"><h2>${l("ما عندنا من أدلة","Evidence on hand")}</h2><span class="pill">${status(v.market.status)}</span>
    <ul class="source-list">${v.market.context.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x[lang])}</a><small>${l("سياق فقط، وليس تحققًا من الطلب.","Context only, not customer validation.")}</small></li>`).join("")}</ul>
    <p>${Object.entries(v.market.counts).map(([k,val])=>`${kinds[k]}: ${val}`).join(" · ")}</p></article>
    <article class="block"><h2>${l("سجل الوكلاء والفحص","Agent and verification trace")}</h2>${gridTable([l("المرحلة","Stage"),l("الحالة","Status"),l("الوقت (ms)","Elapsed (ms)")],v.trace.map(x=>[stages[x.stage],metaStatus[x.status]||retryStatus[x.status]||status(x.status),x.elapsed_ms]))}${v.checks?`<p class="note">${Object.values(v.checks.tests).filter(Boolean).length}/${Object.keys(v.checks.tests).length} ${l("فحوص تقنية ناجحة","technical checks passed")}</p>`:""}</article></div>
    ${product&&!demo?`<form id="pilot-form" class="block section-gap"><h2>${l("قيّم التجربة الفعلية","Measure a real pilot")}</h2><p class="muted">${l("بعد التجربة على نفس المهمة، أدخل الوقت وعدد الادعاءات التي قدرت ترجعها لمصدرها. الرقم لا يُحفظ بعد إغلاق الصفحة.","After the same task, enter measured timings and the number of claims you could trace. Measurements are not retained after closing the page.")}</p><div class="formgrid">${[["manual",l("الزمن اليدوي (دقائق)","Manual time (minutes)"),.1,.1],["prototype",l("زمن النموذج (دقائق)","Prototype time (minutes)"),.1,.1],["claims",l("الادعاءات الرقمية (عدد)","Quantitative claims (count)"),1,1],["traceable",l("الموثّق منها (عدد)","Traceable claims (count)"),0,1]].map(([k,t,m,s])=>field(t,`<input type="number" name="${k}" min="${m}" step="${s}" required>`)).join("")}</div>${g.button(l("احسب نتائج التجربة","Calculate pilot results"),"ghost")}<p id="pilot-result" role="status"></p></form>`:""}`;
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
  mem.refresh=()=>{if(el.isConnected){output();updateScope();updateFeedback();}};
  mem.refresh();
  el.onsubmit=async e=>{
    e.preventDefault();
    if(mem.pending)return;
    snapshot();
    const f=new FormData(el), scope=f.get("scope"), regional=scope==="regional";
    const scenario=Object.fromEntries(["customers","price","adoption","development_cost","monthly_cost","months"].map(k=>[k,Number(f.get(k))]));
    const revision=mem.revision=(mem.revision||0)+1;
    mem.pending=true;mem.result=null;mem.dirty=false;mem.feedback=null;
    mem.refresh();
    try{
      const result=await api("factory",{scope,scenario,signals:mem.signals,...(regional?{regional_csv:f.get("regional_csv").replace(/^\uFEFF/,""),metadata_csv:f.get("metadata_csv").replace(/^\uFEFF/,""),source_id:f.get("source_id"),rights:f.get("rights"),permission_confirmed:f.has("permission")}:{})});
      if(revision!==mem.revision)return;
      mem.result=result;
      mem.feedback=result.factory.product?"success":result.factory.decision==="blocked"?"blocked":"needs_evidence";
    }catch(err){
      if(revision!==mem.revision)return;
      mem.feedback=/^Choose a valid aggregate CSV/.test(err.message)?"invalid_csv":"error";
    }finally{
      if(revision===mem.revision){
        mem.pending=false;
        mem.refresh();
        if(mem.result&&el.isConnected)$("#factory-output")?.focus();
      }
    }
  };
}
