'use strict';

// ============================================================
// Конфигурация приложения
// Читает переменные окружения из .env и предоставляет их
// в едином объекте config. Все остальные слои приложения
// (services, controllers) получают настройки только отсюда.
// ============================================================

// Минимальный парсер .env — не требует внешних зависимостей.
// В production используйте dotenv или переменные процесса.
const fs = require('node:fs');
const path = require('node:path');

function loadEnvFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq < 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) process.env[key] = val;
    }
  } catch (e) {
    // .env может отсутствовать — это нормально, используем переменные процесса
  }
}

loadEnvFile(path.join(__dirname, '..', '..', '.env'));

const config = {
  port: parseInt(process.env.PORT || '8080', 10),
  dbPath: process.env.DB_PATH || './MyClient.sqlite',
  sessionSecret: process.env.SESSION_SECRET || 'myclient-demo-secret',
  env: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info'
};

module.exports = config;

