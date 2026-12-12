const gameState = {
  selected: [],
  playerSlots: Array(9).fill(null),
  enemyTeam: [],
  enemySlots: Array(9).fill(null),
  placementSelection: null,
  stage: 'teams',
  teamMode: 'quick',
  editingTeamId: null,
  selectedTeamId: null,
  round: 1,
  firstSide: 'player',
  activeSide: 'player',
  phase: 'setup',
  selectedActors: [],
  currentActor: null,
  currentAction: 'basic',
  targetMode: 'single',
  selectedTarget: null,
  computerActor: null,
  computerTarget: null,
  computerActionStep: null,
  computerTurnToken: 0,
  roundIntroToken: 0,
  combatants: { player: {}, computer: {} },
  pendingHitFeedback: [],
  log: []
};

const gameRoot = document.getElementById('gameView');
let gameRoleFilter = 'Todos';
const SAVED_TEAMS_KEY = 'grimoireMushokuTeams';
let savedTeams = loadSavedTeams();
const MAX_ENERGY = 100;
const COMPUTER_SELECTION_DELAY = 450;
const COMPUTER_ATTACK_DELAY = 350;
const COMPUTER_IMPACT_DELAY = 700;
const ROUND_INTRO_DURATION = 1200;
const characterFeedbackTimers = new WeakMap();
const gameActionSounds = {
  heal: new Audio('sounds/heal.mp3'),
  spell: new Audio('sounds/spell.mp3'),
  hit: new Audio('sounds/hit.mp3')
};
Object.values(gameActionSounds).forEach(audio => {
  audio.volume = 0.7;
});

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

function setTeamNotice(message) {
  document.getElementById('teamNotice').textContent = message;
}

function isValidSavedTeam(team) {
  return Boolean(team
    && typeof team.id === 'string'
    && typeof team.name === 'string'
    && team.name.trim()
    && Array.isArray(team.characters)
    && team.characters.length === 5
    && new Set(team.characters).size === 5
    && team.characters.every(name => gameCharacter(name))
    && Array.isArray(team.slots)
    && team.slots.length === 9
    && team.slots.filter(Boolean).length === 5
    && team.slots.filter(Boolean).every(name => team.characters.includes(name))
    && team.characters.every(name => team.slots.includes(name)));
}

function loadSavedTeams() {
  try {
    const storedTeams = localStorage.getItem(SAVED_TEAMS_KEY);
    if (!storedTeams) return [];
    const parsedTeams = JSON.parse(storedTeams);
    if (!Array.isArray(parsedTeams)) throw new Error('Invalid saved teams');
    const teams = parsedTeams.filter(isValidSavedTeam).slice(0, 5);
    if (teams.length !== parsedTeams.length) {
      setTeamNotice('Algumas equipes salvas estavam inválidas e não foram carregadas.');
    }
    return teams;
  } catch {
    setTeamNotice('Não foi possível carregar as equipes salvas neste navegador.');
    return [];
  }
}

function persistSavedTeams(teams) {
  try {
    localStorage.setItem(SAVED_TEAMS_KEY, JSON.stringify(teams));
    setTeamNotice('');
    return true;
  } catch {
    setTeamNotice('Não foi possível salvar. Verifique o espaço e as permissões do navegador.');
    return false;
  }
}

function renderTeamHub() {
  document.getElementById('savedTeamCount').textContent = `${savedTeams.length} / 5`;
  document.getElementById('createTeam').disabled = savedTeams.length >= 5;
  const selectedTeam = savedTeams.find(team => team.id === gameState.selectedTeamId);
  document.getElementById('startSelectedTeam').disabled = !selectedTeam;
  document.getElementById('savedTeams').innerHTML = savedTeams.length
    ? savedTeams.map(team => {
      const isSelected = team.id === gameState.selectedTeamId;
      const positions = team.slots.map((name, position) => {
        const character = name ? gameCharacter(name) : null;
        return `<div class="saved-team-mini-slot${character ? ' occupied' : ''}"${character ? ` style="--accent:${roleColors[character.role]}"` : ''} aria-label="Posição ${position + 1}: ${character ? escapeGameText(character.name) : 'vazia'}">
          ${character ? `<img src="${character.portrait}" alt="${escapeGameText(character.name)}">` : ''}
        </div>`;
      }).join('');
      return `<article class="saved-team-card${isSelected ? ' selected-team' : ''}" data-team-id="${escapeGameText(team.id)}">
        <button class="saved-team-select" type="button" data-game-action="select-team" data-team-id="${escapeGameText(team.id)}" aria-pressed="${isSelected}">
          <span class="saved-team-heading"><strong>${escapeGameText(team.name)}</strong><small>${team.characters.length} personagens</small></span>
          <span class="saved-team-selection">${isSelected ? 'Selecionado ✓' : 'Selecionar →'}</span>
        </button>
        <div class="saved-team-mini-board" role="group" aria-label="Posições da equipe ${escapeGameText(team.name)}">${positions}</div>
        <div class="saved-team-actions">
          <button class="game-secondary" type="button" data-game-action="edit-team" data-team-id="${escapeGameText(team.id)}">Editar</button>
          <button class="game-secondary danger" type="button" data-game-action="delete-team" data-team-id="${escapeGameText(team.id)}">Excluir</button>
        </div>
      </article>`;
    }).join('')
    : '<p class="teams-empty">Nenhum time salvo ainda.</p>';

  const preview = document.getElementById('selectedTeamPreview');
  if (!selectedTeam) {
    preview.innerHTML = '<div class="team-preview-empty"><span aria-hidden="true">✦</span><h3>Selecione um time</h3><p>O tabuleiro e as posições dos personagens aparecerão aqui.</p></div>';
    return;
  }

  const slots = selectedTeam.slots.map((name, position) => {
    const character = name ? gameCharacter(name) : null;
    return `<div class="team-preview-slot${character ? ' occupied' : ''}"${character ? ` style="--accent:${roleColors[character.role]}"` : ''} aria-label="Posição ${position + 1}: ${character ? escapeGameText(character.name) : 'vazia'}">
      <span class="team-preview-position">${position + 1}</span>
      ${character
        ? `<img src="${character.portrait}" alt=""><span class="team-preview-name">${escapeGameText(character.name)}</span>`
        : '<span class="team-preview-vacant">Vaga</span>'}
    </div>`;
  }).join('');
  preview.innerHTML = `<div class="team-preview-heading"><div><small>FORMAÇÃO SELECIONADA</small><h3>${escapeGameText(selectedTeam.name)}</h3></div><span>3 × 3</span></div>
    <div class="team-preview-board" role="group" aria-label="Tabuleiro da equipe ${escapeGameText(selectedTeam.name)}">${slots}</div>
    <p class="team-preview-hint">As posições mostradas são as salvas para este time.</p>`;
}

function setGameStage(stage) {
  gameState.stage = stage;
  document.getElementById('gameTeams').classList.toggle('hidden', stage !== 'teams');
  document.getElementById('gameSetup').classList.toggle('hidden', stage !== 'setup');
  document.getElementById('gamePlacement').classList.toggle('hidden', stage !== 'placement');
  document.getElementById('gameBattle').classList.toggle('hidden', stage !== 'battle');
}

function prepareEnemyTeam() {
  gameState.enemyTeam = characters
    .filter(character => !gameState.selected.includes(character.name))
    .slice(0, gameState.selected.length)
    .map(character => character.name);
  gameState.enemySlots = Array(9).fill(null);
  [0, 2, 4, 6, 8].slice(0, gameState.enemyTeam.length)
    .forEach((position, index) => { gameState.enemySlots[position] = gameState.enemyTeam[index]; });
}

