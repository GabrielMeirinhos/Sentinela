// ================================
// CONFIGURAÇÕES MQTT
// ================================
const MQTT_CONFIG = {
  host: 'bdffc9a5bf6e4bf28591393206fc27e0.s1.eu.hivemq.cloud',
  port: 8884,
  path: '/mqtt',
  username: 'sentinela',
  password: 'Sentinela123'
};

const TOPICS = ['sistema/rms', 'sistema/latencia', 'sistema/alerta'];
let client = null;
let isConnected = false;
const lastValues = {
  rms: { value: null, timestamp: null },
  latencia: { value: null, timestamp: null },
  alerta: { value: null, timestamp: null }
};

document.addEventListener('DOMContentLoaded', function() {
  if (sessionStorage.getItem('sentinela_logged_in') !== 'true') {
    window.location.href = '/';
    return;
  }
  
  initUI();
  autoConnect();
});

function initUI() {
  document.getElementById('connectBtn').addEventListener('click', connect);
  document.getElementById('disconnectBtn').addEventListener('click', disconnect);
  document.getElementById('clearLog').addEventListener('click', clearLog);
  updateStatus(false);
}

function autoConnect() {
  setTimeout(connect, 1000);
}

function generateClientId() {
  return 'sentinela-web-' + Math.random().toString(16).substr(2, 8);
}

function connect() {
  if (isConnected) return;
  
  log('🔄 Conectando ao broker MQTT...', 'system');
  
  client = new Paho.MQTT.Client(
    MQTT_CONFIG.host, MQTT_CONFIG.port, MQTT_CONFIG.path, generateClientId()
  );
  
  client.onConnectionLost = onConnectionLost;
  client.onMessageArrived = onMessageArrived;
  
  const options = {
    useSSL: true,
    userName: MQTT_CONFIG.username,
    password: MQTT_CONFIG.password,
    onSuccess: onConnect,
    onFailure: onConnectFailure,
    keepAliveInterval: 30
  };
  
  client.connect(options);
}

function disconnect() {
  if (client && isConnected) {
    client.disconnect();
  }
}

function onConnect() {
  isConnected = true;
  updateStatus(true);
  log('✅ Conectado ao MQTT!', 'system');
  
  TOPICS.forEach(topic => {
    client.subscribe(topic);
    log(`📡 Inscrito: ${topic}`, 'system');
  });
}

function onConnectFailure(error) {
  isConnected = false;
  updateStatus(false);
  log('❌ Erro de conexão: ' + error.errorMessage, 'system');
}

function onConnectionLost(response) {
  isConnected = false;
  updateStatus(false);
  if (response.errorCode !== 0) {
    log('⚠️ Conexão perdida', 'system');
  }
}

function onMessageArrived(message) {
  const topic = message.destinationName;
  const payload = message.payloadString;
  const timestamp = new Date().toLocaleTimeString('pt-BR');
  
  const topicKey = topic.replace('sistema/', '');
  log(`📨 ${topic}: ${payload}`, topicKey, timestamp);
  updateMetricCard(topic, payload, timestamp);
}

function updateMetricCard(topic, value, timestamp) {
  const key = topic.replace('sistema/', '');
  lastValues[key] = { value, timestamp };
  
  const valueEl = document.getElementById(key + 'Value');
  const timeEl = document.getElementById(key + 'Time');
  
  valueEl.textContent = value || '--';
  timeEl.textContent = timestamp;
}

function updateStatus(connected) {
  const statusEl = document.getElementById('connectionStatus');
  statusEl.textContent = connected ? 'Conectado' : 'Desconectado';
  statusEl.className = `status ${connected ? 'connected' : 'disconnected'}`;
}

function log(message, type = 'system', timestamp = new Date().toLocaleTimeString('pt-BR')) {
  const container = document.getElementById('logContainer');
  const line = document.createElement('div');
  line.className = `log-line ${type}`;
  line.innerHTML = `[${timestamp}] ${message}`;
  container.appendChild(line);
  container.scrollTop = container.scrollHeight;
}

function clearLog() {
  document.getElementById('logContainer').innerHTML = '';
}
