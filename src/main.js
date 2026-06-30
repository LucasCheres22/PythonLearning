// Main.js - Script de inicialização e controle principal do AstroMage
import './style.css';

import { levels } from './game/levels.js';
import { initPyodide, setupSandboxApi, getActionsQueue, getFinalGridState, runCodeInSandbox } from './game/sandbox.js';
import { playSound, toggleAudio, renderGridLevel, updateGridAnimation, renderDecryptLevel, renderDefragLevel } from './game/engine.js';

let currentLevelIdx = 0;
let pyodideInstance = null;
let monacoEditor = null;
let phraseIndex = 0; // Seletor de frase para o nível 3
let isPlayingAnimation = false;
let idlePulseInterval = null;

// DOM Elements
const levelSelect = document.getElementById('level-select');
const levelTitle = document.getElementById('level-title');
const levelId = document.getElementById('level-id');
const levelDifficulty = document.getElementById('level-difficulty');
const levelDescription = document.getElementById('level-description');
const objectivesList = document.getElementById('level-objectives-list');
const docsContent = document.getElementById('level-docs-content');

const gameBoardCanvas = document.getElementById('game-board-canvas');
const gameViewContainer = document.getElementById('game-view-container');
const droneBattery = document.getElementById('drone-battery');
const firewallStatus = document.getElementById('firewall-status');

const pyStatus = document.getElementById('pyodide-status');
const btnRun = document.getElementById('btn-run');
const btnReset = document.getElementById('btn-reset');
const btnHint = document.getElementById('btn-hint');
const btnSolve = document.getElementById('btn-solve');
const shortcutsContainer = document.getElementById('editor-shortcuts');
const btnClearConsole = document.getElementById('btn-clear-console');
const consoleOutput = document.getElementById('console-output');
const btnAudioToggle = document.getElementById('btn-audio-toggle');

