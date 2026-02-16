const db = require('../config/db');

// Simulate sending email and log to database
const sendEmail = async (toEmail, subject, body) => {
  try {
    // Insert email log into database
    const query = 'INSERT INTO email_logs (to_email, subject, body) VALUES (?, ?, ?)';
    const [result] = await db.execute(query, [toEmail, subject, body]);

    console.log(`✓ Email simulated and logged: ${toEmail} - ${subject}`);
    return { success: true, logId: result.insertId };
  } catch (error) {
    console.error('Email logging failed:', error.message);
    throw error;
  }
};

module.exports = { sendEmail };