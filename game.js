const gameState = {
  selected: [],
  playerSlots: Array(9).fill(null),
  enemyTeam: [],
  enemySlots: Array(9).fill(null),
  placementSelection: null,
  stage: 'setup',
  round: 1,
  firstSide: 'player',
  activeSide: 'player',
  phase: 'setup',
  selectedActors: [],
  actionIndex: 0,
  targetMode: 'single',
  selectedTarget: null,
  log: []
};

const gameRoot = document.getElementById('gameView');

function gameCharacter(name) {
  return characters.find(character => character.name === name);
}

function escapeGameText(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function renderGameRoster() {
  document.getElementById('teamCount').textContent = `${gameState.selected.length} / 5`;
  document.getElementById('gameRoster').innerHTML = characters.map(character => {
    const isSelected = gameState.selected.includes(character.name);
    return `<button class="game-roster-card${isSelected ? ' chosen' : ''}" type="button" data-game-action="toggle-team" data-name="${escapeGameText(character.name)}" aria-pressed="${isSelected}">
      <img src="${character.portrait}" alt="" loading="lazy">
      <span><strong>${escapeGameText(character.name)}</strong><small>${escapeGameText(character.role)}</small></span>
      <b>${isSelected ? '✓' : '+'}</b>
    </button>`;
  }).join('');
  document.getElementById('toPlacement').disabled = gameState.selected.length === 0;
}

function renderBoard(containerId, teamNames, slots, options) {
  const container = document.getElementById(containerId);
  container.innerHTML = slots.map((name, position) => {
    const character = name ? gameCharacter(name) : null;
    const targetable = Boolean(options.targetMode && (options.targetMode !== 'single' || character));
    const isSelected = options.selectedTarget === (
      options.targetMode === 'single'
        ? position
        : options.targetMode === 'row'
          ? Math.floor(position / 3)
          : position % 3
    );
    const selectableTarget = targetable && (options.selectedTarget === null || isSelected);
    const clickable = options.targetMode
      ? Boolean(options.clickAction && selectableTarget)
      : options.clickAction && (options.clickAction === 'toggle-actor'
        ? Boolean(name)
        : !name || options.allowOccupied);
    const classes = [
      'battle-cell',
      character ? 'occupied' : 'empty-cell',
      options.selectedActor === name ? 'actor-selected' : '',
      options.selectedPlacement === name ? 'placement-selected' : '',
      options.targetMode && selectableTarget ? 'targetable' : '',
      options.targetMode && isSelected ? 'target-selected' : ''
    ].filter(Boolean).join(' ');
    const action = clickable ? `data-game-action="${options.clickAction}"` : '';
    const boardSide = options.boardSide ? `data-side="${options.boardSide}"` : '';
    const characterName = name ? `data-name="${escapeGameText(name)}"` : '';
    const positionData = `data-position="${position}"`;
    const content = character
      ? `<img src="${character.portrait}" alt=""><span class="battle-cell-position">${position + 1}</span><span class="battle-cell-name">${escapeGameText(character.name)}</span><span class="battle-cell-role">${escapeGameText(character.role)}</span>`
      : `<span class="battle-cell-number">${position + 1}</span>`;
    const element = clickable || (options.targetMode && selectableTarget);
    return `<button class="${classes}" type="button" ${element ? '' : 'disabled'} ${action} ${boardSide} ${characterName} ${positionData} aria-label="Posição ${position + 1}${character ? `: ${escapeGameText(character.name)}` : ', vazia'}">${content}</button>`;
  }).join('');
  container.setAttribute('data-team-size', String(teamNames.length));
}

function renderPlacement() {
  document.getElementById('placementCount').textContent = `${gameState.playerSlots.filter(Boolean).length} / ${gameState.selected.length} posições`;
  document.getElementById('placementRoster').innerHTML = gameState.selected.map(name => {
    const placed = gameState.playerSlots.includes(name);
    const character = gameCharacter(name);
    return `<button class="placement-chip${gameState.placementSelection === name ? ' selected' : ''}${placed ? ' placed' : ''}" type="button" data-game-action="pick-placement" data-name="${escapeGameText(name)}" aria-pressed="${gameState.placementSelection === name}">
      <img src="${character.portrait}" alt=""><span>${escapeGameText(name)}</span><small>${placed ? 'Posicionado' : 'Escolher'}</small>
    </button>`;
  }).join('');
  renderBoard('playerPlacementBoard', gameState.selected, gameState.playerSlots, {
    clickAction: 'place-character',
    selectedPlacement: gameState.placementSelection
  });
  renderBoard('enemyPlacementBoard', gameState.enemyTeam, gameState.enemySlots, {});
  document.getElementById('startBattle').disabled = gameState.playerSlots.filter(Boolean).length !== gameState.selected.length;
}

function actionOptions(character) {
  const options = [
    '<option value="basic">Ataque básico</option>',
    ...character.skills.map((skill, index) => `<option value="skill-${index}">Habilidade ${index + 1}: ${escapeGameText(skill.name)}</option>`),
    `<option value="ultimate">Suprema: ${escapeGameText(character.ultimate.name)} (disponibilidade a definir)</option>`
  ];
  return options.join('');
}

function renderBattleBoards() {
  const isChoosingActor = gameState.activeSide === 'player' && gameState.phase === 'select';
  const isChoosingTarget = gameState.activeSide === 'player' && gameState.phase === 'resolve';
  renderBoard('playerBattleBoard', gameState.selected, gameState.playerSlots, {
    clickAction: isChoosingActor ? 'toggle-actor' : null,
    allowOccupied: true,
    selectedActor: gameState.selectedActors[gameState.actionIndex],
    boardSide: 'player'
  });
  renderBoard('enemyBattleBoard', gameState.enemyTeam, gameState.enemySlots, {
    clickAction: isChoosingTarget ? 'select-target' : null,
    allowOccupied: true,
    targetMode: isChoosingTarget ? gameState.targetMode : null,
    selectedTarget: isChoosingTarget ? gameState.selectedTarget : null,
    boardSide: 'enemy'
  });
}

function renderActionPicker() {
  const picker = document.getElementById('actionPicker');
  if (gameState.activeSide !== 'player') {
    picker.innerHTML = '<p class="game-muted">O computador está escolhendo suas ações...</p>';
    return;
  }

  if (gameState.phase === 'select') {
    const required = Math.min(3, gameState.playerSlots.filter(Boolean).length);
    const actorNoun = required === 1 ? 'personagem vivo' : 'personagens vivos';
    picker.innerHTML = `<div class="action-picker-heading"><small>ESCOLHA DE ATORES</small><h3>Quem vai agir?</h3><p>Selecione ${required} ${actorNoun}. A ordem da seleção define a ordem das ações.</p></div>
      <p class="actor-count">${gameState.selectedActors.length} / ${required} selecionados</p>
      <button class="game-primary" type="button" data-game-action="begin-actions" ${gameState.selectedActors.length !== required ? 'disabled' : ''}>Confirmar ordem e escolher ações <span>→</span></button>`;
    return;
  }

  const actorName = gameState.selectedActors[gameState.actionIndex];
  const actor = gameCharacter(actorName);
  const currentAction = document.getElementById('gameActionType')?.value || 'basic';
  const targetMode = document.getElementById('gameTargetMode')?.value || gameState.targetMode;
  gameState.targetMode = targetMode;
  const actionDescription = currentAction === 'basic'
    ? 'Efeito do ataque básico ainda não definido no regulamento.'
    : currentAction === 'ultimate'
      ? `${actor.ultimate.desc} (efeito e disponibilidade pendentes de definição)`
      : `${actor.skills[Number(currentAction.slice(-1))].desc} (efeito pendente de definição)`;
  const targetDescription = targetMode === 'single'
    ? 'Clique em um personagem inimigo no tabuleiro.'
    : `Clique em uma ${targetMode === 'row' ? 'linha' : 'coluna'} do tabuleiro inimigo.`;
  picker.innerHTML = `<div class="action-picker-heading"><small>AÇÃO ${gameState.actionIndex + 1} DE ${gameState.selectedActors.length}</small><h3>${escapeGameText(actorName)}</h3><p>A ação será registrada sem alterar vida ou status.</p></div>
      <label class="game-field">Ação<select id="gameActionType">${actionOptions(actor)}</select></label>
      <p class="game-action-description">${actionDescription}</p>
      <label class="game-field">Tipo de alvo<select id="gameTargetMode"><option value="single"${targetMode === 'single' ? ' selected' : ''}>Alvo individual</option><option value="row"${targetMode === 'row' ? ' selected' : ''}>Linha horizontal</option><option value="column"${targetMode === 'column' ? ' selected' : ''}>Linha vertical</option></select></label>
      <p class="target-help">${targetDescription}</p>
      <button class="game-primary" type="button" data-game-action="confirm-action" ${gameState.selectedTarget === null ? 'disabled' : ''}>Registrar ação <span>→</span></button>`;
}

function renderBattle() {
  const playerTurn = gameState.activeSide === 'player';
  document.getElementById('roundLabel').textContent = `RODADA ${gameState.round}`;
  document.getElementById('turnLabel').textContent = playerTurn ? 'Seu turno' : 'Turno do computador';
  document.getElementById('turnHint').textContent = `Primeiro a agir nesta rodada: ${gameState.firstSide === 'player' ? 'você' : 'computador'}.`;
  renderBattleBoards();
  renderActionPicker();
  document.getElementById('battleLog').innerHTML = gameState.log.slice().reverse().map(entry => `<li>${entry}</li>`).join('');
}

function addLog(message) {
  gameState.log.push(message);
}

function startBattle() {
  gameState.phase = 'select';
  gameState.round = 1;
  gameState.firstSide = 'player';
  gameState.activeSide = 'player';
  addLog('A batalha começou. Você age primeiro na rodada 1.');
  renderBattle();
}

function getSelectedTargetLabel(mode, target) {
  if (mode === 'single') return gameState.enemySlots[target];
  if (mode === 'row') return `linha ${target + 1}`;
  return `coluna ${target + 1}`;
}

function getActionLabel(actor, value) {
  if (value === 'basic') return 'Ataque básico';
  if (value === 'ultimate') return `Suprema: ${actor.ultimate.name}`;
  const index = Number(value.slice(-1));
  return `Habilidade ${index + 1}: ${actor.skills[index].name}`;
}

function runComputerTurn() {
  gameState.activeSide = 'computer';
  const actors = gameState.enemySlots.filter(Boolean).slice(0, 3);
  actors.forEach(name => {
    const target = gameState.playerSlots.find(Boolean);
    if (target) addLog(`Computador: ${name} escolheu Ataque básico contra ${target}. Nenhum efeito aplicado.`);
  });
  addLog('O turno do computador terminou.');
}

function endActiveTurn() {
  if (gameState.activeSide === 'player') addLog('Seu turno terminou.');
  const wasFirst = gameState.activeSide === gameState.firstSide;
  if (wasFirst) {
    gameState.activeSide = gameState.firstSide === 'player' ? 'computer' : 'player';
    if (gameState.activeSide === 'computer') {
      runComputerTurn();
      finishRound();
    }
    return;
  }
  finishRound();
}

function finishRound() {
  gameState.round += 1;
  gameState.firstSide = gameState.round % 2 === 1 ? 'player' : 'computer';
  gameState.activeSide = gameState.firstSide;
  addLog(`Rodada ${gameState.round} iniciada. ${gameState.firstSide === 'player' ? 'Você' : 'O computador'} age primeiro.`);
  if (gameState.activeSide === 'computer') {
    runComputerTurn();
    gameState.activeSide = 'player';
  }
  gameState.phase = 'select';
  gameState.selectedActors = [];
  gameState.actionIndex = 0;
  gameState.selectedTarget = null;
  renderBattle();
}

function handleGameClick(event) {
  const control = event.target.closest('[data-game-action]');
  if (!control || !gameRoot.contains(control)) return;
  const action = control.dataset.gameAction;
  const name = control.dataset.name;

  if (action === 'toggle-team') {
    if (gameState.selected.includes(name)) {
      gameState.selected = gameState.selected.filter(selectedName => selectedName !== name);
    } else if (gameState.selected.length < 5) {
      gameState.selected.push(name);
    }
    renderGameRoster();
  } else if (action === 'to-placement') {
    if (gameState.selected.length === 0) return;
    gameState.enemyTeam = characters.filter(character => !gameState.selected.includes(character.name)).slice(0, gameState.selected.length).map(character => character.name);
    gameState.enemySlots = Array(9).fill(null);
    [0, 2, 4, 6, 8].slice(0, gameState.enemyTeam.length).forEach((position, index) => { gameState.enemySlots[position] = gameState.enemyTeam[index]; });
    gameState.stage = 'placement';
    document.getElementById('gameSetup').classList.add('hidden');
    document.getElementById('gamePlacement').classList.remove('hidden');
    renderPlacement();
  } else if (action === 'pick-placement') {
    gameState.placementSelection = gameState.placementSelection === name ? null : name;
    renderPlacement();
  } else if (action === 'place-character') {
    const position = Number(control.dataset.position);
    if (!gameState.placementSelection || gameState.playerSlots.includes(gameState.placementSelection) || gameState.playerSlots[position]) return;
    gameState.playerSlots[position] = gameState.placementSelection;
    gameState.placementSelection = null;
    renderPlacement();
  } else if (action === 'start-battle') {
    if (gameState.playerSlots.filter(Boolean).length !== gameState.selected.length) return;
    gameState.stage = 'battle';
    document.getElementById('gamePlacement').classList.add('hidden');
    document.getElementById('gameBattle').classList.remove('hidden');
    startBattle();
  } else if (action === 'toggle-actor') {
    if (gameState.phase !== 'select' || !name) return;
    if (gameState.selectedActors.includes(name)) {
      gameState.selectedActors = gameState.selectedActors.filter(actorName => actorName !== name);
    } else if (gameState.selectedActors.length < Math.min(3, gameState.playerSlots.filter(Boolean).length)) {
      gameState.selectedActors.push(name);
    }
    renderBattle();
  } else if (action === 'begin-actions') {
    if (gameState.selectedActors.length !== Math.min(3, gameState.playerSlots.filter(Boolean).length)) return;
    gameState.phase = 'resolve';
    gameState.actionIndex = 0;
    gameState.selectedTarget = null;
    gameState.targetMode = 'single';
    renderBattle();
  } else if (action === 'select-target') {
    const position = Number(control.dataset.position);
    if (gameState.targetMode === 'single' && !gameState.enemySlots[position]) return;
    gameState.selectedTarget = gameState.targetMode === 'single'
      ? position
      : gameState.targetMode === 'row'
        ? Math.floor(position / 3)
        : position % 3;
    renderBattle();
  } else if (action === 'confirm-action') {
    if (gameState.selectedTarget === null) return;
    const actor = gameCharacter(gameState.selectedActors[gameState.actionIndex]);
    const actionType = document.getElementById('gameActionType').value;
    const targetMode = document.getElementById('gameTargetMode').value;
    const targetLabel = getSelectedTargetLabel(targetMode, gameState.selectedTarget);
    addLog(`${actor.name}: ${getActionLabel(actor, actionType)} → ${targetLabel}. Nenhum efeito aplicado.`);
    gameState.actionIndex += 1;
    gameState.selectedTarget = null;
    if (gameState.actionIndex >= gameState.selectedActors.length) {
      gameState.phase = 'select';
      gameState.selectedActors = [];
      gameState.actionIndex = 0;
      endActiveTurn();
      return;
    }
    renderBattle();
  }
}

function handleGameChange(event) {
  if (event.target.id === 'gameTargetMode') {
    gameState.targetMode = event.target.value;
    gameState.selectedTarget = null;
    renderBattle();
  } else if (event.target.id === 'gameActionType') {
    renderBattle();
  }
}

gameRoot.addEventListener('click', handleGameClick);
gameRoot.addEventListener('change', handleGameChange);

window.initGameView = function initGameView() {
  renderGameRoster();
  document.getElementById('gameSetup').classList.toggle('hidden', gameState.stage !== 'setup');
  document.getElementById('gamePlacement').classList.toggle('hidden', gameState.stage !== 'placement');
  document.getElementById('gameBattle').classList.toggle('hidden', gameState.stage !== 'battle');
  renderPlacement();
  if (gameState.phase === 'battle') renderBattle();
};

document.getElementById('toPlacement').dataset.gameAction = 'to-placement';
document.getElementById('startBattle').dataset.gameAction = 'start-battle';