const statusOverlay = document.getElementById('status-overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMessage = document.getElementById('overlay-message');
const overlayIcon = document.getElementById('overlay-icon');
const btnOverlayAction = document.getElementById('btn-overlay-action');

let hintIndex = 0;

// Inicialização Principal
async function init() {
  bindEvents();
  loadLevel(0);
  
  // Inicialização do Monaco Editor via CDN loader
  if (typeof window.require !== 'undefined') {
    window.require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.48.0/min/vs' } });
    window.require(['vs/editor/editor.main'], function () {
      monacoEditor = monaco.editor.create(document.getElementById('code-editor'), {
        value: levels[currentLevelIdx].initialCode,
        language: 'python',
        theme: 'vs-dark',
        automaticLayout: true,
        fontSize: 14,
        fontFamily: 'Fira Code, monospace',
        minimap: { enabled: false },
        lineNumbers: 'on',
        cursorBlinking: 'smooth',
        scrollbar: {
          verticalScrollbarSize: 6,
          horizontalScrollbarSize: 6
        }
      });
      
      // Corrige desalinhamento do cursor recalculando a largura da fonte Fira Code
      if (document.fonts) {
        document.fonts.ready.then(() => {
          monaco.editor.remeasureFonts();
        });
      }
      setTimeout(() => {
        if (typeof monaco !== 'undefined' && monaco.editor) {
          monaco.editor.remeasureFonts();
        }
      }, 1000);
      
      // Toca som ao digitar no editor
      monacoEditor.onDidChangeModelContent(() => {
        playSound('click');
      });
      
      checkPyodideLoad();
    });
  } else {
    appendConsoleLine("sistema", "[ERRO] Não foi possível carregar o carregador do Monaco Editor.");
  }
}

// Verifica e inicializa o Pyodide
async function checkPyodideLoad() {
  try {
    appendConsoleLine("system", "[INFO] Carregando núcleo cósmico Python (Pyodide WebAssembly)...");
    pyodideInstance = await initPyodide(
      (stdout) => appendConsoleLine("stdout", stdout),
      (stderr) => appendConsoleLine("stderr", stderr)
    );
    
    pyStatus.className = "py-status ready";
    pyStatus.innerText = "PYTHON PRONTO";
    btnRun.removeAttribute('disabled');
    appendConsoleLine("system", "[MAGIA] Conexão com o núcleo cósmico de Python restabelecida.");
  } catch (err) {
    pyStatus.className = "py-status loading";
    pyStatus.innerText = "FALHA NA CARGA";
    appendConsoleLine("stderr", `[ERRO KERNEL] Falha ao iniciar Pyodide: ${err.message}`);
  }
}

// Vincula Eventos do Usuário
function bindEvents() {
  levelSelect.addEventListener('change', (e) => {
    currentLevelIdx = parseInt(e.target.value);
    loadLevel(currentLevelIdx);
  });
  
  btnRun.addEventListener('click', runSpell);
  btnReset.addEventListener('click', () => {
    if (isPlayingAnimation) return;
    loadLevel(currentLevelIdx);
    appendConsoleLine("system", "[MAGIA] Mago meditou e restaurou o estado cósmico deste ritual.");
  });
  
  btnHint.addEventListener('click', () => {
    if (isPlayingAnimation) return;
    const level = levels[currentLevelIdx];
    const hints = level.hints;
    const hintText = hints[hintIndex % hints.length];
    appendConsoleLine("warning", `[DICA ${hintIndex + 1}/${hints.length}] ${hintText}`);
    hintIndex++;
    playSound('click');
  });

  btnSolve.addEventListener('click', () => {
    if (isPlayingAnimation) return;
    if (confirm("Deseja mesmo revelar o feitiço de solução deste ritual? Isso substituirá todo o seu código atual no grimório.")) {
      const level = levels[currentLevelIdx];
      if (monacoEditor) {
        monacoEditor.setValue(level.solution);
      }
      appendConsoleLine("system", "[RESOLVED] Revelação divina! Feitiço de solução carregado no grimório.");
      playSound('laser');
    }
  });
  
  btnClearConsole.addEventListener('click', () => {
    consoleOutput.innerHTML = "";
  });
  
  btnAudioToggle.addEventListener('click', () => {
    const isMuted = !toggleAudio();
    if (isMuted) {
      btnAudioToggle.classList.add('muted');
      btnAudioToggle.style.opacity = '0.3';
    } else {
      btnAudioToggle.classList.remove('muted');
      btnAudioToggle.style.opacity = '1';
    }
  });
  
  btnOverlayAction.addEventListener('click', () => {
    statusOverlay.classList.add('hidden');
    
    // Se passou de nível, vai para o próximo
    if (btnOverlayAction.innerText === "PRÓXIMO RITUAL" && currentLevelIdx < levels.length - 1) {
      currentLevelIdx++;
      levelSelect.value = currentLevelIdx;
      loadLevel(currentLevelIdx);
    } else {
      loadLevel(currentLevelIdx);
    }
  });
}

// Carrega o Briefing e o Visualizador do Nível
function loadLevel(idx) {
  if (isPlayingAnimation) return;
  
  // Limpa loop de pulso ocioso de barreiras anterior
  if (idlePulseInterval) {
    clearInterval(idlePulseInterval);
    idlePulseInterval = null;
  }
  
  currentLevelIdx = idx;
  const level = levels[idx];
  
  // Atualiza metadados
  levelTitle.innerText = level.title;
  levelId.innerText = level.id;
  levelDifficulty.innerText = level.difficulty;
  levelDescription.innerText = level.description;
  
  // Dificuldade Badge styling
  levelDifficulty.className = "cyber-badge";
  if (level.difficulty === 'FÁCIL') levelDifficulty.classList.add('neon-green-badge');
  else if (level.difficulty === 'MÉDIO') levelDifficulty.classList.add('warning-badge');
  else levelDifficulty.classList.add('info-badge');
  
  // Injeta objetivos
  objectivesList.innerHTML = "";
  level.objectives.forEach(obj => {
    const li = document.createElement("li");
    li.innerText = obj;
    objectivesList.appendChild(li);
  });
  
  // Injeta docs
  docsContent.innerHTML = "";
  level.docs.forEach(doc => {
    const docEl = document.createElement("div");
    docEl.className = "doc-item clickable-doc";
    docEl.title = `Clique para conjurar/inserir ${doc.signature}`;
    docEl.innerHTML = `
      <div class="doc-signature">${doc.signature}</div>
      <div class="doc-desc">${doc.desc}</div>
    `;
    docEl.addEventListener('click', () => {
      const textToInsert = doc.insertText || doc.signature;
      insertCodeAtCursor(textToInsert);
    });
    docsContent.appendChild(docEl);
  });
  
  // Reseta índice de dicas do nível
  hintIndex = 0;
  
  // Renderiza botões de atalho rápido das funções
  renderShortcuts(level);
  
  // Define o valor no Editor Monaco
  if (monacoEditor) {
    monacoEditor.setValue(level.initialCode);
  }
  
  // Limpa console
  consoleOutput.innerHTML = "";
  appendConsoleLine("system", `[RITUAL] Sintonizado no Portal: ${level.title}`);
  
  // Oculta overlays
  statusOverlay.classList.add('hidden');
  
  // Reseta estado visual dos status
  droneBattery.innerText = "100%";
  droneBattery.className = "val neon-green";
  
  // Renders de Níveis Específicos
  if (level.type === 'grid') {
    firewallStatus.innerText = level.id === "RITUAL 02" ? "ATIVO" : "INATIVO";
    firewallStatus.className = level.id === "RITUAL 02" ? "val neon-blue" : "val";
    
    // Estado inicial do Mago
    const initialWizard = {
      x: level.grid.start[0],
      y: level.grid.start[1],
      dir: level.grid.startDir,
      battery: 100,
      crashed: false,
      hitByLaser: false
    };
    
    renderGridLevel(gameBoardCanvas, level, initialWizard);
    gameBoardCanvas.classList.remove('hidden');
    
    // Inicia pulso das barreiras de antimatéria a cada 1 segundo em tempo real (quando ocioso)
    if (level.grid.lasers) {
      let idleStep = 0;
      idlePulseInterval = setInterval(() => {
        if (!isPlayingAnimation) {
          idleStep++;
          updateIdleLasers(level, idleStep);
        }
      }, 1000);
    }
  } 
  else if (level.type === 'decrypt') {
    firewallStatus.innerText = "BLOQUEADO";
    firewallStatus.className = "val neon-blue";
    
    // Gera frase aleatória
    phraseIndex = Math.floor(Math.random() * level.cipherPhrases.length);
    renderDecryptLevel(gameViewContainer, level, phraseIndex, null, null);
    gameBoardCanvas.className = "hidden";
  } 
  else if (level.type === 'defrag') {
    firewallStatus.innerText = "DESALINHADO";
    firewallStatus.className = "val neon-blue";
    
    renderDefragLevel(gameViewContainer, level, null, null);
    gameBoardCanvas.className = "hidden";
  }
}

// Conjura o código Python e realiza o playback animado
async function runSpell() {
  if (isPlayingAnimation || !pyodideInstance || !monacoEditor) return;
  
  const code = monacoEditor.getValue();
  const level = levels[currentLevelIdx];
  
  isPlayingAnimation = true;
  btnRun.setAttribute('disabled', 'true');
  btnReset.setAttribute('disabled', 'true');
  levelSelect.setAttribute('disabled', 'true');
  
  // Reseta estado visual e status antes da execução para um feedback limpo
  droneBattery.innerText = "100%";
  droneBattery.className = "val neon-green";
  
  if (level.type === 'grid') {
    const initialWizard = {
      x: level.grid.start[0],
      y: level.grid.start[1],
      dir: level.grid.startDir,
      battery: 100,
      crashed: false,
      hitByLaser: false
    };
    renderGridLevel(gameBoardCanvas, level, initialWizard);
  } else if (level.type === 'decrypt') {
    renderDecryptLevel(gameViewContainer, level, phraseIndex, null, null);
  } else if (level.type === 'defrag') {
    renderDefragLevel(gameViewContainer, level, null, null);
  }

  appendConsoleLine("system", "[MAGIA] Iniciando canalização de energia cósmica...");
  
  // Configura APIs
  const api = setupSandboxApi(level, phraseIndex);
  
  try {
    // Roda Python
    await runCodeInSandbox(code, api);
    
    const actions = getActionsQueue();
    
    // Playback das ações coletadas
    if (level.type === 'grid') {
      playGridPlayback(actions, level);
    } else if (level.type === 'decrypt') {
      playDecryptPlayback(actions, level);
    } else if (level.type === 'defrag') {
      playDefragPlayback(actions, level);
    }
    
  } catch (err) {
    // Trata erros de Python ou de lógica física do mago lançada pelas APIs
    isPlayingAnimation = false;
    btnRun.removeAttribute('disabled');
    btnReset.removeAttribute('disabled');
    levelSelect.removeAttribute('disabled');
    
    playSound('error');
    
    const didacticError = translatePythonError(err);
    appendConsoleLine("stderr", didacticError);
    
    // Mostra erro na tela se for colisão ou lasers
    if (level.type === 'grid') {
      const finalState = getFinalGridState();
      const actionsCount = getActionsQueue().length;
      updateGridAnimation(gameBoardCanvas, level, finalState, actionsCount);
      
      const crashAction = getActionsQueue().find(a => a.crashed || a.hitByLaser);
      if (crashAction) {
        droneBattery.innerText = `${crashAction.battery}%`;
        droneBattery.className = "val neon-blue";
        appendConsoleLine("stderr", crashAction.hitByLaser ? "[FALHA] Mago atingido pela antimatéria!" : "[FALHA] Mago caiu no vácuo cósmico!");
      }
      
      // Retorna automaticamente ao início após 1.2 segundos
      setTimeout(() => {
        const initialWizard = {
          x: level.grid.start[0],
          y: level.grid.start[1],
          dir: level.grid.startDir,
          battery: 100,
          crashed: false,
          hitByLaser: false
        };
        renderGridLevel(gameBoardCanvas, level, initialWizard);
        droneBattery.innerText = "100%";
        droneBattery.className = "val neon-green";
        appendConsoleLine("system", "[RITUAL] O Mago retornou ao círculo inicial para meditar.");
      }, 1200);
    }
  }
}

// Playback Animado para os níveis de Grade
function playGridPlayback(actions, level) {
  let stepIdx = 0;
  
  if (actions.length === 0) {
    // Nenhuma ação executada
    isPlayingAnimation = false;
    btnRun.removeAttribute('disabled');
    btnReset.removeAttribute('disabled');
    levelSelect.removeAttribute('disabled');
    appendConsoleLine("warning", "[AVISO] Magia Inerte: O mago não realizou nenhuma ação de movimentação.");
    return;
  }
  
  function nextStep() {
    if (stepIdx >= actions.length) {
      // Concluiu animações de passos
      isPlayingAnimation = false;
      btnRun.removeAttribute('disabled');
      btnReset.removeAttribute('disabled');
      levelSelect.removeAttribute('disabled');
      
      const finalState = getFinalGridState();
      const valResult = level.verify(actions, finalState);
      
      if (valResult.success) {
        playSound('success');
        appendConsoleLine("success", `[SUCESSO] ${valResult.message}`);
        
        // Riscar objetivos completados no HTML
        const checklistItems = objectivesList.querySelectorAll('li');
        checklistItems.forEach(li => li.classList.add('completed'));
        
        showStatusOverlay(true, "RITUAL COMPLETO", valResult.message);
      } else {
        playSound('error');
        appendConsoleLine("stderr", `[FALHA] ${valResult.message}`);
        
        // Retorna automaticamente ao início após 1.2 segundos
        setTimeout(() => {
          const initialWizard = {
            x: level.grid.start[0],
            y: level.grid.start[1],
            dir: level.grid.startDir,
            battery: 100,
            crashed: false,
            hitByLaser: false
          };
          renderGridLevel(gameBoardCanvas, level, initialWizard);
          droneBattery.innerText = "100%";
          droneBattery.className = "val neon-green";
          appendConsoleLine("system", "[RITUAL] O Mago retornou ao círculo inicial para meditar.");
        }, 1200);
      }
      return;
    }
    
    const action = actions[stepIdx];
    
    // Atualiza mana e tela
    droneBattery.innerText = `${action.battery}%`;
    if (action.battery <= 30) droneBattery.className = "val neon-blue";
    
    // Som do passo
    playSound(action.type === 'move' ? 'laser' : 'click');
    
    updateGridAnimation(gameBoardCanvas, level, action, action.step);
    
    if (action.crashed || action.hitByLaser) {
      isPlayingAnimation = false;
      btnRun.removeAttribute('disabled');
      btnReset.removeAttribute('disabled');
      levelSelect.removeAttribute('disabled');
      
      playSound('error');
      appendConsoleLine("stderr", action.hitByLaser 
        ? "[DESINTEGRADO] O mago encostou na antimatéria ativa e evaporou!" 
        : "[QUEDA ESPACIAL] O mago perdeu o equilíbrio e caiu no vácuo estelar!"
      );
      
      // Retorna automaticamente ao início após 1.2 segundos
      setTimeout(() => {
        const initialWizard = {
          x: level.grid.start[0],
          y: level.grid.start[1],
          dir: level.grid.startDir,
          battery: 100,
          crashed: false,
          hitByLaser: false
        };
        renderGridLevel(gameBoardCanvas, level, initialWizard);
        droneBattery.innerText = "100%";
        droneBattery.className = "val neon-green";
        appendConsoleLine("system", "[RITUAL] O Mago retornou ao círculo inicial para meditar.");
      }, 1200);
      return;
    }
    
    stepIdx++;
    setTimeout(nextStep, 450); // Velocidade do passo mágico
  }
  
  nextStep();
}

// Playback Animado para o nível de Descriptografia de Runa
function playDecryptPlayback(actions, level) {
  isPlayingAnimation = false;
  btnRun.removeAttribute('disabled');
  btnReset.removeAttribute('disabled');
  levelSelect.removeAttribute('disabled');
  
  const submitAction = actions.find(a => a.type === 'submit');
  const valResult = level.verify(actions, {}, phraseIndex);
  
  if (submitAction) {
    renderDecryptLevel(gameViewContainer, level, phraseIndex, valResult, submitAction.value);
  }
  
  if (valResult.success) {
    playSound('success');
    appendConsoleLine("success", `[SUCESSO] ${valResult.message}`);
    
    const checklistItems = objectivesList.querySelectorAll('li');
    checklistItems.forEach(li => li.classList.add('completed'));
    
    showStatusOverlay(true, "RITUAL COMPLETO", valResult.message);
  } else {
    playSound('error');
    appendConsoleLine("stderr", `[FALHA] ${valResult.message}`);
  }
}

// Playback Animado para a harmonização de Cristais de Mana
function playDefragPlayback(actions, level) {
  isPlayingAnimation = false;
  btnRun.removeAttribute('disabled');
  btnReset.removeAttribute('disabled');
  levelSelect.removeAttribute('disabled');
  
  const transmitAction = actions.find(a => a.type === 'transmit');
  const valResult = level.verify(actions, {});
  
  if (transmitAction) {
    renderDefragLevel(gameViewContainer, level, transmitAction.value, valResult);
  }
  
  if (valResult.success) {
    playSound('success');
    appendConsoleLine("success", `[SUCESSO] ${valResult.message}`);
    
    const checklistItems = objectivesList.querySelectorAll('li');
    checklistItems.forEach(li => li.classList.add('completed'));
    
    showStatusOverlay(true, "HARMONIZAÇÃO CONCLUÍDA", valResult.message);
  } else {
    playSound('error');
    appendConsoleLine("stderr", `[FALHA] ${valResult.message}`);
  }
}

// Exibe tela final de sucesso/falha
function showStatusOverlay(success, title, msg) {
  overlayTitle.innerText = title;
  overlayMessage.innerText = msg;
  overlayIcon.innerText = success ? "✨" : "☄";
  
  if (success) {
    btnOverlayAction.innerText = currentLevelIdx < levels.length - 1 ? "PRÓXIMO RITUAL" : "REPETIR RITUAL";
    btnOverlayAction.className = "cyber-btn success-btn";
  } else {
    btnOverlayAction.innerText = "MEDITAR E REINICIAR";
    btnOverlayAction.className = "cyber-btn danger-btn";
  }
  
  statusOverlay.classList.remove('hidden');
}

// Função auxiliar para imprimir no terminal do jogo
function appendConsoleLine(type, text) {
  const line = document.createElement("div");
  line.className = `console-line ${type}-line`;
  line.innerText = text;
  consoleOutput.appendChild(line);
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

// Renderiza botões de atalhos rápidos das funções mágicas
function renderShortcuts(level) {
  if (!shortcutsContainer) return;
  shortcutsContainer.innerHTML = "";
  
  level.docs.forEach(doc => {
    const btn = document.createElement("button");
    btn.className = "shortcut-btn";
    btn.innerText = `+ ${doc.signature}`;
    btn.setAttribute('data-tooltip', doc.desc);
    btn.addEventListener('click', () => {
      const textToInsert = doc.insertText || doc.signature;
      insertCodeAtCursor(textToInsert);
    });
    shortcutsContainer.appendChild(btn);
  });
}

// Insere código na posição atual do cursor no Monaco Editor
function insertCodeAtCursor(text) {
  if (!monacoEditor) return;
  const selection = monacoEditor.getSelection();
  const op = { range: selection, text: text, forceMoveMarkers: true };
  monacoEditor.executeEdits("shortcuts", [op]);
  monacoEditor.focus();
  playSound('click');
}

// Traduz mensagens de erro técnicas do Python (traceback) para mensagens didáticas em português
function translatePythonError(err) {
  const msg = err.message || "";
  console.error("Python Raw Error:", err); // Mantém log original para desenvolvedores no console do navegador
  
  // Extrai número da linha do erro se existir
  let lineNum = "";
  const lineMatch = msg.match(/line (\d+)/i);
  if (lineMatch) {
    lineNum = ` na linha ${lineMatch[1]}`;
  }
  
  // 1. IndentationError: expected an indented block
  if (msg.includes("IndentationError") && msg.includes("expected an indented block")) {
    const afterMatch = msg.match(/after '(.+)'/i);
    const afterStatement = afterMatch ? ` '${afterMatch[1]}'` : "";
    return `⚠️ [ERRO DE RECUO / INDENTAÇÃO]${lineNum}

O Python esperava um bloco de código recuado (com parágrafo/espaços) após a estrutura${afterStatement}.

👉 Por que aconteceu?
Em Python, toda linha de código que roda DENTRO de um bloco (como um 'for' ou 'while') precisa obrigatoriamente estar recuada para a direita (geralmente com 4 espaços ou usando a tecla Tab). Se você escreveu a estrutura mas não deu espaços na linha seguinte, o Python trava.

👉 Como consertar?
Adicione 4 espaços ou aperte a tecla Tab no início da linha de feitiço correspondente!`;
  }
  
  // 2. IndentationError: unexpected indent
  if (msg.includes("IndentationError") && msg.includes("unexpected indent")) {
    return `⚠️ [ERRO DE RECUO INESPERADO]${lineNum}

O Python encontrou um recuo de espaços inadequado no início desta linha.

👉 Por que aconteceu?
Você colocou espaços/Tab no início da linha de código, mas ela está desalinhada ou não pertence a nenhuma estrutura (como um 'for' ou 'while') que justifique esse recuo.

👉 Como consertar?
Delete os espaços do início da linha para alinhá-la com a margem esquerda ou com as linhas anteriores corretas.`;
  }
  
  // 3. SyntaxError
  if (msg.includes("SyntaxError")) {
    return `⚠️ [ERRO DE SINTAXE]${lineNum}

Há um erro de grafia cósmica na escrita do seu feitiço!

👉 Por que aconteceu?
O interpretador Python não conseguiu compreender a escrita do seu código.

👉 Como consertar?
Verifique se você:
  * Esqueceu de colocar dois-pontos ":" no final do "for", "while" ou "if".
  * Esqueceu de fechar algum parênteses "()" ou colchetes "[]".
  * Cometeu algum erro de digitação de palavras mágicas (reservadas).`;
  }
  
  // 4. NameError
  if (msg.includes("NameError")) {
    const nameMatch = msg.match(/name '(.+)' is not defined/i);
    const name = nameMatch ? `'${nameMatch[1]}'` : "do feitiço";
    return `⚠️ [CONJURAÇÃO INVÁLIDA]${lineNum}

O feitiço ou variável ${name} não foi reconhecido pelo círculo de conjuração.

👉 Por que aconteceu?
Você está chamando uma função ou variável que não foi definida ou não existe.

👉 Como consertar?
  * Verifique se escreveu o nome exatamente como mostrado na documentação.
  * Lembre-se: O Python diferencia letras MAIÚSCULAS de minúsculas (ex: "move_forward" funciona, mas "Move_Forward" ou "move_Forward" dará erro).`;
  }
  
  // 5. ZeroDivisionError
  if (msg.includes("ZeroDivisionError")) {
    return `⚠️ [DIVISÃO POR ZERO]${lineNum}

Você tentou realizar uma divisão mágica por zero!

👉 Por que aconteceu?
A matemática clássica e as leis cósmicas de mana proíbem estritamente a divisão por zero. Tentar fazer isso causa um colapso e criaria um buraco negro no terminal.

👉 Como consertar?
Altere o divisor na lógica do seu código para garantir que ele seja sempre maior que zero.`;
  }
  
  // 6. TypeError
  if (msg.includes("TypeError")) {
    return `⚠️ [ERRO DE TIPO / PARÂMETRO]${lineNum}

Você misturou tipos de energias incompatíveis ou passou valores incorretos para o feitiço.

👉 Por que aconteceu?
O interpretador encontrou uma operação com tipos errados (como somar palavras com números diretamente) ou você chamou uma função fornecendo parâmetros a mais ou a menos.

👉 Como consertar?
Verifique a assinatura da função na lista de conjurações e ajuste os tipos de dados usados.`;
  }

  // 7. AttributeError
  if (msg.includes("AttributeError")) {
    return `⚠️ [ERRO DE ATRIBUTO]${lineNum}

Tentativa de acessar uma propriedade/habilidade que o objeto não possui.

👉 Por que aconteceu?
Você tentou chamar uma função associada a um objeto que ele não sabe executar.

👉 Como consertar?
Verifique se digitou o nome correto do método e se ele é suportado pelo nível atual.`;
  }

  // Fallback para outros erros do Python
  return `⚠️ [FALHA DE RITUAL]${lineNum}

Ocorreu um erro técnico na compilação do código Python:
${msg}

👉 Dica: Revise a grafia, parênteses e recuos (indentações) do seu feitiço.`;
}

// Atualiza o estado visual das barreiras de antimatéria durante o modo ocioso
function updateIdleLasers(level, idleStep) {
  if (!level.grid || !level.grid.lasers) return;
  const cells = gameBoardCanvas.querySelectorAll(".cell");
  cells.forEach(cell => {
    const col = parseInt(cell.dataset.col);
    const row = parseInt(cell.dataset.row);
    
    const laser = level.grid.lasers.find(l => l.x === col && l.y === row);
    if (laser) {
      const patternIndex = idleStep % laser.pattern.length;
      if (laser.pattern[patternIndex]) {
        cell.classList.remove("laser-dimmed");
      } else {
        cell.classList.add("laser-dimmed");
      }
    }
  });
}

// Inicializa a aplicação
window.addEventListener('DOMContentLoaded', init);
