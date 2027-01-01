const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Health check endpoint for GoDaddy / uptime monitors
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'esports-bangladesh', timestamp: new Date().toISOString() });
});

// Mount API application on /api
const apiApp = require('./api/index');
app.use('/api', apiApp);

// Route aliases for index bundles to guarantee single module identity
app.get(['/assets/index-v4-esbd.js', '/assets/index-v2.js'], (req, res) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.sendFile(path.join(__dirname, 'assets', 'index-DxaXhSva.js'));
});

// Dedicated route for Admin Command Deck
app.get(['/admin', '/admin.html', '/admin/*'], (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Dedicated route for The Connected Arena Design Direction Preview
app.get(['/preview', '/preview.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'preview.html'));
});

// Promotional Preview Video for Partners & Clients
app.get(['/promo', '/promo-preview', '/promo-preview.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'promo-preview.html'));
});

// Clean routes for static sub-pages
app.get(['/portfolio', '/portfolio.html', '/founder'], (req, res) => {
  res.sendFile(path.join(__dirname, 'portfolio.html'));
});

app.get(['/partners', '/partners.html', '/sponsors'], (req, res) => {
  res.sendFile(path.join(__dirname, 'partners.html'));
});

app.get(['/campus', '/campus.html', '/university'], (req, res) => {
  res.sendFile(path.join(__dirname, 'campus.html'));
});

app.get(['/newsroom', '/newsroom.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'newsroom.html'));
});

app.get(['/shop', '/shop.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'shop.html'));
});

app.get(['/terms', '/terms.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'terms.html'));
});

app.get(['/privacy', '/privacy.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'privacy.html'));
});

app.get(['/rules', '/rules.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'rules.html'));
});

app.get(['/player', '/player.html', '/player/:ign'], (req, res) => {
  res.sendFile(path.join(__dirname, 'player.html'));
});

// Serve static assets with no-cache headers for assets
app.use('/assets', express.static(path.join(__dirname, 'assets'), {
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  }
}));
app.use('/img', express.static(path.join(__dirname, 'public', 'img')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.get('/favicon.png', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'favicon.png'));
});
app.use(express.static(path.join(__dirname, 'public')));

// Block direct access to sensitive paths if ever requested
app.use(['/api/..', '/.env', '/server.js', '/package.json', '/package-lock.json', '/.git'], (req, res) => {
  res.status(403).json({ error: 'Forbidden' });
});

// SPA fallback: any other route sends index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🎮 E-SPORTS BANGLADESH Server is running on port ${PORT}`);
    console.log(`⚡ API endpoints live at /api`);
  });
}

module.exports = app;
