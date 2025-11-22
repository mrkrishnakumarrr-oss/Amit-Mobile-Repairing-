
/**
 * AMIT MOBILE REPAIRING - BACKEND REFERENCE
 * 
 * This file provides the Node.js/Express implementation for the endpoints 
 * requested in the project specification. Use this logic to build the real backend.
 * 
 * Dependencies: express, puppeteer, nodemailer, twilio, cors, body-parser
 */

/*
const express = require('express');
const puppeteer = require('puppeteer');
const nodemailer = require('nodemailer');
const twilio = require('twilio');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// --- CONFIGURATION ---
const PORT = process.env.PORT || 5000;
const ADMIN_EMAIL = "mrkrishnakumarrr@gmail.com";
const SMTP_CONFIG = {
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: ADMIN_EMAIL,
    pass: process.env.SMTP_PASS // App Password from Google
  }
};
const TWILIO_CONFIG = {
  sid: process.env.TWILIO_SID,
  token: process.env.TWILIO_TOKEN,
  from: "whatsapp:+14155238886" // Sandbox Number
};

// --- HELPERS ---
const generatePdfBuffer = async (htmlContent) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
  const pdf = await page.pdf({ format: 'A4', printBackground: true });
  await browser.close();
  return pdf;
};

const sendEmail = async (to, subject, text, attachments = []) => {
  const transporter = nodemailer.createTransport(SMTP_CONFIG);
  await transporter.sendMail({
    from: `"Amit Mobile" <${ADMIN_EMAIL}>`,
    to,
    cc: ADMIN_EMAIL, // Always copy admin
    subject,
    text,
    attachments
  });
};

// --- ENDPOINTS ---

// 1. GET /customers (Search)
app.get('/api/customers', (req, res) => {
  const { search } = req.query;
  // Mock DB Query
  // const results = db.customers.find({ $or: [{name: search}, {phone: search}] });
  res.json({ success: true, data: [] }); 
});

// 2. POST /bills (Create Bill)
app.post('/api/bills', async (req, res) => {
  const billData = req.body;
  try {
    // const savedBill = await db.bills.save(billData);
    
    // Auto-Decrement Stock
    // billData.items.forEach(item => db.inventory.decrement(item.id, item.qty));
    
    res.json({ success: true, id: 'INV-2025-001', message: "Bill created" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 3. POST /bills/:id/generate-pdf (Download PDF)
app.post('/api/bills/:id/generate-pdf', async (req, res) => {
  const { html } = req.body; // Receive HTML string from frontend
  try {
    const pdfBuffer = await generatePdfBuffer(html);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': pdfBuffer.length
    });
    res.send(pdfBuffer);
  } catch (e) {
    res.status(500).send("Error generating PDF");
  }
});

// 4. POST /bills/:id/email (Send Email)
app.post('/api/bills/:id/email', async (req, res) => {
  const { customerEmail, html, billId } = req.body;
  try {
    const pdfBuffer = await generatePdfBuffer(html);
    await sendEmail(
      customerEmail,
      `Invoice #${billId} - Amit Mobile`,
      "Please find attached your invoice.",
      [{ filename: `Invoice_${billId}.pdf`, content: pdfBuffer }]
    );
    res.json({ success: true, message: "Email sent" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 5. POST /bills/:id/whatsapp (Send WhatsApp)
app.post('/api/bills/:id/whatsapp', async (req, res) => {
  const { customerPhone, customerName, billAmount, billUrl } = req.body;
  try {
    const client = twilio(TWILIO_CONFIG.sid, TWILIO_CONFIG.token);
    await client.messages.create({
      from: TWILIO_CONFIG.from,
      to: `whatsapp:+91${customerPhone}`,
      body: `Hello ${customerName}, your bill for ₹${billAmount} is generated. Download here: ${billUrl}`
    });
    res.json({ success: true, message: "WhatsApp sent" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
*/