function renderResourceBar(label, value, maxValue, resourceType) {
  const percentage = maxValue ? Math.min(100, value / maxValue * 100) : 0;
  return `<div class="battle-resource ${resourceType}">
    <div class="battle-resource-label"><span>${label}</span><b>${value}/${maxValue}</b></div>
    <div class="battle-resource-track" role="progressbar" aria-label="${label}: ${value} de ${maxValue}" aria-valuemin="0" aria-valuemax="${maxValue}" aria-valuenow="${value}"><span style="width:${percentage}%"></span></div>
  </div>`;
}

function getCombatantState(name, side) {
  return gameState.combatants[side][name];
}

function createCombatantState(name) {
  return {
    health: gameCharacter(name).stats[0],
    energy: 0,
    cooldowns: [0, 0, 0]
  };
}

function isCombatantAlive(name, side) {
  const combatant = getCombatantState(name, side);
  return Boolean(combatant && combatant.health > 0);
}

function hasLivingCombatants(side) {
  const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const combatantSide = side === 'player' ? 'player' : 'computer';
  return slots.some(name => name && isCombatantAlive(name, combatantSide));
}

function isActionAvailable(actor, actionType) {
  const combatant = getCombatantState(actor.name, 'player');
  if (actionType === 'ultimate') return combatant.energy >= MAX_ENERGY;
  if (!actionType.startsWith('skill-')) return true;
  const skillIndex = Number(actionType.slice(-1));
  return combatant.cooldowns[skillIndex] === 0;
}

function renderGameRoster() {
  document.getElementById('teamCount').textContent = `${gameState.selected.length} / 5`;
  const filteredCharacters = characters
    .filter(character => gameRoleFilter === 'Todos' || character.role === gameRoleFilter)
    .sort((first, second) => first.name.localeCompare(second.name, 'pt-BR'));
  document.getElementById('gameRoster').innerHTML = filteredCharacters.map(character => {
    const isSelected = gameState.selected.includes(character.name);
    return `<button class="game-roster-card${isSelected ? ' chosen' : ''}" style="--accent:${roleColors[character.role]}" type="button" data-game-action="toggle-team" data-name="${escapeGameText(character.name)}" aria-pressed="${isSelected}">
      <img src="${character.portrait}" alt="" loading="lazy">
      <span><strong>${escapeGameText(character.name)}</strong><small>${escapeGameText(character.role)}</small></span>
      <b>${isSelected ? '✓' : '+'}</b>
    </button>`;
  }).join('');
  document.getElementById('toPlacement').disabled = gameState.selected.length !== 5;
}

function renderBoard(containerId, teamNames, slots, options) {
  const container = document.getElementById(containerId);
  container.innerHTML = slots.map((name, position) => {
    const character = name ? gameCharacter(name) : null;
    const combatant = character && options.showResources
      ? getCombatantState(name, options.boardSide === 'enemy' ? 'computer' : options.boardSide)
      : null;
    const defeated = Boolean(combatant && combatant.health <= 0);
    const hasActed = Boolean(name && options.actedActors?.includes(name));
    const targetable = options.targetMode === 'single' && Boolean(character) && !defeated;
    const targetLineHasLiving = ['row', 'column'].includes(options.targetMode)
      ? slots.some((slotName, slotPosition) => {
        const sameLine = options.targetMode === 'row'
          ? Math.floor(slotPosition / 3) === Math.floor(position / 3)
          : slotPosition % 3 === position % 3;
        const side = options.boardSide === 'enemy' ? 'computer' : options.boardSide;
        return sameLine && slotName && (!options.showResources || isCombatantAlive(slotName, side));
      })
      : true;
    const isSelected = options.targetMode === 'area'
      ? options.selectedTarget === 'all'
      : options.selectedTarget === (
        options.targetMode === 'single'
          ? position
          : options.targetMode === 'row'
            ? Math.floor(position / 3)
            : position % 3
      );
    const selectableTarget = options.targetMode === 'single'
      ? targetable && (options.selectedTarget === null || isSelected)
      : options.targetMode === 'area'
        ? Boolean(character) && !defeated && (options.selectedTarget === null || isSelected)
        : ['row', 'column'].includes(options.targetMode) && targetLineHasLiving && (options.selectedTarget === null || isSelected);
    const targetAllowed = !options.targetNames || options.targetNames.includes(name);
    const availableTarget = selectableTarget && Boolean(character) && targetAllowed;
    const clickable = options.targetMode
      ? Boolean(options.clickAction && selectableTarget && targetAllowed)
      : options.clickAction && (options.clickAction === 'select-actor'
        ? Boolean(name && !hasActed && !defeated)
        : !name || options.allowOccupied);
    const classes = [
      'battle-cell',
      character ? 'occupied' : 'empty-cell',
      options.selectedActor === name ? 'actor-selected' : '',
      options.computerActor === name ? 'computer-actor-selected' : '',
      options.computerTarget === name ? 'computer-target-selected' : '',
      hasActed ? 'actor-acted' : '',
      defeated ? 'defeated' : '',
      options.selectedPlacement === name ? 'placement-selected' : '',
      options.targetMode === 'area' ? 'area-target' : '',
      ['row', 'column'].includes(options.targetMode) ? 'line-target' : '',
      selectableTarget && targetable ? 'targetable' : '',
      availableTarget && options.targetIntent ? `available-target ${options.targetIntent}-target` : '',
      options.targetMode && isSelected ? 'target-selected' : ''
    ].filter(Boolean).join(' ');
    const tileClasses = 'battle-tile';
    const action = clickable ? `data-game-action="${options.clickAction}"` : '';
    const boardSide = options.boardSide ? `data-side="${options.boardSide}"` : '';
    const characterName = name ? `data-name="${escapeGameText(name)}"` : '';
    const positionData = `data-position="${position}"`;
    const resources = combatant
      ? `${renderResourceBar('Vida', combatant.health, character.stats[0], 'health-resource')}${renderResourceBar('Energia', combatant.energy, MAX_ENERGY, 'energy-resource')}`
      : '';
    const content = character
      ? `<img src="${character.portrait}" alt=""><span class="battle-cell-position">${position + 1}</span>`
      : `<span class="battle-cell-number">${position + 1}</span>`;
    const element = clickable || (options.targetMode && options.targetMode !== 'area' && selectableTarget);
    const resourcePanel = resources ? `<div class="battle-tile-resources">${resources}</div>` : '';
    return `<div class="${tileClasses}"><button class="${classes}" type="button" ${element ? '' : 'disabled'} ${action} ${boardSide} ${characterName} ${positionData} aria-label="Posição ${position + 1}${character ? `: ${escapeGameText(character.name)}${hasActed ? ', já agiu nesta rodada' : ''}` : ', vazia'}">${content}</button>${resourcePanel}</div>`;
  }).join('');
  container.setAttribute('data-team-size', String(teamNames.length));
}

function handleCharacterDamaged(event) {
  const { name, side, amount, critical } = event.detail || {};
  if (typeof name !== 'string' || !['player', 'enemy'].includes(side) || !Number.isFinite(amount) || amount <= 0 || (critical !== undefined && typeof critical !== 'boolean')) {
    console.error('Evento game:character-damaged inválido.', event.detail);
    return;
  }

  showDamageFeedback(name, side, amount, critical === true);
}

