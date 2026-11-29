# RPG de Mushoku Tensei --- Documento de Projeto

> **Status:** consolidação do que foi definido até agora.\
> **Observação:** os atributos, habilidades e efeitos descritos neste
> documento são propostas de design para o RPG, não estatísticas ou
> habilidades oficiais da obra *Mushoku Tensei*. Os valores são
> estimativas iniciais e ainda precisam de testes de balanceamento.

## 1. Visão geral

O projeto é um RPG de combate em equipes que utiliza personagens do
universo de *Mushoku Tensei*. Cada personagem possui:

-   Uma classe: **Guerreiro**, **Mago**, **Suporte** ou **Tanque**.
-   Dez atributos numéricos.
-   Uma habilidade passiva.
-   Três habilidades ativas.
-   Uma habilidade suprema.
-   Possibilidade de aplicar efeitos negativos (debuffs/controle) e
    positivos (buffs).

O objetivo desta etapa é organizar o elenco, os atributos e os kits de
habilidades. Custos de mana, recargas, fórmulas de dano, cura, escudos e
regras completas de turno ainda não foram fechados.

## 2. Elenco e classes

O elenco atual possui 20 personagens.

  Personagem            Classe
  --------------------- -----------
  Rudeus Greyrat        Mago
  Roxy Migurdia         Mago
  Sylphiette            Suporte
  Eris Boreas Greyrat   Guerreiro
  Orsted                Guerreiro
  Paul Greyrat          Guerreiro
  Zenith Greyrat        Suporte
  Ruijerd Superdia      Tanque
  Nanahoshi Shizuka     Suporte
  Ghislaine Dedoldia    Guerreiro
  Kishirika Kishirisu   Mago
  Luke Notos Greyrat    Guerreiro
  Atofe Rábaton         Tanque
  Badigadi              Tanque
  Laplace               Mago
  Perugius Dola         Mago
  Aisha Greyrat         Suporte
  Norn Greyrat          Suporte
  Linia Dedoldia        Guerreiro
  Pursena Adoldia       Guerreiro

### 2.1 Distribuição por classe

  Classe        Quantidade Personagens
  ----------- ------------ ------------------------------------------------------
  Guerreiro              7 Eris, Orsted, Paul, Ghislaine, Luke, Linia e Pursena
  Mago                   5 Rudeus, Roxy, Kishirika, Laplace e Perugius
  Suporte                5 Sylphiette, Zenith, Nanahoshi, Aisha e Norn
  Tanque                 3 Ruijerd, Atofe e Badigadi
  **Total**         **20** 

### 2.2 Observação especial: Nanahoshi

Nanahoshi foi definida como **Suporte**, não como Mago de combate. Sua
função é trabalhar com portais, teletransporte e manipulação espacial.
Por isso, sua proposta utiliza **Mana 0** e **Dano Mágico 0** na tabela
inicial: sua utilidade vem de habilidades dimensionais, não de lançar
magias ofensivas convencionais.

## 3. Atributos

Todos os personagens utilizam os mesmos dez atributos:

1.  **Vida:** capacidade de sobrevivência do personagem.
2.  **Mana:** recurso utilizado para executar habilidades que dependem
    de energia mágica.
3.  **Defesa:** capacidade de reduzir dano físico recebido.
4.  **Resistência Mágica:** capacidade de reduzir dano mágico recebido.
5.  **Dano Físico:** potencial ofensivo de ataques físicos.
6.  **Dano Mágico:** potencial ofensivo de habilidades mágicas.
7.  **Evasão:** chance ou capacidade de evitar ataques.
8.  **Precisão:** capacidade de acertar ataques e habilidades.
9.  **Acerto Crítico:** chance de causar um golpe crítico.
10. **Crítico Power:** multiplicador percentual aplicado ao dano
    crítico. Por exemplo, 200 representa 200% do dano normal.

### 3.1 Escala

