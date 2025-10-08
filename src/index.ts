// Declaração para o TypeScript entender a API exposta pelo preload.ts
declare global {
  interface Window {
    electronAPI: {
      send: (channel: string, data?: any) => void;
      on: (channel: string, func: (...args: any[]) => void) => void;
    };
  }
}

const startAlarmButton = document.getElementById('start-alarm');
const stopAlarmButton = document.getElementById('stop-alarm');
const intervalInput = document.getElementById('interval') as HTMLInputElement;
const timeInput = document.getElementById('time') as HTMLInputElement;
const statusMessage = document.getElementById('status-message');
const alarmTypeRadios = document.querySelectorAll<HTMLInputElement>('input[name="alarm-type"]');
const intervalGroup = document.getElementById('interval-group');
const timeGroup = document.getElementById('time-group');

// Controla qual campo de input é exibido
alarmTypeRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    if (intervalGroup && timeGroup) {
      intervalGroup.style.display = radio.value === 'interval' ? 'block' : 'none';
      timeGroup.style.display = radio.value === 'time' ? 'block' : 'none';
    }
  });
});

if (startAlarmButton && stopAlarmButton && statusMessage) {
  startAlarmButton.addEventListener('click', () => {
    const selectedType = document.querySelector<HTMLInputElement>('input[name="alarm-type"]:checked')?.value;
    let alarmConfig: any = { type: selectedType };

    if (selectedType === 'interval') {
      const interval = parseInt(intervalInput.value, 10);
      if (isNaN(interval) || interval <= 0) {
        alert('Por favor, insira um intervalo válido em segundos!');
        return;
      }
      alarmConfig.value = interval;
      statusMessage.textContent = `Alarme de intervalo iniciado. Próximo em ${interval} segundos.`;
    } else if (selectedType === 'time') {
      if (!timeInput.value) {
        alert('Por favor, selecione um horário válido!');
        return;
      }
      alarmConfig.value = timeInput.value;
      statusMessage.textContent = `Alarme agendado para ${timeInput.value}.`;
    }

    window.electronAPI.send('set-alarm', alarmConfig);
  });

  stopAlarmButton.addEventListener('click', () => {
    window.electronAPI.send('stop-alarm');
    statusMessage.textContent = 'Alarme parado.';
  });
}

window.electronAPI.on('alarm-triggered', (message: string) => {
  if (statusMessage) {
    const now = new Date().toLocaleTimeString();
    statusMessage.textContent = `${message} às ${now}`;
  }
});

// Garante que o arquivo seja tratado como um módulo pelo TypeScript.
export {};
