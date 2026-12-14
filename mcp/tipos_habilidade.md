# Tipos de habilidade

## Estrutura geral

Cada personagem possui:

- uma habilidade passiva;
- três habilidades normais;
- uma habilidade suprema;
- um buff associado.

## Ataque básico

- Pode ser usado em alvo individual.
- Concede 10 de energia.
- Não possui recarga.
- Usa a fórmula básica de 5 + 5% do atributo ofensivo.
- O computador também pode usar habilidades normais e supremas disponíveis.

## Habilidade passiva

A passiva descreve uma característica contínua ou condicional do personagem. Exemplos incluem maior precisão, cura mais eficaz, resistência elevada e bônus por estado de vida.

As passivas possuem regras de combate associadas em `passiveCombatRules`, em `data.js`. Algumas descrições são representadas por aproximações simples de atributos ou condições.

## Habilidade normal

Cada personagem possui três habilidades normais. Cada habilidade define:

- nome;
- descrição;
- modo de alvo;
- ganho de energia;
- recarga.

Habilidades normais podem:

- causar dano;
- recuperar vida;
- aplicar ou remover efeitos;
- conceder buffs;
- alterar posicionamento;
- controlar inimigos.

Ao serem usadas:

- o ganho de energia é aplicado;
- a recarga individual é iniciada;
- o personagem é marcado como já ativo na rodada.

O ganho é limitado a 100 e a recarga varia de 0 a 4 turnos.

## Suprema

A suprema é uma habilidade especial:

- exige 100 de energia;
- pode usar dano ou cura;
- utiliza modo de alvo próprio;
- zera toda a energia após o uso;
- não usa ganho de energia ou recarga normal.

Suprema de dano usa a fórmula de 12 + 15% do atributo ofensivo. Suprema de cura usa 12 + 15% do Poder Mágico.

## Modos de alvo

### Individual

Código: `single`.

A ação atinge uma única posição ocupada. É usado por ataques básicos e pela maioria das habilidades.

### Área

Código: `area`.

A ação atinge todos os personagens vivos ocupando posições válidas no tabuleiro alvo.

### Linha

Código: `row`.

A ação atinge todos os personagens vivos de uma linha escolhida. O tabuleiro possui três linhas numeradas por posição:

```text
Linha 1: 1 2 3
Linha 2: 4 5 6
Linha 3: 7 8 9
```

### Coluna

Código: `column`.

A ação atinge todos os personagens vivos de uma coluna escolhida:

```text
Coluna 1: 1 4 7
Coluna 2: 2 5 8
Coluna 3: 3 6 9
```

## Dano direto

Uma habilidade causa dano direto quando sua descrição ou nome indica ataque, corte, golpe, projétil, explosão, investida, mordida, tempestade, destruição ou efeito semelhante.

O dano direto pode ser:

- físico;
- mágico;
- misto físico e mágico.

Dano misto divide igualmente a base e o atributo entre físico e mágico antes da defesa e da resistência.

## Cura

Uma habilidade é reconhecida como cura quando indica curar, recuperar, restaurar ou regenerar vida.

Regras:

- habilidade normal: `8 + 10% do Poder Mágico`;
- suprema: `12 + 15% do Poder Mágico`;
- cura não pode ultrapassar a vida máxima;
- personagem eliminado não recebe cura.

## Efeitos especiais

Uma habilidade pode mencionar efeitos como:

- dano contínuo;
- congelamento;
- lentidão;
- atordoamento;
- sangramento;
- escudo;
- provocação;
- purificação;
- teleportação;
- redução de atributo;
- regeneração.

Esses efeitos são resolvidos em `game.js` usando parâmetros de `combatEffectRules`, em `data.js`. Efeitos sem valores definidos nos kits usam valores iniciais de balanceamento.
