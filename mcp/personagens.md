# Documentação dos personagens

## Elenco

O elenco possui 20 personagens fan-made para este RPG.

Todos os atributos, passivas e kits são propostas de design e não são dados oficiais da obra.

## Classes

| Classe | Quantidade | Função principal |
|---|---:|---|
| Guerreiro | 7 | dano físico, precisão, críticos e mobilidade |
| Mago | 5 | dano mágico, controle e área |
| Suporte | 5 | cura, proteção, buffs e utilidade |
| Tanque | 3 | vida, defesa, resistência e proteção |

## Atributos

Todo personagem possui dez atributos:

1. Vida.
2. Energia.
3. Defesa.
4. Resistência Mágica.
5. Dano Físico.
6. Dano Mágico.
7. Evasão.
8. Precisão.
9. Acerto Crítico.
10. Crítico Power.

Energia começa em 0 e chega a 100.
Na proposta atual, todos começam com 5% de Acerto Crítico e 10% de Crítico Power.

| Personagem | Classe | Vida | Defesa | Resistência | Físico | Mágico | Evasão | Precisão |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Rudeus Greyrat | Mago | 70 | 50 | 50 | 60 | 90 | 10 | 90 |
| Roxy Migurdia | Mago | 60 | 50 | 70 | 50 | 90 | 10 | 90 |
| Sylphiette | Suporte | 60 | 50 | 70 | 50 | 85 | 10 | 90 |
| Eris Boreas Greyrat | Guerreiro | 85 | 80 | 80 | 90 | 20 | 10 | 90 |
| Orsted | Guerreiro | 90 | 85 | 85 | 90 | 85 | 10 | 90 |
| Paul Greyrat | Guerreiro | 85 | 80 | 80 | 85 | 0 | 10 | 90 |
| Zenith Greyrat | Suporte | 60 | 50 | 70 | 50 | 80 | 10 | 90 |
| Ruijerd Superdia | Tanque | 90 | 85 | 85 | 90 | 70 | 10 | 90 |
| Nanahoshi Shizuka | Suporte | 50 | 10 | 10 | 10 | 0 | 10 | 90 |
| Ghislaine Dedoldia | Guerreiro | 80 | 80 | 80 | 90 | 18 | 10 | 90 |
| Kishirika Kishirisu | Mago | 90 | 80 | 80 | 50 | 90 | 10 | 90 |
| Luke Notos Greyrat | Guerreiro | 75 | 70 | 70 | 80 | 0 | 10 | 90 |
| Atofe Rábaton | Tanque | 90 | 85 | 85 | 90 | 50 | 10 | 90 |
| Badigadi | Tanque | 95 | 85 | 85 | 85 | 50 | 10 | 90 |
| Laplace | Mago | 90 | 85 | 85 | 80 | 95 | 10 | 90 |
| Perugius Dola | Mago | 90 | 80 | 85 | 48 | 85 | 10 | 90 |
| Aisha Greyrat | Suporte | 50 | 50 | 60 | 50 | 50 | 10 | 90 |
| Norn Greyrat | Suporte | 50 | 60 | 60 | 50 | 50 | 10 | 90 |
| Linia Dedoldia | Guerreiro | 80 | 60 | 50 | 80 | 70 | 10 | 90 |
| Pursena Adoldia | Guerreiro | 80 | 70 | 60 | 80 | 70 | 10 | 90 |

## Kits de personagens

Cada personagem possui:

- uma passiva;
- três habilidades normais;
- uma suprema;
- um buff associado;
- modos de alvo definidos por habilidade.

### Como ler os kits