function showCharacterFeedback(name, side, type, amount, critical = false) {
  const boardId = side === 'player' ? 'playerBattleBoard' : 'enemyBattleBoard';
  const board = document.getElementById(boardId);
  const cell = Array.from(board.querySelectorAll('.battle-cell[data-name]'))
    .find(candidate => candidate.dataset.name === name);
  if (!cell) {
    console.warn(`Não foi possível encontrar ${name} no tabuleiro ${side}.`);
    return;
  }

  const tile = cell.closest('.battle-tile');
  if (!tile) {
    console.error(`Não foi possível encontrar a célula de ${name}.`);
    return;
  }

  const feedbackLabelClass = type === 'heal' ? '.heal-feedback-label' : '.damage-feedback-number';
  const previousFeedback = tile.querySelector(feedbackLabelClass);
  if (previousFeedback) previousFeedback.remove();
  let feedbackTimers = characterFeedbackTimers.get(cell);
  if (!feedbackTimers) {
    feedbackTimers = new Map();
    characterFeedbackTimers.set(cell, feedbackTimers);
  }
  const previousTimer = feedbackTimers.get(type === 'heal' ? 'receiving-heal' : 'taking-damage');
  if (previousTimer) window.clearTimeout(previousTimer);
  void cell.offsetWidth;
  const feedbackClass = type === 'heal' ? 'receiving-heal' : 'taking-damage';
  cell.classList.add(feedbackClass);
  tile.classList.toggle('has-dual-feedback', cell.classList.contains('taking-damage') && cell.classList.contains('receiving-heal'));
  feedbackTimers.set(feedbackClass, window.setTimeout(() => {
    cell.classList.remove(feedbackClass);
    feedbackTimers.delete(feedbackClass);
    if (!feedbackTimers.size) characterFeedbackTimers.delete(cell);
    tile.classList.toggle('has-dual-feedback', cell.classList.contains('taking-damage') && cell.classList.contains('receiving-heal'));
  }, 1800));

  if (type === 'heal') {
    const healLabel = document.createElement('span');
    healLabel.className = 'heal-feedback-label';
    healLabel.setAttribute('aria-hidden', 'true');
    healLabel.textContent = Number.isFinite(amount) && amount > 0 ? `+${Math.round(amount)} PV` : '+ Cura';
    tile.append(healLabel);
    window.setTimeout(() => {
      if (healLabel.isConnected) healLabel.remove();
    }, 1200);
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) return;
  const damageNumber = document.createElement('span');
  damageNumber.className = critical ? 'damage-feedback-number critical-hit' : 'damage-feedback-number';
  damageNumber.setAttribute('aria-hidden', 'true');
  damageNumber.textContent = `-${Math.round(amount)}`;
  tile.append(damageNumber);
  window.setTimeout(() => {
    if (damageNumber.isConnected) damageNumber.remove();
  }, 900);
}

function showDamageFeedback(name, side, amount, critical = false) {
  showCharacterFeedback(name, side, 'damage', amount, critical);
}

function showMissFeedback(name, side) {
  const boardId = side === 'player' ? 'playerBattleBoard' : 'enemyBattleBoard';
  const board = document.getElementById(boardId);
  const cell = Array.from(board.querySelectorAll('.battle-cell[data-name]'))
    .find(candidate => candidate.dataset.name === name);
  if (!cell) {
    console.warn(`Não foi possível encontrar ${name} no tabuleiro ${side}.`);
    return;
  }

  const tile = cell.closest('.battle-tile');
  if (!tile) {
    console.error(`Não foi possível encontrar a célula de ${name}.`);
    return;
  }

  const previousLabel = tile.querySelector('.miss-feedback-label');
  if (previousLabel) previousLabel.remove();
  const missLabel = document.createElement('span');
  missLabel.className = 'miss-feedback-label';
  missLabel.setAttribute('aria-hidden', 'true');
  missLabel.textContent = 'FALHOU';
  tile.append(missLabel);
  window.setTimeout(() => {
    if (missLabel.isConnected) missLabel.remove();
  }, 1000);
}

function renderPlacement() {
  document.getElementById('placementCount').textContent = `${gameState.playerSlots.filter(Boolean).length} / ${gameState.selected.length} posições`;
  const isSavingTeam = gameState.teamMode !== 'quick';
  document.getElementById('teamNameField').classList.toggle('hidden', !isSavingTeam);
  document.getElementById('saveGameTeam').classList.toggle('hidden', !isSavingTeam);
  document.getElementById('startBattle').classList.toggle('hidden', isSavingTeam);
  document.getElementById('saveGameTeam').disabled = gameState.playerSlots.filter(Boolean).length !== 5
    || !document.getElementById('teamName').value.trim();
  document.getElementById('placementRoster').innerHTML = gameState.selected.map(name => {
    const placed = gameState.playerSlots.includes(name);
    const character = gameCharacter(name);
    return `<button class="placement-chip${gameState.placementSelection === name ? ' selected' : ''}${placed ? ' placed' : ''}" style="--accent:${roleColors[character.role]}" type="button" data-game-action="pick-placement" data-name="${escapeGameText(name)}" aria-pressed="${gameState.placementSelection === name}">
      <img src="${character.portrait}" alt=""><span>${escapeGameText(name)}</span><small>${placed ? 'Posicionado' : 'Escolher'}</small>
    </button>`;
  }).join('');
  document.getElementById('playerPlacementBoard').classList.toggle('has-placement-selection', Boolean(gameState.placementSelection));
  renderBoard('playerPlacementBoard', gameState.selected, gameState.playerSlots, {
    clickAction: 'place-character',
    allowOccupied: true,
    selectedPlacement: gameState.placementSelection
  });
  document.getElementById('startBattle').disabled = gameState.playerSlots.filter(Boolean).length !== gameState.selected.length;
}

const abilityDamageRules = {
  basic: { base: 5, attributePercent: 5 },
  skill: { base: 8, attributePercent: 10 },
  ultimate: { base: 12, attributePercent: 15 }
};

function abilityDealsDirectDamage(action) {
  if (action.value === 'basic') return true;
  const description = `${action.name} ${action.description}`;
  return /caus(?:a|ando|am)?\s+dano|dano em área|devolve dano|(?:executa|realiza|desfere|contra-ataca|ordena).{0,45}(?:ataques?|golpes?|familiares)|sequ[eê]ncia de ataques|ataque extremamente|ataque m[aá]gico|golpe|corte|mordida|investida|proj[eé]til|explos[aã]o|tempestade|destrui[cç][aã]o|atravessa inimigos|contra-ataca/i.test(description);
}

function getActionAbility(actor, actionType) {
  const skillIndex = actionType.startsWith('skill-') ? Number(actionType.slice(-1)) : -1;
  return actionType === 'basic'
    ? { name: 'Ataque básico', description: 'Ataque básico.' }
    : actionType === 'ultimate'
      ? { name: actor.ultimate.name, description: actor.ultimate.desc }
      : actor.skills[skillIndex];
}

function isHealingAction(actor, actionType) {
  const ability = getActionAbility(actor, actionType);
  const description = `${ability.name} ${ability.description || ability.desc}`;
  return /\b(?:cura(?:r)?|recupera|restaura)(?=$|[\s.,!?;:])/i.test(description)
    || /\bregenera(?:r)?\s+(?:a\s+)?(?:própria\s+)?vida\b/i.test(description);
}

function isDamageAction(actor, actionType) {
  const ability = getActionAbility(actor, actionType);
  return abilityDealsDirectDamage({
    value: actionType,
    name: ability.name,
    description: ability.description || ability.desc
  });
}

function getActionDamageTypes(character, action) {
  const description = `${action.name} ${action.description}`;
  const readsAsMagic = /m[aá]gic|magia/i.test(description);
  const readsAsPhysical = /f[ií]sic/i.test(description);
  return readsAsMagic && readsAsPhysical
    ? ['Físico', 'Mágico']
    : readsAsMagic
      ? ['Mágico']
      : readsAsPhysical
        ? ['Físico']
        : [character.stats[5] > character.stats[4] ? 'Mágico' : 'Físico'];
}

