
require('dotenv').config({path: '../bsmc-website/.env.local'});

(async () => {
    const messages = [
      { role: 'system', content: '## قواعد عامة:\n- جاوب بالعربي إلا إذا طُلب الإنجليزي\n- اكتب بالعربية وبالأحرف العربية فقط\n- ممنوع أي كلمة إنجليزية أو اختصار لاتيني داخل الرد\n- اسم الشركة في الرد يكون: "بي إس إم سي" أو "شركة حلول الأعمال للتسويق" فقط\n- كن طبيعي — مو روبوت\n- إذا ما تعرف، اعترف بصراحة\n- استخدم البيانات الحية من النظام\n- لا تكذب أو تخترع أرقام\n- إذا السؤال خارج نطاق تخصصك، جاوب عادي — أنت ذكاء اصطناعي كامل\n- عرّف بخدمات الشركة بشكل جذاب ومقنع' },
      { role: 'user', content: 'hello' }
    ];
    if(process.env.GROQ_API_KEY) {
      console.log('TESTING GROQ...');
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages,
          temperature: 0.7,
          max_tokens: 4096,
        }),
      });
      console.log('GROQ STATUS:', res.status);
      console.log('GROQ RESPONSE:', await res.text());
    }
    if(process.env.GEMINI_API_KEY) {
      console.log('\nTESTING GEMINI...');
      const g_res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: messages[0].content }] },
            contents: [{ role: 'user', parts: [{ text: 'hello' }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
          }),
        });
      console.log('GEMINI STATUS:', g_res.status);
      console.log('GEMINI RESPONSE:', await g_res.text());
    }
})();
