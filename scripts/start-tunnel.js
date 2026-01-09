/**
 * Скрипт для автоматического запуска VK Tunnel
 * Создаёт публичный HTTPS URL для локального приложения
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PORT = process.env.PORT || 3000;
const TUNNEL_PORT = process.env.TUNNEL_PORT || PORT;

console.log(`🚀 Запуск VK Tunnel для порта ${TUNNEL_PORT}...`);

// Запускаем VK Tunnel
const tunnelProcess = spawn('npx', ['-y', '@vkontakte/vk-tunnel', TUNNEL_PORT], {
  stdio: 'inherit',
  shell: true,
  cwd: join(__dirname, '..'),
});

tunnelProcess.on('error', (error) => {
  console.error('❌ Ошибка запуска VK Tunnel:', error.message);
  console.log('\n💡 Попробуйте установить VK Tunnel вручную:');
  console.log('   npm install -g @vkontakte/vk-tunnel');
  console.log('   или');
  console.log('   npm install --save-dev @vkontakte/vk-tunnel');
  process.exit(1);
});

tunnelProcess.on('exit', (code) => {
  if (code !== 0) {
    console.error(`\n❌ VK Tunnel завершился с кодом ${code}`);
    console.log('\n💡 Убедитесь, что:');
    console.log('   1. VK Tunnel установлен: npm install -g @vkontakte/vk-tunnel');
    console.log('   2. Порт', TUNNEL_PORT, 'доступен');
    console.log('   3. Приложение запущено на порту', TUNNEL_PORT);
    process.exit(code);
  }
});

// Обработка сигналов для корректного завершения
process.on('SIGINT', () => {
  console.log('\n🛑 Остановка VK Tunnel...');
  tunnelProcess.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  tunnelProcess.kill('SIGTERM');
  process.exit(0);
});
