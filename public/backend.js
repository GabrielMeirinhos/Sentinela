// ================================
// BACKEND - OTIMIZADO PARA SEUS DADOS REAIS
// ================================
const API_ENDPOINTS = {
  rms: '/api/sincrono/especificos/0',  // Seus dados RMS
  ms: '/api/sincrono/especificos/1'    // Seus dados MS
};

let rmsChart, msChart;

document.addEventListener('DOMContentLoaded', function() {
  if (sessionStorage.getItem('sentinela_logged_in') !== 'true') {
    window.location.href = '/';
    return;
  }
  
  // Inicializa após DOM completo
  setTimeout(initApp, 200);
});

function initApp() {
  initCharts();
  setupEventListeners();
  fetchAllData();
}

function initCharts() {
  const rmsCanvas = document.getElementById('rmsChart');
  const msCanvas = document.getElementById('msChart');
  
  if (!rmsCanvas || !msCanvas) {
    console.error('❌ Canvases não encontrados');
    return;
  }
  
  rmsChart = new Chart(rmsCanvas.getContext('2d'), getChartConfig('📊 RMS de Energia (Evento 0)'));
  msChart = new Chart(msCanvas.getContext('2d'), getChartConfig('🌐 Latência MS (Evento 1)'));
  
  console.log('✅ Charts criados');
}

function getChartConfig(title) {
  return {
    type: 'line',
    data: { datasets: [] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: { 
          display: true, 
          text: title, 
          font: { size: 16, weight: 'bold' },
          color: '#e2e8f0'
        },
        legend: { display: false }
      },
      scales: {
        x: { 
          title: { display: true, text: 'Hora do Evento', color: '#94a3b8' },
          ticks: { color: '#94a3b8' },
          grid: { color: 'rgba(148, 163, 184, 0.1)' }
        },
        y: { 
          title: { display: true, text: 'Valor', color: '#94a3b8' },
          ticks: { color: '#94a3b8' },
          grid: { color: 'rgba(148, 163, 184, 0.1)' },
          beginAtZero: true
        }
      },
      elements: { line: { tension: 0.4 } }
    }
  };
}

function setupEventListeners() {
  document.getElementById('refreshData').addEventListener('click', fetchAllData);
  document.getElementById('fetchRMS').addEventListener('click', () => fetchData('rms'));
  document.getElementById('fetchMS').addEventListener('click', () => fetchData('ms'));
}

async function fetchAllData() {
  showLoading(true, 'Atualizando todos...');
  try {
    console.log('🔄 Carregando RMS + MS...');
    await Promise.all([fetchData('rms'), fetchData('ms')]);
    updateLastUpdate();
  } catch (error) {
    console.error('Erro geral:', error);
  }
  showLoading(false);
}

async function fetchData(type) {
  try {
    const url = API_ENDPOINTS[type];
    console.log(`📡 ${type.toUpperCase()}:`, url);
    
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    console.log(`${type}: ${data.length} registros`, data.slice(-3));
    
    // Últimos 10 registros (seus dados reais!)
    const recentData = data.slice(-10).reverse();
    
    const chart = type === 'rms' ? rmsChart : msChart;
    const color = type === 'rms' ? '#38bdf8' : '#8b5cf6';
    const title = type === 'rms' ? 'RMS de Energia' : 'Latência MS';
    
    updateChart(chart, recentData, color, title);
    
  } catch (error) {
    console.error(`❌ Erro ${type}:`, error);
    throw error;
  }
}

function updateChart(chart, data, color, title) {
  if (data.length === 0) {
    console.log('Sem dados');
    return;
  }
  
  // Labels com hora real dos seus dados
  const labels = data.map(item => {
    try {
      const date = new Date(item.horaEvento);
      return date.toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
    } catch {
      return 'N/A';
    }
  });
  
  // Valores reais dos seus dados
  const values = data.map(item => {
    const value = parseFloat(item.valorEvento);
    return isNaN(value) ? 0 : value;
  });
  
  chart.data = {
    labels,
    datasets: [{
      label: title,
      data: values,
      borderColor: color,
      backgroundColor: color + '20',
      fill: true,
      tension: 0.4,
      pointRadius: 5,
      pointHoverRadius: 8,
      borderWidth: 3
    }]
  };
  
  chart.options.plugins.title.text = `${title} (${values.length} pontos)`;
  chart.update('active');
  console.log(`✅ Gráfico ${title} atualizado:`, values.slice(-3));
}

function showLoading(show, text = 'Carregando...') {
  const buttons = document.querySelectorAll('.controls button');
  buttons.forEach(btn => {
    btn.disabled = show;
    if (show) btn.innerHTML = `⏳ ${text}`;
  });
}

function updateLastUpdate() {
  const el = document.getElementById('lastUpdate');
  if (el) el.textContent = new Date().toLocaleString('pt-BR');
}

function logout() {
  sessionStorage.removeItem('sentinela_logged_in');
  window.location.href = '/';
}
