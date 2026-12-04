export function render(g) {
  const {l,region,field,hosted}=g;
  const title=l("هل بياناتك تكفي لتجربة الفكرة؟","Is your data ready for a pilot?");
  const opts=(items)=>items.map(([v,t])=>`<option value="${v}">${t}</option>`).join("");
  const kinds=[["interview",l("مقابلة استكشافية","Discovery interview")],["usability",l("اختبار استخدام","Usability test")],["budget",l("إشارة ميزانية موثقة","Documented budget signal")],["pilot",l("اهتمام مكتوب بالتجربة","Written pilot interest")]];
  const schema="region,year,internet_access_pct";
  const labels=[l("اختر البيانات","Choose data"),l("ابنِ النموذج","Build prototype"),l("راجع القرار","Review decision")];
  const stepState=l("خطوات الاستخدام","Workflow steps");
  return region(`<section class="factory-shell" aria-labelledby="factory-title">
    <header class="factory-mast">
      <div><span class="eyebrow">QIMAH / ${l("مصنع منتجات البيانات","Data product factory")}</span>
      <h1 id="factory-title">${title}</h1>
      <p>${hosted?l("جرّب مؤشرًا سعوديًا منشورًا، أو شغّل مثالًا يوضح كيف يفحص قيمة البيانات قبل بناء النموذج.","Try a published Saudi indicator or run a walkthrough showing how QIMAH checks data before building a prototype."):l("جرّب مؤشرًا سعوديًا منشورًا، أو افحص بيانات مجمّعة مصرّحًا باستخدامها قبل بناء نموذج أولي.","Try a published Saudi indicator, or check authorized aggregates before building a prototype.")}</p></div>
      <div class="factory-seal" aria-hidden="true"><img src="/assets/logo.svg" width="48" height="48" alt=""></div>
    </header>
    <ol class="factory-steps" aria-label="${stepState}">${labels.map((x,i)=>`<li data-flow-step="${i+1}" ${i===0?'aria-current="step"':''}><b>0${i+1}</b><span>${x}</span></li>`).join("")}</ol>
    <form id="factory-form" class="factory-form">
    <article class="block factory-start"><div class="factory-input-head"><div>
      <div class="card-top">${l("01 / نقطة البداية","01 / START HERE")}</div>
      <h2>${l("اختر نقطة الانطلاق","Choose your starting point")}</h2></div>
      <span class="pill factory-scope-badge" id="factory-scope-badge"><span aria-hidden="true">●</span> <span></span></span>
    </div>
    <div class="factory-source-intro"><p id="factory-scope-copy"></p></div>
    <div class="factory-command"><button type="submit" id="factory-build" class="primary">${l("جرّب النموذج الوطني","Try the national prototype")}</button>
    <span class="muted">${l("بدون مفاتيح API أو مشاركة بيانات.","No API keys or external data sharing.")}</span></div>
    <div class="factory-alternatives"><button type="button" class="ghost" id="factory-use-data" ${hosted?"hidden":""}>${l("استخدم بياناتك","Use your data")}</button>
    <details class="factory-scope-choices"><summary>${l("تغيير المصدر أو تجربة الأمثلة","Change source or try examples")}</summary>
    ${field(l("نطاق النموذج","Prototype scope"),`<select name="scope">
      <optgroup label="${l("مصادر التحليل","Analysis sources")}">${opts([["national",l("المرصد الوطني • بيانات ITU المنشورة","National benchmark • published ITU data")],...(!hosted?[["regional",l("مقارنة المناطق • بيانات مصرّح بها","Regional benchmark • authorized data")]]:[])])}</optgroup>
      <optgroup label="${l("أمثلة توضيحية ببيانات اصطناعية","Walkthroughs with synthetic data")}">${opts([["traffic_demo",l("مثال المرور • بيانات اصطناعية","Traffic walkthrough • synthetic data")],["metadata_demo",l("اختلاف تعريف المؤشر • مثال اصطناعي","Metric definition mismatch • synthetic example")]])}</optgroup>
    </select>`)}</details></div>
    <div id="regional-fields" hidden>
    ${field(l("معرّف المصدر (بدون أسماء أو أسرار)","Source ID (no names or secrets)"),'<input name="source_id" placeholder="ICT-2025" maxlength="32" pattern="[a-zA-Z][a-zA-Z0-9_\\-]{2,31}">')}
    ${field(l("حقوق الاستخدام","Reuse rights"),`<select name="rights">${opts([["unknown",l("غير مؤكدة","Unconfirmed")],["authorized_internal",l("تصريح للاستخدام الداخلي","Authorized internal use")],["open_licensed",l("ترخيص مفتوح تمت مراجعته","Reviewed open licence")]])}</select>`)}
    ${field(l("جدول CSV مجمّع • نسب وصول الإنترنت لنفس التعريف والسنة","Aggregated CSV • internet access percentages with the same definition and year"),`<textarea name="regional_csv" rows="4" maxlength="12000" spellcheck="false" dir="ltr" placeholder="${schema}"></textarea>`)}
    <p class="note"><code>${schema}</code><br>${l("استخدم معرّفات المناطق مثل riyadh وmakkah؛ صفّان على الأقل للسنة نفسها. لا ترفع سجلات أشخاص.","Use region IDs such as riyadh and makkah, with at least two rows sharing a year. No personal records.")}</p>
    ${field(l("بطاقات المصادر (CSV)","Source metadata (CSV)"),'<textarea name="metadata_csv" rows="4" maxlength="24000" spellcheck="false" dir="ltr" placeholder="region,year,definition,publisher,source_ref"></textarea>')}
    <p class="note"><code>region,year,definition,publisher,source_ref</code><br>${l("أضف بطاقة لكل منطقة وسنة. اختر people_using لاستخدام الأفراد، أو households_connected لاتصال الأسر. اكتب اسم الجهة الناشرة ومرجعًا علنيًا أو معرّفًا غير حساس. لا تخلط التعريفين.","Add one card per region and year. Use people_using for individual usage or households_connected for household access. Enter the publisher and a public reference or non-sensitive ID. Do not mix definitions.")}</p>
    <label class="choice"><input name="permission" type="checkbox">${l("تحققت من الحق في الاستخدام المحلي ومن تجانس تعريف المؤشر","I checked internal-use rights and the indicator definition")}</label></div>
    <p id="factory-status" class="factory-status" role="status" aria-live="polite"></p>
    </article>
    <details class="block factory-options" ${hosted?"hidden":""}><summary>${l("أدلة الطلب والجدوى (اختياري)","Demand evidence and economics (optional)")}</summary>
    <div class="detail-line"><h3>${l("أدلة الطلب","Demand evidence")}</h3>
    <p class="muted">${l("توجه تنظيمي أو استخدام الإنترنت يعطي سياقًا، لكنه لا يثبت وجود عميل. سجّل ملاحظات اختبارك بمعرّفات مجهولة الهوية فقط.","Policy and internet usage provide context, not proof of a buyer. Record your own fieldwork using anonymous reference IDs only.")}</p>
    <div class="formgrid">${field(l("النوع","Type"),`<select id="signal-kind">${opts(kinds)}</select>`)}${field(l("المعرّف","Anonymized ID"),'<input id="signal-ref" placeholder="EVID-001" maxlength="32" autocomplete="off">')}${field(l("التاريخ","Date"),'<input id="signal-date" type="date">')}</div>
    <div class="actions"><button type="button" id="add-signal" class="ghost">${l("أضف إشارة","Add evidence")}</button></div>
    <div id="signal-list"></div>
    <details class="detail-line"><summary>${l("فرضيات نموذج العمل","Business model assumptions")}</summary><div class="formgrid detail-line">${[["customers",l("العملاء المحتملون","Potential customers"),3,0,1000000,1],["price",l("سعر شهري (ر.س.)","Monthly price (SAR)"),1500,0,1000000,.01],["adoption",l("التبني (%)","Adoption (%)"),50,0,100,.1],["development_cost",l("تكلفة التطوير","Development cost"),10000,0,100000000,.01],["monthly_cost",l("التشغيل الشهري","Monthly operating cost"),2000,0,100000000,.01],["months",l("عدد الأشهر","Period in months"),6,1,120,1]].map(([name,label,value,min,max,step])=>field(label,`<input name="${name}" type="number" value="${value}" min="${min}" max="${max}" step="${step}" required>`)).join("")}</div></details>
    </div></details>
    </form><div id="factory-output" tabindex="-1" role="region" aria-label="${l("نتيجة التحليل","Analysis result")}"></div></section>`);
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
  const working=()=>l("جارٍ تحليل البيانات…","Reviewing the data…");
  const scopeChoices=el.querySelector(".factory-scope-choices");
  scopeChoices.open=!!mem.scopeOpen;
  scopeChoices.ontoggle=()=>{mem.scopeOpen=scopeChoices.open};
  $("#factory-use-data").onclick=()=>{
    const picker=el.elements.scope;
    picker.value=picker.value==="regional"?"national":"regional";
    picker.dispatchEvent(new Event("change",{bubbles:true}));
    if(picker.value==="regional")el.elements.source_id.focus();
    else buildButton.focus();
  };
  function updateScope(){
    const regional=el.elements.scope.value==="regional";
    const mismatch=el.elements.scope.value==="metadata_demo";
    const demo=el.elements.scope.value==="traffic_demo"||mismatch;
    const fields=$("#regional-fields"), command=buildButton.parentElement;
    fields.hidden=!regional;
    const anchor=regional?fields:el.querySelector(".factory-source-intro");
    if(anchor.nextElementSibling!==command)anchor.after(command);
    const badge=$("#factory-scope-badge");
    badge.dataset.scope=demo?"demo":regional?"regional":"national";
    badge.lastElementChild.textContent=demo?l("مثال اصطناعي","Synthetic example"):regional?l("مدخلات محلية","Local inputs"):l("بيانات عامة منشورة","Published public data");
    $("#factory-scope-copy").textContent=mismatch?
      l("شاهد لماذا تتوقف المقارنة عندما يختلف تعريف المؤشر، حتى لو تطابقت السنة.","See why mixed definitions stop a comparison, even when the year matches."):
      demo?l("مثال تعليمي يوضح كيف يراجع النظام بيانات تجربة مرورية ويصحح المقارنة.","A fictional traffic case shows how QIMAH reviews and corrects a benchmark."):
      regional?l("قارن مناطق في سنة مشتركة بعد التحقق من اكتمال بطاقات المصدر وإقرار حقوق الاستخدام.","Compare regions in a shared year after supplying source cards and declaring reuse rights."):
      l("يعرض النموذج الوطني اتجاه اشتراكات النطاق الثابت عبر الزمن. ما يرتّب المناطق أو يختار موقع تجربة.","The national prototype shows fixed broadband trends over time. It does not rank regions or choose a pilot site.");
    $("#factory-use-data").textContent=regional?l("ارجع للمؤشر الوطني","Back to national data"):l("استخدم بياناتك","Use your data");
    el.classList.toggle("factory-running",!!mem.pending);
    for(const step of document.querySelectorAll("[data-flow-step]")){
      const n=Number(step.dataset.flowStep), current=mem.result?3:mem.pending?2:1;
      step.dataset.state=n===current?"current":n<current?"done":"next";
      if(n===current)step.setAttribute("aria-current","step");else step.removeAttribute("aria-current");
    }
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
    blocked:l("توقف التحليل. بطاقة القرار توضّح السبب.","The analysis stopped. The decision card explains why."),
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
    const measure=product&&!demo;
    const canTrial=v.decision==="limited_trial"&&!demo;
    const year=latest?.year;
    const kind=demo?l("مثال اصطناعي","Synthetic example"):product?.scope==="national"?l("بيانات وطنية منشورة","Published national data"):l("بيانات مقدَّمة للتحليل","Submitted data");
    root.innerHTML=`<article class="block factory-board section-gap" data-decision="${esc(v.decision)}" aria-labelledby="factory-result-heading">
    <header class="factory-result-head"><div>
      <div class="card-top">${l("03 / بطاقة القرار","03 / DECISION CARD")}</div>
      <h2 id="factory-result-heading">${esc(decisionTitle)}</h2>
      <p>${esc(v.opportunity[lang])}</p></div>
      <span class="pill">${kind}</span></header>
    <div class="factory-board-body">
      <div class="factory-decision">
        <div><h3>${l("وش يدعم القرار؟","What supports this decision?")}</h3><p>${esc(evidence)}</p></div>
        <div class="factory-next"><h3>${l("وش الخطوة الجاية؟","What should happen next?")}</h3><p>${esc(next)}</p></div>
        <div><h3>${l("وش اللي ما ثبت؟","What is still unproven?")}</h3><p>${esc(gap)}</p></div>
      </div>
      <section class="factory-proof" aria-label="${l("دليل القرار","Decision evidence")}">
        <h3>${l("دليل القرار","Decision evidence")}</h3>
        <dl class="factory-facts"><div><dt>${l("المصدر","Source")}</dt><dd>${product?.scope==="national"?'<a href="https://data.worldbank.org/indicator/IT.NET.BBND.P2?locations=SA" target="_blank" rel="noopener noreferrer">ITU / WDI</a> · CC BY 4.0':esc(source)}</dd></div>
        <div><dt>${l("التعريف","Definition")}</dt><dd>${esc(metricLabel||l("لم يتم التحقق من تعريف قابل للمقارنة","Comparable definition not established"))}</dd></div>
        <div><dt>${l("آخر سنة في الناتج","Latest year in result")}</dt><dd>${year??"—"}</dd></div></dl>
        ${md?.status==="compatible"&&md.basis!=="manifest"?`<p class="note">${md.basis==="synthetic"?l("بطاقات مصادر اصطناعية.","Synthetic source cards."):l("التوافق مبني على الإفادات، وليس تحققًا مستقلًا من طريقة القياس.","Compatibility is based on declarations, not independent verification of methodology.")}</p>`:""}
        ${product?`<div class="factory-result">${product.scope==="regional"?field(l("سنة المقارنة","Comparison year"),`<select id="factory-year">${[...new Set(rows.map(x=>x.year))].reverse().map(y=>`<option>${y}</option>`).join("")}</select>`):`<p class="note">${l("اتجاه وطني وليس مقارنة مناطق","National trend, not a regional comparison")}</p>`}<div id="factory-chart"></div></div>`:`<p class="note">${l("لا رسم ولا تصدير قبل اجتياز الفحوص المطلوبة.","No chart or export until the necessary checks pass.")}</p>`}
      </section>
    </div>
    ${reviewNote?`<p class="factory-review note">${esc(reviewNote)}</p>`:""}
    <div class="factory-result-actions">${packet.download?.[lang]?`<button type="button" id="factory-download" class="ghost">${l("نزّل النموذج HTML","Download HTML prototype")}</button>`:""}
    ${canTrial?`<button type="button" id="factory-open-pilot" class="primary">${l("خطّط لتجربة محدودة","Plan a limited pilot")}</button>`:""}
    ${!product?`<button type="button" id="factory-fix" class="ghost">${l("راجع المدخلات","Review inputs")}</button>`:""}</div>
    </article>
    ${g.hostedReview&&canTrial?`<section class="block section-gap" aria-labelledby="ai-review-title">
      <div class="card-top">AI / ${l("مراجعة اختيارية","OPTIONAL REVIEW")}</div>
      <h2 id="ai-review-title">${l("راجع المؤشر بالذكاء الاصطناعي","Review the indicator with AI")}</h2>
      <p>${l("يراجع النموذج أحدث خمس سنوات من المؤشرات الوطنية المنشورة فقط. ما يستلم ملفات أو أسئلة خاصة، ومقترحاته ليست قرارًا رسميًا.","The model reviews the latest five years of published national indicators only. It receives no private questions or files, and its suggestions are not official decisions.")}</p>
      <div class="actions"><button id="ai-review-button" class="ghost" type="button">${l("اعرض مراجعة الذكاء الاصطناعي","Show AI review")}</button></div>
      <p class="note" id="ai-review-status" role="status"></p><div id="ai-review-output"></div>
    </section>`:""}
    ${measure?`<details id="factory-pilot" class="block factory-disclosure"><summary>${canTrial?l("خطة تجربة محدودة","Limited pilot plan"):l("قياس استخدام النموذج • بعد المراجعة","Measure usage after review")}</summary>
      ${canTrial?`<dl class="factory-pilot-plan"><div><dt>${l("المهمة","Task")}</dt><dd>${l("خلّ فريقًا واحدًا يعد موجزًا لنفس المؤشر بالطريقة المعتادة ثم بالنموذج.","Ask one team to prepare the same indicator brief using its usual process and then the prototype.")}</dd></div>
      <div><dt>${l("مؤشرات النجاح","Success measures")}</dt><dd>${l("اتفق على الهدف قبل البدء: وقت أقل، وإمكانية تتبّع الأرقام إلى مصادرها. سجّل القياس أدناه.","Agree targets upfront: less time and traceable figures. Record the measurements below.")}</dd></div>
      <div><dt>${l("حدود التجربة","Pilot limits")}</dt><dd>${l("بيانات وطنية عامة؛ لا ترتيب للمناطق ولا اعتماد لإطلاق الخدمة.","Public national evidence only; no regional rankings or launch approval.")}</dd></div></dl>`:""}
      <form id="pilot-form"><p class="muted">${l("أدخل نتائج قياس فعلية لنفس المهمة. الأرقام لا تُحفظ بعد إغلاق الصفحة.","Enter observed measurements for the same task. They are not retained after closing the page.")}</p><div class="formgrid detail-line">${[["manual",l("الزمن اليدوي (دقائق)","Manual time (minutes)"),.1,.1],["prototype",l("زمن النموذج (دقائق)","Prototype time (minutes)"),.1,.1],["claims",l("الادعاءات الرقمية (عدد)","Quantitative claims (count)"),1,1],["traceable",l("الموثّق منها (عدد)","Traceable claims (count)"),0,1]].map(([k,t,m,s])=>field(t,`<input type="number" name="${k}" min="${m}" step="${s}" required>`)).join("")}</div>${g.button(l("احسب نتائج التجربة","Calculate pilot results"),"ghost")}<p id="pilot-result" role="status"></p></form></details>`:""}
    <details class="block factory-disclosure"><summary>${l("سجل الوكلاء والفحص","Agent and verification trace")}</summary>
      <ol class="factory-trace">${v.trace.map(x=>`<li><strong>${esc(stages[x.stage]||x.stage)}</strong><span>${esc(metaStatus[x.status]||retryStatus[x.status]||status(x.status))}</span><bdi>${esc(x.elapsed_ms)} ms</bdi></li>`).join("")}</ol>
      ${v.checks?`<p class="note">${Object.values(v.checks.tests).filter(Boolean).length}/${Object.keys(v.checks.tests).length} ${l("فحوص تقنية ناجحة","technical checks passed")}</p>`:""}</details>
    <details class="block factory-disclosure"><summary>${l("أدلة السوق والجدوى","Market evidence and economics")}</summary>
      <div class="detail-line"><span class="pill">${status(v.market.status)}</span>
      <ul class="source-list">${v.market.context.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x[lang])}</a><small>${l("سياق فقط، وليس تحققًا من الطلب.","Context only, not customer validation.")}</small></li>`).join("")}</ul>
      <p>${Object.entries(v.market.counts).map(([k,val])=>`${kinds[k]}: ${val}`).join(" · ")}</p></div>
      ${product?`<div class="factory-scenario detail-line"><h3>${l("سيناريو الجدوى الافتراضي","Illustrative economics")}</h3><p>${l("النموذج المقترح: ترخيص التحليل والدعم، لا بيع البيانات الخام. الأرقام التالية افتراضات فقط، وليست إيرادات فعلية.","Proposed model: license analytics and support rather than reselling raw data. These are assumptions, not actual revenue.")}</p><p>${l("صافي الفترة المفترض","Illustrative period net")}: <strong><bdi>${month(product.economics.profit)} SAR</bdi></strong></p></div>`:""}
    </details>`;
    const ai=$("#ai-review-button");
    if(ai)ai.onclick=async()=>{
      const message=$("#ai-review-status"), target=$("#ai-review-output"), revision=mem.revision;
      ai.disabled=true;
      message.textContent=l("جارٍ جلب المراجعة…","Fetching the review…");
      try{
        const data=await api("public-review",{lang});
        if(!ai.isConnected||mem.revision!==revision)return;
        const groups=[["observations",l("ملاحظات","Observations")],["candidate_services",l("فرضيات للاختبار","Hypotheses to test")],["evidence_gaps",l("أدلة ناقصة","Evidence gaps")]];
        target.innerHTML=`<p class="note">${esc(data.model)} · <bdi>${esc(data.generated_at.slice(0,16).replace("T"," "))} UTC</bdi>${data.cached?" · "+l("مراجعة محفوظة مؤخرًا","Recent cached review"):""}</p><div class="grid three detail-line">${groups.map(([k,title])=>`<article class="block"><h3>${title}</h3><ul>${data.review[k].map(text=>`<li>${esc(text)}</li>`).join("")}</ul></article>`).join("")}</div>`;
        message.textContent=l("المراجعة متوفرة أدناه.","Review available below.");
      }catch{
        if(ai.isConnected)message.textContent=l("المراجعة غير متاحة حاليًا. نتيجة المؤشر وتقريره ما زالت تعمل.","AI review is temporarily unavailable. The benchmark and report still work.");
      }finally{
        if(ai.isConnected)ai.disabled=false;
      }
    };
    if($("#factory-open-pilot"))$("#factory-open-pilot").onclick=()=>{
      const panel=$("#factory-pilot");panel.open=true;panel.querySelector("summary").focus();
    };
    if($("#factory-fix"))$("#factory-fix").onclick=()=>{
      if(el.elements.scope.value==="regional")(metaIssue?el.elements.metadata_csv:el.elements.source_id).focus();
      else{scopeChoices.open=true;el.elements.scope.focus();}
    };
    function chart(){
      const target=$("#factory-chart");if(!target)return;
      const y=$("#factory-year")?.value, values=y?rows.filter(x=>String(x.year)===y):rows;
      const limit=product.unit==="pct"?100:Math.max(1,...values.map(x=>x.value));
      const amount=x=>month(x.value)+(product.unit==="pct"?"%":"");
      const table=gridTable([y?l("المنطقة","Region"):l("السنة","Year"),l("القيمة","Value")],values.map(x=>[y?x[lang]:x.year,amount(x)]));
      const graphic=y?`<ul class="benchmark-list" aria-hidden="true">${values.map(x=>`<li><span>${esc(x[lang])}</span><meter min="0" max="${limit}" value="${x.value}"></meter><bdi>${amount(x)}</bdi></li>`).join("")}</ul>`:nationalTrend(values,limit);
      target.innerHTML=`${graphic}<details class="factory-table"><summary>${l("جدول القيم","View data table")}</summary>${table}</details>`;
      function nationalTrend(points,max){
        const end=points.at(-1);
        if(!end)return "";
        const first=points[0], x=p=>37+287*(p.year-first.year)/Math.max(1,end.year-first.year), cy=p=>125-100*p.value/max;
        const d=points.map((p,i)=>`${i?"L":"M"}${x(p).toFixed(1)},${cy(p).toFixed(1)}`).join(" ");
        return `<div class="factory-trend-caption"><strong><bdi>${amount(end)}</bdi></strong><span>${l("لكل 100 شخص","per 100 people")} · ${end.year}</span></div>
          <svg class="factory-trend" viewBox="0 0 352 151" dir="ltr" aria-hidden="true">
            <defs><linearGradient id="factory-area" x2="0" y2="1"><stop stop-color="#6d68e3" stop-opacity=".3"/><stop offset="1" stop-color="#6d68e3" stop-opacity="0"/></linearGradient></defs>
            <path d="M37 25H324 M37 75H324 M37 125H324" fill="none" stroke="#dce3f3"/>
            <text x="32" y="28" text-anchor="end">${month(max)}</text><text x="32" y="129" text-anchor="end">0</text>
            <text x="37" y="146">${first.year}</text><text x="324" y="146" text-anchor="end">${end.year}</text>
            <path d="${d} L${x(end)},125 L37,125 Z" fill="url(#factory-area)"/>
            <path d="${d}" fill="none" stroke="#4b43d7" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="${x(end)}" cy="${cy(end)}" r="4.6" fill="#4b43d7" stroke="#fff" stroke-width="2"/>
          </svg>`;
      }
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
      const result=await api("factory",g.hosted?{scope}:{scope,scenario,signals:mem.signals,...(regional?{regional_csv:f.get("regional_csv").replace(/^\uFEFF/,""),metadata_csv:f.get("metadata_csv").replace(/^\uFEFF/,""),source_id:f.get("source_id"),rights:f.get("rights"),permission_confirmed:f.has("permission")}:{})});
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
