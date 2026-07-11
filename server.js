const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// إعداد الاتصال الآمن بـ Gmail باستخدام متغيرات البيئة (Environment Variables)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // سيقرأ البريد تلقائياً من خانة الكي المخصصة له
        pass: process.env.EMAIL_PASS  // سيقرأ كلمة مرور التطبيقات المكونة من 16 حرفاً تلقائياً
    }
});

app.post('/send-otp', (req, res) => {
    const userEmail = req.body.email;
    
    // 1. توليد رمز OTP عشوائي من 6 أرقام
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // 2. حساب وقت انتهاء الصلاحية بعد 15 دقيقة تلقائياً
    const currentTime = new Date();
    currentTime.setMinutes(currentTime.getMinutes() + 15);
    const expiryTime = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // 3. صياغة قالب الرسالة بالتصميم الاحترافي الخاص بك بدون أي وسيط أو إعلانات
    const mailOptions = {
        from: `"M.BISSA Auth" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: 'رمز التحقق الخاص بك (OTP)',
        html: `
        <div style="font-family: system-ui, sans-serif, Arial; font-size: 14px; direction: ltr; text-align: left;">
          <p style="padding-top: 14px; border-top: 1px solid #eaeaea">
            To authenticate, please use the following One Time Password (OTP):
          </p>
          <p style="font-size: 22px; color: #1a73e8;"><strong>${otpCode}</strong></p>
          <p>This OTP will be valid for 15 minutes till <strong>${expiryTime}</strong>.</p>
          <p>
            Do not share this OTP with anyone. If you didn't make this request, you can safely ignore this email.<br />
            Beware of phishing scams.
          </p>
          <p>Thanks for visiting!</p>
        </div>`
    };

    // 4. عملية الإرسال الفوري للمستلم
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('SMTP Error:', error);
            return res.status(500).json({ success: false, error: error.message });
        }
        // إرجاع استجابة نجاح للمتصفح دون كشف الرمز في الشبكة لأمان أعلى
        res.json({ success: true });
    });
});

// تعيين المنفذ تلقائياً ليتوافق مع منصة Render
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running safely on port ${PORT}`));
