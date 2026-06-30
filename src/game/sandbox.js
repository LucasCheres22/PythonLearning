// Sandbox.js - Gerencia a ponte entre o Javascript e o Python via Pyodide

let pyodideInstance = null;
let actionsQueue = [];
let currentBattery = 100; // Representa o MANÁ (0% a 100%)
let currentX = 0;
let currentY = 0;
let currentDir = 0; // 0: up, 1: right, 2: down, 3: left
let gridInfo = null;
let currentStep = 0;

// Inicializa o Pyodide com tratamento de saída stdout e stderr
export async function initPyodide(onStdout, onStderr) {
  if (pyodideInstance) return pyodideInstance;
  
  if (typeof window.loadPyodide === 'undefined') {
    throw new Error("Pyodide CDN não foi carregado corretamente no HTML.");
  }
  
  pyodideInstance = await window.loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.1/full/",
    stdout: onStdout,
    stderr: onStderr
  });
  
  return pyodideInstance;
}

// Configura a API JS exposta ao Python para o nível selecionado
export function setupSandboxApi(levelData, phraseIndex) {
  actionsQueue = [];
  currentBattery = 100;
  currentStep = 0;
  
  if (levelData.type === 'grid') {
    currentX = levelData.grid.start[0];
    currentY = levelData.grid.start[1];
    currentDir = levelData.grid.startDir;
    gridInfo = levelData.grid;
  }
  
  const api = {};
  
  // APIs comuns de Grid (Ritual 1 e Ritual 2)
  if (levelData.id === "RITUAL 01" || levelData.id === "RITUAL 02") {
    api.move_forward = () => {
      if (currentBattery <= 0) return;
      currentBattery -= 4; // Consome mana
      currentStep++;
      
      let nextX = currentX;
      let nextY = currentY;
      
      if (currentDir === 0) nextY--;      // Cima
      else if (currentDir === 1) nextX++; // Direita
      else if (currentDir === 2) nextY++; // Baixo
      else if (currentDir === 3) nextX--; // Esquerda
      
      let crashed = false;
      
      // Limites do grid (cair no vácuo)
      if (nextX < 0 || nextX >= gridInfo.cols || nextY < 0 || nextY >= gridInfo.rows) {
        crashed = true;
      }
      
      // Paredes espaciais (barreiras escuras)
      if (!crashed && gridInfo.walls.some(w => w[0] === nextX && w[1] === nextY)) {
        crashed = true;
      }
      
      // Escudos de Antimatéria (Nível 2)
      let hitByLaser = false;
      if (!crashed && gridInfo.lasers) {
        gridInfo.lasers.forEach(laser => {
          if (laser.x === nextX && laser.y === nextY) {
            const patternIndex = currentStep % laser.pattern.length;
            if (laser.pattern[patternIndex]) {
              hitByLaser = true;
            }
          }
        });
      }
      
      if (!crashed) {
        currentX = nextX;
        currentY = nextY;
      }
      
      actionsQueue.push({
        type: 'move',
        x: currentX,
        y: currentY,
        dir: currentDir,
        battery: currentBattery,
        crashed: crashed,
        hitByLaser: hitByLaser,
        step: currentStep
      });
      
      if (crashed) throw new Error("MAGIA DETECTOU QUEDA: O Mago caiu no vácuo espacial!");
      if (hitByLaser) throw new Error("MAGIA DETECTOU DESINTEGRAÇÃO: Mago atingido pela barreira de antimatéria!");
    };
    
    api.turn_left = () => {
      if (currentBattery <= 0) return;
      currentBattery -= 4;
      currentDir = (currentDir + 3) % 4; // (dir - 1 + 4) % 4
      currentStep++;
      
      actionsQueue.push({
        type: 'turn',
        x: currentX,
        y: currentY,
        dir: currentDir,
        battery: currentBattery,
        crashed: false,
        hitByLaser: false,
        step: currentStep
      });
    };
    
    api.turn_right = () => {
      if (currentBattery <= 0) return;
      currentBattery -= 4;
      currentDir = (currentDir + 1) % 4;
      currentStep++;
      
      actionsQueue.push({
        type: 'turn',
        x: currentX,
        y: currentY,
        dir: currentDir,
        battery: currentBattery,
        crashed: false,
        hitByLaser: false,
        step: currentStep
      });
    };
  }
  
  // APIs Específicas do Ritual 2 (Barreiras de Antimatéria)
  if (levelData.id === "RITUAL 02") {
    api.wait_pulse = () => {
      if (currentBattery <= 0) return;
      currentBattery -= 4;
      currentStep++;
      
      // Se esperar na posição atual e a barreira ativar no mago, ele é atingido!
      let hitByLaser = false;
      if (gridInfo.lasers) {
        gridInfo.lasers.forEach(laser => {
          if (laser.x === currentX && laser.y === currentY) {
            const patternIndex = currentStep % laser.pattern.length;
            if (laser.pattern[patternIndex]) {
              hitByLaser = true;
            }
          }
        });
      }
      
      actionsQueue.push({
        type: 'wait',
        x: currentX,
        y: currentY,
        dir: currentDir,
        battery: currentBattery,
        crashed: false,
        hitByLaser: hitByLaser,
        step: currentStep
      });
      
      if (hitByLaser) throw new Error("MAGIA DETECTOU DESINTEGRAÇÃO: Escudo de antimatéria ativado sob o mago!");
    };
    
    api.is_shield_active = () => {
      // Posição à frente
      let frontX = currentX;
      let frontY = currentY;
      if (currentDir === 0) frontY--;
      else if (currentDir === 1) frontX++;
      else if (currentDir === 2) frontY++;
      else if (currentDir === 3) frontX--;
      
      if (gridInfo.lasers) {
        const laser = gridInfo.lasers.find(l => l.x === frontX && l.y === frontY);
        if (laser) {
          // A barreira estaria ativa no próximo passo
          const nextStep = currentStep + 1;
          const patternIndex = nextStep % laser.pattern.length;
          return laser.pattern[patternIndex];
        }
      }
      return false;
    };
  }
  
  // APIs Específicas do Ritual 3 (Runa Estelar)
  if (levelData.id === "RITUAL 03") {
    const targetPhrase = levelData.cipherPhrases[phraseIndex || 0];
    
    api.get_rune = () => {
      return targetPhrase;
    };
    
    api.submit_spell = (val) => {
      actionsQueue.push({
        type: 'submit',
        value: val
      });
    };
  }
  
  // APIs Específicas do Ritual 4 (Cristais de Mana)
  if (levelData.id === "RITUAL 04") {
    const crystals = [
      { id: 3, resonance: 1729, payload: "CRISTAL_AURA_ROXO" },
      { id: 1, resonance: 1050, payload: "CRISTAL_IGNIÇÃO_AZUL" },
      { id: 5, resonance: 2450, payload: "CRISTAL_NÚCLEO_OURO" },
      { id: 2, resonance: 1320, payload: "CRISTAL_FLUXO_VERDE" },
      { id: 4, resonance: 2110, payload: "CRISTAL_FORÇA_MAGENTA" }
    ];
    
    api.get_resonance_crystals = () => {
      return JSON.parse(JSON.stringify(crystals));
    };
    
    api.harmonize_crystals = (pyList) => {
      let list = pyList;
      if (pyList && typeof pyList.toJs === 'function') {
        list = pyList.toJs({ dict_converter: Object.fromEntries });
      }
      
      actionsQueue.push({
        type: 'transmit',
        value: list
      });
    };
  }
  
  return api;
}