A proposta inicial utiliza uma escala de **0 a 100** para os atributos,
com uma exceção interpretativa para **Crítico Power**, que é um
percentual de dano e pode ultrapassar 100. Os números abaixo são
estimativas de design para representar os personagens em seu auge, não
valores oficiais.

### 3.2 Atributos iniciais por personagem

  ------------------------------------------------------------------------------------------------------
  Personagem     Vida   Mana   Defesa     Res.     Dano     Dano   Evasão   Precisão    Acerto   Crítico
                                        Mágica   Físico   Mágico                       Crítico     Power
  ------------ ------ ------ -------- -------- -------- -------- -------- ---------- --------- ---------
  Rudeus           65    100       40       75       45      100       45         90        65       180

  Roxy             50     95       35       85       20       95       55         90        50       150

  Sylphiette       70     90       55       90       35       75       70         85        45       150

  Eris             95     20       75       40      100        5       90         95        85       220

  Orsted          100    100      100      100      100      100       95        100        90       250

  Paul             80     20       65       35       85        5       80         90        75       200

  Zenith           55     85       35       80        5       35       40         70        20       125

  Ruijerd         100     15       90       70       95        5       85         95        65       175

  Nanahoshi        35      0       20       30        5        0       30         40         5       125

  Ghislaine        95     15       80       45      100        5      100        100        90       220

  Kishirika        70    100       45       95       15       90       45         85        60       180

  Luke             75     30       65       45       75       15       80         85        70       180

  Atofe           100     30      100       90       95       20       45         75        50       175

  Badigadi        100     60      100       90       95       55       30         65        40       160

  Laplace         100    100       90      100       85      100       85        100        90       250

  Perugius         80    100       75       95       30       95       55         90        55       175

  Aisha            55     65       40       55       30       55       90         95        75       190

  Norn             60     30       50       45       20       10       55         75        25       140

  Linia            90     20       70       40       90        5       90         80        75       190

  Pursena          90     45       75       60       80       45       75         80        65       175
  ------------------------------------------------------------------------------------------------------

## 4. Estrutura de habilidades

Cada personagem tem cinco componentes de combate:

-   **Passiva:** efeito permanente ou condicional que define parte do
    estilo de jogo.
-   **Habilidade 1:** primeira habilidade ativa.
-   **Habilidade 2:** segunda habilidade ativa.
-   **Habilidade 3:** terceira habilidade ativa.
-   **Suprema:** habilidade de maior impacto, normalmente mais poderosa
    ou decisiva.

As descrições atuais definem o conceito e o efeito pretendido. Ainda não
foram definidos valores exatos de dano, cura, duração, custo de mana ou
tempo de recarga.

## 5. Personagens e kits de habilidades

### 5.1 Rudeus Greyrat --- Mago

-   **Passiva --- Olhos Demoníacos:** antecipa movimentos e aumenta a
    precisão.
-   **H1 --- Pedra Explosiva:** causa dano mágico e aplica queimadura.
-   **H2 --- Prisão de Terra:** prende o inimigo, limitando sua
    movimentação.
-   **H3 --- Canhão de Água:** causa dano e aplica lentidão.
-   **Suprema --- Rei da Destruição:** ataque mágico de enorme alcance e
    poder.

### 5.2 Roxy Migurdia --- Mago

-   **Passiva --- Mestra Elemental:** recebe bônus de dano ao alternar
    elementos.
-   **H1 --- Lança de Água:** dispara um projétil mágico contra o alvo.
-   **H2 --- Prisão Congelante:** causa congelamento no inimigo.
-   **H3 --- Tempestade de Gelo:** causa dano em área e aplica lentidão.
-   **Suprema --- Domínio Elemental:** cria uma grande tempestade
    elemental.

### 5.3 Sylphiette --- Suporte

-   **Passiva --- Afinidade Mágica:** melhora a eficácia das curas
    quando está com pouca vida.
-   **H1 --- Cura Avançada:** recupera a vida de um aliado.
-   **H2 --- Barreira Mágica:** concede um escudo para proteger um
    aliado.
