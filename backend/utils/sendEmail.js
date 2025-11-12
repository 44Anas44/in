import nodemailer from 'nodemailer';

const sendEmail = async (to, subject, text) => {
  try {
    if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
      throw new Error('Missing email credentials in environment variables');
    }

    console.log('Email config:', {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS ? '****' : undefined,
      to,
      subject,
    });

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"BMS" <${process.env.MAIL_USER}>`,
      to,
      subject,
      text,
    });
    console.log('Email sent successfully to:', to);
  } catch (error) {
    console.error('Send email error:', error.message, error);
    throw new Error('Failed to send email: ' + error.message);
  }
};

export default sendEmail;