- **Alvo**: `single` atinge um personagem específico; `area` atinge todos os vivos; `row` atinge uma linha; `column` atinge uma coluna.
- **Habilidade normal**: dano base `8 + 10% do atributo ofensivo`. A descrição indica dano físico, mágico ou, quando aceita ambos, metade de cada componente.
- **Suprema**: dano base `12 + 15% do atributo ofensivo`, exige 100 de energia e zera toda a energia ao ser usada.
- **Cura normal**: `8 + 10% do Poder Mágico`. **Cura suprema**: `12 + 15% do Poder Mágico`.
- **Dano final**: evasão do alvo menos precisão do atacante, defesa ou resistência mágica, crítico e limite pela vida atual.
- **Recarga**: contada em turnos no início do turno da equipe correspondente.
- **Valor em parênteses**: ganho de energia da habilidade normal / recarga em turnos.
- Os identificadores visuais dos efeitos e buffs durante a batalha estão documentados em [Efeitos e buffs](efeitos.md#identificadores-dos-marcadores-de-batalha).

### Rudeus Greyrat

- Passiva: **Olhos Demoníacos** - antecipa movimentos e aumenta a precisão e evasão em 10%.
- Buff associado: **Concentração Mágica** - Poder Mágico.
- Habilidade 1 - **Pedra Explosiva**: dano mágico; queimadura por 3 turnos; alvo único; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Prisão de Terra**: prende o alvo e limita sua movimentação por 2 turnos; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Canhão de Água**: dano mágico e lentidão por 2 turnos; alvo único; `+25 Energia / 3 turnos`.
- Suprema - **Tempestade**: dano mágico em área; `20 + 15% do Dano Mágico`; 10% chance de causar atordoamento(cada alvo sera calculado separadamente a probabilidade); 100 energia.

### Roxy Migurdia

- Passiva: **Mestra Elemental** - recebe 15% de bônus de dano mágico ao alternar elementos.
- Buff associado: **Canalização Elemental** - Poder Mágico e Precisão.
- Habilidade 1 - **Lança de Água**: dano mágico direto; alvo único; `+20 Energia / 1 turno`.
- Habilidade 2 - **Prisão Congelante**: congelamento por 1 turno; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Tempestade de Gelo**: dano mágico em área e lentidão por 2 turnos; `+30 Energia / 4 turnos`.
- Suprema - **Domínio Elemental**: dano mágico em área; `12 + 15% do Dano Mágico`; 100 energia.

### Sylphiette

- Passiva: **Afinidade Mágica** - curas são 25% mais eficazes quando a vida está em 50% ou menos.
- Buff associado: **Vento Protetor** - Velocidade e Evasão.
- Habilidade 1 - **Cura Avançada**: cura normal em aliado único; `+25 Energia / 2 turnos`.
- Habilidade 2 - **Barreira Mágica**: escudo em aliado; escudo limitado a 30% da vida máxima do alvo; alvo único; `+20 Energia / 2 turnos`.
- Habilidade 3 - **Vento Protetor**: aumenta Velocidade e Evasão por 2 turnos; alvo único; `+20 Energia / 1 turno`.
- Suprema - **Proteção Absoluta**: cura normal em área e escudo para aliados vivos; `12 + 15% do Poder Mágico` na cura; 100 energia.

### Eris Boreas Greyrat

- Passiva: **Instinto de Combate** - o dano aumenta em até 25% conforme a vida perdida.
- Buff associado: **Fúria da Espada** - Força e Poder Crítico.
- Habilidade 1 - **Corte Rápido**: dois ataques físicos consecutivos; alvo único; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Investida Selvagem**: dano físico e atordoamento por 1 turno; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Dança da Espada**: 3 ataques físicos e sangramento por 3 turnos; alvo único; `+30 Energia / 3 turnos`.
- Suprema - **Deus da Espada**: golpe físico único com chance crítica elevada; `12 + 15% do Dano Físico`; 100 energia.

### Orsted

- Passiva: **Poder do Deus-Dragão** - aumenta Defesa e Resistência Mágica em 10%.
- Buff associado: **Aura do Deus-Dragão** - Força, Defesa e Resistência Mágica.
- Habilidade 1 - **Corte Dracônico**: dano físico e sangramento por 3 turnos; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 2 - **Investida do Dragão**: dano físico em coluna vertical; `+30 Energia / 3 turnos`.
- Habilidade 3 - **Aura do Deus-Dragão**: aumenta Força, Defesa e Resistência Mágica por 2 turnos; alvo único; `+20 Energia / 2 turnos`.
- Suprema - **Técnica do Deus-Dragão**: dano físico e mágico dividido igualmente em 1 alvo; `6 + 7,5% do Dano Físico` e `6 + 7,5% do Dano Mágico`; 100 energia.

### Paul Greyrat

- Passiva: **Espadachim Completo** - aumenta Precisão e Evasão em 8%.
- Buff associado: **Postura dos Três Estilos** - Precisão e Evasão.
- Habilidade 1 - **Corte Horizontal**: dano físico em linha horizontal; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Investida do Vento**: dano físico e atordoamento por 1 turno; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Estilo Tríplice**: 3 ataques físicos e sangramento por 3 turnos; alvo único; `+30 Energia / 3 turnos`.
- Suprema - **Espada do Guerreiro**: dano físico preciso em 1 alvo; `12 + 15% do Dano Físico`; 100 energia.

### Zenith Greyrat

- Passiva: **Conhecimento Sacerdotal** - curas são 15% mais eficazes.
- Buff associado: **Benção Divina** - Regeneração e Resistência Mágica.
- Habilidade 1 - **Cura**: cura normal em aliado único; `+25 Energia / 2 turnos`.
- Habilidade 2 - **Purificação**: remove efeitos negativos de 1 aliado; alvo único; `+20 Energia / 1 turno`.
- Habilidade 3 - **Benção Divina**: aumento de Resistência Mágica por 2 turnos; alvo único; `+20 Energia / 2 turnos`.
- Suprema - **Milagre da Cura**: cura suprema em área; `12 + 15% do Poder Mágico`; 100 energia.

### Ruijerd Superdia

- Passiva: **Percepção Superd** - aumenta a Precisão em 8%.
- Buff associado: **Espírito Guerreiro** - Força e Defesa.
- Habilidade 1 - **Lança Perfurante**: dano físico com alta precisão; alvo único; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Guarda Protetora**: reduz dano recebido por 1 aliado por 2 turnos; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Investida Superd**: dano físico e atordoamento por 1 turno; alvo único; `+25 Energia / 2 turnos`.
- Suprema - **Espírito Guerreiro Superd**: aumenta dano, Defesa e Resistência Mágica e causa dano físico em 1 alvo; `12 + 15% do Dano Físico`; 100 energia.

### Nanahoshi Shizuka

- Passiva: **Conhecimento Dimensional** - reduz em 1 turno a recarga das habilidades de mobilidade.
- Buff associado: **Portal de Suporte** - Velocidade e Evasão dos aliados deslocados.
- Habilidade 1 - **Portal Curto**: teletransporta 1 aliado para uma posição livre; `+20 Energia / 1 turno`.
- Habilidade 2 - **Portal de Retorno**: retorna 1 aliado à sua posição anterior; `+20 Energia / 2 turnos`.
- Habilidade 3 - **Distorção Espacial**: desloca 1 inimigo para outra posição; `+30 Energia / 3 turnos`.
- Suprema - **Portal Dimensional**: desloca aliados em área para posições escolhidas; sem dano direto; 100 energia.

### Ghislaine Dedoldia

- Passiva: **Olho da Espada** - aumenta Precisão e chance de crítico em 8%.
- Buff associado: **Instinto Predador** - Precisão e Acerto Crítico.
- Habilidade 1 - **Corte Preciso**: dano físico com alta precisão; alvo único; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Passo da Espada**: esquiva 1 ataque e contra-ataca com dano físico; alvo único; `+20 Energia / 2 turnos`.
- Habilidade 3 - **Corte Relâmpago**: dano físico ignorando parte da Defesa; alvo único; `+25 Energia / 3 turnos`.
- Suprema - **Técnica do Deus da Espada**: golpe físico de alta velocidade em 1 alvo; `12 + 15% do Dano Físico`; 100 energia.

### Kishirika Kishirisu

- Passiva: **Olhos Demoníacos** - aumenta o dano contra pontos fracos em 10%.
- Buff associado: **Visão Demoníaca** - Precisão e Poder Crítico.
- Habilidade 1 - **Olho da Identificação**: revela atributos e resistências; sem dano direto; alvo único; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Olho da Previsão**: reduz a Precisão do inimigo por 2 turnos; alvo único; `+20 Energia / 1 turno`.
- Habilidade 3 - **Olho da Absorção**: aplica efeito e drena energia do inimigo; alvo único; `+25 Energia / 2 turnos`.
- Suprema - **Olhos da Imperatriz Demoníaca**: ativa os poderes oculares em área; sem fórmula de dano direto; 100 energia.

### Luke Notos Greyrat

- Passiva: **Nobreza Asurana** - ganha até 12% de Precisão e Defesa conforme aliados próximos.
- Buff associado: **Postura Nobre** - Defesa e Precisão.
- Habilidade 1 - **Corte Elegante**: dano físico rápido; alvo único; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Postura Defensiva**: aumenta a Defesa por 2 turnos; alvo único; `+20 Energia / 2 turnos`.
- Habilidade 3 - **Contra-ataque Nobre**: cria efeito de contra-ataque e pode atordoar o atacante; alvo único; `+25 Energia / 3 turnos`.
- Suprema - **Espada da Casa Greyrat**: sequência física de 3 ataques precisos em 1 alvo; `12 + 15% do Dano Físico` por golpe; 100 energia.

### Atofe Rábaton

- Passiva: **Corpo Imortal** - regenera 4% da vida máxima por turno.
- Buff associado: **Corpo Imortal** - Regeneração e Defesa.
- Habilidade 1 - **Golpe Brutal**: dano físico elevado em 1 alvo; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Regeneração Demoníaca**: cura normal de si mesma; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Provocação Demoníaca**: provoca inimigos próximos por 2 turnos; área; `+25 Energia / 2 turnos`.
- Suprema - **Rainha Imortal**: aumenta Regeneração e Resistência por 2 turnos; alvo próprio; 100 energia.

### Badigadi

- Passiva: **Corpo Imortal** - não perde atributos ao receber dano.
- Buff associado: **Corpo Indestrutível** - Defesa e Imunidade a Atordoamento.
- Habilidade 1 - **Punho Demoníaco**: dano físico elevado; alvo único; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Corpo Indestrutível**: redução de dano recebido e imunidade a atordoamento por 2 turnos; alvo próprio; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Terremoto Demoníaco**: dano físico em área e atordoamento por 1 turno; `+30 Energia / 3 turnos`.
- Suprema - **Rei Demônio Imortal**: eleva Força e Defesa ao máximo por 2 turnos e causa dano físico em 1 alvo; `12 + 15% do Dano Físico`; 100 energia.

### Laplace

- Passiva: **Conhecimento Demoníaco** - aumenta 15% o dano mágico ao alternar magias.
- Buff associado: **Amplificação Demoníaca** - Poder Mágico.
- Habilidade 1 - **Lança Demoníaca**: dano mágico com penetração; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 2 - **Ruptura Mágica**: dano mágico em área; `+30 Energia / 4 turnos`.
- Habilidade 3 - **Domínio Demoníaco**: reduz Resistência Mágica dos inimigos em área por 2 turnos; `+25 Energia / 2 turnos`.
- Suprema - **Cataclismo de Laplace**: dano mágico em área em larga escala; `12 + 15% do Dano Mágico`; 100 energia.

### Perugius Dola

- Passiva: **Senhor dos Familiares** - ganha 10% de dano físico e mágico enquanto houver familiares ativos.
- Buff associado: **Benção dos Familiares** - Defesa e Resistência Mágica.
- Habilidade 1 - **Invocar Familiar**: invoca uma criatura por 2 turnos; sem dano direto; alvo único; `+20 Energia / 2 turnos`.
- Habilidade 2 - **Barreira Espacial**: escudo em área para aliados; alvo área; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Ataque dos Familiares**: dano físico dos familiares em 1 alvo; `+25 Energia / 2 turnos`.
- Suprema - **Legião de Perugius**: invoca familiares fortes e causa dano em área; `12 + 15% do Dano Mágico`; 100 energia.

### Aisha Greyrat

- Passiva: **Gênio Estratégico** - concede 3% de bônus por combinação favorável da equipe.
- Buff associado: **Comando Estratégico** - Força, Poder Mágico e Precisão dos aliados.
- Habilidade 1 - **Ordem Tática**: aumenta o dano físico e mágico de 1 aliado por 2 turnos; alvo único; `+20 Energia / 1 turno`.
- Habilidade 2 - **Preparação Estratégica**: reduz em até 2 turnos a recarga de uma habilidade; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Armadilha Preparada**: prisão em área por 2 turnos; `+25 Energia / 2 turnos`.
- Suprema - **Estratégia Perfeita**: aumento de ataque, Defesa e Velocidade da equipe por 2 turnos; sem dano direto; área; 100 energia.

### Norn Greyrat

- Passiva: **Determinação** - aumenta a Resistência Mágica em 15% quando um aliado está com 50% ou menos de vida.
- Buff associado: **Inspiração Familiar** - Defesa e Regeneração.
- Habilidade 1 - **Encorajamento**: aumenta a Defesa de 1 aliado por 2 turnos; alvo único; `+20 Energia / 1 turno`.
- Habilidade 2 - **Apoio Moral**: cura normal em aliado único; `+20 Energia / 1 turno`.
- Habilidade 3 - **Formação Defensiva**: redução de dano recebido pela equipe por 2 turnos; área; `+25 Energia / 2 turnos`.
- Suprema - **União Familiar**: concede Resistência Mágica e Regeneração a todos os aliados por 2 turnos; área; 100 energia.

### Linia Dedoldia

- Passiva: **Instinto Felino** - aumenta Velocidade e Evasão em 10%.
- Buff associado: **Instinto Felino** - Velocidade e Evasão.
- Habilidade 1 - **Garras Selvagens**: 3 ataques físicos consecutivos em 1 alvo; `+20 Energia / 0 turnos`.
- Habilidade 2 - **Salto Predador**: dano físico e atordoamento por 1 turno; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 3 - **Fúria Bestial**: aumenta dano físico e Velocidade por 2 turnos; alvo próprio; `+25 Energia / 2 turnos`.
- Suprema - **Caçada da Tribo**: 3 ataques físicos contra 1 inimigo marcado; `12 + 15% do Dano Físico` por golpe; 100 energia.

### Pursena Adoldia

- Passiva: **Faro Bestial** - causa 15% a mais de dano em inimigos com 50% ou menos de vida.
- Buff associado: **Fúria Bestial** - Força e Acerto Crítico.
- Habilidade 1 - **Mordida Selvagem**: dano físico e sangramento por 3 turnos; alvo único; `+25 Energia / 2 turnos`.
- Habilidade 2 - **Rugido Bestial**: reduz dano causado por inimigos em área por 2 turnos; `+20 Energia / 1 turno`.
- Habilidade 3 - **Investida Predadora**: dano físico e atordoamento por 1 turno; alvo único; `+25 Energia / 2 turnos`.
- Suprema - **Rei da Alcateia**: aumenta dano físico e o bônus contra inimigos feridos em área; `12 + 15% do Dano Físico`; 100 energia.

## Estrutura de dados

Os dados ficam em `data.js`.

Campos obrigatórios:

- nome;
- retrato;
- classe;
- atributos;
- passiva;
- habilidades;
- suprema;
- buff associado;
- modo de alvo;
- ganho de energia;
- recarga.

Mapas auxiliares:

- `portraits`;
- `roleColors`;
- `abilityTargetModes`;
- `skillCombatRules`;
- `statusEffects`;
- `buffTypes`.
