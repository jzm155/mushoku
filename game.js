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
    const hasActed = Boolean(name && options.actedActors?.includes(name));
    const targetable = options.targetMode === 'single' && Boolean(character);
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
        ? Boolean(character) && (options.selectedTarget === null || isSelected)
        : ['row', 'column'].includes(options.targetMode) && (options.selectedTarget === null || isSelected);
    const targetAllowed = !options.targetNames || options.targetNames.includes(name);
    const availableTarget = selectableTarget && Boolean(character) && targetAllowed;
    const clickable = options.targetMode
      ? Boolean(options.clickAction && selectableTarget && targetAllowed)
      : options.clickAction && (options.clickAction === 'select-actor'
        ? Boolean(name && !hasActed)
        : !name || options.allowOccupied);
    const classes = [
      'battle-cell',
      character ? 'occupied' : 'empty-cell',
      options.selectedActor === name ? 'actor-selected' : '',
      options.computerActor === name ? 'computer-actor-selected' : '',
      options.computerTarget === name ? 'computer-target-selected' : '',
      hasActed ? 'actor-acted' : '',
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
    const combatant = character && options.showResources
      ? getCombatantState(name, options.boardSide === 'enemy' ? 'computer' : options.boardSide)
      : null;
    const resources = combatant
      ? `${renderResourceBar('Vida', character.stats[0], character.stats[0], 'health-resource')}${renderResourceBar('Energia', combatant.energy, MAX_ENERGY, 'energy-resource')}`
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
  const { name, side, amount } = event.detail || {};
  if (typeof name !== 'string' || !['player', 'enemy'].includes(side) || !Number.isFinite(amount) || amount <= 0) {
    console.error('Evento game:character-damaged inválido.', event.detail);
    return;
  }

  showDamageFeedback(name, side, amount);
}

function showCharacterFeedback(name, side, type, amount) {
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
    healLabel.textContent = '+ Cura';
    tile.append(healLabel);
    window.setTimeout(() => {
      if (healLabel.isConnected) healLabel.remove();
    }, 1200);
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) return;
  const damageNumber = document.createElement('span');
  damageNumber.className = 'damage-feedback-number';
  damageNumber.setAttribute('aria-hidden', 'true');
  damageNumber.textContent = `-${Math.round(amount)}`;
  tile.append(damageNumber);
  window.setTimeout(() => {
    if (damageNumber.isConnected) damageNumber.remove();
  }, 900);
}

function showDamageFeedback(name, side, amount) {
  showCharacterFeedback(name, side, 'damage', amount);
}

