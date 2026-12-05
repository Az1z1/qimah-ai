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

const scenarios = [600,900,1200,1800];
export function renderAccess({l,link,state}) {
  const result=state.active?screenAccess(stops,facilities,state.walk):null, top=result?.ranked[0];
  const example900=screenAccess(stops,facilities,900).ranked[0];
  const example1200=screenAccess(stops,facilities,1200).ranked[0];
  const ranking=result?[...result.ranked,...stops.filter(s=>!result.ranked.some(r=>r.stop.id===s.id)).map(stop=>({stop,count:0}))]:[];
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
  const bridgeResult=result?`<div class="bridge-outcome" role="status"><svg viewBox="0 0 200 24" preserveAspectRatio="none" aria-hidden="true"><path d="M48 0 V8 Q48 12 55 12 H145 Q152 12 152 8 V0 M100 12 V24"/></svg><div class="bridge-decision"><span>${l("نتيجة الربط","CONNECTION RESULT")}</span><strong>${top?`${stopName(top.stop)} · ${n(top.count)} ${l("مرافق","facilities")}`:l("لا يوجد مرشح ضمن الحد","No candidate in this range")}</strong><small>${top?l("فرصة أولية تحتاج تحققًا ميدانيًا","An initial opportunity requiring field validation"):l("خفّض الحد أو راجع مواقع المصادر","Lower the threshold or review source locations")}</small></div></div>`:"";
  const form = `<form id="access-form" class="access-controls"><label class="field"><span>${l("ابدأ الفحص من مسافة","Screen beyond")}</span><select name="walk">${scenarios.map(x=>`<option value="${x}" ${state.walk===x?"selected":""}>${n(x)} ${l("متر","m")}</option>`).join("")}</select></label><button class="primary" type="submit">${l(result?"أعد حساب الفرصة":"اربط البيانات",result?"Recalculate":"Link the data")}</button><small>${l("حتى ٢٢٠٠ متر بخط مستقيم، وليست مسافة مشي.","Up to 2,200 m straight-line, not a walking route.")}</small></form>`;
  return `<section class="hero access-hero"><div class="wrap hero-grid"><div class="copy" data-enter>
    <span class="eyebrow">${l("قيمة / استوديو الاكتشاف","QIMAH / DISCOVERY STUDIO")}</span>
    <h1>${l("اربط البيانات.<br>اكتشف فرصة جديدة.","Connect data.<br>Discover an opportunity.")}</h1>
    <p>${l("لفرق البيانات والابتكار: اربط مصدرين، افهم الدليل، وحدد فرصة تستحق التجربة وقياس أثرها.","For data and innovation teams: connect sources, understand the evidence, and choose an opportunity to test and measure.")}</p>
    <p class="hero-note">${l("مشروع مستقل؛ لا توجد جهات حكومية متصلة.","Independent project; no government systems are connected.")}</p>
  </div><div class="access-preview" data-enter><div class="preview-header"><span>${l("تجربة النقل × الصحة","TRANSIT × HEALTH")}</span><strong>${l("مواقع افتراضية · حساب فعلي","Fictional locations · real calculation")}</strong></div><h2>${l("أي محطة تستحق دراسة خدمة وصول؟","Which stop is worth studying for access?")}</h2><div class="access-bridge"><div><span>${n(stops.length)}</span><strong>${l("محطات نقل","Transit stops")}</strong><small>${l("المواقع وحدها لا تكشف المرافق القريبة","Locations alone do not reveal nearby facilities")}</small></div><div class="bridge-line" aria-hidden="true"><i></i><i></i><i></i></div><div><span>${n(facilities.length)}</span><strong>${l("مرافق صحية","Health facilities")}</strong><small>${l("المواقع وحدها لا تكشف بُعد المحطات","Locations alone do not reveal transit distances")}</small></div></div>${bridgeResult}${result?`<a class="primary" id="access-start" href="#access-result">${l("راجع النتيجة","Review result")}</a>`:form}</div></div></section>
  <section class="workspace" aria-labelledby="access-case"><div class="wrap">
    <div class="pagehead"><h2 id="access-case" tabindex="-1">${l("مصدران، وسؤال واحد","Two sources, one question")}</h2><p>${l("المواقع افتراضية وليست قياسات من الرياض. نربط أقرب محطة بكل مرفق ونحسب المسافات داخل المتصفح.","Locations are fictional, not Riyadh measurements. The browser matches every facility to its nearest stop.")}</p></div>
    <div class="grid two access-sources">
      <article class="block"><div class="card-top">${l("المصدر الأول: النقل","First source: transit")}</div><h3>${l("محطات افتراضية","Fictional stops")}</h3><p>${l("يوضح مواقع المحطات، لكنه لا يوضح المرافق القريبة منها.","Shows where stops are, but not the facilities nearby.")}</p></article>
      <article class="block"><div class="card-top">${l("المصدر الثاني: الصحة","Second source: health")}</div><h3>${l("مرافق صحية افتراضية","Fictional health facilities")}</h3><p>${l("يوضح مواقع المرافق، لكنه لا يوضح بعدها عن المحطات.","Shows where facilities are, but not their distance from stops.")}</p></article>
    </div>
    ${result?`<article id="access-result" class="block access-brief section-gap" tabindex="-1" aria-labelledby="result-title">
      <div class="card-top">${l("النتيجة / فحص أولي","RESULT / INITIAL SCREEN")}</div>
      <h2 id="result-title">${top?l("المرشّحة: ","Candidate: ")+stopName(top.stop):l("ما ظهرت محطة مرشّحة","No candidate stop found")}</h2>
      ${top?`<p>${l("اخترناها لأنها الأقرب إلى أكبر عدد من المرافق الواقعة خارج الحد المختار وحتى ٢٢٠٠ متر:","It is nearest to the most facilities beyond the selected threshold and within 2,200 m:")} <strong>${n(top.count)}</strong>.</p>`:`<p>${l("لا توجد مرافق بين الحد المختار و٢٢٠٠ متر من أقرب محطة. خفّض الحد وأعد الحساب، أو راجع مواقع المصادر.","No facilities lie between this threshold and 2,200 m from their nearest stop. Lower the threshold and recalculate, or review the locations.")}</p>`}
      ${form}
      <section class="station-ranking ${top?"has-candidate":"no-candidate"}" aria-labelledby="ranking-title"><div><h3 id="ranking-title">${top?l("ترتيب المحطات","Station ranking"):l("المحطات المفحوصة","Stops checked")}</h3><p>${top?l("عدد المرافق ضمن النطاق؛ عند التعادل تتقدم المحطة ذات متوسط المسافة الأقل.","Facilities in range; ties are ordered by shorter average distance."):l("لا توجد مرافق مؤهلة لأي محطة عند هذا الحد.","No stop has eligible facilities at this threshold.")}</p></div><ol>${ranking.map(r=>`<li><span>${stopName(r.stop)}</span><strong><bdi>${n(r.count)}</bdi> ${l("مرافق",r.count===1?"facility":"facilities")}</strong></li>`).join("")}</ol></section>
      <div class="threshold-explainer"><strong>${l("كيف يغيّر الحد الترشيح؟","How does the threshold change the result?")}</strong><p>${l("عند ٩٠٠ متر:","At 900 m:")} ${stopName(example900.stop)} (${n(example900.count)}) · ${l("عند ١٢٠٠ متر:","At 1,200 m:")} ${stopName(example1200.stop)} (${n(example1200.count)}). ${l("كلما ارتفع الحد، تُستبعد المرافق الأقرب منه؛ عدد المرافق وليس عدد الرحلات.","Raising the threshold excludes closer facilities; these are facility counts, not trips.")}</p></div>
      <div class="grid two access-evidence">
      <figure class="access-map"><svg viewBox="0 0 420 325" role="img" aria-label="${l("مخطط افتراضي للمحطات والمرافق والروابط المرشّحة","Fictional schematic of stops, facilities, and candidate links")}"><g class="access-links">${lines}</g>${marks(stops,"stop")}${marks(facilities,"site")}</svg><figcaption>${l("المربعات محطات، والدوائر مرافق. الخطوط للمرشح الأول فقط.","Squares are stops, circles are facilities. Lines show the leading candidate only.")}</figcaption></figure>
      <div><h3>${l("الدليل: المسافات المحسوبة","Evidence: calculated distances")}</h3><p>${l("لكل مرفق مرشّح، المسافة إلى أقرب محطة بخط مستقيم:","For each eligible facility, the straight-line distance to its nearest stop:")}</p><ul>${top?.matches.map(r=>`<li>${siteName(r.site)}: <bdi>${n(r.distance)} ${l("متر","m")}</bdi></li>`).join("")||`<li>${l("لا توجد مرافق مرشحة ضمن النطاق.","No facilities in the band.")}</li>`}</ul>
      <details><summary>${l("راجع المسافات اللي حسبناها","Inspect calculated distances")}</summary><ul>${result.rows.map(r=>`<li>${siteName(r.site)} → ${stopName(r.stop)} · ${n(r.distance)} ${l("متر","m")}</li>`).join("")}</ul></details></div></div>
      <section class="access-impact"><h3>${l("من الترشيح إلى تجربة قابلة للقياس","From a candidate to a measurable pilot")}</h3><p>${l("قبل التجربة، تحقق من مسارات المشي الفعلية والطلب والتصاريح. ثم قارن مع الوضع الحالي:","Before a pilot, verify walking routes, demand and permissions. Then compare with the current journey:")}</p><ul class="impact-measures"><li>${l("وقت الوصول","Access time")}</li><li>${l("عدد الرحلات","Number of trips")}</li><li>${l("تكلفة الرحلة","Cost per trip")}</li></ul><div class="impact-value"><p><strong>${l("الوفر المحتمل:","Potential savings:")}</strong> ${l("تقليل الوقت أو التكلفة فرضية تحتاج قياسًا ميدانيًا.","Reduced time or cost is a hypothesis requiring field measurement.")}</p><p><strong>${l("الإيراد:","Revenue:")}</strong> ${l("يتطلب جهة مستعدة للدفع؛ لا يثبت المثال وجودها.","Requires a willing payer; this example does not establish one.")}</p></div></section></article>`:""}
    <details class="block section-gap access-secondary"><summary>${l("استكشف الأمثلة الأخرى","Explore other examples")}</summary><p>${l("جرّب المرصد الوطني المبني على مؤشرات اتصال سعودية منشورة.","Try the national benchmark using published Saudi connectivity indicators.")}</p>${link("factory",l("افتح المرصد الوطني","Open national benchmark"))}</details>
  </div></section>`;
}
