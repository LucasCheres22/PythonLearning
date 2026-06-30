// Engine.js - Gerencia renderização, animações, áudio synth e progresso dos níveis cósmicos

let audioCtx = null;
let soundEnabled = true;

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

export function toggleAudio(forceState) {
  if (forceState !== undefined) {
    soundEnabled = forceState;
  } else {
    soundEnabled = !soundEnabled;
  }
  return soundEnabled;
}

// Sintetizador de Áudio Místico (Sinos, Magia e Harpas Cósmicas)
export function playSound(type) {
  if (!soundEnabled) return;
  try {
    initAudio();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    
    if (type === 'click') {
      // Estalo de faísca de mana (cristal tocado)
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1500, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);
      
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } 
    else if (type === 'laser') {
      // Conjunção de feitiço / Portal estelar abrindo (varredura harmônica)
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(400, now);
      osc1.frequency.exponentialRampToValueAtTime(1200, now + 0.35);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(405, now);
      osc2.frequency.exponentialRampToValueAtTime(1210, now + 0.35);
      
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.36);
      osc2.stop(now + 0.36);
    } 
    else if (type === 'error') {
      // Alarme místico de dissonância de mana
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(90, now + 0.45);
      
      // Filtro passa-baixa para deixar o som "abafado" e místico
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, now);
      
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start(now);
      osc.stop(now + 0.46);
    } 
    else if (type === 'success') {
      // Harpa estelar / Acorde pentatônico cintilante
      const scale = [392.00, 493.88, 587.33, 739.99, 987.77, 1174.66, 1479.98]; // Sol Maior 7 (Gmaj7)
      scale.forEach((freq, idx) => {
        const playTime = now + idx * 0.07;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, playTime);
        
        gain.gain.setValueAtTime(0.08, playTime);
        gain.gain.exponentialRampToValueAtTime(0.001, playTime + 0.4);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(playTime);
        osc.stop(playTime + 0.45);
      });
    }
  } catch (e) {
    console.warn("Erro no sintetizador Web Audio:", e);
  }
}

// RENDERIZADORES DE NÍVEL CÓSMICO

// Renderiza o grid de plataformas
export function renderGridLevel(container, levelData, wizardState) {
  container.className = "grid-board";
  container.innerHTML = "";
  
  const cols = levelData.grid.cols;
  const rows = levelData.grid.rows;
  
  container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  container.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  
  const size = Math.min(380 / cols, 380 / rows);
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellEl = document.createElement("div");
      cellEl.className = "cell";
      cellEl.style.width = `${size}px`;
      cellEl.style.height = `${size}px`;
      cellEl.dataset.col = c;
      cellEl.dataset.row = r;
      
      // Vácuo cósmico (Paredes)
      if (levelData.grid.walls.some(w => w[0] === c && w[1] === r)) {
        cellEl.classList.add("wall");
      }
      
      // Portal Cósmico
      if (levelData.grid.exit[0] === c && levelData.grid.exit[1] === r) {
        cellEl.classList.add("exit");
      }
      
      // Barreiras de antimatéria pulsantes
      if (levelData.grid.lasers) {
        const laser = levelData.grid.lasers.find(l => l.x === c && l.y === r);
        if (laser) {
          const isVert = levelData.grid.walls.some(w => w[0] === c && w[1] === r-1) || r === 0;
          cellEl.classList.add(isVert ? "laser-vertical" : "laser-horizontal");
          
          if (!laser.pattern[0]) {
            cellEl.classList.add("laser-dimmed");
          }
        }
      }
      
      // Mago Espacial (Drone)
      if (wizardState && wizardState.x === c && wizardState.y === r) {
        cellEl.classList.add("drone-container");
        const wizardEl = document.createElement("div");
        wizardEl.className = "drone";
        
        const scaleX = wizardState.dir === 3 ? -1 : 1;
        wizardEl.style.transform = `scaleX(${scaleX})`;
        
        cellEl.appendChild(wizardEl);
      }
      
      container.appendChild(cellEl);
    }
  }
}

