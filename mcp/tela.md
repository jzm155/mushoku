# Documentação da interface

## Visão geral

A interface é uma aplicação estática em HTML, CSS e JavaScript puro.

Arquivos responsáveis:

- `index.html`: estrutura das telas e navegação.
- `styles.css`: estilos gerais, fichas e referências.
- `layout.css`: layout principal, cabeçalho e responsividade.
- `game.css`: preparação, tabuleiros e batalha.
- `app.js`: navegação, busca, filtros e fichas.
- `game.js`: controle dos elementos interativos da partida.

## Telas

### Acesso e cadastro

- `login.html` e `cadastro.html` apresentam formulários demonstrativos acessíveis.
- Os itens “Entrar” e “Criar conta” do menu de visitante levam às respectivas páginas.
- A autenticação não está conectada a um serviço; os formulários não enviam nem armazenam os dados.

### Início

Apresenta o título do projeto e um botão para acessar o elenco.

### Personagens

- Grade com 20 personagens.
- Busca por nome.
- Filtro por classe: Guerreiro, Mago, Suporte e Tanque.
- Contador de personagens visíveis.
- Estado vazio quando nenhum personagem corresponde ao filtro.

Ao selecionar um personagem, abre-se sua ficha detalhada.

### Ficha de personagem

- Retrato e nome.
- Classe.
- Dez atributos.
- Habilidade passiva.
- Três habilidades normais.
- Suprema.
- Buff associado.
- Ganho de energia e recarga das habilidades.
- Modo de alvo.

### Efeitos

Exibe os efeitos negativos registrados no catálogo:

- Queimadura
- Veneno
- Congelamento
- Cegueira
- Prisão
- Atordoamento
- Lentidão
- Sangramento
- Silêncio
- Maldição
- Enraizamento
- Provocação

Cada cartão apresenta descrição, duração inicial e acúmulo.

### Buffs

Exibe buffs positivos e limites iniciais de balanceamento:

- Buff de atributo: limite sugerido de +30%.
- Debuff de atributo: limite sugerido de -30%.
- Velocidade: limite sugerido de +25%.
- Escudo: até 30% da vida máxima.
- Invulnerabilidade: até 1 turno.
- Congelamento e atordoamento: até 1 turno.
- Buffs iguais não acumulam; reaplicar renova duração.
- Buffs diferentes podem coexistir dentro dos limites.
- Purificação remove efeitos negativos.
- Dissipação remove efeitos positivos inimigos.

## Área de jogo

### Hub de equipes

Permite:

- criar uma equipe nova;
- editar uma equipe;
- excluir uma equipe;
- selecionar uma equipe salva;
- iniciar uma equipe selecionada;
- iniciar uma partida avulsa.

São permitidas até cinco equipes no navegador.

As equipes salvas aparecem em um painel lateral. Cada cartão mostra uma miniatura 3x3 apenas com os retratos, em células quadradas do tamanho da imagem; posições vazias não exibem texto, e rótulos acessíveis identificam cada posição e personagem. Clicar no cartão ou no botão “Selecionar” seleciona a equipe; os botões “Editar” e “Excluir” mantêm suas ações próprias. A lista de equipes tem rolagem própria, sem rolagem externa na tela. Ao selecionar uma equipe, a prévia ampliada à direita também mostra o tabuleiro salvo. O botão para criar equipe fica no painel; os botões de iniciar partida aparecem abaixo dos painéis, alinhados à direita.

### Seleção de personagens

- O jogador seleciona exatamente cinco personagens.
- Apenas os personagens disponíveis podem ser escolhidos.
- Ao atingir cinco, a seleção é concluída.

### Posicionamento

- Tabuleiro do jogador com nove posições.
- Cada posição é numerada de 1 a 9.
- Layout: três linhas por três colunas.
- Cada personagem pode ocupar uma vaga única.
- Personagens podem trocar de posição.
- É obrigatório posicionar os cinco personagens.
- Equipes criadas ou editadas possuem nome de até 30 caracteres.
- O botão de salvar habilita após posicionar os cinco personagens; ao salvar sem nome, a validação aparece junto ao campo.

### Batalha

A tela de batalha mostra:

- rodada atual;
- turno ativo;
- tabuleiro do jogador;
- tabuleiro inimigo;
- vida e energia de cada combatente;
- personagens que já agiram;
- seletor de ações;
- descrição das habilidades;
- feedback visual de dano e cura;
- log da batalha (temporariamente oculto, sem remover sua estrutura ou lógica);
- anúncio de nova rodada e fim de partida.

## Estados visuais

- `hidden`: oculta elementos sem removê-los do DOM.
- Personagem selecionado: borda de destaque e feedback visual.
- Personagem derrotado: retrato com tonalidade vermelha e opacidade reduzida.
- Personagem que já agiu: aparência saturada e botão desabilitado.
- Dano crítico: número flutuante em degradê vermelho-alaranjado com brilho reforçado.
- Ataque esquivado: rótulo flutuante “FALHOU” em tons de pedra, sem animação de dano.
- Alvo individual: destaque verde para cura ou vermelho para dano.
- Linha e coluna: prévia ao passar o cursor.
- Área: todas as posições ocupadas válidas são identificadas.

## Responsividade

- Grade reduz de cinco para três ou duas colunas em telas menores.
- Navegação se reorganiza em duas linhas no celular.
- Tabuleiros mantêm proporções quadradas.
- Tooltips das habilidades respeitam bordas horizontais da tela.
- Movimento e animações devem respeitar `prefers-reduced-motion`.

## Acessibilidade

- Navegação com `aria-label`.
- Menus com `aria-expanded`, `aria-controls` e `role`.
- Estados ativos usam `aria-pressed`.
- Barras de vida e energia usam `role=progressbar`.
- Registro da batalha usa `aria-live`.
- Anúncios de rodada usam `aria-live`.
- Botões e estados relevantes possuem rótulos pt-BR.
- Inputs não devem perder seu estado por navegação.

## Persistência visual

O nome da equipe e os avisos devem escapar HTML.

Falhas de `localStorage` devem ser tratadas com aviso visual sem interromper a partida.
