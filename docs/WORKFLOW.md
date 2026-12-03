# قيمة | من البيانات إلى نموذج قابل للتجربة

```mermaid
flowchart TD
  A["Public or authorized aggregated data"] --> B["Discovery: digital readiness opportunity"]
  B --> C["Market Research: context vs reported evidence"]
  C --> D["Governance: source and local-use rights"]
  D --> E{"Bundled public data or local-use rights confirmed?"}
  E -- No --> HOLD["Hold: no product built"]
  E -- Yes --> F["Build benchmark and business scenario"]
  F --> G{"Technical verification passes?"}
  G -- No --> FIX["Review format, coverage and source"]
  G -- Yes --> H["Testable prototype, not validated demand"]
  H --> I["Measure manual vs prototype times and source traceability"]
  H --> J["Offline HTML only for the bundled public data"]
```

## عرض عملي في دقيقة

1. افتح تبويب **المصنع** واختر المرصد الوطني.
2. اضغط **ابنِ النموذج واختبره**. ستشوف مرصد النطاق الثابت السعودي: في 2024 بلغ المؤشر **44.07 اشتراكًا لكل 100 شخص**، وفق ITU عبر البنك الدولي، وليس عدد الأسر ولا قياسًا إقليميًا.
3. اعرض سجل الوكلاء وحالة السوق. ستبقى «غير مثبت» بدون أدلة؛ إدخال ميزانية أو اهتمام بتجربة يغيّرها إلى «يحتاج مراجعة بشرية» وليس طلبًا مؤكدًا.
4. نزّل نموذج HTML الوطني لو تبي عرضه بدون إنترنت. وضّح أن الأرقام المالية فرضية للبرنامج والدعم، وليست إيرادًا محققًا.
5. سجّل وقتًا يدويًا ووقت النموذج ونسبة الادعاءات المرتبطة بمصدر **بعد** اختبار نفس المهمة. هذه طريقة قياس، وليست نتائج تجربة ميدانية حصلت بالفعل.

## مقارنة إقليمية

استخدم مدخلات مجمعة ومتجانسة فقط. الشكل التالي **عينة اختبار مصطنعة**، غير مناسب للاستنتاجات أو تقديمه كدليل سوقي:

```csv
region,year,internet_access_pct
riyadh,2025,95
makkah,2025,90
```

رموز المناطق: riyadh، makkah، madinah، qassim، eastern، asir، tabuk، hail، northern_borders، jazan، najran، al_bahah، al_jawf. أضف معرّف مصدر مجهول الهوية وحدد حالة الحقوق وأقرّ بالاستخدام المحلي. عند إلغاء الإقرار، توقّف الحوكمة البناء. عند اكتماله، يمكن تبديل سنة المقارنة داخل التطبيق فقط. تصدير الإقليمي معطل حتى لا يُفهم أن الإذن المحلي يغطي المشاركة.

## حالة المنتج

النسخة الحالية تبني نموذج الجاهزية الرقمية وتختبره تقنيًا، ولا تولّد تطبيقًا حرًا لأي قطاع. التحقق التجاري يحتاج مشاركة فعلية من مكتب بيانات، وتوثيقًا خارج النظام للطلب والحقوق. لا يوجد تقديم آلي لسدايا أو مشاركة أو تواصل أو شراء.