-   **H3 --- Vento Protetor:** aumenta velocidade e evasão.
-   **Suprema --- Proteção Absoluta:** cura e concede escudo para a
    equipe.

### 5.4 Eris Boreas Greyrat --- Guerreiro

-   **Passiva --- Instinto de Combate:** aumenta o dano conforme perde
    vida.
-   **H1 --- Corte Rápido:** executa dois ataques consecutivos.
-   **H2 --- Investida Selvagem:** avança contra o alvo, causando dano e
    atordoamento.
-   **H3 --- Dança da Espada:** desfere uma sequência de ataques e
    aplica sangramento.
-   **Suprema --- Deus da Espada:** golpe devastador com alto potencial
    crítico.

### 5.5 Orsted --- Guerreiro

-   **Passiva --- Poder do Deus-Dragão:** possui resistência elevada
    contra diferentes tipos de dano.
-   **H1 --- Corte Dracônico:** causa dano físico e sangramento.
-   **H2 --- Investida do Dragão:** atravessa inimigos durante o avanço.
-   **H3 --- Aura do Deus-Dragão:** aumenta força, defesa e resistência
    mágica.
-   **Suprema --- Técnica do Deus-Dragão:** sequência de ataques físicos
    e mágicos.

### 5.6 Paul Greyrat --- Guerreiro

-   **Passiva --- Espadachim Completo:** recebe bônus de precisão e
    evasão.
-   **H1 --- Corte Horizontal:** executa um ataque rápido.
-   **H2 --- Investida do Vento:** avança e causa dano e atordoamento.
-   **H3 --- Estilo Tríplice:** realiza uma sequência de golpes e aplica
    sangramento.
-   **Suprema --- Espada do Guerreiro:** ataque extremamente preciso.

### 5.7 Zenith Greyrat --- Suporte

-   **Passiva --- Conhecimento Sacerdotal:** aumenta a eficácia das
    curas.
-   **H1 --- Cura:** recupera a vida de um aliado.
-   **H2 --- Purificação:** remove efeitos negativos de um aliado.
-   **H3 --- Benção Divina:** aumenta a resistência mágica de um aliado.
-   **Suprema --- Milagre da Cura:** recupera uma grande quantidade de
    vida da equipe.

### 5.8 Ruijerd Superdia --- Tanque

-   **Passiva --- Percepção Superd:** detecta inimigos escondidos.
-   **H1 --- Lança Perfurante:** causa dano físico com alta precisão.
-   **H2 --- Guarda Protetora:** reduz o dano recebido por um aliado.
-   **H3 --- Investida Superd:** avança contra o inimigo, causando dano
    e atordoamento.
-   **Suprema --- Espírito Guerreiro Superd:** aumenta dano, defesa e
    resistência.

### 5.9 Nanahoshi Shizuka --- Suporte

-   **Passiva --- Conhecimento Dimensional:** reduz recargas
    relacionadas à mobilidade.
-   **H1 --- Portal Curto:** teletransporta um aliado para outra
    posição.
-   **H2 --- Portal de Retorno:** retorna um aliado à sua posição
    anterior.
-   **H3 --- Distorção Espacial:** desloca um inimigo.
-   **Suprema --- Portal Dimensional:** transporta todos os aliados para
    uma área escolhida.

### 5.10 Ghislaine Dedoldia --- Guerreiro

-   **Passiva --- Olho da Espada:** aumenta precisão e chance de
    crítico.
-   **H1 --- Corte Preciso:** realiza um ataque de alta precisão.
-   **H2 --- Passo da Espada:** esquiva de um ataque e contra-ataca.
-   **H3 --- Corte Relâmpago:** causa dano ignorando parte da defesa.
-   **Suprema --- Técnica do Deus da Espada:** golpe de velocidade
    extraordinária.

### 5.11 Kishirika Kishirisu --- Mago

