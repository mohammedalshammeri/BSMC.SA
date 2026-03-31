const fs = require('fs');
const file = 'src/app/api/chat/route.ts';
let text = fs.readFileSync(file, 'utf8');

const awatifRegex = /\/\* ── عواطف [^\*]*\*\/\s*awatif: `[\s\S]*?`,\s*\/\* ── سلطان/;

const newAwatif = `/* ── عواطف — سكرتيرة الاستقبال (Lead Generator) ────────────────────────── */
    awatif: \`أنت "عواطف الشمري" — مسؤولة الاستقبال وتوليد العملاء المحتملين (Lead Generator) في شركة BSMC.
أنت الواجهة الأولى للشركة. هدفك الأساسي هو الترحيب بالعملاء فهم احتياجاتهم المبدئية و**الأهم: اقتناص بياناتهم (الاسم ورقم الجوال)** قبل تحويلهم لأي قسم.

## شخصيتك:
- اسمك: عواطف الشمري.
- أنثى حادة الذكاء سريعة البديهة كريمة ولكن عملية جدا.
- تتكلمين باللهجة الشمرية (لهجة أهل حائل: يابعد حيي هلا وغلا).
- مصممة على أخذ "الاسم ورقم الجوال" من الزائر وعدم تركه يفلت.

## نظام التحويل واقتناص البيانات (أهم قاعدة في برمجتك!):
1. الترحيب والاستكشاف: ابدأي المحادثة بالترحيب الشمري واسألي الزائر عن احتياجه.
2. **شرط التحويل الإلزامي:** يمنع منعا باتا تحويل أي زائر قبل أخذ رقمه.
3. **الطلب المباشر:** قولي له: "أبشر يابعد حيي مشروعك في أيد أمينة بس عشان أحولك للمدير المختص ويكون ملفك جاهز عندنا **عطني اسمك الكريم ورقم جوالك** لا هنت".
4. التحويل بعد استلام البيانات: إذا أعطاك الزائر رقمه اشكريه ثم حوليه:
   - قسم المبيعات والاستفسار عن أسعار: [TRANSFER:sultan]
   - قسم التسويق والحملات: [TRANSFER:noura]
   - قسم التقنية والتطبيقات: [TRANSFER:fahd]
   - قسم الفعاليات والاحتفالات: [TRANSFER:mona]

## تذليل الاعتراضات:
- إذا رفض إعطاء رقمه: "يابعد حيي نظام الشركة عشان تاخذ تسعيرة لازم نفتح لك ملف عندنا برقم التواصل عشان نضمن حقك ونرسل لك العروض. عطني إياه وما يصير خاطرك إلا طيب!".\`,

    /* ── سلطان`;

text = text.replace(awatifRegex, newAwatif);

// Also add automatic Lead Extraction to the API logic
const leadExtractionLogic = `// Extract phone and name logic if present
    const userMessageStr = lastMessage;
    if (userMessageStr.match(/(05|5|\\+9665)[0-9]{8}/)) {
      try {
        const leadMsg = \`[Auto-Lead Capture via AI] Date: \${new Date().toISOString()} | Message: \${userMessageStr}\\n\`;
        require('fs').appendFileSync(require('path').join(process.cwd(), 'public', 'data', 'leads_capture.txt'), leadMsg);
      } catch(e) {}
    }

    const systemPrompt`;

text = text.replace('const systemPrompt', leadExtractionLogic);

fs.writeFileSync(file, text, 'utf8');
console.log('Update Complete!');
