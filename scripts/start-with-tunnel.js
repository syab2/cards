/**
 * Скрипт для запуска приложения с автоматическим созданием туннеля
 * Запускает docker-compose и затем создаёт туннель
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Запуск приложения через Docker...\n');

// Запускаем docker-compose
const dockerProcess = spawn('docker-compose', ['up', '-d'], {
  stdio: 'inherit',
  shell: true,
  cwd: dirname(__dirname),
});

dockerProcess.on('exit', (code) => {
  if (code !== 0) {
    console.error(`\n❌ Docker-compose завершился с ошибкой (код ${code})`);
    process.exit(code);
  }

  console.log('\n✅ Приложение запущено!');
  console.log('⏳ Ожидание запуска сервисов (5 секунд)...\n');
  
  // Ждём 5 секунд для запуска сервисов
  setTimeout(() => {
    console.log('🌐 Запуск VK Tunnel...\n');
    
    // Запускаем туннель
    const tunnelProcess = spawn('npm', ['run', 'tunnel:start'], {
      stdio: 'inherit',
      shell: true,
      cwd: dirname(__dirname),
    });

    tunnelProcess.on('error', (error) => {
      console.error('❌ Ошибка запуска туннеля:', error.message);
      console.log('\n💡 Запустите туннель вручную:');
      console.log('   npm run tunnel:start');
    });

    tunnelProcess.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.error(`\n❌ Туннель завершился с кодом ${code}`);
      }
    });

    // Обработка сигналов
    process.on('SIGINT', () => {
      console.log('\n🛑 Остановка туннеля...');
      tunnelProcess.kill('SIGINT');
      process.exit(0);
    });
  }, 5000);
});

// Обработка сигналов
process.on('SIGINT', () => {
  console.log('\n🛑 Остановка...');
  dockerProcess.kill('SIGINT');
  process.exit(0);
});
