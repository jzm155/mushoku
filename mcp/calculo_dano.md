# Cálculo de dano

## Valores-base

Cada ação possui uma regra central em `abilityDamageRules`:

| Tipo | Base | Percentual do atributo |
|---|---:|---:|
| Ataque básico | 5 | 5% |
| Habilidade normal | 8 | 10% |
| Suprema | 12 | 15% |

## Cálculo bruto

### Ataque básico

```text
5 + 5% do atributo ofensivo
```

### Habilidade normal

```text
8 + 10% do atributo ofensivo
```

### Suprema

```text
12 + 15% do atributo ofensivo
```

O atributo ofensivo é escolhido pela descrição da habilidade:

- Dano físico usa Dano Físico.
- Dano mágico usa Dano Mágico.
- Quando o texto contém físico e mágico, o dano é dividido igualmente entre os dois componentes.
- Sem indicação explícita, o jogo escolhe Dano Mágico quando o atributo mágico do atacante é maior; caso contrário, escolhe Dano Físico.

## Mitigação

### Dano físico

```text
danoFísico = danoBrutoFísico × 100 / (100 + Defesa)
```

### Dano mágico

```text
danoMágico = danoBrutoMágico × 100 / (100 + Resistência Mágica)
```

Os componentes físico e mágico são aplicados separadamente.

Quando uma ação usa os dois tipos, a divisão é feita antes da mitigação:

```text
baseFísica = regra.base / 2
baseMágica = regra.base / 2
atributoFísico = Dano Físico × percentual / 100
atributoMágico = Dano Mágico × percentual / 100
```

## Evasão

A evasão efetiva é limitada entre 0% e 100%:

```text
evasãoEfetiva = max(0, evasãoDoAlvo - precisãoDoAtacante)
evasãoEfetiva = min(100, evasãoEfetiva)
```

Se o ataque é evitado, o alvo não recebe dano.

## Acerto crítico

- Chance de crítico: `Acerto Crítico` do atacante.
- Chance limitada entre 0% e 100%.
- O multiplicador crítico é:

```text
1 + Crítico Power / 100
```

Exemplo com 10% de Crítico Power:

```text
danoCrítico = danoPósDefesa × 1,10
```

## Dano final

Após evasão e crítico:

```text
danoFinal = min(vidaAtual, max(1, round(danoPósDefesa × multiplicadorCrítico)))
```

Assim:

- um acerto nunca causa menos de 1 de dano;
- o dano nunca pode exceder a vida atual do alvo;
- o dano não pode aumentar a vida ou torná-la negativa.

## Cura

### Habilidade normal

```text
cura = 8 + 10% do Poder Mágico
```

### Suprema

```text
cura = 12 + 15% do Poder Mágico
```

A cura é limitada pela vida que falta ao alvo:

```text
curaAplicada = min(vidaMáxima - vidaAtual, max(1, round(curaCalculada)))
curaAplicada = 0 quando o alvo já está com vida cheia
```

Personagens eliminados não podem ser curados.

## Energia e recarga

- Ataques básicos dão 10 de energia.
- Habilidades normais dão o ganho definido em `skillCombatRules`, limitado a 100.
- Supremas exigem 100 de energia.
- A suprema zera toda a energia após o uso.
- A recarga da habilidade usada é registrada separadamente.

## Exemplo simplificado

Um atacante mágico com Dano Mágico 80 usa uma habilidade com regra de 8 base e 10%:

```text
danoBruto = 8 + 80 × 10% = 16
danoComMitigação = 16 × 100 / (100 + ResistênciaMágicaDoAlvo)
```

Com Resistência Mágica 60:

```text
16 × 100 / 160 = 10
```
