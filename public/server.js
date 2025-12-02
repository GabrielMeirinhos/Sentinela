const express = require('express');
const cors = require('cors');
const compression = require('compression');
const path = require('path');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ CORS TOTAL - PERMITE TUDO
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(compression());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// ✅ PROXY BACKEND - SEUS ENDPOINTS REAIS
app.get('/api/sincrono', (req, res) => {
  console.log('📡 Proxy /sincrono');
  proxyRequest('https://sentinela-0ar2.onrender.com/sincrono', res);
});

app.get('/api/sincrono/especificos/:tipo', (req, res) => {
  const { tipo } = req.params;
  console.log(`📡 Proxy /sincrono/especificos/${tipo}`);
  proxyRequest(`https://sentinela-0ar2.onrender.com/sincrono/especificos/${tipo}`, res);
});

// Função proxy robusta
function proxyRequest(targetUrl, res) {
  https.get(targetUrl, {
    headers: {
      'User-Agent': 'Sentinela-Proxy/1.0',
      'Accept': 'application/json'
    }
  }, (apiRes) => {
    let data = '';
    
    console.log(`${targetUrl} → ${apiRes.statusCode}`);
    
    apiRes.on('data', chunk => data += chunk);
    apiRes.on('end', () => {
      try {
        const jsonData = JSON.parse(data);
        res.json(jsonData);
        console.log(`✅ Proxy OK: ${jsonData.length} registros`);
      } catch (e) {
        res.status(500).json({ error: 'JSON inválido', raw: data });
      }
    });
  }).on('error', (err) => {
    console.error('❌ Proxy erro:', err.message);
    res.status(500).json({ error: err.message });
  });
}

// SPA Routes
app.get(['/', '/mqtt.html', '/backend.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('\n🚀 Sentinela Dashboard + Proxy CORS');
  console.log(`📱 http://localhost:${PORT}`);
  console.log('✅ Teste APIs:');
  console.log('   http://localhost:3000/api/sincrono');
  console.log('   http://localhost:3000/api/sincrono/especificos/0');
  console.log('   http://localhost:3000/api/sincrono/especificos/1');
});
