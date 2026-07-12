const express = require('express');
const app = express();
app.use(express.json());

// تفعيل الـ CORS لتجاوز حظر المتصفحات وبلوجر بالكامل
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

// 📌 قائمة الروابط الخاصة بك (يتم التناوب بينها تلقائياً)
const googleUrls = [
    "https://script.google.com/macros/s/AKfycbwiAY6M70Mkx_Lup2oChtYTIazqttwEqCYNqNNjN_3LVxHGBTZMr8kwlSfQGWL2IqWRig/exec", // الرابط 1
    "https://script.google.com/macros/s/AKfycbx46VPO1bP6IZfn1-334GOpl2LT1ZslNmkWlUe88h6aONNh_bEqYK3MZKBSrlryuZa09A/exec", // الرابط 2
    // يمكنك إضافة الرابط الثالث والرابع هنا مستقبلاً بنفس الشكل تفصل بينهم بفاصلة
];

// عداد لتوزيع الإرسال بالتناوب
let urlCounter = 0;

app.post('/send-otp', async (req, res) => {
    const userEmail = req.body.email;
    if (!userEmail) return res.status(400).json({ success: false, error: 'البريد الإلكتروني مطلوب' });

    // اختيار الرابط الحالي بناءً على العداد
    const currentScriptUrl = googleUrls[urlCounter % googleUrls.length];
    urlCounter++; // زيادة العداد للطلب القادم

    try {
        // تحويل البيانات لـ Form Data كالعادة لتخطي حظر جوجل المباشر من السيرفر
        const formData = new URLSearchParams();
        formData.append('email', userEmail);

        const response = await fetch(currentScriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });
        
        // هنا السيرفر يستطيع قراءة رد جوجل الحقيقي وإفادة المتصفح بدقة
        if (response.ok) {
            res.json({ success: true });
        } else {
            res.status(500).json({ success: false, error: 'فشل الإرسال من خادم جوجل المختار' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Load Balancer Active with ${googleUrls.length} accounts.`));
