# Documentação de habilidades e efeitos

Este arquivo agrupa o conteúdo antigo. A documentação separada está disponível em:

- [Combate](combate.md)
- [Cálculo de dano](calculo_dano.md)
- [Efeitos](efeitos.md)
- [Tipos de habilidade](tipos_habilidade.md)

## Estados implementados

O código atual implementa diretamente:

- dano básico;
- dano de habilidades;
- dano de supremas;
- cura de habilidades;
- cura de supremas;
- evasão;
- crítico;
- energia;
- recarga;
- formatos de alvo.

Efeitos especiais descritos nos kits ainda não são todos aplicados em combate.

## Tipos de alvo

- `single`: um personagem vivo em uma posição específica.
- `area`: todos os personagens vivos atingidos pelo formato.
- `row`: todos os personagens vivos de uma linha.
- `column`: todos os personagens vivos de uma coluna.

O tabuleiro possui três linhas e três colunas, com nove posições no total.

Posições vazias não recebem dano ou cura.

## Regras de dano

| Tipo | Base | Percentual do atributo |
|---|---:|---:|
| Ataque básico | 5 | 5% |
| Habilidade normal | 8 | 10% |
| Suprema | 12 | 15% |

### Dano físico

```text
(base + atributoFísico * percentual) * 100 / (100 + Defesa)
```

### Dano mágico

```text
(base + atributoMágico * percentual) * 100 / (100 + ResistênciaMágica)
```

Quando uma habilidade usa dano físico e mágico, os componentes são divididos igualmente e mitigados separadamente.

## Evasão

```text
evasãoEfetiva = max(0, evasãoDoAlvo - precisãoDoAtacante)
evasãoEfetiva = min(100, evasãoEfetiva)
```

## Crítico

- Chance: `Acerto Crítico` do atacante.
- O valor é limitado a 0–100.
- Multiplicador crítico:

```text
1 + CríticoPower / 100
```

- O dano final mínimo em acerto é 1.
- O dano final não pode exceder a vida atual do alvo.

## Cura

- Habilidade normal:

```text
8 + 10% do Poder Mágico
```

- Suprema:

```text
12 + 15% do Poder Mágico
```

A cura é limitada à vida máxima menos a vida atual.

## Energia

- Inicial: 0.
- Máxima: 100.
- Ataques básicos não concedem energia.
- Habilidades normais recebem o ganho definido em `skillCombatRules`.
- O ganho é limitado a 100.
- A suprema exige 100.
- Ao usar a suprema, toda a energia é consumida.

## Recarga

- Cada habilidade possui uma recarga individual.
- Valores previstos: 0 a 4 turnos.
- A recarga é registrada ao usar a habilidade.
- Decresce no início do turno da equipe correspondente.
- Uma habilidade com recarga maior que 0 não pode ser usada.

## Efeitos negativos

| Efeito | Duração inicial sugerida | Acúmulo |
|---|---:|---:|
| Queimadura | 3 turnos | até 3 |
| Veneno | 4 turnos | até 5 |
| Congelamento | 1 turno | não |
| Cegueira | 2 turnos | não |
| Prisão | 2 turnos | não |
| Atordoamento | 1 turno | não |
| Lentidão | 2 turnos | não |
| Sangramento | 3 turnos | até 3 |
| Silêncio | 2 turnos | não |
| Maldição | 3 turnos | até 2 |
| Enraizamento | a definir | não definido |
| Provocação | a definir | não definido |

Estes efeitos estão registrados na interface, mas não possuem todos a lógica completa implementada.

## Efeitos positivos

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

Regras propostas:

- Buff igual: reaplica sem acumular valor e renova duração.
- Buffs diferentes: podem coexistir dentro dos limites.
- Purificação remove efeitos negativos.
- Dissipação remove efeitos positivos dos inimigos.
- Escudos absorvem dano antes da vida.
- Invulnerabilidade não é permitida acima de 1 turno.

## Buffs associados

- Rudeus: Concentração Mágica.
- Roxy: Canalização Elemental.
- Sylphiette: Vento Protetor.
- Eris: Fúria da Espada.
- Orsted: Aura do Deus-Dragão.
- Paul: Postura dos Três Estilos.
- Zenith: Benção Divina.
- Ruijerd: Espírito Guerreiro.
- Nanahoshi: Portal de Suporte.
- Ghislaine: Instinto Predador.
- Kishirika: Visão Demoníaca.
- Luke: Postura Nobre.
- Atofe: Corpo Imortal.
- Badigadi: Corpo Indestrutível.
- Laplace: Amplificação Demoníaca.
- Perugius: Benção dos Familiares.
- Aisha: Comando Estratégico.
- Norn: Inspiração Familiar.
- Linia: Instinto Felino.
- Pursena: Fúria Bestial.

## Itens pendentes

- Passivas funcionando no combate.
- Aplicação real de queimadura, veneno e sangramento.
- Controle real de congelamento, prisão e atordoamento.
- Buffs e debuffs persistentes.
- Escudos e imunidades.
- Teletransporte e troca de posição.
- Habilidades completas do computador.
