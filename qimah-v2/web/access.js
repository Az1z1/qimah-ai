// Fictional positions in a local, metric grid. Never use these as Riyadh coordinates.
export const stops = Object.freeze([
  Object.freeze({id:"A", x:400, y:2400}), Object.freeze({id:"B",x:1800,y:1200}),
  Object.freeze({id:"C",x:3800,y:2200})
]);
export const facilities = Object.freeze([
  Object.freeze({id:"1",x:650,y:2350}), Object.freeze({id:"2",x:1810,y:2240}),
  Object.freeze({id:"3",x:2520,y:1950}), Object.freeze({id:"4",x:2150,y:2540}),
  Object.freeze({id:"5",x:3710,y:2100}), Object.freeze({id:"6",x:3600,y:480}), Object.freeze({id:"7",x:3700,y:900})
]);

// Assign each facility to exactly one nearest stop. Screen out sites outside
// the straight-line access threshold and the maximum feeder search band.
export function screenAccess(nodes, sites, walk, max = 2200) {
  if (!Number.isFinite(walk) || !Number.isFinite(max) || walk < 0 || max <= walk) throw new RangeError("Invalid distance band");
  const rows=sites.map(site=>{
    const nearest=nodes.map(stop=>({stop,distance:Math.hypot(stop.x-site.x, stop.y-site.y)}))
      .sort((a,b)=>a.distance-b.distance || a.stop.id.localeCompare(b.stop.id))[0];
    return {site,stop:nearest?.stop??null,distance:nearest?.distance??null,
      eligible:!!nearest && nearest.distance>walk && nearest.distance<=max};
  });
  const ranked=nodes.map(stop=>{
    const matches=rows.filter(r=>r.eligible&&r.stop.id===stop.id);
    return {stop, count:matches.length, matches, mean:matches.length?matches.reduce((sum,r)=>sum+r.distance,0)/matches.length:0};
  }).filter(x=>x.count).sort((a,b)=>b.count-a.count||a.mean-b.mean||a.stop.id.localeCompare(b.stop.id));
  return {rows,ranked};
}