// Atualiza a visualização do Grid durante a caminhada do mago
export function updateGridAnimation(container, levelData, wizardState, currentStep = 0) {
  const cells = container.querySelectorAll(".cell");
  cells.forEach(cell => {
    cell.classList.remove("drone-container");
    const existingWizard = cell.querySelector(".drone");
    if (existingWizard) existingWizard.remove();
    
    const col = parseInt(cell.dataset.col);
    const row = parseInt(cell.dataset.row);
    
    // Atualiza barreiras baseadas no passo do feitiço
    if (levelData.grid.lasers) {
      const laser = levelData.grid.lasers.find(l => l.x === col && l.y === row);
      if (laser) {
        const patternIndex = currentStep % laser.pattern.length;
        if (laser.pattern[patternIndex]) {
          cell.classList.remove("laser-dimmed");
        } else {
          cell.classList.add("laser-dimmed");
        }
      }
    }
    
    // Mago na posição do passo
    if (wizardState && wizardState.x === col && wizardState.y === row) {
      cell.classList.add("drone-container");
      cell.classList.add("trail");
      
      const wizardEl = document.createElement("div");
      wizardEl.className = "drone";
      
      const scaleX = wizardState.dir === 3 ? -1 : 1;
      wizardEl.style.transform = `scaleX(${scaleX})`;
      
      if (wizardState.crashed) {
        // Mago cai no espaço - escala reduzida e rotação de queda
        wizardEl.style.filter = "drop-shadow(0 0 20px var(--accent-red)) saturate(3)";
        wizardEl.style.transform = `scaleX(${scaleX}) scale(0.6) rotate(45deg)`;
        wizardEl.style.opacity = "0.5";
      } else if (wizardState.hitByLaser) {
        // Mago incinerado - efeito de brilho intenso e evaporação
        wizardEl.style.filter = "brightness(3) drop-shadow(0 0 30px #ffffff)";
        wizardEl.style.opacity = "0.2";
      }
      
      cell.appendChild(wizardEl);
    }
  });
}

// Renderiza a interface criptográfica do Ritual 3 (Runa Estelar)
export function renderDecryptLevel(container, levelData, phraseIndex, valResult = null, codeSubmitted = null) {
  container.className = "visualizer-content";
  container.innerHTML = "";
  
  const targetPhrase = levelData.cipherPhrases[phraseIndex || 0];
  
  const decryptUI = document.createElement("div");
  decryptUI.className = "decrypt-ui";
  
  const title = document.createElement("h3");
  title.className = "decrypt-title";
  title.innerText = "DESAFIO DA RUNA ESTELAR";
  decryptUI.appendChild(title);
  
  const cipherBox = document.createElement("div");
  cipherBox.className = "cipher-box";
  cipherBox.innerText = targetPhrase;
  decryptUI.appendChild(cipherBox);
  
  const inputMock = document.createElement("div");
  inputMock.className = "decrypt-input-mock";
  
  const label = document.createElement("label");
  label.innerText = "VALOR RECEBIDO DE SUBMIT_SPELL()";
  inputMock.appendChild(label);
  
  const inputField = document.createElement("div");
  inputField.className = "decrypt-input-field";
  if (codeSubmitted !== null) {
    inputField.innerText = codeSubmitted;
    if (valResult && valResult.success) {
      inputField.classList.add("correct");
    } else {
      inputField.classList.add("wrong");
    }
  } else {
    inputField.innerText = "MEDITANDO NA FECHADURA...";
  }
  inputMock.appendChild(inputField);
  decryptUI.appendChild(inputMock);
  
  const statusGrid = document.createElement("div");
  statusGrid.className = "decrypt-status-grid";
  
  // Card Dígitos
  const digitCard = document.createElement("div");
  digitCard.className = "decrypt-stat-card";
  digitCard.innerHTML = `<span class="label">SOMA DOS DÍGITOS</span>`;
  const digitVal = document.createElement("div");
  digitVal.className = "val neon-green";
  if (codeSubmitted !== null) {
    const sum = targetPhrase.split('').filter(c => /\d/.test(c)).reduce((acc, c) => acc + parseInt(c), 0);
    digitVal.innerText = sum;
  } else {
    digitVal.innerText = "??";
  }
  digitCard.appendChild(digitVal);
  
  // Card Vogais
  const vowelCard = document.createElement("div");
  vowelCard.className = "decrypt-stat-card";
  vowelCard.innerHTML = `<span class="label">VOGAIS REVELADAS</span>`;
  const vowelVal = document.createElement("div");
  vowelVal.className = "val neon-blue";
  if (codeSubmitted !== null) {
    const count = targetPhrase.toLowerCase().split('').filter(c => /[aeiou]/.test(c)).length;
    vowelVal.innerText = count;
  } else {
    vowelVal.innerText = "??";
  }
  vowelCard.appendChild(vowelVal);
  
  statusGrid.appendChild(digitCard);
  statusGrid.appendChild(vowelCard);
  decryptUI.appendChild(statusGrid);
  
  container.appendChild(decryptUI);
}