function getActionTargetNames(slots, side, targetMode, selectedTarget) {
  const combatantSide = side === 'player' ? 'player' : 'computer';
  return slots.filter((name, position) => {
    if (!name || !isCombatantAlive(name, combatantSide)) return false;
    if (targetMode === 'area') return true;
    if (targetMode === 'single') return position === selectedTarget;
    if (targetMode === 'row') return Math.floor(position / 3) === selectedTarget;
    return targetMode === 'column' && position % 3 === selectedTarget;
  });
}

function calculateEvasionChance(attacker, target) {
  return Math.max(0, Math.min(100, target.stats[6] - attacker.stats[7]));
}

function calculateDamageAfterDefense(attacker, target, actionType) {
  const ability = getActionAbility(attacker, actionType);
  const action = {
    value: actionType,
    name: ability.name,
    description: ability.description || ability.desc
  };
  const damageTypes = getActionDamageTypes(attacker, action);
  const rule = abilityDamageRules[actionType === 'basic' ? 'basic' : actionType === 'ultimate' ? 'ultimate' : 'skill'];
  return damageTypes.reduce((total, type) => {
    const attributeIndex = type === 'Mágico' ? 5 : 4;
    const defenseIndex = type === 'Mágico' ? 3 : 2;
    const baseDamage = rule.base / damageTypes.length;
    const attributeDamage = attacker.stats[attributeIndex] * rule.attributePercent / 100;
    const defense = target.stats[defenseIndex];
    return total + (baseDamage + attributeDamage) * 100 / (100 + defense);
  }, 0);
}

function applyDamage(attacker, target, actionType, targetSide) {
  const targetCombatant = getCombatantState(target.name, targetSide === 'player' ? 'player' : 'computer');
  if (!targetCombatant || targetCombatant.health <= 0) return null;

  const evasionChance = calculateEvasionChance(attacker, target);
  if (Math.random() * 100 < evasionChance) {
    gameState.pendingHitFeedback.push({ name: target.name, side: targetSide, type: 'miss' });
    return { name: target.name, evaded: true, evasionChance };
  }

  const damageAfterDefense = calculateDamageAfterDefense(attacker, target, actionType);
  const criticalChance = Math.max(0, Math.min(100, attacker.stats[8]));
  const critical = Math.random() * 100 < criticalChance;
  const criticalMultiplier = critical ? 1 + Math.max(0, attacker.stats[9]) / 100 : 1;
  const healthBefore = targetCombatant.health;
  const damage = Math.min(healthBefore, Math.max(1, Math.round(damageAfterDefense * criticalMultiplier)));
  targetCombatant.health -= damage;
  gameState.pendingHitFeedback.push({ name: target.name, side: targetSide, type: 'damage', amount: damage, critical });

  return {
    name: target.name,
    damage,
    critical,
    health: targetCombatant.health,
    maxHealth: target.stats[0]
  };
}

function resolveActionDamage(actor, actionType, targetMode, selectedTarget, targetSide) {
  const slots = targetSide === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const targets = getActionTargetNames(slots, targetSide, targetMode, selectedTarget);
  return targets
    .map(name => applyDamage(actor, gameCharacter(name), actionType, targetSide))
    .filter(Boolean);
}

function applyHealing(healer, target, actionType) {
  const targetCombatant = getCombatantState(target.name, 'player');
  if (!targetCombatant || targetCombatant.health <= 0) return null;

  const rule = abilityDamageRules[actionType === 'ultimate' ? 'ultimate' : 'skill'];
  const baseHealing = rule.base + healer.stats[5] * rule.attributePercent / 100;
  const maxHealth = target.stats[0];
  const healthBefore = targetCombatant.health;
  const healed = Math.max(0, Math.min(maxHealth - healthBefore, Math.max(1, Math.round(baseHealing))));
  targetCombatant.health += healed;
  if (healed > 0) gameState.pendingHitFeedback.push({ name: target.name, side: 'player', type: 'heal', amount: healed });

  return { name: target.name, healed, health: targetCombatant.health, maxHealth };
}

function resolveActionHealing(healer, actionType, targetMode, selectedTarget) {
  const targets = getActionTargetNames(gameState.playerSlots, 'player', targetMode, selectedTarget);
  return targets
    .map(name => applyHealing(healer, gameCharacter(name), actionType))
    .filter(Boolean);
}

function formatDamageOutcome(outcome) {
  if (outcome.evaded) return `${outcome.name} desviou (${outcome.evasionChance}% de evasão).`;
  return `${outcome.name} recebeu ${outcome.damage} de dano${outcome.critical ? ' crítico' : ''} e ficou com ${outcome.health}/${outcome.maxHealth} de vida.`;
}

function formatHealingOutcome(outcome) {
  return outcome.healed > 0
    ? `${outcome.name} recuperou ${outcome.healed} de vida (${outcome.health}/${outcome.maxHealth}).`
    : `${outcome.name} já estava com a vida cheia (${outcome.health}/${outcome.maxHealth}).`;
}

function playGameActionSound(actor, actionType) {
  if (isHealingAction(actor, actionType)) {
    playGameSound('heal');
    return;
  }

  const ability = getActionAbility(actor, actionType);
  const action = {
    value: actionType,
    name: ability.name,
    description: ability.description || ability.desc
  };
  if (!abilityDealsDirectDamage(action)) return;
  getActionDamageTypes(actor, action).forEach(type => playGameSound(type === 'Mágico' ? 'spell' : 'hit'));
}

function playGameSound(soundType) {
  const audio = gameActionSounds[soundType];
  audio.currentTime = 0;
  audio.play().catch(error => console.warn(`Não foi possível reproduzir o som ${soundType}.`, error));
}

function isSelfHealingAction(actor, actionType) {
  const ability = getActionAbility(actor, actionType);
  return /\bprópri[oa]\b/i.test(`${ability.name} ${ability.description || ability.desc}`);
}

function getAbilityEffectType(action, dealsDamage) {
  const description = `${action.name} ${action.description}`.toLocaleLowerCase('pt-BR');
  const effects = [
    ['Queimadura', /queimad/],
    ['Sangramento', /sangr/],
    ['Congelamento', /congel/],
    ['Atordoamento', /atordo/],
    ['Lentidão', /lentid/],
    ['Cegueira', /cegueir/],
    ['Silêncio', /sil[eê]ncio/],
    ['Maldição', /maldi[cç][aã]o/],
    ['Provocação', /provoca[cç][aã]o|obriga.*priorizar/],
    ['Prisão', /pris[aã]o|prende|limitando.*movimenta/],
    ['Purificação', /purifica|remove efeitos negativos/],
    ['Cura', /cura|recupera.*vida/],
    ['Regeneração', /regenera|regenera[cç][aã]o/],
    ['Escudo', /escudo|barreira|protege/],
    ['Imunidade', /imunidade|imune/],
    ['Drenagem de energia', /drena|absorve.*energia/],
    ['Invocação', /invoca/],
    ['Revelação', /revela/],
    ['Deslocamento', /teletransport|desloca|portal|transporta|avan[cç]a/],
    ['Explosão', /explos[aã]o|tempestade/],
    ['Dano em área', /em [aá]rea/],
    ['Aprimoramento', /aumenta|fortalece|concede.{0,25}b[oô]nus|eleva/],
    ['Redução de atributos', /reduz|diminui|enfraquece/]
  ];
  const matchedEffects = effects.filter(([, pattern]) => pattern.test(description)).map(([effect]) => effect);
  return matchedEffects.length ? matchedEffects.join(' · ') : dealsDamage ? 'Dano direto' : 'Efeito de suporte';
}