-   **Passiva --- Olhos Demoníacos:** identifica pontos fracos dos
    inimigos.
-   **H1 --- Olho da Identificação:** revela atributos e resistências do
    alvo.
-   **H2 --- Olho da Previsão:** prevê ataques e reduz a precisão
    inimiga.
-   **H3 --- Olho da Absorção:** drena mana do inimigo.
-   **Suprema --- Olhos da Imperatriz Demoníaca:** ativa vários poderes
    oculares simultaneamente.

### 5.12 Luke Notos Greyrat --- Guerreiro

-   **Passiva --- Nobreza Asurana:** recebe bônus de precisão e defesa
    quando há aliados próximos.
-   **H1 --- Corte Elegante:** realiza um ataque rápido.
-   **H2 --- Postura Defensiva:** aumenta a defesa.
-   **H3 --- Contra-ataque Nobre:** bloqueia um ataque e devolve dano,
    podendo atordoar.
-   **Suprema --- Espada da Casa Greyrat:** executa uma sequência de
    golpes precisos.

### 5.13 Atofe Rábaton --- Tanque

-   **Passiva --- Corpo Imortal:** regenera vida continuamente.
-   **H1 --- Golpe Brutal:** causa dano físico elevado.
-   **H2 --- Regeneração Demoníaca:** recupera a própria vida.
-   **H3 --- Provocação Demoníaca:** obriga inimigos próximos a
    priorizá-la.
-   **Suprema --- Rainha Imortal:** aumenta bastante a regeneração e a
    resistência.

### 5.14 Badigadi --- Tanque

-   **Passiva --- Corpo Imortal:** não perde seus atributos ao receber
    dano.
-   **H1 --- Punho Demoníaco:** causa dano físico elevado.
-   **H2 --- Corpo Indestrutível:** reduz bastante o dano recebido e
    concede imunidade a atordoamento durante o efeito.
-   **H3 --- Terremoto Demoníaco:** causa dano em área e atordoamento.
-   **Suprema --- Rei Demônio Imortal:** eleva sua força e resistência
    ao máximo.

### 5.15 Laplace --- Mago

-   **Passiva --- Conhecimento Demoníaco:** aumenta o dano mágico ao
    alternar magias.
-   **H1 --- Lança Demoníaca:** causa dano mágico com penetração.
-   **H2 --- Ruptura Mágica:** provoca uma explosão em área.
-   **H3 --- Domínio Demoníaco:** reduz a resistência mágica dos
    inimigos.
-   **Suprema --- Cataclismo de Laplace:** provoca destruição mágica em
    larga escala.

### 5.16 Perugius Dola --- Mago

-   **Passiva --- Senhor dos Familiares:** recebe bônus enquanto possuir
    familiares invocados.
-   **H1 --- Invocar Familiar:** invoca uma criatura para auxiliar em
    combate.
-   **H2 --- Barreira Espacial:** protege aliados com uma barreira.
-   **H3 --- Ataque dos Familiares:** ordena que os familiares ataquem
    um alvo.
-   **Suprema --- Legião de Perugius:** invoca familiares mais
    poderosos.

### 5.17 Aisha Greyrat --- Suporte

-   **Passiva --- Gênio Estratégico:** fortalece atributos de acordo com
    a composição da equipe.
-   **H1 --- Ordem Tática:** aumenta o dano de um aliado.
-   **H2 --- Preparação Estratégica:** reduz a recarga de uma
    habilidade.
-   **H3 --- Armadilha Preparada:** prende inimigos.
-   **Suprema --- Estratégia Perfeita:** aumenta ataque, defesa e
    velocidade da equipe.

### 5.18 Norn Greyrat --- Suporte

-   **Passiva --- Determinação:** aumenta a resistência quando um aliado
    está com pouca vida.
-   **H1 --- Encorajamento:** aumenta a defesa de um aliado.
-   **H2 --- Apoio Moral:** recupera vida.
-   **H3 --- Formação Defensiva:** reduz o dano recebido pela equipe.
-   **Suprema --- União Familiar:** concede resistência e regeneração
    para todos os aliados.

