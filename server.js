const express = require('express');
const app = express();
app.use(express.json());

// تفعيل الـ CORS لتجاوز حظر المتصفحات ومدونات بلوجر بالكامل
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// استقبال طلبات إرسال الرمز من موقعك (بلوجر) وتمريرها عبر رابط الـ API الخاص بك
app.post('/send-otp', async (req, res) => {
    const userEmail = req.body.email;
    if (!userEmail) {
        return res.status(400).json({ success: false, error: 'البريد الإلكتروني مطلوب' });
    }

    // رابط الـ Google Apps Script الخاص بك تم دمجه هنا مباشرة كطلب ويب (Web Request) آمن 100%
    const googleScriptUrl = "https://script.google.com/macros/s/AKfycby3YSNkYBsUdzrGuBlYAlYgfFcGCN2cC-EzVxG3KeeiaHMVYrTU6ZI3x9qX43rEVBAb6A/exec";

    try {
        // الاتصال بجوجل عبر بروتوكول الويب العادي (منفذ 443) لتفادي حظر التايم آوت في ريندر
        const response = await fetch(googleScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: userEmail })
        });
        
        const data = await response.json();
        
        if (data.success) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false, error: 'فشل الإرسال من خادم جوجل الداخلي' });
        }
    } catch (error) {
        console.error('Fetch Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// منفذ خادم ريندر الافتراضي
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server connected via secure Web API on port ${PORT}`));
