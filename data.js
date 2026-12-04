const portraits = {
  'Rudeus Greyrat':'imagens/perfil/rudeus.png',
  'Roxy Migurdia':'imagens/perfil/roxy.png',
  'Sylphiette':'imagens/perfil/sylphie.png',
  'Eris Boreas Greyrat':'imagens/perfil/eris.png',
  'Orsted':'imagens/perfil/orstead.png',
  'Paul Greyrat':'imagens/perfil/paul.png',
  'Zenith Greyrat':'imagens/perfil/zenith.png',
  'Ruijerd Superdia':'imagens/perfil/ruijerd.png',
  'Nanahoshi Shizuka':'imagens/perfil/nanahoshi.png',
  'Ghislaine Dedoldia':'imagens/perfil/ghislaine.png',
  'Kishirika Kishirisu':'imagens/perfil/kishirika.png',
  'Luke Notos Greyrat':'imagens/perfil/luke.png',
  'Atofe Rábaton':'imagens/perfil/atofe.png',
  'Badigadi':'imagens/perfil/badigadi.png',
  'Laplace':'imagens/perfil/laplace.png',
  'Perugius Dola':'imagens/perfil/perugius.png',
  'Aisha Greyrat':'imagens/perfil/aisha.png',
  'Norn Greyrat':'imagens/perfil/norn.png',
  'Linia Dedoldia':'imagens/perfil/linia.png',
  'Pursena Adoldia':'imagens/perfil/pursena.png'
};
const roleColors={Guerreiro:'#f0a36f',Mago:'#a99aff',Suporte:'#69d5b2',Tanque:'#7db7f5'};
const targetModeLabels = {
  single: 'Alvo individual',
  area: 'Área',
  row: 'Linha horizontal',
  column: 'Linha vertical'
};
const abilityTargetModes = {
  'Rudeus Greyrat': ['single', 'single', 'single', 'single'],
  'Roxy Migurdia': ['single', 'single', 'area', 'area'],
  'Sylphiette': ['single', 'single', 'single', 'area'],
  'Eris Boreas Greyrat': ['single', 'single', 'single', 'single'],
  'Orsted': ['single', 'column', 'single', 'single'],
  'Paul Greyrat': ['row', 'single', 'single', 'single'],
  'Zenith Greyrat': ['single', 'single', 'single', 'area'],
  'Ruijerd Superdia': ['single', 'single', 'single', 'single'],
  'Nanahoshi Shizuka': ['single', 'single', 'single', 'area'],
  'Ghislaine Dedoldia': ['single', 'single', 'single', 'single'],
  'Kishirika Kishirisu': ['single', 'single', 'single', 'area'],
  'Luke Notos Greyrat': ['single', 'single', 'single', 'single'],
  'Atofe Rábaton': ['single', 'single', 'area', 'single'],
  'Badigadi': ['single', 'single', 'area', 'single'],
  'Laplace': ['single', 'area', 'area', 'area'],
  'Perugius Dola': ['single', 'area', 'single', 'area'],
  'Aisha Greyrat': ['single', 'single', 'area', 'area'],
  'Norn Greyrat': ['single', 'single', 'area', 'area'],
  'Linia Dedoldia': ['single', 'single', 'single', 'single'],
  'Pursena Adoldia': ['single', 'area', 'single', 'area']
};
const skillCombatRules = {
  'Rudeus Greyrat': [[20, 0], [25, 2], [25, 3]],
  'Roxy Migurdia': [[20, 1], [25, 2], [30, 4]],
  'Sylphiette': [[25, 2], [20, 2], [20, 1]],
  'Eris Boreas Greyrat': [[20, 0], [25, 2], [30, 3]],
  'Orsted': [[25, 2], [30, 3], [20, 2]],
  'Paul Greyrat': [[20, 0], [25, 2], [30, 3]],
  'Zenith Greyrat': [[25, 2], [20, 1], [20, 2]],
  'Ruijerd Superdia': [[20, 0], [25, 2], [25, 2]],
  'Nanahoshi Shizuka': [[20, 1], [20, 2], [30, 3]],
  'Ghislaine Dedoldia': [[20, 0], [20, 2], [25, 3]],
  'Kishirika Kishirisu': [[20, 0], [20, 1], [25, 2]],
  'Luke Notos Greyrat': [[20, 0], [20, 2], [25, 3]],
  'Atofe Rábaton': [[20, 0], [25, 2], [25, 2]],
  'Badigadi': [[20, 0], [25, 2], [30, 3]],
  'Laplace': [[25, 2], [30, 4], [25, 2]],
  'Perugius Dola': [[20, 2], [25, 2], [25, 2]],
  'Aisha Greyrat': [[20, 1], [25, 2], [25, 2]],
  'Norn Greyrat': [[20, 1], [20, 1], [25, 2]],
  'Linia Dedoldia': [[20, 0], [25, 2], [25, 2]],
  'Pursena Adoldia': [[25, 2], [20, 1], [25, 2]]
};
const characters = [
['Rudeus Greyrat','Mago',[68,88,48,76,46,90,52,88,5,10],'Olhos Demoníacos','Antecipa movimentos e aumenta a precisão.',['Pedra Explosiva|Causa dano mágico e aplica queimadura.','Prisão de Terra|Prende o inimigo, limitando sua movimentação.','Canhão de Água|Causa dano e aplica lentidão.'],'Rei da Destruição|Ataque mágico de enorme alcance e poder.','Concentração Mágica|Poder Mágico'],
['Roxy Migurdia','Mago',[62,86,44,80,38,88,58,90,5,10],'Mestra Elemental','Recebe bônus de dano ao alternar elementos.',['Lança de Água|Dispara um projétil mágico contra o alvo.','Prisão Congelante|Causa congelamento no inimigo.','Tempestade de Gelo|Causa dano em área e aplica lentidão.'],'Domínio Elemental|Cria uma grande tempestade elemental.','Canalização Elemental|Poder Mágico e Precisão'],
['Sylphiette','Suporte',[70,82,58,82,42,78,68,84,5,10],'Afinidade Mágica','Melhora a eficácia das curas quando está com pouca vida.',['Cura Avançada|Recupera a vida de um aliado.','Barreira Mágica|Concede um escudo para proteger um aliado.','Vento Protetor|Aumenta velocidade e evasão.'],'Proteção Absoluta|Cura e concede escudo para a equipe.','Vento Protetor|Velocidade e Evasão'],
['Eris Boreas Greyrat','Guerreiro',[82,32,68,52,88,18,78,88,5,10],'Instinto de Combate','Aumenta o dano conforme perde vida.',['Corte Rápido|Executa dois ataques consecutivos.','Investida Selvagem|Avança contra o alvo, causando dano e atordoamento.','Dança da Espada|Desfere uma sequência de ataques e aplica sangramento.'],'Deus da Espada|Golpe devastador com alto potencial crítico.','Fúria da Espada|Força e Poder Crítico'],
['Orsted','Guerreiro',[88,88,78,88,90,82,82,94,5,10],'Poder do Deus-Dragão','Possui resistência elevada contra diferentes tipos de dano.',['Corte Dracônico|Causa dano físico e sangramento.','Investida do Dragão|Atravessa inimigos durante o avanço.','Aura do Deus-Dragão|Aumenta força, defesa e resistência mágica.'],'Técnica do Deus-Dragão|Sequência de ataques físicos e mágicos.','Aura do Deus-Dragão|Força, Defesa e Resistência Mágica'],
['Paul Greyrat','Guerreiro',[76,38,62,48,82,20,76,86,5,10],'Espadachim Completo','Recebe bônus de precisão e evasão.',['Corte Horizontal|Executa um ataque rápido.','Investida do Vento|Avança e causa dano e atordoamento.','Estilo Tríplice|Realiza uma sequência de golpes e aplica sangramento.'],'Espada do Guerreiro|Ataque extremamente preciso.','Postura dos Três Estilos|Precisão e Evasão'],
['Zenith Greyrat','Suporte',[64,78,48,78,28,68,45,76,5,10],'Conhecimento Sacerdotal','Aumenta a eficácia das curas.',['Cura|Recupera a vida de um aliado.','Purificação|Remove efeitos negativos de um aliado.','Benção Divina|Aumenta a resistência mágica de um aliado.'],'Milagre da Cura|Recupera uma grande quantidade de vida da equipe.','Benção Divina|Regeneração e Resistência Mágica'],
['Ruijerd Superdia','Tanque',[88,42,82,72,86,24,72,86,5,10],'Percepção Superd','Detecta inimigos escondidos.',['Lança Perfurante|Causa dano físico com alta precisão.','Guarda Protetora|Reduz o dano recebido por um aliado.','Investida Superd|Avança contra o inimigo, causando dano e atordoamento.'],'Espírito Guerreiro Superd|Aumenta dano, defesa e resistência.','Espírito Guerreiro|Força e Defesa'],
['Nanahoshi Shizuka','Suporte',[48,20,38,52,20,24,62,70,5,10],'Conhecimento Dimensional','Reduz recargas relacionadas à mobilidade.',['Portal Curto|Teletransporta um aliado para outra posição.','Portal de Retorno|Retorna um aliado à sua posição anterior.','Distorção Espacial|Desloca um inimigo.'],'Portal Dimensional|Transporta todos os aliados para uma área escolhida.','Portal de Suporte|Velocidade e Evasão dos aliados transportados','Personagem de suporte espacial. Sua força vem de portais e manipulação espacial, não de dano mágico convencional.'],
['Ghislaine Dedoldia','Guerreiro',[82,32,72,56,90,18,86,92,5,10],'Olho da Espada','Aumenta precisão e chance de crítico.',['Corte Preciso|Realiza um ataque de alta precisão.','Passo da Espada|Esquiva de um ataque e contra-ataca.','Corte Relâmpago|Causa dano ignorando parte da defesa.'],'Técnica do Deus da Espada|Golpe de velocidade extraordinária.','Instinto Predador|Precisão e Acerto Crítico'],
['Kishirika Kishirisu','Mago',[68,84,50,82,32,86,54,86,5,10],'Olhos Demoníacos','Identifica pontos fracos dos inimigos.',['Olho da Identificação|Revela atributos e resistências do alvo.','Olho da Previsão|Prevê ataques e reduz a precisão inimiga.','Olho da Absorção|Drena energia do inimigo.'],'Olhos da Imperatriz Demoníaca|Ativa vários poderes oculares simultaneamente.','Visão Demoníaca|Precisão e Poder Crítico'],
['Luke Notos Greyrat','Guerreiro',[72,46,68,58,76,38,72,82,5,10],'Nobreza Asurana','Recebe bônus de precisão e defesa quando há aliados próximos.',['Corte Elegante|Realiza um ataque rápido.','Postura Defensiva|Aumenta a defesa.','Contra-ataque Nobre|Bloqueia um ataque e devolve dano, podendo atordoar.'],'Espada da Casa Greyrat|Executa uma sequência de golpes precisos.','Postura Nobre|Defesa e Precisão'],
['Atofe Rábaton','Tanque',[86,48,84,78,84,38,48,72,5,10],'Corpo Imortal','Regenera vida continuamente.',['Golpe Brutal|Causa dano físico elevado.','Regeneração Demoníaca|Recupera a própria vida.','Provocação Demoníaca|Obriga inimigos próximos a priorizá-la.'],'Rainha Imortal|Aumenta bastante a regeneração e a resistência.','Corpo Imortal|Regeneração e Defesa'],
['Badigadi','Tanque',[88,62,86,82,86,58,42,68,5,10],'Corpo Imortal','Não perde seus atributos ao receber dano.',['Punho Demoníaco|Causa dano físico elevado.','Corpo Indestrutível|Reduz bastante o dano recebido e concede imunidade a atordoamento durante o efeito.','Terremoto Demoníaco|Causa dano em área e atordoamento.'],'Rei Demônio Imortal|Eleva sua força e resistência ao máximo.','Corpo Indestrutível|Defesa e Imunidade a Atordoamento'],
['Laplace','Mago',[86,92,76,88,78,92,78,92,5,10],'Conhecimento Demoníaco','Aumenta o dano mágico ao alternar magias.',['Lança Demoníaca|Causa dano mágico com penetração.','Ruptura Mágica|Provoca uma explosão em área.','Domínio Demoníaco|Reduz a resistência mágica dos inimigos.'],'Cataclismo de Laplace|Provoca destruição mágica em larga escala.','Amplificação Demoníaca|Poder Mágico'],
['Perugius Dola','Mago',[76,88,68,82,48,86,58,86,5,10],'Senhor dos Familiares','Recebe bônus enquanto possuir familiares invocados.',['Invocar Familiar|Invoca uma criatura para auxiliar em combate.','Barreira Espacial|Protege aliados com uma barreira.','Ataque dos Familiares|Ordena que os familiares ataquem um alvo.'],'Legião de Perugius|Invoca familiares mais poderosos.','Benção dos Familiares|Defesa e Resistência Mágica'],
['Aisha Greyrat','Suporte',[62,74,52,68,42,66,74,82,5,10],'Gênio Estratégico','Fortalece atributos de acordo com a composição da equipe.',['Ordem Tática|Aumenta o dano de um aliado.','Preparação Estratégica|Reduz a recarga de uma habilidade.','Armadilha Preparada|Prende inimigos.'],'Estratégia Perfeita|Aumenta ataque, defesa e velocidade da equipe.','Comando Estratégico|Força, Poder Mágico e Precisão dos aliados'],
['Norn Greyrat','Suporte',[66,58,62,64,38,52,58,78,5,10],'Determinação','Aumenta a resistência quando um aliado está com pouca vida.',['Encorajamento|Aumenta a defesa de um aliado.','Apoio Moral|Recupera vida.','Formação Defensiva|Reduz o dano recebido pela equipe.'],'União Familiar|Concede resistência e regeneração para todos os aliados.','Inspiração Familiar|Defesa e Regeneração'],
['Linia Dedoldia','Guerreiro',[80,38,66,52,84,20,82,84,5,10],'Instinto Felino','Aumenta evasão e velocidade de ataque.',['Garras Selvagens|Executa ataques consecutivos.','Salto Predador|Salta contra o alvo, causando dano e atordoamento.','Fúria Bestial|Aumenta dano e velocidade de ataque.'],'Caçada da Tribo|Executa uma sequência de ataques contra um inimigo marcado.','Instinto Felino|Velocidade e Evasão'],
['Pursena Adoldia','Guerreiro',[78,54,70,62,80,48,74,82,5,10],'Faro Bestial','Recebe bônus de dano contra inimigos feridos.',['Mordida Selvagem|Causa dano e sangramento.','Rugido Bestial|Reduz o dano causado pelos inimigos próximos.','Investida Predadora|Avança contra o alvo, causando dano e atordoamento.'],'Rei da Alcateia|Aumenta o dano e fortalece ataques contra inimigos feridos.','Fúria Bestial|Força e Acerto Crítico']
].map(x=>({name:x[0],portrait:portraits[x[0]],role:x[1],stats:x[2].map((value,index)=>index===1?0:value),passive:{name:x[3],desc:x[4]},skills:x[5].map((s,i)=>{let p=s.split('|');return{name:p[0],desc:p[1],targetMode:abilityTargetModes[x[0]][i],energyGain:skillCombatRules[x[0]][i][0],cooldownTurns:skillCombatRules[x[0]][i][1]}}),ultimate:(()=>{let p=x[6].split('|');return{name:p[0],desc:p[1],targetMode:abilityTargetModes[x[0]][3]}})(),buff:(()=>{let p=x[7].split('|');return{name:p[0],effect:p[1]}})(),note:x[8]||''}));
const statNames=['Vida','Energia','Defesa','Resistência Mágica','Dano Físico','Dano Mágico','Evasão','Precisão','Acerto Crítico','Crítico Power'];
const statusEffects=[['Queimadura','Causa dano contínuo durante os turnos.','3 turnos','Até 3'],['Veneno','Causa dano contínuo e pode acumular.','4 turnos','Até 5'],['Congelamento','Impede o personagem de agir temporariamente.','1 turno','Não'],['Cegueira','Reduz a precisão.','2 turnos','Não'],['Prisão','Impede a movimentação; algumas habilidades ainda podem ser permitidas.','2 turnos','Não'],['Atordoamento','Impede ações durante o efeito.','1 turno','Não'],['Lentidão','Reduz velocidade e evasão.','2 turnos','Não'],['Sangramento','Causa dano contínuo.','3 turnos','Até 3'],['Silêncio','Impede o uso de habilidades mágicas.','2 turnos','Não'],['Maldição','Reduz atributos e eficácia de cura.','3 turnos','Até 2'],['Enraizamento','Impede deslocamentos e teletransportes.','A definir','Não definido'],['Provocação','Faz o alvo priorizar o personagem que aplicou o efeito.','A definir','Não definido']].map(x=>({name:x[0],desc:x[1],duration:x[2],stacks:x[3]}));
const buffTypes=[['Força','Aumenta o dano físico.'],['Poder Mágico','Aumenta o dano mágico.'],['Defesa','Reduz o dano físico recebido.'],['Resistência Mágica','Reduz o dano mágico recebido.'],['Velocidade','Aumenta a velocidade de ação e a evasão.'],['Precisão','Aumenta a chance de acertar.'],['Crítico','Aumenta a chance de acerto crítico.'],['Poder Crítico','Aumenta o dano causado por golpes críticos.'],['Regeneração','Recupera vida continuamente.'],['Ganho de Energia','Aumenta a energia recebida ao usar habilidades normais.'],['Escudo','Absorve dano antes que ele reduza a vida.'],['Imunidade','Impede determinados efeitos negativos.'],['Invulnerabilidade','Impede que o personagem receba dano temporariamente.'],['Fúria','Aumenta o dano, mas reduz a defesa.']].map(x=>({name:x[0],desc:x[1]}));