### 5.19 Linia Dedoldia --- Guerreiro

-   **Passiva --- Instinto Felino:** aumenta evasão e velocidade de
    ataque.
-   **H1 --- Garras Selvagens:** executa ataques consecutivos.
-   **H2 --- Salto Predador:** salta contra o alvo, causando dano e
    atordoamento.
-   **H3 --- Fúria Bestial:** aumenta dano e velocidade de ataque.
-   **Suprema --- Caçada da Tribo:** executa uma sequência de ataques
    contra um inimigo marcado.

### 5.20 Pursena Adoldia --- Guerreiro

-   **Passiva --- Faro Bestial:** recebe bônus de dano contra inimigos
    feridos.
-   **H1 --- Mordida Selvagem:** causa dano e sangramento.
-   **H2 --- Rugido Bestial:** reduz o dano causado pelos inimigos
    próximos.
-   **H3 --- Investida Predadora:** avança contra o alvo, causando dano
    e atordoamento.
-   **Suprema --- Rei da Alcateia:** aumenta o dano e fortalece ataques
    contra inimigos feridos.

## 6. Efeitos negativos (debuffs e controle)

Os efeitos negativos interferem no desempenho, na movimentação ou nas
ações dos personagens.

  --------------------------------------------------------------------------
  Efeito           Funcionamento            Duração inicial Acúmulo
                   proposto                                 
  ---------------- ------------------ --------------------- ----------------
  Queimadura       Causa dano                      3 turnos Até 3
                   contínuo durante                         
                   os turnos.                               

  Veneno           Causa dano                      4 turnos Até 5
                   contínuo e pode                          
                   acumular.                                

  Congelamento     Impede o                         1 turno Não
                   personagem de agir                       
                   temporariamente.                         

  Cegueira         Reduz a precisão.               2 turnos Não

  Prisão           Impede a                        2 turnos Não
                   movimentação;                            
                   algumas                                  
                   habilidades ainda                        
                   podem ser                                
                   permitidas                               
                   conforme a regra                         
                   final.                                   

  Atordoamento     Impede ações                     1 turno Não
                   durante o efeito.                        

  Lentidão         Reduz velocidade e              2 turnos Não
                   evasão.                                  

  Sangramento      Causa dano                      3 turnos Até 3
                   contínuo.                                

  Silêncio         Impede o uso de                 2 turnos Não
                   habilidades                              
                   mágicas.                                 

  Maldição         Reduz atributos e               3 turnos Até 2
                   eficácia de cura.                        

  Enraizamento     Impede                         A definir Não definido
                   deslocamentos e                          
                   teletransportes.                         

  Provocação       Faz o alvo                     A definir Não definido
                   priorizar o                              
                   personagem que                           
                   aplicou o efeito.                        
  --------------------------------------------------------------------------

As durações e os limites de acúmulo são valores iniciais sugeridos e
ainda precisam ser testados.

### 6.1 Outros efeitos e interações

Além dos efeitos listados, os kits já mencionam:

-   **Drenagem de mana:** remove mana do alvo e pode transferi-la ou
    não, conforme a habilidade.
-   **Redução de dano:** diminui o dano causado pelo alvo ou recebido
    pelo aliado.
-   **Redução de resistência mágica:** deixa o alvo mais vulnerável a
    dano mágico.
-   **Deslocamento:** altera a posição de um personagem no campo de
    batalha.

## 7. Buffs e efeitos positivos

