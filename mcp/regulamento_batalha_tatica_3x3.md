# Regulamento --- Batalha Tática 3x3

**Versão:** 0.3\
**Status:** Regras fundamentais definidas

## 1. Visão geral

O jogo é uma batalha tática por turnos entre duas equipes. Cada equipe
possui um tabuleiro próprio de 3x3 posições e pode posicionar até cinco
personagens.

O objetivo é eliminar todos os personagens da equipe adversária.

## 2. Estrutura do tabuleiro

-   Cada equipe possui um tabuleiro de 3 linhas por 3 colunas.
-   Cada tabuleiro possui nove posições, numeradas da seguinte forma:

``` text
1 2 3
4 5 6
7 8 9
```

-   Cada equipe pode posicionar até **5 personagens** no tabuleiro.
-   As quatro posições restantes ficam vazias.
-   Os personagens permanecem nas posições escolhidas durante toda a
    batalha.
-   Não existe movimentação livre nem troca de posições durante o
    combate.

### 2.1. Referência das posições

    Posição Linha           Coluna
  --------- --------------- ----------
          1 Superior        Esquerda
          2 Superior        Centro
          3 Superior        Direita
          4 Intermediária   Esquerda
          5 Intermediária   Centro
          6 Intermediária   Direita
          7 Inferior        Esquerda
          8 Inferior        Centro
          9 Inferior        Direita

As posições do tabuleiro são relevantes para determinar as áreas e o
alcance das habilidades. As regras exatas de alcance ainda serão
definidas.

## 3. Sistema de rodadas e turnos

O combate é dividido em rodadas. Em cada rodada, uma equipe realiza seu
turno completo e, em seguida, a outra equipe realiza o seu.

A equipe que começa alterna a cada rodada:

    Rodada Primeira equipe a agir   Segunda equipe a agir
  -------- ------------------------ -----------------------
         1 Equipe A                 Equipe B
         2 Equipe B                 Equipe A
         3 Equipe A                 Equipe B
         4 Equipe B                 Equipe A

A alternância continua nas rodadas seguintes.

## 4. Ações dos personagens

-   Cada equipe realiza até **3 ações por turno**, usando personagens
    vivos diferentes.
-   Para cada ação, o jogador escolhe um personagem e, em seguida, sua
    ação. Depois de resolvê-la, escolhe o próximo personagem.
-   Com três ou mais personagens vivos, a equipe realiza exatamente
    três ações; com menos de três, age com todos os vivos restantes.
-   Cada personagem pode agir no máximo uma vez por rodada.
-   Personagens que já agiram não podem ser selecionados novamente na
    mesma rodada.
-   Um personagem eliminado não pode agir.

### 4.1. Substituição de personagens eliminados

Se um personagem morrer, a equipe poderá selecionar outro personagem
vivo para ocupar sua vaga nas escolhas das rodadas seguintes.

A eliminação de um personagem não reduz permanentemente a quantidade de
ações disponíveis enquanto a equipe ainda tiver personagens vivos
suficientes para selecionar três.

Se a equipe tiver menos de três personagens vivos, as ações ficam
limitadas à quantidade de personagens vivos restantes. Essa consequência
decorre da regra de seleção de personagens vivos.

## 5. Tipos de ação

Cada personagem selecionado realiza uma ação em seu momento de agir.

As categorias de ação previstas são:

-   Ataque básico.
-   Habilidade 1.
-   Habilidade 2.
-   Habilidade 3.
-   Habilidade suprema, quando disponível.

Cada personagem começa a batalha com 0 de energia. Usar uma habilidade
normal concede a quantidade de energia definida para aquela habilidade,
até o limite de 100. Ataques básicos não concedem energia. As habilidades
normais têm recargas individuais de 0 a 4 turnos; a recarga diminui no
início do próximo turno do personagem. A suprema exige 100 de energia e,
ao ser usada, consome toda a energia.

## 6. Seleção de alvos e áreas de habilidade

As habilidades podem utilizar diferentes formatos de seleção de alvos.

### 6.1. Alvo individual

O jogador escolhe um personagem inimigo específico para receber o efeito
da habilidade.

### 6.2. Linha horizontal

O jogador escolhe uma das três linhas do tabuleiro inimigo. A habilidade
afeta todos os personagens inimigos posicionados naquela linha.

Exemplos de linhas:

-   Linha superior: posições 1, 2 e 3.
-   Linha intermediária: posições 4, 5 e 6.
-   Linha inferior: posições 7, 8 e 9.

