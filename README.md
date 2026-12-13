# Grimoire — Mushoku Tensei RPG

Página estática feita com HTML, CSS e JavaScript puro.

## Como executar
Extraia o ZIP e abra `index.html` no navegador. Não precisa instalar dependências nem executar servidor.

## Documentação

- [Telas](mcp/tela.md)
- [Personagens](mcp/personagens.md)
- [Funcionamento do jogo](mcp/funcionamento_jogo.md)
- [Combate](mcp/combate.md)
- [Cálculo de dano](mcp/calculo_dano.md)
- [Efeitos](mcp/efeitos.md)
- [Tipos de habilidade](mcp/tipos_habilidade.md)

## Arquivos
- `index.html`: estrutura da página.
- `login.html` e `cadastro.html`: telas demonstrativas de acesso e criação de conta.
- `styles.css`: visual responsivo.
- `auth.css`: estilos das telas de acesso e cadastro.
- `data.js`: elenco, atributos, habilidades, efeitos e buffs.
- `app.js`: filtros, navegação e montagem das fichas.

## Funcionalidades
- Grade com 20 personagens.
- Busca por nome e filtro por classe.
- Ficha individual com atributos, passiva, três habilidades, suprema e buff associado.
- Seções de referência para efeitos de status e buffs.
- Equipes salvas no navegador (até cinco), com personagens, posições, edição e exclusão; partidas avulsas continuam disponíveis.
- Batalha por turnos com energia inicial 0, ganho de energia por habilidade normal, recargas de 0–4 turnos e suprema que exige 100 energia e a consome por completo.
- Dano reduzido por defesa/resistência, evasão diminuída pela precisão do atacante e acertos críticos que aplicam o Crítico Power.
- Habilidades de cura restauram vida com base no poder mágico do curador, sem ultrapassar a vida máxima.

O dano mitigado usa `Dano × 100 / (100 + Defesa)`. A chance efetiva de evasão é `max(0, Evasão do alvo − Precisão do atacante)`; em um crítico, o Crítico Power é somado ao dano pós-defesa.
Uma habilidade normal cura `8 + 10% do Poder Mágico`; uma suprema cura `12 + 15%`. A recuperação é limitada à vida que falta ao alvo.

Os dados são propostas iniciais do RPG, não estatísticas ou habilidades oficiais da obra.
