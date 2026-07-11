const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'm.b.e200610@gmail.com', // بريدك
        pass: 'cvae zehz zlkv zezr'  // "كلمة مرور التطبيقات" المكونة من 16 حرفاً من حساب جوجل
    }
});

app.post('/send-otp', (req, res) => {
    const userEmail = req.body.email;
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryTime = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const mailOptions = {
        from: '"M.BISSA Auth" <m.b.e200610@gmail.com>',
        to: userEmail,
        subject: 'رمز التحقق الخاص بك (OTP)',
        html: `
        <div style="font-family: system-ui, sans-serif; font-size: 14px; text-align: left; direction: ltr;">
          <p style="padding-top: 14px; border-top: 1px solid #eaeaea">To authenticate, please use the following One Time Password (OTP):</p>
          <p style="font-size: 22px"><strong>${otpCode}</strong></p>
          <p>This OTP will be valid for 15 minutes till <strong>${expiryTime}</strong>.</p>
          <p>Do not share this OTP with anyone. Beware of phishing scams.</p>
        </div>`
    };

    transporter.sendMail(mailOptions, (error) => {
        if (error) return res.status(500).json({ success: false, error: error.message });
        res.json({ success: true });
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

