// Níveis do jogo AstroMage: Cosmic Grimoire
export const levels = [
  {
    id: "RITUAL 01",
    title: "O Caminho das Estrelas",
    difficulty: "FÁCIL",
    description: "Uma fenda cósmica se abriu na nebulosa. O Mago Espacial precisa navegar pelas plataformas flutuantes e alcançar o Portal Dimensional vermelho (símbolo ⎋) antes que seu mana se esgote. Escreva feitiços de movimentação espacial em Python para direcionar o Mago com segurança, evitando cair no vácuo do espaço sideral (paredes escuras).",
    objectives: [
      "Guie o Mago Espacial até o Portal Cósmico vermelho (⎋)",
      "Não caia no vácuo do espaço (blocos escuros)",
      "Não esgote sua energia de Maná (cada ação mágica consome 4%)"
    ],
    docs: [
      { signature: "move_forward()", desc: "Teletransporta o mago 1 plataforma na direção que está olhando." },
      { signature: "turn_left()", desc: "Gira a orientação do mago 90 graus para a esquerda." },
      { signature: "turn_right()", desc: "Gira a orientação do mago 90 graus para a direita." },
      { signature: "for i in range(5):", desc: "Estrutura de repetição em Python. Executa os feitiços indentados (recuados) abaixo dela 5 vezes. Útil para andar longos trajetos.", insertText: "for i in range(5):\n    " }
    ],
    initialCode: `# Conjure feitiços de movimentação para o Mago Espacial
# Use loops for ou chamadas consecutivas

move_forward()
`,
    hints: [
      "Pense no caminho como uma série de passos retos. Você precisa andar 5 plataformas para cima antes de fazer a primeira curva.",
      "Use um loop 'for i in range(5):' para avançar 5 vezes seguidas sem ter que repetir o comando manualmente no código.",
      "Após subir, vire para a direita ('turn_right()'), ande 2 plataformas para cruzar a abertura, vire para a direita de novo e desça usando outro loop de 5 passos."
    ],
    solution: `# Feitiço de Solução do Ritual 01
for i in range(5):
    move_forward()
turn_right()
move_forward()
move_forward()
turn_right()
for i in range(5):
    move_forward()
turn_left()
move_forward()
move_forward()
turn_left()
for i in range(5):
    move_forward()
`,
    type: "grid",
    grid: {
      cols: 6,
      rows: 6,
      start: [0, 5], // [col, row]
      startDir: 0,   // 0: up, 1: right, 2: down, 3: left
      exit: [4, 0],
      walls: [
        [1, 1], [1, 2], [1, 3], [1, 4], [1, 5],
        [3, 0], [3, 1], [3, 2], [3, 3], [3, 4]
      ]
    },
    verify(actions, state) {
      if (state.battery <= 0) {
        return { success: false, message: "O Maná do Mago Espacial se esgotou! Ele ficou flutuando no vácuo sem energia." };
      }
      if (state.crashed) {
        return { success: false, message: `O Mago caiu da plataforma cósmica no vácuo infinito em [${state.x}, ${state.y}]!` };
      }
      if (state.x === this.grid.exit[0] && state.y === this.grid.exit[1]) {
        return { success: true, message: "O Mago Espacial alcançou o portal cósmico! Transição dimensional autorizada." };
      }
      return { success: false, message: "O Mago Espacial parou de se mover mas não alcançou o Portal Dimensional." };
    }
  },
  {
    id: "RITUAL 02",
    title: "Barreiras de Antimatéria",
    difficulty: "MÉDIO",
    description: "Um corredor estelar de alta energia está bloqueado por escudos de antimatéria pulsantes. Essas barreiras magi-tecnológicas oscilam entre ativas (rosa neon) e inativas a cada ciclo cósmico. Use o sensor do Orbe do Mago para detectar a barreira à frente e esperar o pulso seguro para cruzar o corredor.",
    objectives: [
      "Leve o Mago Espacial até o portal vermelho no final do corredor (⎋)",
      "Evite encostar nos escudos de antimatéria ativos (cor rosa neon)",
      "Use loops 'while' combinados com 'is_shield_active()' e 'wait_pulse()'"
    ],
    docs: [
      { signature: "move_forward()", desc: "Avança o mago 1 plataforma na direção atual." },
      { signature: "wait_pulse()", desc: "Medita por 1 ciclo, aguardando os escudos de antimatéria alternarem o pulso." },
      { signature: "is_shield_active()", desc: "Retorna True se houver um escudo de antimatéria ativo na plataforma exatamente à frente do Mago, e False caso contrário." },
      { signature: "for i in range(5):", desc: "Repete um bloco de feitiços 5 vezes (um para cada passo do corredor).", insertText: "for i in range(5):\n    " },
      { signature: "while is_shield_active():", desc: "Loop condicional. Fica repetindo os feitiços indentados abaixo enquanto o escudo à frente estiver ativo.", insertText: "while is_shield_active():\n    " }
    ],
    initialCode: `# Escreva a lógica para desviar dos escudos de antimatéria
# Dica: Use um loop for para avançar e um while para esperar o escudo apagar

for i in range(5):
    # Aguarde o escudo de antimatéria desativar se estiver ativo
    while is_shield_active():
        wait_pulse()
    
    # Avance com segurança
    move_forward()
`,
    hints: [
      "A barreira de antimatéria liga e desliga. Use a função 'is_shield_active()' para checar se a barreira à frente está bloqueando o caminho.",
      "Escreva um loop 'while is_shield_active():' para forçar o mago a esperar. Dentro do loop, chame 'wait_pulse()' para deixar o ciclo cósmico avançar.",
      "Fora do loop 'while' (mas ainda dentro do loop 'for'), chame 'move_forward()' para que ele ande assim que o escudo estiver inativo."
    ],
    solution: `# Feitiço de Solução do Ritual 02
for i in range(5):
    while is_shield_active():
        wait_pulse()
    move_forward()
`,
    type: "grid",
    grid: {
      cols: 6,
      rows: 6,
      start: [0, 5],
      startDir: 1, // Facing right
      exit: [5, 5],
      walls: [
        // A single straight corridor at row 5
        [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0],
        [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1],
        [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2],
        [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
        [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4]
      ],
      lasers: [
        { x: 2, y: 5, pattern: [true, false] }, // active on even steps
        { x: 4, y: 5, pattern: [false, true] }  // active on odd steps
      ]
    },
    verify(actions, state) {
      if (state.battery <= 0) {
        return { success: false, message: "O Maná do Mago Espacial se esgotou!" };
      }
      if (state.crashed) {
        return { success: false, message: `O Mago bateu nos limites da nebulosa cósmica!` };
      }
      if (state.hitByLaser) {
        return { success: false, message: "O Mago foi desintegrado pela barreira de antimatéria ativa!" };
      }
      if (state.x === this.grid.exit[0] && state.y === this.grid.exit[1]) {
        return { success: true, message: "Ritual completo! O Mago atravessou a barreira de antimatéria ileso." };
      }
      return { success: false, message: "O Mago parou de se mover antes de alcançar o portal cósmico." };
    }
  },
  {
    id: "RITUAL 03",
    title: "Descriptografia de Runa Estelar",
    difficulty: "MÉDIO",
    description: "Um grande selo rúnico impede a entrada na biblioteca cósmica de feitiços. A fechadura exibe uma runa estelar dinâmica (string celestial). Para destrancá-la, canalize o feitiço somando todos os números da runa e multiplicando o total pelo número de vogais (a, e, i, o, u) presentes nela. Envie a palavra de poder gerada com a runa de submissão.",
    objectives: [
      "Obtenha a runa celestial usando get_rune()",
      "Calcule: (Soma de todos os dígitos da runa) × (Quantidade de vogais)",
      "Submeta o resultado usando submit_spell(valor)"
    ],
    docs: [
      { signature: "get_rune()", desc: "Retorna a string rúnica gerada pelo selo do portal estelar." },
      { signature: "submit_spell(value)", desc: "Conjura a palavra de poder numérica calculada para tentar quebrar o selo rúnico." },
      { signature: "for char in runa:", desc: "Estrutura de iteração. Analisa cada caractere da runa um por um.", insertText: "for char in runa:\n    " },
      { signature: "if char.isdigit():", desc: "Condicional em Python. Verifica se o caractere atual é um número.", insertText: "if char.isdigit():\n    " },
      { signature: "if char.lower() in 'aeiou':", desc: "Condicional em Python. Verifica se o caractere atual é uma vogal.", insertText: "if char.lower() in 'aeiou':\n    " },
      { signature: "int(char)", desc: "Converte um caractere numérico em um número inteiro real para que possa ser somado.", insertText: "int(char)" }
    ],
    initialCode: `# Obtenha a runa estelar criptografada
runa = get_rune()
print(f"Runa obtida: {runa}")

# Faça as operações mágicas e calcule o resultado em Python
digitos = []
vogais_count = 0

for char in runa:
    if char.isdigit():
        digitos.append(int(char))
    if char.lower() in 'aeiou':
        vogais_count += 1

resultado = sum(digitos) * 15 # Mude isso para multiplicar pela quantidade correta de vogais!

# Conjure a palavra de poder numérica
submit_spell(resultado)
`,
    hints: [
      "Itere sobre a runa usando 'for char in runa:'. Você pode usar 'char.isdigit()' para verificar se é um número e convertê-lo usando 'int(char)'.",
      "Crie uma variável contadora 'vogais = 0' e incremente sempre que encontrar um caractere contido em 'aeiou' (ex: 'if char.lower() in \"aeiou\":').",
      "Multiplique a soma dos dígitos encontrados pela quantidade de vogais contada e envie o valor final usando 'submit_spell(resultado)'."
    ],
    solution: `# Feitiço de Solução do Ritual 03
runa = get_rune()
soma = sum(int(c) for c in runa if c.isdigit())
vogais = sum(1 for c in runa.lower() if c in 'aeiou')
submit_spell(soma * vogais)
`,
    type: "decrypt",
    cipherPhrases: [
      "x7y2a5e9i1u3", // digits: 7,2,5,9,1,3 (sum=27). vowels: a,e,i,u (4). result=27*4=108
      "b2o9k4e7m5a3", // digits: 2,9,4,7,5,3 (sum=30). vowels: o,e,a (3). result=30*3=90
      "alpha8beta7omega6", // digits: 8,7,6 (sum=21). vowels: a,a,e,a,o,e,a (7). result=21*7=147
      "code9python2web5wasm3" // digits: 9,2,5,3 (sum=19). vowels: o,e,o,e,a (5). result=19*5=95
    ],
    verify(actions, state, phraseIndex) {
      const phrases = [
        { text: "x7y2a5e9i1u3", expected: 108 },
        { text: "b2o9k4e7m5a3", expected: 90 },
        { text: "alpha8beta7omega6", expected: 147 },
        { text: "code9python2web5wasm3", expected: 95 }
      ];
      const target = phrases[phraseIndex || 0];
      
      const submitAction = actions.find(a => a.type === 'submit');
      if (!submitAction) {
        return { success: false, message: "Nenhum valor foi submetido via submit_spell()." };
      }
      
      if (parseInt(submitAction.value) === target.expected) {
        return { success: true, message: `O selo rúnico se rompeu em brilhos dourados! Acesso concedido: ${submitAction.value}` };
      } else {
        return { success: false, message: `Conjunção falhou! O selo cósmico rejeitou a palavra de poder. Esperava ${target.expected}, mas recebeu ${submitAction.value}.` };
      }
    }
  },
  {
    id: "RITUAL 04",
    title: "Harmonização de Cristais de Mana",
    difficulty: "DIFÍCIL",
    description: "A tempestade espacial desestabilizou o motor de propulsão hiperespacial do templo. Os cristais de mana estão desalinhados, vibrando fora de harmonia. Recupere a lista de cristais desregulados (dicionários com 'id', 'resonance' de comprimento de onda e 'payload'). Crie uma lógica para ordenar os cristais com base no valor de 'resonance' em ordem crescent e envie-os para o propulsor recalibrar a nave.",
    objectives: [
      "Obtenha a lista de cristais desregulados usando get_resonance_crystals()",
      "Ordene a lista de cristais com base na chave 'resonance'",
      "Calibre o motor enviando a lista ordenada com harmonize_crystals(lista_ordenada)"
    ],
    docs: [
      { signature: "get_resonance_crystals()", desc: "Retorna a lista de cristais de mana desregulados. Cada cristal é um dicionário contendo {'id': int, 'resonance': int, 'payload': str}." },
      { signature: "harmonize_crystals(crystal_list)", desc: "Transmite os cristais na ordem correta de ressonância para re-harmonizar o motor estelar." },
      { signature: "sorted(cristais, key=...)", desc: "Função integrada do Python para ordenar listas. Cria uma nova versão ordenada dos cristais sem modificar a original.", insertText: "sorted(cristais, key=lambda x: x['resonance'])" },
      { signature: "lambda x: x['resonance']", desc: "Função anônima (lambda) usada como critério de ordenação para instruir o Python a ordenar os cristais pela chave 'resonance'.", insertText: "lambda x: x['resonance']" }
    ],
    initialCode: `# Re-alinhe os cristais de mana na câmara de ignição
cristais = get_resonance_crystals()

# Ordene os cristais com base em seu comprimento de onda (resonance)
# Dica: Use a função de ordenação do Python
cristais_alinhados = cristais # Modifique isso para ordenar os cristais!

# Transmita os cristais
harmonize_crystals(cristais_alinhados)
`,
    hints: [
      "Você pode usar a função embutida do Python 'sorted(lista, key=...)' ou o método '.sort(key=...)' na própria lista de cristais.",
      "Para dizer ao Python como ordenar os dicionários, use uma função lambda que extrai a chave 'resonance': 'key=lambda cristal: cristal[\"resonance\"]'.",
      "Envie o resultado ordenado invocando a função 'harmonize_crystals(cristais_alinhados)' no final do seu script."
    ],
    solution: `# Feitiço de Solução do Ritual 04
cristais = get_resonance_crystals()
cristais_alinhados = sorted(cristais, key=lambda x: x['resonance'])
harmonize_crystals(cristais_alinhados)
`,
    type: "defrag",
    verify(actions, state) {
      const transmitAction = actions.find(a => a.type === 'transmit');
      if (!transmitAction) {
        return { success: false, message: "A função harmonize_crystals() não foi chamada." };
      }
      
      const submittedList = transmitAction.value;
      if (!Array.isArray(submittedList)) {
        return { success: false, message: "harmonize_crystals() deve receber uma lista como argumento." };
      }
      
      if (submittedList.length !== 5) {
        return { success: false, message: "A lista de cristais de mana transmitida está incompleta." };
      }
      
      // Verify sorting
      for (let i = 0; i < submittedList.length - 1; i++) {
        if (!submittedList[i].resonance || !submittedList[i+1].resonance) {
          return { success: false, message: "Os cristais da lista transmitida estão corrompidos ou mal formatados." };
        }
        if (submittedList[i].resonance > submittedList[i+1].resonance) {
          return { success: false, message: "A ressonância dos cristais transmitidos não está em ordem estritamente crescente!" };
        }
      }
      
      return { success: true, message: "Motor estelar calibrado! Os cristais ressoam em uníssono, restaurando os propulsores hiperespaciais!" };
    }
  }
];