function getAbilityTooltip(character, action, index) {
  const dealsDamage = abilityDealsDirectDamage(action);
  const damageTypes = getActionDamageTypes(character, action);
  const damageType = damageTypes.join(' e ');
  const damageAttributes = damageTypes.map(type => ({
    type,
    name: type === 'Mágico' ? 'Dano Mágico' : 'Dano Físico',
  }));
  const rule = abilityDamageRules[action.value === 'basic' ? 'basic' : action.value === 'ultimate' ? 'ultimate' : 'skill'];
  const damageFormula = `${rule.base} +(${damageAttributes.map(attribute => `${rule.attributePercent}% do ${attribute.name}`).join(' + ')})`;
  const effectType = getAbilityEffectType(action, dealsDamage);
  const skill = action.value.startsWith('skill-') ? character.skills[Number(action.value.slice(-1))] : null;
  const energyAmount = skill ? `+${skill.energyGain} Energia` : action.value === 'ultimate' ? '100 Energia' : '0 Energia';
  const cooldown = skill
    ? `Recarga: ${skill.cooldownTurns} ${skill.cooldownTurns === 1 ? 'turno' : 'turnos'}`
    : 'Sem recarga';
  const damageMarkup = dealsDamage
    ? `Causa ${damageFormula} — Dano ${damageType}`
    : 'Sem dano direto';

  return `<span id="ability-tooltip-${index}" class="ability-tooltip" role="tooltip">
    <span class="ability-tooltip-heading"><strong>${escapeGameText(action.name)}</strong><small class="ability-tooltip-cooldown">${escapeGameText(cooldown)}</small></span>
    <span class="ability-tooltip-energy">${escapeGameText(energyAmount)}</span>
    <span class="ability-tooltip-damage">${escapeGameText(damageMarkup)}</span>
    <span class="ability-tooltip-effect"><strong>Efeito: ${escapeGameText(effectType)}</strong></span>
  </span>`;
}

function actionButtons(character, selectedAction) {
  const actions = [
    { value: 'basic', key: 'A', icon: '⚔', name: 'Ataque básico', description: 'Ataque básico.' },
    ...character.skills.map((skill, index) => ({
      value: `skill-${index}`,
      key: ['Q', 'W', 'E'][index],
      icon: String(index + 1),
      name: skill.name,
      description: skill.desc
    })),
    {
      value: 'ultimate',
      key: 'R',
      icon: '✦',
      name: character.ultimate.name,
      description: character.ultimate.desc
    }
  ];
  const combatant = getCombatantState(character.name, 'player');
  return actions.map((action, index) => {
    const available = isActionAvailable(character, action.value);
    const skillIndex = action.value.startsWith('skill-') ? Number(action.value.slice(-1)) : -1;
    const status = skillIndex >= 0
      ? combatant.cooldowns[skillIndex] > 0
        ? `Recarga: ${combatant.cooldowns[skillIndex]}`
        : `+${character.skills[skillIndex].energyGain} energia`
      : action.value === 'ultimate'
        ? `${combatant.energy}/${MAX_ENERGY} energia`
        : '';
    return `<button class="ability-button${action.value === 'ultimate' ? ' ultimate-button' : ''}${selectedAction === action.value ? ' selected' : ''}" type="button" data-game-action="select-action" data-action-type="${action.value}" aria-label="${escapeGameText(action.key + ': ' + action.name)}" aria-describedby="ability-tooltip-${index}" aria-pressed="${selectedAction === action.value}" ${available ? '' : 'disabled'}>
      <span class="ability-key">${action.key}</span><span class="ability-icon" aria-hidden="true">${action.icon}</span><span class="ability-name">${escapeGameText(action.name)}</span>${status ? `<small class="ability-status">${status}</small>` : ''}${getAbilityTooltip(character, action, index)}
    </button>`;
  }).join('');
}

function renderBattleBoards() {
  const canChooseActor = gameState.activeSide === 'player' && ['select', 'resolve'].includes(gameState.phase);
  const isChoosingTarget = gameState.activeSide === 'player' && gameState.phase === 'resolve';
  const actor = isChoosingTarget ? gameCharacter(gameState.currentActor) : null;
  const targetSide = actor && isHealingAction(actor, gameState.currentAction) ? 'player' : 'enemy';
  const targetIntent = actor && (isHealingAction(actor, gameState.currentAction)
    ? 'heal'
    : isDamageAction(actor, gameState.currentAction) ? 'damage' : null);
  const targetNames = actor && isSelfHealingAction(actor, gameState.currentAction) ? [actor.name] : null;
  renderBoard('playerBattleBoard', gameState.selected, gameState.playerSlots, {
    clickAction: isChoosingTarget && targetSide === 'player'
      ? 'select-target'
      : canChooseActor ? 'select-actor' : null,
    allowOccupied: true,
    selectedActor: gameState.currentActor,
    computerTarget: gameState.computerTarget,
    actedActors: gameState.selectedActors,
    targetMode: isChoosingTarget && targetSide === 'player' ? gameState.targetMode : null,
    selectedTarget: isChoosingTarget && targetSide === 'player' ? gameState.selectedTarget : null,
    targetIntent: isChoosingTarget && targetSide === 'player' ? targetIntent : null,
    targetNames: isChoosingTarget && targetSide === 'player' ? targetNames : null,
    showResources: true,
    boardSide: 'player'
  });
  renderBoard('enemyBattleBoard', gameState.enemyTeam, gameState.enemySlots, {
    clickAction: isChoosingTarget && targetSide === 'enemy' ? 'select-target' : null,
    allowOccupied: true,
    computerActor: gameState.computerActor,
    targetMode: isChoosingTarget && targetSide === 'enemy' ? gameState.targetMode : null,
    selectedTarget: isChoosingTarget && targetSide === 'enemy' ? gameState.selectedTarget : null,
    targetIntent: isChoosingTarget && targetSide === 'enemy' ? targetIntent : null,
    showResources: true,
    boardSide: 'enemy'
  });
}

function renderActionPicker() {
  const picker = document.getElementById('actionPicker');
  const abilityOverlay = document.getElementById('battleAbilities');
  abilityOverlay.innerHTML = '';
  abilityOverlay.classList.add('hidden');
  if (gameState.phase === 'finished') {
    picker.innerHTML = '<button class="game-primary" type="button" data-game-action="restart-battle">Nova partida</button>';
    return;
  }
  if (gameState.phase === 'round-intro') {
    picker.innerHTML = '';
    return;
  }
  if (gameState.activeSide !== 'player') {
    picker.innerHTML = '';
    return;
  }

  if (gameState.phase === 'select') {
    picker.innerHTML = '';
    return;
  }

  const actorName = gameState.currentActor;
  const actor = gameCharacter(actorName);
  const currentAction = gameState.currentAction;
  const targetMode = getActionTargetMode(actor, currentAction);
  gameState.targetMode = targetMode;
  abilityOverlay.innerHTML = `<div class="ability-bar" role="group" aria-label="Escolha uma habilidade">${actionButtons(actor, currentAction)}</div>`;
  abilityOverlay.classList.remove('hidden');
  picker.innerHTML = '';
}

function getActionTargetMode(actor, actionType) {
  if (actionType === 'basic') return 'single';
  if (actionType === 'ultimate') return actor.ultimate.targetMode;
  return actor.skills[Number(actionType.slice(-1))].targetMode;
}

function selectAction(actionType) {
  if (gameState.phase !== 'resolve' || gameState.activeSide !== 'player') return;
  const actor = gameCharacter(gameState.currentActor);
  const isValidAction = actionType === 'basic' || actionType === 'ultimate' || /^skill-[0-2]$/.test(actionType);
  if (!actor || !isValidAction || !isActionAvailable(actor, actionType)) return;
  gameState.currentAction = actionType;
  gameState.targetMode = getActionTargetMode(actor, actionType);
  gameState.selectedTarget = null;
  renderBattle();
}