// Retorna os comandos acumulados
export function getActionsQueue() {
  return actionsQueue;
}

// Retorna o estado final computado do mago
export function getFinalGridState() {
  const hitByLaser = actionsQueue.some(a => a.hitByLaser);
  const crashed = actionsQueue.some(a => a.crashed);
  
  if (actionsQueue.length === 0) {
    return {
      x: currentX,
      y: currentY,
      dir: currentDir,
      battery: currentBattery,
      crashed: crashed,
      hitByLaser: hitByLaser
    };
  }
  
  const lastAction = actionsQueue[actionsQueue.length - 1];
  return {
    x: lastAction.x,
    y: lastAction.y,
    dir: lastAction.dir,
    battery: lastAction.battery,
    crashed: crashed,
    hitByLaser: hitByLaser
  };
}

// Roda o código Python puro dentro do ambiente sandbox injetado
export async function runCodeInSandbox(code, api) {
  if (!pyodideInstance) {
    throw new Error("Pyodide ainda não foi inicializado.");
  }
  
  pyodideInstance.registerJsModule("game_api", api);
  
  const injectScript = `
import game_api
import sys

# Mapeamento dinâmico de funções para o escopo global
for func_name in dir(game_api):
    if not func_name.startswith('_'):
        globals()[func_name] = getattr(game_api, func_name)
`;
  
  await pyodideInstance.runPythonAsync(injectScript);
  await pyodideInstance.runPythonAsync(code);
}
