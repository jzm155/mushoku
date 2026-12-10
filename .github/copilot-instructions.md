# Instrucoes do projeto - Mushoku Tensei RPG

## Contexto

Este projeto e uma aplicacao web estatica em HTML, CSS e JavaScript puro. Nao usa framework, bundler, TypeScript ou servidor de aplicacao. Os arquivos principais sao `index.html`, `data.js`, `app.js`, `game.js` e os arquivos CSS.

As regras consolidadas estao em `mcp/`. Consulte primeiro:

- `mcp/README.md`
- `mcp/tela.md`
- `mcp/personagens.md`
- `mcp/efeitos_habilidades.md`
- `mcp/funcionamento_jogo.md`

## Regras obrigatorias

- Mantenha o projeto sem dependencias externas de runtime.
- Preserve a estrutura estatica e o carregamento por scripts locais.
- Use JavaScript puro; nao introduza React, Vue, jQuery ou bibliotecas de componentes sem solicitacao explicita.
- Os dados de personagens ficam em `data.js`; UI de fichas em `app.js`; estado e combate em `game.js`.
- Personagens sao fan-made/propostas de design. No codigo e na interface, preserve a observacao de que atributos e habilidades nao sao dados oficiais.
- O elenco atual possui 20 personagens e cinco vagas por equipe.
- O tabuleiro tem 9 posicoes por equipe, numeradas de 1 a 9 em linhas de tres.
- A batalha usa rodadas alternadas. A equipe que inicia alterna a cada rodada.
- Cada equipe faz ate tres acoes por turno, limitadas aos personagens vivos restantes.
- Cada personagem atua uma vez por rodada.
- Personagens eliminados nao sao removidos permanentemente das posicoes; apenas deixam de agir.
- Equipas podem salvar ate cinco formacoes em `localStorage`, com nome, cinco personagens unicos e nove slots.
- Energia inicial e 0, maximo 100. Habilidades normais podem ganhar energia e possuem recarga individual de 0 a 4 turnos.
- A suprema exige 100 energia e zera toda a energia ao ser usada.
- Ataques basicos nao ganham energia.
- Formatos de alvo sao `single`, `area`, `row` e `column`.
- O jogador pode curar aliados e o computador pode atacar o jogador, mas o turno atual do computador ainda não implementa habilidades completas.
- Para a UI, use `hidden`, labels em pt-BR e atributos acessiveis existentes (`aria-*`, `role`, `aria-live`).
- Escape textos vindos de entrada do usuario antes de montar HTML, principalmente nomes de equipes e nomes exibidos no jogo.
- Trate falhas de `localStorage` sem interromper o uso do jogo.

## Implementacao de combate

- Dano basico: base 5 + 5% do atributo ofensivo.
- Dano de habilidade: base 8 + 10% do atributo ofensivo.
- Dano de suprema: base 12 + 15% do atributo ofensivo.
- Se uma descricao usa dano fisico e magico, divida igualmente os componentes entre ambos.
- Defesa fisica reduz dano fisico por `Dano x 100 / (100 + Defesa)`.
- Resistência magica reduz dano magico por `Dano x 100 / (100 + Resistência Magica)`.
- A evasao efetiva e `max(0, Evasao do alvo - Precisao do atacante)`, limitada a 100.
- Critico usa `Acerto Crítico` do atacante e adiciona `Crítico Power / 100` ao multiplicador.
- O dano final nunca pode ser menor que 1 em acerto, nem maior que a vida atual.
- Cura normal usa `8 + 10% do Poder Magico`; suprema usa `12 + 15%`.
- Cura nao pode ultrapassar a vida maxima do alvo.
- Habilidades normais ganham a energia informada em `skillCombatRules` sem ultrapassar 100.
- Recargas diminuem no inicio do turno da equipe correspondente.

## Convencoes de codigo

- Preserve nomenclatura em ingles nos atributos tecnicos e pt-BR no texto da interface, como ja ocorre no projeto.
- IDs globais do HTML e nomes em `gameState` devem ser atualizados juntos em HTML, JS e CSS.
- Quando mudar dados de personagem em `data.js`, mantenha coerentes:
  - retrato em `portraits`;
  - classe em `roleColors`;
  - atributos, passiva, habilidades e suprema;
  - modos de alvo em `abilityTargetModes`;
  - energia e recarga em `skillCombatRules`.
- Qualquer ajuste em regras de dano deve ficar centralizado em `abilityDamageRules` e nas funcoes de calculo.
- Qualquer ajuste em estrutura de turno deve atualizar estado, renderizacao e finalizacao sem criar estados duplicados.
- Evite criar novas propriedades de estado fora de `gameState` ou funcoes CSS paralelas sem necessidade.
- Prefira mudancas cirurgicas e reversiveis.

## Validacao

- Abra `index.html` diretamente ou use um servidor estatico apenas para testes.
- Valide paginas Personagens, Efeitos, Buffs e Jogo.
- Teste criacao, edicao, exclusao e limite de cinco equipes.
- Teste posicionamento, inicio da batalha, alternancia de turno e vitoria/derrota.
- Teste energia, recarga, evasao, critico, dano, cura e vidas no valor minimo e maximo.
- Como nao existe suite automatizada configurada, execute uma verificacao manual no navegador e informe exatamente o que foi testado.
