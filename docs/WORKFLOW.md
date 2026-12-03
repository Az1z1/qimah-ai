# سير العمل | QIMAH Workflow

```mermaid
flowchart TD
  INPUT["Select source: published / synthetic / local file / public URL"] --> C["1. Coordinator: set the plan"]
  C --> P["2. Data Discovery & Quality: profile tables"]
  P --> D{"Usable data?"}
  D -- "No" --> STOP["Stop: insufficient data"]
  D -- "Yes" --> O["3. Opportunity Discovery"]
  O --> E["4. Economic Analysis: flag assumptions"]
  E --> G["5. Governance: screen restrictions"]
  G --> V["6. Verification"]
  V --> RETRY{"Zero matching keys and retries available?"}
  RETRY -- "Yes: reanalyze with weak links removed" --> O
  RETRY -- "No" --> OUT["Return evidence, limits and governance status"]
  OUT --> BRIEF["Download decision brief • Arabic or English"]
```

## تجربة دقيقة واحدة

1. افتح النسخة الجديدة على `127.0.0.1:8502` واعرض مصدر مؤشرات الاتصال في السعودية وتغطيتها للفترة 2015–2024.
2. افتح **موجز القرار**. اعرض مؤشر اشتراكات النطاق الثابت وبيّن أن الرقم وطني، فلا يثبت الطلب الإقليمي.
3. افتح **المحاكي**، وعدّل افتراض التبني وقارن السيناريوهات. هذا حساب مستقل مبني على مدخلاتك، ولا يتحول إلى دليل سوقي.
4. نزّل **موجز القرار** كملف HTML قابل للفتح بدون إنترنت. راجع فيه المصدر، الفترة، القيود والخطوة التالية.
5. إذا سُئلت كيف تقيس القيمة، اقترح مقارنة زمن إعداد الموجز بموجز يدوي على نفس البيانات، وقياس نسبة الادعاءات الرقمية القابلة للتتبع إلى مصادرها.

## ماذا يحدث عند الفشل؟

- ملف غير صالح أو مصدر يعيد خطأ: ترجع الواجهة رسالة واضحة وتتيح إعادة الاختيار.
- جداول بلا مفاتيح متطابقة: يعيد الوكيل التحقق المسار، ولا يدّعي علاقة غير مدعومة.
- مؤشرات حقوق أو خصوصية: يوضح الموجز أن الاستخدام موقوف أو يحتاج مراجعة بشرية. لا يعتبر التقرير إذنًا أو اعتمادًا.