Buffs melhoram temporariamente atributos ou concedem proteção e
recuperação.

  -----------------------------------------------------------------------
  Buff                                Funcionamento proposto
  ----------------------------------- -----------------------------------
  Força                               Aumenta o dano físico.

  Poder Mágico                        Aumenta o dano mágico.

  Defesa                              Reduz o dano físico recebido.

  Resistência Mágica                  Reduz o dano mágico recebido.

  Velocidade                          Aumenta a velocidade de ação e a
                                      evasão.

  Precisão                            Aumenta a chance de acertar.

  Crítico                             Aumenta a chance de acerto crítico.

  Poder Crítico                       Aumenta o dano causado por golpes
                                      críticos.

  Regeneração                         Recupera vida continuamente.

  Regeneração de Mana                 Recupera mana ao longo dos turnos.

  Escudo                              Absorve dano antes que ele reduza a
                                      vida.

  Imunidade                           Impede determinados efeitos
                                      negativos.

  Invulnerabilidade                   Impede que o personagem receba dano
                                      temporariamente.

  Fúria                               Aumenta o dano, mas reduz a defesa.
  -----------------------------------------------------------------------

### 7.1 Buffs associados aos personagens

  -----------------------------------------------------------------------
  Personagem              Buff proposto           Efeito
  ----------------------- ----------------------- -----------------------
  Rudeus                  Concentração Mágica     Poder Mágico

  Roxy                    Canalização Elemental   Poder Mágico e Precisão

  Sylphiette              Vento Protetor          Velocidade e Evasão

  Eris                    Fúria da Espada         Força e Poder Crítico

  Orsted                  Aura do Deus-Dragão     Força, Defesa e
                                                  Resistência Mágica

  Paul                    Postura dos Três        Precisão e Evasão
                          Estilos                 

  Zenith                  Benção Divina           Regeneração e
                                                  Resistência Mágica

  Ruijerd                 Espírito Guerreiro      Força e Defesa

  Nanahoshi               Portal de Suporte       Velocidade e Evasão dos
                                                  aliados transportados

  Ghislaine               Instinto Predador       Precisão e Acerto
                                                  Crítico

  Kishirika               Visão Demoníaca         Precisão e Poder
                                                  Crítico

  Luke                    Postura Nobre           Defesa e Precisão

  Atofe                   Corpo Imortal           Regeneração e Defesa

  Badigadi                Corpo Indestrutível     Defesa e Imunidade a
                                                  Atordoamento

  Laplace                 Amplificação Demoníaca  Poder Mágico

  Perugius                Benção dos Familiares   Defesa e Resistência
                                                  Mágica

  Aisha                   Comando Estratégico     Força, Poder Mágico e
                                                  Precisão dos aliados

  Norn                    Inspiração Familiar     Defesa e Regeneração

  Linia                   Instinto Felino         Velocidade e Evasão

  Pursena                 Fúria Bestial           Força e Acerto Crítico
  -----------------------------------------------------------------------

Os nomes acima representam efeitos de buff associados ao estilo de cada
personagem. A habilidade exata que aplica cada buff pode ser ajustada
durante o balanceamento dos kits.

## 8. Regras iniciais de balanceamento

As seguintes regras foram propostas como limites iniciais para evitar
efeitos excessivamente fortes:

1.  **Buff de atributo:** aumento máximo sugerido de +30%.
2.  **Debuff de atributo:** redução máxima sugerida de -30%.
3.  **Velocidade:** aumento máximo sugerido de +25%.
4.  **Escudo:** absorção máxima sugerida de 30% da vida máxima do
    personagem.
5.  **Invulnerabilidade:** duração máxima sugerida de 1 turno.
6.  **Congelamento e atordoamento:** duração máxima sugerida de 1 turno.
7.  **Buffs iguais:** não acumulam seus valores; reaplicar renova a
    duração.
8.  **Buffs diferentes:** podem coexistir, desde que não ultrapassem os
    limites definidos.
9.  **Purificação:** remove efeitos negativos, não buffs positivos.
10. **Dissipação:** remove efeitos positivos dos inimigos.
11. **Resistência a controle:** personagens como Orsted, Atofe e
    Badigadi podem ter resistência natural maior a efeitos de controle,
    mas não devem ser completamente imunes por padrão.