const scenarios = [600,900,1200];
export function renderAccess({l,link,state}) {
  const result=state.active?screenAccess(stops,facilities,state.walk):null, top=result?.ranked[0];
  const n=(x)=>new Intl.NumberFormat(l("ar-SA","en"),{maximumFractionDigits:0}).format(x);
  const stopName=s=>l("المحطة ","Station ")+s.id;
  const siteName=s=>l("المرفق ","Facility ")+s.id;
  const dot=(p)=>[p.x/10+12,302-p.y/10];
  const marks=(items,kind)=>items.map(p=>{
    const [x,y]=dot(p);
    return kind==="stop"?`<g class="access-stop"><rect x="${x-9}" y="${y-9}" width="18" height="18" rx="4"/><text x="${x}" y="${y+4}">${p.id}</text></g>`:
      `<g class="access-site"><circle cx="${x}" cy="${y}" r="9"/><text x="${x}" y="${y+4}">${p.id}</text></g>`;
  }).join("");
  const lines=top?.matches.map(({site,stop})=>{const [x,y]=dot(site),[u,v]=dot(stop);return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>`;}).join("")||"";
  return `<section class="hero access-hero"><div class="wrap hero-grid"><div class="copy" data-enter>
    <span class="eyebrow">${l("قيمة / اكتشاف الفرص","QIMAH / OPPORTUNITY DISCOVERY")}</span>
    <h1>${l("اربط البيانات.<br><em>واكتشف فرصة جديدة.</em>","Connect data.<br><em>Discover an opportunity.</em>")}</h1>
    <p>${l("قيمة يساعد فرق البيانات على اكتشاف ما لا يظهر في مصدر واحد، وتحويله إلى فرصة قابلة للاختبار.","QIMAH helps data teams find what one source cannot show and turn it into an opportunity to test.")}</p>
    <div class="actions"><a class="primary" id="access-start" href="#access-case">${l("جرّب اكتشاف فرصة","Discover an opportunity")}</a></div>
    <p class="hero-note">${l("مشروع مستقل. لا توجد جهات حكومية متصلة بالنسخة الحالية.","Independent project. No government systems are connected.")}</p>
  </div><div class="app-frame access-preview" data-enter><div class="frame-head">${l("النقل + الصحة","TRANSPORT + HEALTH")}</div><div class="frame-inner"><span class="pill">${l("حالة تطبيقية ببيانات اصطناعية","USE CASE WITH SYNTHETIC DATA")}</span><h2>${l("أين نجرّب خدمة توصيل بين محطة ومرافق صحية؟","Where should we test a shuttle from a transit stop to health facilities?")}</h2><p>${l("طابق مواقع المحطات والمرافق، ثم اعرف أي محطة تستحق الدراسة أولًا، ولماذا.","Match stops to facilities and see which station to study first and why.")}</p></div></div></div></section>
  <section class="workspace" aria-labelledby="access-case"><div class="wrap">
    <div class="pagehead"><span class="eyebrow">01 / 02 / 03</span><h2 id="access-case" tabindex="-1">${l("اكتشف فرصة من مصدرين","Discover an opportunity from two sources")}</h2>
    <p>${l("المواقع افتراضية، وليست قياسات من الرياض. الربط والحساب يتمّان فعليًا داخل المتصفح.","Locations are fictional, not Riyadh measurements. Your browser computes the match and distances.")}</p></div>
    <div class="grid two access-sources">
      <article class="block"><div class="card-top">${l("المصدر ١ / النقل","SOURCE 1 / TRANSIT")}</div><h3>${l("محطات افتراضية","Fictional stops")}</h3><p>${stops.map(stopName).join(" · ")}</p><p class="muted">${l("نعرف وين تقع المحطات، لكن ما ندري وش المرافق اللي ممكن تخدمها.","We know where the stops are, but not which facilities they could serve.")}</p></article>
      <article class="block"><div class="card-top">${l("المصدر ٢ / الصحة","SOURCE 2 / HEALTH")}</div><h3>${l("مرافق صحية افتراضية","Fictional health facilities")}</h3><p>${facilities.map(s=>s.id).join(" · ")}</p><p class="muted">${l("نعرف مواقع المرافق، لكن ما ندري كم تبعد عن أقرب محطة.","We know facility locations, but not how far they are from transit.")}</p></article>
    </div>
    <form id="access-form" class="block access-controls section-gap"><label class="field"><span>${l("حدّ المسافة للفحص الأولي","Initial distance screen")}</span><select name="walk">${scenarios.map(x=>`<option value="${x}" ${state.walk===x?"selected":""}>${n(x)} ${l("متر","m")}</option>`).join("")}</select></label>
    <button class="primary" type="submit">${l(result?"أعد حساب الفرصة":"اربط البيانات",result?"Recalculate":"Link the data")}</button><small>${l("نفحص مسافة الخط المستقيم حتى ٢٢٠٠ متر، مو مسار المشي الفعلي.","We screen straight-line distances up to 2,200 m, not real walking routes.")}</small></form>
    ${result?`<article id="access-result" class="block access-brief section-gap" tabindex="-1">
      <div class="card-top">${l("النتيجة / فحص أولي","RESULT / INITIAL SCREEN")}</div>
      <h2>${top?l("افحص جدوى الربط من ","Study a shuttle from ")+stopName(top.stop):l("ما ظهرت فرصة ضمن الحد المختار","No candidate within the selected limits")}</h2>
      ${top?`<p>${l("هذه المحطة لها أكبر عدد مرافق ضمن نطاق الفحص بعد حساب المسافة لأقرب محطة:","This stop has the most facilities in the screening band after matching each facility to its nearest stop:")} <strong>${n(top.count)}</strong>.</p>`:""}
      <div class="grid two access-evidence">
      <figure class="access-map"><svg viewBox="0 0 420 325" role="img" aria-label="${l("مخطط افتراضي للمحطات والمرافق والروابط المرشّحة","Fictional schematic of stops, facilities, and candidate links")}"><g class="access-links">${lines}</g>${marks(stops,"stop")}${marks(facilities,"site")}</svg><figcaption>${l("المربعات محطات، والدوائر مرافق. الخطوط للمرشح الأول فقط.","Squares are stops, circles are facilities. Lines show the leading candidate only.")}</figcaption></figure>
      <div><h3>${l("وش طلع من الربط؟","What did the match reveal?")}</h3><ul>${result.ranked.map(x=>`<li>${stopName(x.stop)}: ${n(x.count)} ${l("ضمن النطاق","in range")}</li>`).join("")||`<li>${l("لا توجد مرافق مرشحة ضمن النطاق.","No facilities in the band.")}</li>`}</ul>
      <details><summary>${l("راجع المسافات اللي حسبناها","Inspect calculated distances")}</summary><ul>${result.rows.map(r=>`<li>${siteName(r.site)} → ${stopName(r.stop)} · ${n(r.distance)} ${l("متر","m")}</li>`).join("")}</ul></details></div></div>
      <div class="grid two section-gap"><div><h3>${l("وش نختبر ميدانيًا؟","What should we test in the field?")}</h3><p>${l("تحقّق من شبكة المشي والطلب أولًا. في تجربة محدودة، قارن وقت الوصول وسجّل عدد الرحلات وتكلفتها.","Verify walking routes and demand first. In a limited pilot, compare access time and track trips and cost per trip.")}</p></div><div><h3>${l("وين القيمة الاقتصادية؟","Where is the economic value?")}</h3><p>${l("تحسين الوصول وتقليل الوقت فرضيات نقيسها. الإيراد يتطلب جهة تدفع مقابل تشغيل الخدمة؛ المثال ما يثبت وجودها.","Improved access and time savings are hypotheses to measure. Revenue requires a paying customer; this example does not prove one exists.")}</p></div></div></article>`:""}
    <details class="block section-gap access-secondary"><summary>${l("استكشف الأمثلة الأخرى","Explore other examples")}</summary><p>${l("جرّب المرصد الوطني المبني على مؤشرات اتصال سعودية منشورة.","Try the national benchmark using published Saudi connectivity indicators.")}</p>${link("factory",l("افتح المرصد الوطني","Open national benchmark"))}</details>
  </div></section>`;
}
