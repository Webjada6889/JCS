const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./database');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// ====================== PROJECTS API ======================
app.get('/api/projects', (req, res) => {
  const projects = db.prepare('SELECT * FROM projects ORDER BY year DESC').all();
  res.json(projects);
});

app.post('/api/projects', (req, res) => {
  const { title, category, year, description, image, client, link } = req.body;
  const stmt = db.prepare(`
    INSERT INTO projects (title, category, year, description, image, client, link)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(title, category, year, description, image, client, link);
  res.json({ success: true, id: result.lastInsertRowid });
});

app.put('/api/projects/:id', (req, res) => {
  const { id } = req.params;
  const { title, category, year, description, image, client, link } = req.body;
  db.prepare(`
    UPDATE projects SET title=?, category=?, year=?, description=?, image=?, client=?, link=?
    WHERE id=?
  `).run(title, category, year, description, image, client, link, id);
  res.json({ success: true });
});

app.delete('/api/projects/:id', (req, res) => {
  db.prepare('DELETE FROM projects WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// ====================== CONTACT FORM ======================
app.post('/api/contact', async (req, res) => {
  const { name, email, service, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: "Please fill all required fields" });
  }

  try {
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: `"Jada Studio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_EMAIL,
      replyTo: email,
      subject: `New Inquiry: ${service || 'General'}`,
      html: `
        <h2>New Project Inquiry</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Service:</strong> ${service || 'Not specified'}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `
    });

    res.json({ success: true, message: "Thank you! We'll get back to you soon." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to send message" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Jada Creative Studio running at http://localhost:${PORT}`);
  console.log(`📊 Admin → http://localhost:${PORT}/admin.html`);
});