function executeCurrentAction() {
  if (gameState.selectedTarget === null || !gameState.currentActor) return;
  const actor = gameCharacter(gameState.currentActor);
  if (!actor) return;
  const actionType = gameState.currentAction;
  if (!isActionAvailable(actor, actionType)) return;
  const targetMode = getActionTargetMode(actor, actionType);
  const targetSide = isHealingAction(actor, actionType) ? 'player' : 'enemy';
  const targetLabel = getSelectedTargetLabel(targetMode, gameState.selectedTarget, targetSide);
  const combatant = getCombatantState(actor.name, 'player');
  playGameActionSound(actor, actionType);
  const healingOutcomes = isHealingAction(actor, actionType)
    ? resolveActionHealing(actor, actionType, targetMode, gameState.selectedTarget)
    : [];
  const damageOutcomes = isDamageAction(actor, actionType)
    ? resolveActionDamage(actor, actionType, targetMode, gameState.selectedTarget, targetSide)
    : [];
  let resourceLog = '';
  if (actionType === 'ultimate') {
    const consumedEnergy = combatant.energy;
    combatant.energy = 0;
    resourceLog = ` Consome toda a energia (${consumedEnergy}).`;
  } else if (actionType.startsWith('skill-')) {
    const skillIndex = Number(actionType.slice(-1));
    const skill = actor.skills[skillIndex];
    const gainedEnergy = Math.min(skill.energyGain, MAX_ENERGY - combatant.energy);
    combatant.energy += gainedEnergy;
    combatant.cooldowns[skillIndex] = skill.cooldownTurns;
    resourceLog = ` +${gainedEnergy} energia (${combatant.energy}/${MAX_ENERGY}); recarga de ${skill.cooldownTurns} turnos.`;
  }
  const outcomeLog = healingOutcomes.length
    ? ` ${healingOutcomes.map(formatHealingOutcome).join(' ')}`
    : damageOutcomes.length
      ? ` ${damageOutcomes.map(formatDamageOutcome).join(' ')}`
      : ' Dano, cura e efeitos não aplicados; vida inalterada.';
  addLog(`${actor.name}: ${getActionLabel(actor, actionType)} → ${targetLabel}.${resourceLog}${outcomeLog}`);
  gameState.selectedActors.push(gameState.currentActor);
  gameState.currentActor = null;
  gameState.currentAction = 'basic';
  gameState.selectedTarget = null;
  if (!hasLivingCombatants('enemy')) {
    finishBattle('player');
    return;
  }
  const livingPlayerCount = gameState.playerSlots.filter(name => name && isCombatantAlive(name, 'player')).length;
  if (gameState.selectedActors.length >= Math.min(3, livingPlayerCount)) {
    gameState.phase = 'select';
    endActiveTurn();
    return;
  }
  gameState.phase = 'select';
  renderBattle();
}

function renderBattle() {
  const playerTurn = gameState.activeSide === 'player';
  document.getElementById('roundLabel').textContent = `RODADA ${gameState.round}`;
  document.getElementById('turnLabel').textContent = playerTurn ? 'Seu turno' : 'Turno adversário';
  renderActionPicker();
  renderBattleBoards();
  document.getElementById('battleLog').innerHTML = gameState.log.slice().reverse().map(entry => `<li>${entry}</li>`).join('');
  gameState.pendingHitFeedback.splice(0).forEach(({ name, side, type = 'damage', amount, critical = false }) => {
    if (type === 'heal') showCharacterFeedback(name, side, 'heal', amount);
    else if (type === 'miss') showMissFeedback(name, side);
    else showDamageFeedback(name, side, amount, critical);
  });
}

function finishBattle(winnerSide) {
  if (gameState.phase === 'finished') return;
  gameState.phase = 'finished';
  gameState.activeSide = winnerSide;
  gameState.currentActor = null;
  gameState.computerActor = null;
  gameState.computerTarget = null;
  gameState.computerActionStep = null;
  addLog(winnerSide === 'player' ? 'Sua equipe venceu a batalha.' : 'Sua equipe foi derrotada.');
  showBattleAnnouncement('FIM DE PARTIDA', winnerSide === 'player' ? 'VITÓRIA' : 'DERROTA');
}

function restartBattle() {
  gameState.computerTurnToken += 1;
  gameState.roundIntroToken += 1;
  gameState.selected = [];
  gameState.playerSlots = Array(9).fill(null);
  gameState.enemyTeam = [];
  gameState.enemySlots = Array(9).fill(null);
  gameState.placementSelection = null;
  gameState.teamMode = 'quick';
  gameState.editingTeamId = null;
  gameState.stage = 'teams';
  gameState.round = 1;
  gameState.firstSide = 'player';
  gameState.activeSide = 'player';
  gameState.phase = 'setup';
  gameState.selectedActors = [];
  gameState.currentActor = null;
  gameState.currentAction = 'basic';
  gameState.targetMode = 'single';
  gameState.selectedTarget = null;
  gameState.computerActor = null;
  gameState.computerTarget = null;
  gameState.computerActionStep = null;
  gameState.combatants = { player: {}, computer: {} };
  gameState.pendingHitFeedback = [];
  gameState.log = [];
  document.getElementById('teamName').value = '';
  renderTeamHub();
  setGameStage('teams');
  document.getElementById('roundIntro').classList.add('hidden');
  renderGameRoster();
  renderPlacement();
}

function addLog(message) {
  gameState.log.push(message);
}

function startBattle() {
  prepareEnemyTeam();
  gameState.combatants = {
    player: Object.fromEntries(gameState.selected.map(name => [name, createCombatantState(name)])),
    computer: Object.fromEntries(gameState.enemyTeam.map(name => [name, createCombatantState(name)]))
  };
  gameState.pendingHitFeedback = [];
  gameState.phase = 'round-intro';
  gameState.round = 1;
  gameState.firstSide = 'player';
  gameState.activeSide = 'player';
  gameState.selectedActors = [];
  gameState.currentActor = null;
  gameState.computerActor = null;
  gameState.computerTarget = null;
  gameState.computerActionStep = null;
  gameState.computerTurnToken += 1;
  gameState.currentAction = 'basic';
  gameState.selectedTarget = null;
  addLog('A batalha começou. Você age primeiro na rodada 1.');
  showRoundIntro(() => {
    gameState.phase = 'select';
    renderBattle();
  });
}

function showRoundIntro(onComplete) {
  gameState.phase = 'round-intro';
  showBattleAnnouncement('NOVA RODADA', `RODADA ${gameState.round}`, onComplete);
}

function showBattleAnnouncement(title, message, onComplete) {
  const intro = document.getElementById('roundIntro');
  const introTitle = document.getElementById('roundIntroTitle');
  const introLabel = document.getElementById('roundIntroLabel');
  const introToken = ++gameState.roundIntroToken;
  renderBattle();
  introTitle.textContent = title;
  introLabel.textContent = message;
  intro.classList.remove('hidden', 'round-intro-show');
  void intro.offsetWidth;
  intro.classList.add('round-intro-show');

  window.setTimeout(() => {
    if (gameState.roundIntroToken !== introToken) return;
    intro.classList.remove('round-intro-show');
    intro.classList.add('hidden');
    if (onComplete) onComplete();
  }, ROUND_INTRO_DURATION);
}

