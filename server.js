const express = require('express');
const cors = require('cors');
const compression = require('compression');
const path = require('path');
const https = require('https');
const http = require('http');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(compression());
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.static('public'));
app.use(express.json({ limit: '10mb' }));

// ✅ PROXY para APIs do backend (resolve CORS)
app.get('/api/sincrono', async (req, res) => {
  try {
    const data = await fetchApi('https://sentinela-0ar2.onrender.com/sincrono');
    res.json(data);
  } catch (error) {
    console.error('Erro /api/sincrono:', error.message);
    res.status(500).json({ error: 'Backend indisponível' });
  }
});

app.get('/api/sincrono/especificos/:tipo', async (req, res) => {
  try {
    const { tipo } = req.params;
    const url = `https://sentinela-0ar2.onrender.com/sincrono/especificos/${tipo}`;
    const data = await fetchApi(url);
    res.json(data);
  } catch (error) {
    console.error(`Erro /api/sincrono/especificos/${req.params.tipo}:`, error.message);
    res.status(500).json({ error: 'Endpoint indisponível' });
  }
});

// Função helper para fetch nativo (Node 18+)
async function fetchApi(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const req = lib.request(url, { 
      method: 'GET',
      headers: { 'User-Agent': 'Sentinela-Dashboard/1.0' }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve(data);
        }
      });
    });
    
    req.on('error', reject);
    req.end();
  });
}

// Rota principal - SPA
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Roteamento SPA (todas rotas servem index.html)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log('\n🚀 Sentinela Dashboard ONLINE!');
  console.log('📱 http://localhost:' + PORT);
  console.log('📊 APIs proxy: /api/sincrono');
  console.log('📡 MQTT: mqtt.html');
  console.log('🔄 Para parar: Ctrl+C\n');
});