function renderPlacement() {
  document.getElementById('placementCount').textContent = `${gameState.playerSlots.filter(Boolean).length} / ${gameState.selected.length} posições`;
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
  renderBoard('enemyPlacementBoard', gameState.enemyTeam, gameState.enemySlots, {});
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
  return /\b(?:cura|curar|recupera|regenera)\b/i.test(`${ability.name} ${ability.description || ability.desc}`);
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

function queueActionFeedback(actor, actionType, targetMode, selectedTarget) {
  const ability = getActionAbility(actor, actionType);
  const healing = isHealingAction(actor, actionType);
  if (!healing && !abilityDealsDirectDamage({
    value: actionType,
    name: ability.name,
    description: ability.description || ability.desc
  })) return;

  const side = healing ? 'player' : 'enemy';
  const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const targets = slots.filter((name, position) => {
    if (!name) return false;
    if (targetMode === 'area') return true;
    if (targetMode === 'single') return position === selectedTarget;
    if (targetMode === 'row') return Math.floor(position / 3) === selectedTarget;
    return targetMode === 'column' && position % 3 === selectedTarget;
  });
  targets.forEach(name => gameState.pendingHitFeedback.push({ name, side, type: healing ? 'heal' : 'damage' }));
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
  if (gameState.phase === 'round-intro') {
    picker.innerHTML = '';
    return;
  }
  if (gameState.activeSide !== 'player') {
    picker.innerHTML = '<p class="game-muted">O computador está escolhendo suas ações...</p>';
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
  queueActionFeedback(actor, actionType, targetMode, gameState.selectedTarget);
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
  addLog(`${actor.name}: ${getActionLabel(actor, actionType)} → ${targetLabel}.${resourceLog} Dano, cura e efeitos não aplicados; vida inalterada.`);
  gameState.selectedActors.push(gameState.currentActor);
  gameState.currentActor = null;
  gameState.currentAction = 'basic';
  gameState.selectedTarget = null;
  if (gameState.selectedActors.length >= Math.min(3, gameState.playerSlots.filter(Boolean).length)) {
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
  const computerTurnLabel = gameState.computerActionStep === 'selecting'
    ? `Computador escolhe ${gameState.computerActor}`
    : gameState.computerActionStep === 'attacking'
      ? `${gameState.computerActor} ataca ${gameState.computerTarget}`
      : gameState.computerActionStep === 'impact'
        ? `${gameState.computerActor} atingiu ${gameState.computerTarget}`
        : 'Turno do computador';
  document.getElementById('turnLabel').textContent = gameState.phase === 'round-intro'
    ? 'Preparando a rodada'
    : playerTurn ? 'Seu turno' : computerTurnLabel;
  renderActionPicker();
  renderBattleBoards();
  document.getElementById('battleLog').innerHTML = gameState.log.slice().reverse().map(entry => `<li>${entry}</li>`).join('');
  gameState.pendingHitFeedback.splice(0).forEach(({ name, side, type = 'damage' }) => {
    if (type === 'heal') showCharacterFeedback(name, side, 'heal');
    else showDamageFeedback(name, side);
  });
}

function addLog(message) {
  gameState.log.push(message);
}

function startBattle() {
  gameState.combatants = {
    player: Object.fromEntries(gameState.selected.map(name => [name, { energy: 0, cooldowns: [0, 0, 0] }])),
    computer: Object.fromEntries(gameState.enemyTeam.map(name => [name, { energy: 0, cooldowns: [0, 0, 0] }]))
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
  const intro = document.getElementById('roundIntro');
  const introLabel = document.getElementById('roundIntroLabel');
  const introToken = ++gameState.roundIntroToken;
  gameState.phase = 'round-intro';
  renderBattle();
  introLabel.textContent = `RODADA ${gameState.round}`;
  intro.classList.remove('hidden', 'round-intro-show');
  void intro.offsetWidth;
  intro.classList.add('round-intro-show');

  window.setTimeout(() => {
    if (gameState.roundIntroToken !== introToken) return;
    intro.classList.remove('round-intro-show');
    intro.classList.add('hidden');
    onComplete();
  }, ROUND_INTRO_DURATION);
}

function getSelectedTargetLabel(mode, target, side) {
  const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const teamLabel = side === 'player' ? 'aliados' : 'inimigos';
  if (mode === 'single') return slots[target];
  if (mode === 'area') return `todos os ${teamLabel} (${slots.filter(Boolean).join(', ')})`;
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
  const actors = gameState.enemySlots.filter(Boolean).slice(0, 3);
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
      addLog('O turno do computador terminou.');
      if (onComplete) onComplete();
      else renderBattle();
      return;
    }

    const name = actors[actorIndex++];
    const target = gameState.playerSlots.find(Boolean);
    if (!target) {
      attackNext();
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
        gameState.pendingHitFeedback.push({ name: target, side: 'player' });
        addLog(`Computador: ${name} escolheu Ataque básico contra ${target}. Impacto apenas visual; vida inalterada.`);
        gameState.computerActionStep = 'impact';
        renderBattle();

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
    if (gameState.selected.length !== 5) return;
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
    gameState.stage = 'battle';
    document.getElementById('gamePlacement').classList.add('hidden');
    document.getElementById('gameBattle').classList.remove('hidden');
    startBattle();
  } else if (action === 'select-actor') {
    if (!['select', 'resolve'].includes(gameState.phase) || gameState.activeSide !== 'player' || !name) return;
    if (gameState.selectedActors.includes(name) || gameState.selectedActors.length >= Math.min(3, gameState.playerSlots.filter(Boolean).length)) return;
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
gameRoot.addEventListener('pointerover', handleTargetPreview);
gameRoot.addEventListener('pointerout', clearTargetPreview);
document.addEventListener('keydown', handleGameKeydown);
// Dispatch game:character-damaged with { name, side: 'player' | 'enemy', amount } when damage is resolved.
document.addEventListener('game:character-damaged', handleCharacterDamaged);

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