function getSelectedTargetLabel(mode, target, side) {
  const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const teamLabel = side === 'player' ? 'aliados' : 'inimigos';
  if (mode === 'single') return slots[target];
  if (mode === 'area') {
    const combatantSide = side === 'player' ? 'player' : 'computer';
    const targets = slots.filter(name => name && isCombatantAlive(name, combatantSide));
    return `todos os ${teamLabel} (${targets.join(', ')})`;
  }
  if (mode === 'row') return `linha ${target + 1} dos ${teamLabel}`;
  return `coluna ${target + 1} dos ${teamLabel}`;
}

function handleTargetPreview(event) {
  const actor = gameCharacter(gameState.currentActor);
  const targetSide = actor && isHealingAction(actor, gameState.currentAction) ? 'player' : 'enemy';
  const board = document.getElementById(`${targetSide}BattleBoard`);
  if (gameState.stage !== 'battle' || gameState.phase !== 'resolve' || gameState.activeSide !== 'player'
    || !['row', 'column'].includes(gameState.targetMode)) return;
  const cell = event.target.closest('.battle-cell[data-position]');
  if (!cell || !board.contains(cell)) return;
  const position = Number(cell.dataset.position);
  const targetIndex = gameState.targetMode === 'row' ? Math.floor(position / 3) : position % 3;
  board.querySelectorAll('.battle-tile').forEach((tile, index) => {
    const tileIndex = gameState.targetMode === 'row' ? Math.floor(index / 3) : index % 3;
    tile.classList.toggle('target-preview', tileIndex === targetIndex);
  });
}

function clearTargetPreview(event) {
  const board = event.target.closest('.battle-board');
  if (!board) return;
  if (event.relatedTarget instanceof Node && board.contains(event.relatedTarget)) return;
  board.querySelectorAll('.battle-tile.target-preview').forEach(tile => tile.classList.remove('target-preview'));
}

function getActionLabel(actor, value) {
  if (value === 'basic') return 'Ataque básico';
  if (value === 'ultimate') return `Suprema: ${actor.ultimate.name}`;
  const index = Number(value.slice(-1));
  return `Habilidade ${index + 1}: ${actor.skills[index].name}`;
}

function runComputerTurn(onComplete) {
  gameState.activeSide = 'computer';
  gameState.phase = 'computer';
  advanceCooldowns('computer');
  const actors = gameState.enemySlots.filter(name => name && isCombatantAlive(name, 'computer')).slice(0, 3);
  const turnToken = ++gameState.computerTurnToken;
  let actorIndex = 0;

  function isCurrentTurn() {
    return gameState.computerTurnToken === turnToken
      && gameState.stage === 'battle'
      && gameState.activeSide === 'computer';
  }

  function attackNext() {
    if (!isCurrentTurn()) return;
    if (actorIndex >= actors.length) {
      gameState.computerActor = null;
      gameState.computerTarget = null;
      gameState.computerActionStep = null;
      if (!hasLivingCombatants('player')) {
        finishBattle('computer');
        return;
      }
      addLog('O turno do computador terminou.');
      if (onComplete) onComplete();
      else renderBattle();
      return;
    }

    const name = actors[actorIndex++];
    const target = gameState.playerSlots.find(name => name && isCombatantAlive(name, 'player'));
    if (!target) {
      finishBattle('computer');
      return;
    }

    gameState.computerActor = name;
    gameState.computerTarget = null;
    gameState.computerActionStep = 'selecting';
    renderBattle();

    window.setTimeout(() => {
      if (!isCurrentTurn()) return;
      gameState.computerTarget = target;
      gameState.computerActionStep = 'attacking';
      playGameActionSound(gameCharacter(name), 'basic');
      renderBattle();

      window.setTimeout(() => {
        if (!isCurrentTurn()) return;
        const outcome = applyDamage(gameCharacter(name), gameCharacter(target), 'basic', 'player');
        addLog(`Computador: ${name} usou Ataque básico contra ${target}. ${outcome ? formatDamageOutcome(outcome) : 'O alvo não recebeu dano.'}`);
        gameState.computerActionStep = 'impact';
        renderBattle();
        if (!hasLivingCombatants('player')) {
          finishBattle('computer');
          return;
        }

        window.setTimeout(() => {
          if (!isCurrentTurn()) return;
          gameState.computerActor = null;
          gameState.computerTarget = null;
          gameState.computerActionStep = null;
          attackNext();
        }, COMPUTER_IMPACT_DELAY);
      }, COMPUTER_ATTACK_DELAY);
    }, COMPUTER_SELECTION_DELAY);
  }

  attackNext();
}

function endActiveTurn() {
  if (gameState.activeSide === 'player') addLog('Seu turno terminou.');
  const wasFirst = gameState.activeSide === gameState.firstSide;
  if (wasFirst) {
    gameState.activeSide = gameState.firstSide === 'player' ? 'computer' : 'player';
    if (gameState.activeSide === 'computer') {
      runComputerTurn(finishRound);
    }
    return;
  }
  finishRound();
}

function finishRound() {
  gameState.round += 1;
  gameState.firstSide = gameState.round % 2 === 1 ? 'player' : 'computer';
  gameState.activeSide = gameState.firstSide;
  gameState.selectedActors = [];
  gameState.currentActor = null;
  gameState.currentAction = 'basic';
  gameState.selectedTarget = null;
  addLog(`Rodada ${gameState.round} iniciada. ${gameState.firstSide === 'player' ? 'Você' : 'O computador'} age primeiro.`);
  showRoundIntro(() => {
    if (gameState.activeSide === 'computer') {
      runComputerTurn(() => {
        gameState.activeSide = 'player';
        advanceCooldowns('player');
        gameState.phase = 'select';
        renderBattle();
      });
      return;
    }
    advanceCooldowns('player');
    gameState.phase = 'select';
    renderBattle();
  });
}

function advanceCooldowns(side) {
  Object.values(gameState.combatants[side]).forEach(combatant => {
    combatant.cooldowns = combatant.cooldowns.map(turns => Math.max(0, turns - 1));
  });
}