// Renderiza os Cristais de Mana do Ritual 4
export function renderDefragLevel(container, levelData, submittedList = null, valResult = null) {
  container.className = "visualizer-content";
  container.innerHTML = "";
  
  const defaultCrystals = [
    { id: 3, resonance: 1729, payload: "CRISTAL_AURA_ROXO" },
    { id: 1, resonance: 1050, payload: "CRISTAL_IGNIÇÃO_AZUL" },
    { id: 5, resonance: 2450, payload: "CRISTAL_NÚCLEO_OURO" },
    { id: 2, resonance: 1320, payload: "CRISTAL_FLUXO_VERDE" },
    { id: 4, resonance: 2110, payload: "CRISTAL_FORÇA_MAGENTA" }
  ];
  
  const activeList = submittedList || defaultCrystals;
  
  const defragUI = document.createElement("div");
  defragUI.className = "defrag-ui";
  
  const dHeader = document.createElement("div");
  dHeader.className = "defrag-header";
  dHeader.innerHTML = `
    <h3>CÂMARA DE HARMONIZAÇÃO DE CRISTAIS</h3>
    <span class="cyber-badge info-badge">${submittedList ? 'IGNIÇÃO ATIVA' : 'SINAIS DESORDENADOS'}</span>
  `;
  defragUI.appendChild(dHeader);
  
  const listContainer = document.createElement("div");
  listContainer.className = "packet-list-container scrollable";
  
  activeList.forEach((crystal, idx) => {
    const pEl = document.createElement("div");
    pEl.className = "packet-item";
    
    // Valida se está em ordem
    let isCorrectOrder = true;
    if (submittedList) {
      if (idx > 0 && activeList[idx - 1].resonance > crystal.resonance) {
        isCorrectOrder = false;
      }
      if (idx < activeList.length - 1 && crystal.resonance > activeList[idx + 1].resonance) {
        isCorrectOrder = false;
      }
    }
    
    if (submittedList) {
      pEl.classList.add(isCorrectOrder ? "correct" : "wrong");
    }
    
    pEl.innerHTML = `
      <span class="id" style="color: var(--accent-magenta);">ID: ${crystal.id}</span>
      <span class="timestamp" style="color: var(--accent-cyan);">[λ: ${crystal.resonance}nm]</span>
      <span class="payload" style="color: var(--accent-gold);">${crystal.payload}</span>
      <span class="status">${submittedList ? (isCorrectOrder ? 'HARMONIZADO' : 'DISSONANTE') : 'DESALINHADO'}</span>
    `;
    listContainer.appendChild(pEl);
  });
  
  defragUI.appendChild(listContainer);
  container.appendChild(defragUI);
}
