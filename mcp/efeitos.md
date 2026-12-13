# Efeitos e buffs

## Efeitos negativos

Os efeitos negativos estão registrados no catálogo em `statusEffects`:

| Efeito | Duração inicial sugerida | Acúmulo |
|---|---:|---:|
| Queimadura | 3 turnos | Até 3 |
| Veneno | 4 turnos | Até 5 |
| Congelamento | 1 turno | Não |
| Cegueira | 2 turnos | Não |
| Prisão | 2 turnos | Não |
| Atordoamento | 1 turno | Não |
| Lentidão | 2 turnos | Não |
| Sangramento | 3 turnos | Até 3 |
| Silêncio | 2 turnos | Não |
| Maldição | 3 turnos | Até 2 |
| Enraizamento | A definir | Não definido |
| Provocação | A definir | Não definido |

### Significado

- Queimadura: causa dano contínuo.
- Veneno: causa dano contínuo e pode acumular.
- Congelamento: impede temporariamente que o personagem aja.
- Cegueira: reduz a precisão.
- Prisão: impede movimento.
- Atordoamento: impede ações.
- Lentidão: reduz velocidade e evasão.
- Sangramento: causa dano contínuo.
- Silêncio: impede habilidades mágicas.
- Maldição: reduz atributos e eficácia de cura.
- Enraizamento: impede deslocamento e teletransporte.
- Provocação: faz o alvo priorizar o personagem provocador.

## Identificadores dos marcadores de batalha

Os marcadores mostram duas letras para distinguir efeitos com iniciais iguais. O nome completo permanece disponível no texto acessível da posição.

| Efeito negativo | Marcador |
|---|:---:|
| Queimadura | QB |
| Veneno | VE |
| Congelamento | CO |
| Cegueira | CE |
| Prisão | PR |
| Atordoamento | AT |
| Lentidão | LE |
| Sangramento | SG |
| Silêncio | SI |
| Maldição | MA |
| Enraizamento | EN |
| Provocação | PV |

| Efeito positivo persistente | Marcador |
|---|:---:|
| Invulnerabilidade | IV |
| Regeneração | RG |
| Ganho de Energia | GE |
| Contra-ataque | CA |
| Escudo | ES |

Imunidades usam **IC** para Congelamento, **IA** para Atordoamento e **IT** para imunidade a todos os efeitos. Buffs e debuffs de atributos mostram a letra do atributo seguida de `+` ou `-`:

| Atributo | Marcador positivo / negativo |
|---|:---:|
| Força | F+ / F- |
| Poder Mágico | M+ / M- |
| Defesa | D+ / D- |
| Resistência Mágica | R+ / R- |
| Velocidade | V+ / V- |
| Precisão | P+ / P- |
| Acerto Crítico | C+ / C- |
| Poder Crítico | PC+ / PC- |

Os códigos são exclusivos entre os efeitos persistentes e modificadores exibidos. Ações transitórias, como deslocamento, purificação e redução de recarga, não permanecem como marcadores.

## Efeitos positivos

Os tipos positivos registrados são:

- Força.
- Poder Mágico.
- Defesa.
- Resistência Mágica.
- Velocidade.
- Precisão.
- Crítico.
- Poder Crítico.
- Regeneração.
- Ganho de Energia.
- Escudo.
- Imunidade.
- Invulnerabilidade.
- Fúria.

## Regras propostas

- Buff igual não acumula valor; reaplicar renova a duração.
- Buffs diferentes podem coexistir dentro dos limites definidos.
- Buff de atributo: limite sugerido de +30%.
- Debuff de atributo: limite sugerido de -30%.
- Velocidade: limite sugerido de +25%.
- Escudo: até 30% da vida máxima.
- Invulnerabilidade: até 1 turno.
- Congelamento e atordoamento: até 1 turno.
- Purificação remove efeitos negativos.
- Dissipação remove efeitos positivos inimigos.

## Buffs associados aos personagens

| Personagem | Buff associado |
|---|---|
| Rudeus Greyrat | Concentração Mágica |
| Roxy Migurdia | Canalização Elemental |
| Sylphiette | Vento Protetor |
| Eris Boreas Greyrat | Fúria da Espada |
| Orsted | Aura do Deus-Dragão |
| Paul Greyrat | Postura dos Três Estilos |
| Zenith Greyrat | Benção Divina |
| Ruijerd Superdia | Espírito Guerreiro |
| Nanahoshi Shizuka | Portal de Suporte |
| Ghislaine Dedoldia | Instinto Predador |
| Kishirika Kishirisu | Visão Demoníaca |
| Luke Notos Greyrat | Postura Nobre |
| Atofe Rábaton | Corpo Imortal |
| Badigadi | Corpo Indestrutível |
| Laplace | Amplificação Demoníaca |
| Perugius Dola | Benção dos Familiares |
| Aisha Greyrat | Comando Estratégico |
| Norn Greyrat | Inspiração Familiar |
| Linia Dedoldia | Instinto Felino |
| Pursena Adoldia | Fúria Bestial |

## Estado de implementação

O combate aplica dano, cura, evasão, crítico, energia, recargas, passivas, efeitos contínuos e controles, buffs e debuffs com duração, escudos, imunidades, invulnerabilidade, purificação, dissipação e deslocamento. O computador pode usar ataques, habilidades, supremas e cura.

As regras dos efeitos estão em `combatEffectRules` e `passiveCombatRules`, em `data.js`. Valores não especificados nos kits usam parâmetros iniciais de balanceamento. A aplicação de efeitos interpreta os nomes e as descrições das habilidades, e a seleção de ações do computador usa heurísticas simples.
