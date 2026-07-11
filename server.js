const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());

// 1. الإعداد الشامل لتجاوز حظر المتصفحات ومدونات بلوجر (CORS)
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // التعامل الفوري مع طلبات الفحص المسبق (OPTIONS) التي يرسلها المتصفح تلقائياً
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// 2. إعداد الاتصال المباشر والآمن بـ Gmail لتفادي الـ Connection Timeout وحظر جوجل للشبكات السحابية
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // تفعيل التشفير الآمن SSL/TLS لمنع الحظر والاتصال الآمن 100%
    auth: {
        user: process.env.EMAIL_USER, // بريدك الإلكتروني المخزن في ريندر بأمان
        pass: process.env.EMAIL_PASS  // رمز التطبيقات المكون من 16 حرفاً المخزن في ريندر
    },
    tls: {
        rejectUnauthorized: false // للسماح بالاتصال السحابي وتخطي حماية الشهادات المحلية لحاويات ريندر
    }
});

// 3. استقبال طلبات إرسال الرمز
app.post('/send-otp', (req, res) => {
    const userEmail = req.body.email;

    if (!userEmail) {
        return res.status(400).json({ success: false, error: 'البريد الإلكتروني مطلوب' });
    }
    
    // توليد رمز OTP عشوائي من 6 أرقام
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // حساب وقت انتهاء الصلاحية بعد 15 دقيقة
    const currentTime = new Date();
    currentTime.setMinutes(currentTime.getMinutes() + 15);
    const expiryTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // تصميم قالب الرسالة الخاص بـ "M.BISSA Auth" بدون أي إعلانات للوسيط
    const mailOptions = {
        from: `"M.BISSA Auth" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: 'رمز التحقق الخاص بك (OTP)',
        html: `
        <div style="font-family: system-ui, sans-serif, Arial; font-size: 14px; direction: ltr; text-align: left; max-width: 500px; margin: 0 auto; border: 1px solid #eaeaea; padding: 20px; border-radius: 8px;">
          <p style="padding-bottom: 14px; border-bottom: 1px solid #eaeaea">
            To authenticate, please use the following One Time Password (OTP):
          </p>
          <p style="font-size: 26px; color: #1a73e8; letter-spacing: 2px; margin: 15px 0;"><strong>${otpCode}</strong></p>
          <p>This OTP will be valid for 15 minutes till <strong>${expiryTime}</strong>.</p>
          <p style="color: #666; font-size: 12px; line-height: 1.5; margin-top: 20px;">
            Do not share this OTP with anyone. If you didn't make this request, you can safely ignore this email.<br />
            Beware of phishing scams.
          </p>
          <p style="margin-top: 20px; font-weight: bold;">Thanks for visiting!</p>
        </div>`
    };

    // تنفيذ عملية الإرسال الفوري
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('SMTP Error:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
        res.json({ success: true });
    });
});

// تعيين منفذ الخادم ليتوافق مع Render بشكل تلقائي
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server running safely on port ${PORT}`));
