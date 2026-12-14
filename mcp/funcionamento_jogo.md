# Documentação do funcionamento do jogo

## Tecnologias

- HTML estático.
- CSS puro.
- JavaScript puro.
- Scripts locais.
- Sem framework, bundler, servidor de aplicação ou dependência de runtime.

## Estrutura

- `index.html`: estrutura das telas.
- `data.js`: catálogo e dados dos personagens.
- `app.js`: navegação e fichas.
- `game.js`: equipes e combate.
- `game.css`: interface da partida.

## Estado principal

O estado fica em `gameState`, em `game.js`.

Campos principais:

- `selected`: personagens escolhidos pelo jogador.
- `playerSlots`: nove posições da equipe do jogador.
- `enemyTeam`: personagens selecionados para o computador.
- `enemySlots`: nove posições da equipe adversária.
- `selectedTeamId`: equipe salva selecionada.
- `round`: rodada atual.
- `firstSide`: equipe que começa a rodada.
- `activeSide`: equipe cujo turno está ativo.
- `phase`: etapa atual da interface ou batalha.
- `selectedActors`: atores que já agiram na rodada.
- `currentActor`: personagem selecionado pelo jogador.
- `currentAction`: ataque ou habilidade selecionada.
- `targetMode`: formato do alvo.
- `selectedTarget`: alvo escolhido.
- `combatants`: vida, energia e recargas.
- `log`: registro da batalha.

## Preparação

1. O jogador cria uma nova equipe ou inicia uma partida avulsa.
2. Seleciona exatamente cinco personagens.
3. Posiciona os cinco em um tabuleiro 3x3.
4. Na partida avulsa, o computador recebe cinco personagens não selecionados pelo jogador.
5. A partida começa na rodada 1.

Cada tabuleiro possui nove posições numeradas de 1 a 9:

```text
1 2 3
4 5 6
7 8 9
```

O jogador pode salvar equipes com nome, cinco personagens únicos e nove slots.

## Fluxo de rodadas

- A equipe que inicia alterna a cada rodada.
- Rodada 1: jogador.
- Rodada 2: computador.
- Rodada 3: jogador.
- A alternância continua.

No turno de cada equipe:

- podem atuar até três personagens vivos diferentes;
- com menos de três vivos, todos os vivos podem atuar;
- cada personagem atua uma vez por rodada;
- personagens eliminados permanecem nas posições, mas não podem agir.

## Ações do jogador

O jogador:

1. seleciona um personagem vivo que ainda não atuou;
2. escolhe ataque básico, uma das três habilidades ou suprema;
3. escolhe o alvo conforme o modo da ação;
4. resolve dano ou cura;
5. recebe ganho de energia e recarga quando aplicável;
6. envia o personagem para a lista de atores que já agiram.

Uma ação termina o turno individual do personagem, não a rodada inteira.

## Recursos

- Vida inicial: atributo Vida.
- Energia inicial: 0.
- Energia máxima: 100.
- Ataques básicos ganham 10 de energia.
- Habilidades normais ganham energia conforme `skillCombatRules`.
- A suprema exige 100 energia.
- A suprema zera toda a energia ao ser usada.
- Recargas são diminuídas no início do turno da equipe correspondente.

## Combate

### Dano

- Ataque básico: base 5 + 5% do atributo ofensivo.
- Habilidade: base 8 + 10% do atributo ofensivo.
- Suprema: base 12 + 15% do atributo ofensivo.

Dano físico usa Defesa. Dano mágico usa Resistência Mágica.

### Evasão

```text
max(0, evasãoDoAlvo - precisãoDoAtacante)
```

O valor é limitado a 100%.

### Crítico

- Chance limitada pelo `Acerto Crítico`.
- Multiplicador baseado no `Crítico Power`.
- Acerto mínimo: 1.
- Dano máximo aplicado: vida atual do alvo.

### Cura

- Habilidade normal: `8 + 10% do Poder Mágico`.
- Suprema: `12 + 15% do Poder Mágico`.
- Não ultrapassa a vida máxima.
- Não cura personagens eliminados.

## Turno do computador

O turno atual do computador:

- reduz recargas dos personagens vivos;
- seleciona até três personagens vivos;
- escolhe entre ataques básicos, habilidades disponíveis e supremas carregadas;
- pode curar aliados e selecionar alvos de acordo com a ação escolhida;
- aplica efeitos e atualiza energia e recargas;
- aguarda animações e feedback antes de continuar;
- encerra o turno e entrega a vez ao jogador.

A seleção de ação e alvo usa heurísticas simples, sem estratégia completa.

## Vitória e derrota

- O jogador vence quando todos os cinco adversários estão eliminados.
- O jogador perde quando todos os personagens da equipe dele estão eliminados.
- Não há limite de rodadas implementado.
- Não há empate implementado.
- A tela permite iniciar uma nova partida após o fim.

## Persistência

A chave utilizada em `localStorage` é `grimoireMushokuTeams`.

Uma equipe válida exige:

- id em string;
- nome não vazio;
- cinco personagens únicos;
- personagens existentes no catálogo;
- nove slots;
- cinco posições ocupadas;
- cada personagem presente em personagem e posição.

O limite é cinco equipes.

Erros de leitura ou escrita devem exibir aviso e não interromper o uso do jogo.

## Funções centrais

- `getCombatantState`: obtém vida, energia e recargas.
- `isCombatantAlive`: verifica personagem vivo.
- `getActionTargetNames`: resolve os formatos de alvo.
- `calculateEvasionChance`: calcula evasão efetiva.
- `calculateDamageAfterDefense`: calcula dano mitigado.
- `applyDamage`: aplica evasão, crítico e dano.
- `applyHealing`: aplica cura limitada.
- `advanceCooldowns`: reduz recargas.
- `executeCurrentAction`: resolve ação do jogador.
- `runComputerTurn`: executa o turno básico do computador.
- `finishRound`: inicia nova rodada.
- `finishBattle`: registra vitória ou derrota.

## Validação manual

Como não há suíte automatizada configurada, validar manualmente:

- abertura das cinco áreas da interface;
- busca e filtros;
- criação, edição, exclusão e limite de equipes;
- nomes inválidos e nomes escapados;
- posicionamento e troca;
- início da partida;
- alternância de turnos;
- limite de ações;
- personagens mortos;
- energia e supremas;
- recargas;
- evasão e crítico;
- dano físico e mágico;
- cura mínima, máxima e vida cheia;
- vitória e derrota;
- falhas de `localStorage`.
