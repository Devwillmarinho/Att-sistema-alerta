import { app, BrowserWindow, ipcMain, Notification } from 'electron';
import path from 'path';

let mainWindow: BrowserWindow | null = null;
let alarmTimer: NodeJS.Timeout | null = null;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      // nodeIntegration: false, // O padrão é false e é mais seguro
      contextIsolation: true, // O padrão é true e é mais seguro
      preload: path.join(__dirname, 'preload.js'), // Script  para rodar antes da página web.
    },
  });


  mainWindow.loadFile(path.join(__dirname, 'assets/index.html'));

  // Quando a janela for fechada, limpar a referência
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

app.whenReady().then(() => {
  createWindow();

  // Fecha a aplicação quando todas as janelas forem fechadas 
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
});

function showNotification(message: string) {
  new Notification({ title: 'Alarme!', body: message }).show();
  mainWindow?.webContents.send('alarm-triggered', message);
}

// Limpa qualquer alarme anterior
function clearAlarm() {
  if (alarmTimer) {
    clearInterval(alarmTimer); // Funciona para setTimeout e setInterval
    alarmTimer = null;
  }
}

ipcMain.on('set-alarm', (event, config: { type: string; value: any }) => {
  clearAlarm();

  const message = 'Seu intervalo terminou!';

  if (config.type === 'interval') {
    const intervalSeconds = Number(config.value);
    console.log(`Iniciando alarme de intervalo a cada ${intervalSeconds} segundos.`);
    // Dispara o alarme repetidamente
    alarmTimer = setInterval(() => {
      showNotification(message);
    }, intervalSeconds * 1000);
  } else if (config.type === 'time') {
    const [hour, minute] = config.value.split(':');
    const now = new Date();
    const alarmTime = new Date();
    alarmTime.setHours(parseInt(hour, 10), parseInt(minute, 10), 0, 0);

    // Se o horário já passou hoje, agenda para amanhã
    if (alarmTime <= now) {
      alarmTime.setDate(alarmTime.getDate() + 1);
    }

    const delay = alarmTime.getTime() - now.getTime();
    console.log(`Agendando alarme para ${alarmTime.toLocaleString()} (em ${delay / 1000}s).`);
    // Dispara o alarme uma única vez
    alarmTimer = setTimeout(() => {
      showNotification(message);
    }, delay);
  }
});

ipcMain.on('stop-alarm', () => {
  console.log('Parando alarme.');
  clearAlarm();
});
