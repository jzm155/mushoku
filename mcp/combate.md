# Combate

## Visão geral

O combate acontece em um tabuleiro de 3 linhas por 3 colunas para cada equipe. As ações são executadas por turnos alternados em rodadas.

## Participantes

Cada equipe pode possuir cinco personagens em posições únicas. Os personagens derrotados permanecem no tabuleiro, mas são tratados como eliminados e não podem agir.

## Estrutura de turno

- A equipe que começa alterna a cada rodada.
- A rodada 1 começa com o jogador.
- O jogador ou computador pode realizar até três ações por turno.
- Cada personagem pode agir uma vez por rodada.
- Com menos de três personagens vivos, atuam todos os vivos disponíveis.
- Quando os três personagens ou o limite disponível já agiram, o turno termina.

## Fluxo da rodada

1. Uma nova rodada é anunciada.
2. A equipe inicial recebe o turno.
3. Seus personagens vivos disponíveis recebem ações.
4. O turno da primeira equipe termina.
5. A outra equipe recebe o turno.
6. Ao terminar o segundo turno, a rodada avança.
7. O primeiro lado da próxima rodada é alternado.

## Escolha de uma ação

O jogador deve:

1. selecionar um personagem vivo que ainda não agiu;
2. escolher ataque básico, habilidade normal ou suprema;
3. confirmar um alvo válido;
4. aguardar a resolução da ação;
5. considerar o personagem como já ativo nesta rodada.

Personagens eliminados não podem ser selecionados como atores nem como alvo vivo.

## Ataques e habilidades

- Ataque básico: concede 10 de energia e não possui recarga.
- Habilidade normal: pode causar dano, cura ou efeito; concede energia e inicia sua recarga.
- Suprema: exige 100 de energia e consome toda a energia ao ser usada.

As regras numéricas estão documentadas em [Cálculo de dano](calculo_dano.md).

## Recursos

### Vida

Vida inicial recebe o valor do atributo Vida. O dano não pode reduzir a vida abaixo de zero. Cura não pode ultrapassar a vida máxima.

### Energia

- Energia inicial: 0.
- Energia máxima: 100.
- Ataques básicos concedem 10 de energia.
- Habilidades normais concedem o valor definido em `skillCombatRules`.
- A suprema só fica disponível com 100 de energia.
- Ao usar a suprema, a energia volta a 0.

### Recarga

- Cada habilidade normal possui uma recarga individual.
- Recargas possíveis vão de 0 a 4 turnos.
- A recarga inicia ao usar a habilidade.
- Uma habilidade em recarga não pode ser usada.
- Recargas diminuem no início do turno da equipe correspondente.

## Modos de alvo

- `single`: um personagem específico.
- `area`: todas as posições ocupadas e vivas no lado alvo.
- `row`: todos os personagens vivos da linha escolhida.
- `column`: todos os personagens vivos da coluna escolhida.

Detalhes estão em [Tipos de habilidade](tipos_habilidade.md).

## Turno do computador

O computador atualmente:

- reduz as recargas da sua equipe;
- seleciona até três personagens vivos do tabuleiro;
- escolhe entre ataques básicos, habilidades disponíveis e supremas carregadas;
- pode curar aliados e prioriza alvos feridos, controlados ou provocadores quando aplicável;
- resolve efeitos, recursos e alvos de acordo com as regras das habilidades;
- aguarda os feedbacks e animações antes da próxima ação;
- termina o turno e entrega a vez conforme a alternância da rodada.

As escolhas da IA são heurísticas e não representam uma estratégia completa.

## Fim da batalha

- Vitória do jogador: todos os personagens inimigos estão eliminados.
- Derrota do jogador: todos os personagens do jogador estão eliminados.
- Não há limite de rodadas implementado.
- Não há empate implementado.
- Após o fim, o jogador pode iniciar uma nova partida.

## Estado implementado

O combate implementa dano direto, cura, evasão, crítico, defesa, resistência mágica, energia, recarga, passivas e efeitos especiais persistentes descritos nas fichas. Efeitos sem valores explícitos usam parâmetros iniciais de balanceamento; a interpretação das habilidades é baseada em seus nomes e descrições.