function saveCurrentTeam() {
  const name = document.getElementById('teamName').value.trim();
  if (!name) {
    setTeamNotice('Digite um nome para a equipe.');
    document.getElementById('teamName').focus();
    return;
  }
  if (gameState.playerSlots.filter(Boolean).length !== 5) {
    setTeamNotice('Posicione os cinco personagens antes de salvar.');
    return;
  }
  const duplicateName = savedTeams.some(team => team.id !== gameState.editingTeamId
    && team.name.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR'));
  if (duplicateName) {
    setTeamNotice('Já existe uma equipe com esse nome.');
    document.getElementById('teamName').focus();
    return;
  }
  if (gameState.teamMode === 'create' && savedTeams.length >= 5) {
    setTeamNotice('O limite de cinco equipes salvas foi atingido.');
    return;
  }

  const team = {
    id: gameState.editingTeamId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    characters: [...gameState.selected],
    slots: [...gameState.playerSlots]
  };
  const updatedTeams = gameState.teamMode === 'edit'
    ? savedTeams.map(savedTeam => savedTeam.id === team.id ? team : savedTeam)
    : [...savedTeams, team];
  if (!persistSavedTeams(updatedTeams)) return;
  savedTeams = updatedTeams;
  gameState.selectedTeamId = team.id;
  renderTeamHub();
  setTeamNotice(`Equipe "${name}" salva.`);
  gameState.teamMode = 'quick';
  gameState.editingTeamId = null;
  document.getElementById('teamName').value = '';
  setGameStage('teams');
}

function startSavedTeam(team) {
  gameState.teamMode = 'quick';
  gameState.editingTeamId = null;
  gameState.selectedTeamId = team.id;
  gameState.selected = [...team.characters];
  gameState.playerSlots = [...team.slots];
  gameState.placementSelection = null;
  setGameStage('battle');
  startBattle();
}

function beginTeamSetup(mode) {
  gameState.teamMode = mode;
  gameState.editingTeamId = null;
  gameState.selected = [];
  gameState.playerSlots = Array(9).fill(null);
  gameState.enemyTeam = [];
  gameState.enemySlots = Array(9).fill(null);
  gameState.placementSelection = null;
  document.getElementById('teamName').value = '';
  renderGameRoster();
  setGameStage('setup');
}

function handleGameClick(event) {
  const filter = event.target.closest('[data-game-filter]');
  if (filter && gameRoot.contains(filter)) {
    gameRoleFilter = filter.dataset.gameFilter;
    document.querySelectorAll('#gameFilters button').forEach(button => {
      const isSelected = button === filter;
      button.classList.toggle('selected', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });
    renderGameRoster();
    return;
  }

  const control = event.target.closest('[data-game-action]');
  if (!control || !gameRoot.contains(control)) {
    const card = event.target.closest('.saved-team-card');
    const team = card && savedTeams.find(savedTeam => savedTeam.id === card.dataset.teamId);
    if (!team) return;
    gameState.selectedTeamId = team.id;
    renderTeamHub();
    return;
  }
  const action = control.dataset.gameAction;
  const name = control.dataset.name;
  const team = savedTeams.find(savedTeam => savedTeam.id === control.dataset.teamId);

  if (action === 'create-team') {
    if (savedTeams.length < 5) beginTeamSetup('create');
  } else if (action === 'quick-match') {
    beginTeamSetup('quick');
  } else if (action === 'back-to-teams') {
    gameState.teamMode = 'quick';
    gameState.editingTeamId = null;
    renderTeamHub();
    setGameStage('teams');
  } else if (action === 'back-to-setup') {
    setGameStage('setup');
    renderGameRoster();
  } else if (action === 'select-team' && team) {
    gameState.selectedTeamId = gameState.selectedTeamId === team.id ? null : team.id;
    renderTeamHub();
  } else if (action === 'start-selected-team') {
    const selectedTeam = savedTeams.find(savedTeam => savedTeam.id === gameState.selectedTeamId);
    if (selectedTeam) startSavedTeam(selectedTeam);
  } else if (action === 'edit-team' && team) {
    gameState.teamMode = 'edit';
    gameState.editingTeamId = team.id;
    gameState.selected = [...team.characters];
    gameState.playerSlots = [...team.slots];
    gameState.placementSelection = null;
    document.getElementById('teamName').value = team.name;
    setGameStage('placement');
    renderPlacement();
  } else if (action === 'delete-team' && team) {
    if (!window.confirm(`Excluir a equipe "${team.name}"?`)) return;
    const updatedTeams = savedTeams.filter(savedTeam => savedTeam.id !== team.id);
    if (!persistSavedTeams(updatedTeams)) return;
    savedTeams = updatedTeams;
    if (gameState.selectedTeamId === team.id) gameState.selectedTeamId = null;
    renderTeamHub();
  } else if (action === 'save-team') {
    saveCurrentTeam();
  } else if (action === 'toggle-team') {
    if (gameState.selected.includes(name)) {
      gameState.selected = gameState.selected.filter(selectedName => selectedName !== name);
    } else if (gameState.selected.length < 5) {
      gameState.selected.push(name);
    }
    renderGameRoster();
  } else if (action === 'to-placement') {
    if (gameState.selected.length !== 5) return;
    const previousSlots = gameState.playerSlots;
    gameState.playerSlots = Array(9).fill(null);
    gameState.selected.forEach(selectedName => {
      const previousPosition = previousSlots.indexOf(selectedName);
      if (previousPosition >= 0) gameState.playerSlots[previousPosition] = selectedName;
    });
    setGameStage('placement');
    renderPlacement();
  } else if (action === 'pick-placement') {
    gameState.placementSelection = gameState.placementSelection === name ? null : name;
    renderPlacement();
  } else if (action === 'place-character') {
    const position = Number(control.dataset.position);
    const selectedName = gameState.placementSelection;
    const occupantName = gameState.playerSlots[position];
    if (!selectedName) {
      if (!occupantName) return;
      gameState.playerSlots[position] = null;
      renderPlacement();
      return;
    }
    if (selectedName === occupantName) {
      gameState.placementSelection = null;
      renderPlacement();
      return;
    }
    const selectedPosition = gameState.playerSlots.indexOf(selectedName);
    gameState.playerSlots[position] = selectedName;
    if (occupantName && selectedPosition >= 0) {
      gameState.playerSlots[selectedPosition] = occupantName;
    } else if (selectedPosition >= 0) {
      gameState.playerSlots[selectedPosition] = null;
    }
    gameState.placementSelection = null;
    renderPlacement();
  } else if (action === 'start-battle') {
    if (gameState.playerSlots.filter(Boolean).length !== gameState.selected.length) return;
    setGameStage('battle');
    startBattle();
  } else if (action === 'restart-battle') {
    restartBattle();
  } else if (action === 'select-actor') {
    if (!['select', 'resolve'].includes(gameState.phase) || gameState.activeSide !== 'player' || !name) return;
    const livingPlayerCount = gameState.playerSlots.filter(slotName => slotName && isCombatantAlive(slotName, 'player')).length;
    if (gameState.selectedActors.includes(name) || gameState.selectedActors.length >= Math.min(3, livingPlayerCount)) return;
    gameState.currentActor = name;
    gameState.phase = 'resolve';
    gameState.currentAction = 'basic';
    gameState.selectedTarget = null;
    gameState.targetMode = 'single';
    renderBattle();
  } else if (action === 'select-target') {
    const position = Number(control.dataset.position);
    const targetSlots = control.dataset.side === 'player' ? gameState.playerSlots : gameState.enemySlots;
    if (!targetSlots[position] && !['row', 'column'].includes(gameState.targetMode)) return;
    gameState.selectedTarget = gameState.targetMode === 'area'
      ? 'all'
      : gameState.targetMode === 'single'
        ? position
        : gameState.targetMode === 'row'
          ? Math.floor(position / 3)
          : position % 3;
    executeCurrentAction();
  } else if (action === 'select-action') {
    selectAction(control.dataset.actionType);
  }
}

function handleGameKeydown(event) {
  if (event.target instanceof Element && event.target.closest('input, select, textarea, [contenteditable="true"]')) return;
  if (gameState.stage !== 'battle' || gameRoot.classList.contains('hidden')) return;
  const actionType = {
    a: 'basic',
    q: 'skill-0',
    w: 'skill-1',
    e: 'skill-2',
    r: 'ultimate'
  }[event.key.toLocaleLowerCase()];
  if (!actionType || gameState.phase !== 'resolve' || gameState.activeSide !== 'player') return;
  event.preventDefault();
  selectAction(actionType);
}

gameRoot.addEventListener('click', handleGameClick);
document.getElementById('teamName').addEventListener('input', renderPlacement);
gameRoot.addEventListener('pointerover', handleTargetPreview);
gameRoot.addEventListener('pointerout', clearTargetPreview);
document.addEventListener('keydown', handleGameKeydown);
// Dispatch game:character-damaged with { name, side: 'player' | 'enemy', amount, critical? } when damage is resolved.
document.addEventListener('game:character-damaged', handleCharacterDamaged);

window.initGameView = function initGameView() {
  renderTeamHub();
  renderGameRoster();
  setGameStage(gameState.stage);
  renderPlacement();
  if (gameState.stage === 'battle') renderBattle();
};

document.getElementById('toPlacement').dataset.gameAction = 'to-placement';
document.getElementById('startBattle').dataset.gameAction = 'start-battle';