### 6.3. Linha vertical

O jogador escolhe uma das três colunas do tabuleiro inimigo. A
habilidade afeta todos os personagens inimigos posicionados naquela
coluna.

Exemplos de colunas:

-   Coluna esquerda: posições 1, 4 e 7.
-   Coluna central: posições 2, 5 e 8.
-   Coluna direita: posições 3, 6 e 9.

### 6.4. Regra para habilidades em área

As habilidades em área afetam exclusivamente os personagens inimigos
presentes nas posições atingidas.

-   Personagens aliados não recebem dano dessas habilidades.
-   Personagens aliados não recebem efeitos negativos dessas
    habilidades.
-   Posições vazias não são afetadas.

O comportamento de habilidades de suporte, cura e buffs será detalhado
posteriormente.

### 6.5. Formato de alvo por habilidade

O formato de alvo é definido individualmente para cada habilidade ativa e
suprema, não como uma propriedade geral do personagem. As fichas mostram
essa classificação, e a prévia de batalha usa o formato correspondente à
ação selecionada.

As classificações atuais são propostas com base no texto de cada
habilidade. Quando a descrição não indicar múltiplos alvos ou uma linha,
considera-se alvo individual. A geometria e o alcance exatos das áreas
continuam pendentes; por isso, a prévia apenas registra a posição
selecionada, sem aplicar efeitos.

## 7. Condição de vitória

Uma equipe vence quando todos os personagens da equipe adversária forem
eliminados.

Até o momento, não foi definido um limite de rodadas.

## 8. Sistemas ainda não definidos

Os tópicos abaixo fazem parte do desenvolvimento futuro do regulamento e
ainda não possuem regras fechadas.

### 8.1. Atributos dos personagens

A estrutura sugerida para os personagens inclui:

-   Vida.
-   Energia (começa em 0; máximo de 100).
-   Ataque físico.
-   Defesa física.
-   Poder mágico.
-   Resistência mágica.
-   Velocidade.
-   Habilidade passiva.
-   Três habilidades normais.
-   Uma habilidade suprema.

A lista e o funcionamento definitivo dos atributos ainda serão
confirmados.

### 8.2. Sistema de combate

Ainda será necessário definir:

-   Fórmulas de dano físico e mágico.
-   Funcionamento da defesa e da resistência mágica.
-   Alcance das habilidades.
-   Condições e restrições de uso.
-   Duração das habilidades e efeitos.
-   Ordem de aplicação dos efeitos.

### 8.3. Efeitos e condições

Efeitos considerados para o sistema incluem:

-   Queimadura.
-   Veneno.
-   Congelamento.
-   Cegueira.
-   Prisão.
-   Atordoamento.
-   Cura.
-   Escudos.
-   Buffs.
-   Debuffs.

Os efeitos, suas durações, intensidades, resistências e possibilidades
de acumulação ainda serão definidos.

### 8.4. Balanceamento

Ainda será definida a filosofia de balanceamento dos personagens,
incluindo a distribuição de atributos, diferenças de poder, funções e
vantagens entre personagens.

### 8.5. Outras regras pendentes

-   Condições de empate.
-   Tratamento de efeitos aplicados no início e no fim das rodadas.
-   Regras específicas para habilidades que atingem aliados.
-   Regras detalhadas de proteção e alcance entre as linhas.

------------------------------------------------------------------------

## 9. Resumo das regras confirmadas

  -----------------------------------------------------------------------
  Regra                               Definição atual
  ----------------------------------- -----------------------------------
  Formato do tabuleiro                3x3 por equipe

  Posições por equipe                 9

  Personagens por equipe              Até 5

  Personagens que agem                Exatamente 3, se houver pelo menos
                                      3 vivos

  Ordem das ações                     Escolha livre do jogador

  Ordem dos turnos                    Uma equipe age por completo e
                                      depois a outra

  Equipe que começa                   Alterna a cada rodada

  Movimentação                        Posições fixas durante a batalha

  Substituição                        Personagem eliminado pode ser
                                      substituído nas rodadas seguintes

  Seleção de alvos                    Individual, área, linha horizontal
                                      ou linha vertical

  Alvos de habilidades em área        Somente inimigos

  Energia inicial                     0 para todos os personagens

  Condição de vitória                 Eliminar todos os personagens
                                      adversários
  -----------------------------------------------------------------------

**Este documento registra somente as regras estabelecidas até o momento.
Os sistemas marcados como pendentes não devem ser considerados regras
definitivas.**
