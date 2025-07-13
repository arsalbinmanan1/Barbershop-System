// Test script to verify Gmail SMTP configuration
// Run with: node test-email.js

require('dotenv').config({ path: '.env.local' });
const nodemailer = require('nodemailer');

const testEmail = async () => {
  console.log('Testing Gmail SMTP configuration...');
  
  // Check if environment variables are set
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('❌ SMTP_USER and SMTP_PASS must be set in .env.local');
    return;
  }

  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Verify connection
    console.log('🔄 Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection verified successfully!');

    // Send test email
    console.log('📧 Sending test email...');
    const info = await transporter.sendMail({
      from: `"${process.env.SMTP_FROM_NAME || 'E & E Barbershop'}" <${process.env.SMTP_FROM_EMAIL}>`,
      to: process.env.SMTP_USER, // Send to yourself
      subject: 'Test Email - Barbershop System',
      html: `
        <h2>✅ Email System Working!</h2>
        <p>If you receive this email, your Gmail SMTP configuration is working correctly.</p>
        <p><strong>Configuration used:</strong></p>
        <ul>
          <li>Host: ${process.env.SMTP_HOST}</li>
          <li>Port: ${process.env.SMTP_PORT}</li>
          <li>User: ${process.env.SMTP_USER}</li>
          <li>From: ${process.env.SMTP_FROM_EMAIL}</li>
        </ul>
        <p>Your barbershop booking system is ready to send emails!</p>
      `,
    });

    console.log('✅ Test email sent successfully!');
    console.log('📧 Message ID:', info.messageId);
    console.log('📬 Check your email inbox for the test message');

  } catch (error) {
    console.error('❌ Error testing email configuration:');
    console.error(error.message);
    
    // Common error solutions
    if (error.message.includes('Invalid login')) {
      console.log('\n💡 Common solutions:');
      console.log('1. Make sure you\'re using an App Password, not your regular Gmail password');
      console.log('2. Ensure 2-Factor Authentication is enabled on your Gmail account');
      console.log('3. Double-check the SMTP_USER and SMTP_PASS values in .env.local');
    }
  }
};

testEmail(); 