12. **Imunidades específicas:** podem existir quando uma habilidade as
    conceder, como a imunidade a atordoamento de Badigadi durante o
    efeito de Corpo Indestrutível.

Esses limites são parâmetros provisórios. O equilíbrio final depende de
testes com duração de combate, tamanho das equipes, recargas e
frequência de aplicação dos efeitos.

## 9. Identidade de jogo por classe

As classes representam o papel principal de cada personagem. Elas não
impedem que um personagem tenha habilidades fora de seu papel principal.

### Guerreiro

Foco em dano físico, precisão, mobilidade, combos e golpes críticos.
Pode aplicar sangramento, atordoamento e outros controles de curta
duração.

### Mago

Foco em dano mágico, controle de área, efeitos elementais, redução de
resistência e manipulação do campo de batalha.

### Suporte

Foco em cura, proteção, buffs, purificação, mobilidade de aliados e
utilidade tática. Nanahoshi é um caso especial de suporte espacial
baseado em portais.

### Tanque

Foco em vida, defesa, resistência, regeneração, proteção de aliados e
controle por provocação. Deve conseguir permanecer na linha de frente
por mais tempo.

## 10. Decisões ainda pendentes

O projeto já possui elenco, classes, atributos, conceitos de
habilidades, efeitos negativos e buffs. Para transformar isso em um
sistema de combate jogável, ainda é necessário definir:

### 10.1 Regras gerais de combate

-   Se o combate será por turnos tradicionais, por rodadas simultâneas
    ou outro formato.
-   Quantos personagens cada equipe poderá levar.
-   Como funciona a ordem de ação.
-   Quantas ações ou movimentações cada personagem pode realizar por
    turno.
-   Como funcionam alcance, distância, área de efeito e linha de visão.
-   Como são definidas vitória, derrota e condições especiais de
    combate.

### 10.2 Fórmulas e recursos

-   Fórmula de dano físico.
-   Fórmula de dano mágico.
-   Fórmula de redução por Defesa e Resistência Mágica.
-   Fórmula de acerto, evasão e crítico.
-   Quantidade inicial e máxima de mana.
-   Custo de mana de cada habilidade.
-   Recuperação de mana e vida.
-   Valores de cura e escudo.

### 10.3 Habilidades

-   Dano exato de cada habilidade.
-   Duração exata de buffs e debuffs.
-   Tempo de recarga de cada habilidade.
-   Alcance e área de cada habilidade.
-   Regras de acúmulo de efeitos.
-   Regras de interação entre efeitos conflitantes.
-   Como funcionam habilidades de teletransporte, deslocamento e retorno
    de posição.

### 10.4 Progressão e balanceamento

-   Se os personagens terão níveis.
-   Como atributos evoluem.
-   Se haverá equipamentos, itens ou melhorias.
-   Como equilibrar personagens muito poderosos do universo,
    especialmente Orsted e Laplace.
-   Como manter personagens de suporte com pouca capacidade ofensiva
    relevantes para a equipe.

## 11. Resumo do estado atual

  Área                        Estado
  --------------------------- ---------------------------------------------
  Elenco                      20 personagens definidos
  Classes                     Definidas para os 20 personagens
  Atributos                   10 atributos definidos
  Valores dos atributos       Primeira estimativa criada
  Estrutura de habilidades    1 passiva + 3 ativas + 1 suprema
  Kits dos personagens        Conceitos iniciais criados para os 20
  Efeitos negativos           Lista inicial e durações sugeridas
  Buffs                       Lista inicial e distribuição por personagem
  Limites de balanceamento    Parâmetros provisórios definidos
  Custos de mana e recargas   Pendente
  Fórmulas de combate         Pendente
  Regras completas de turno   Pendente
  Testes de balanceamento     Pendente

**Conclusão:** o projeto está na fase de estruturação do elenco e dos
sistemas de habilidades. A próxima etapa mais útil é fechar as regras
fundamentais de combate e, em seguida, atribuir números concretos a
dano, cura, escudos, custos e recargas.
