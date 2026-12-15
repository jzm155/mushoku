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
  pendingMovement: null,
  computerActor: null,
  computerTarget: null,
  computerAction: null,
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
const BASIC_ATTACK_ENERGY = 10;
const effectBadgeMetadata = {
  'Queimadura': { marker: 'QB', className: 'effect-burn' },
  'Veneno': { marker: 'VE', className: 'effect-poison' },
  'Congelamento': { marker: 'CO', className: 'effect-freeze' },
  'Cegueira': { marker: 'CE', className: 'effect-blindness' },
  'Prisão': { marker: 'PR', className: 'effect-prison' },
  'Atordoamento': { marker: 'AT', className: 'effect-stun' },
  'Lentidão': { marker: 'LE', className: 'effect-slow' },
  'Sangramento': { marker: 'SG', className: 'effect-bleed' },
  'Silêncio': { marker: 'SI', className: 'effect-silence' },
  'Maldição': { marker: 'MA', className: 'effect-curse' },
  'Enraizamento': { marker: 'EN', className: 'effect-root' },
  'Provocação': { marker: 'PV', className: 'effect-taunt' },
  'Invulnerabilidade': { marker: 'IV', className: 'effect-invulnerability' },
  'Regeneração': { marker: 'RG', className: 'effect-regeneration' },
  'Ganho de Energia': { marker: 'GE', className: 'effect-energy' },
  'Contra-ataque': { marker: 'CA', className: 'effect-counter' },
  'Escudo': { marker: 'ES', className: 'effect-shield' }
};
const buffAttributeMarkers = {
  2: { label: 'Defesa', marker: 'D' },
  3: { label: 'Resistência Mágica', marker: 'R' },
  4: { label: 'Força', marker: 'F' },
  5: { label: 'Poder Mágico', marker: 'M' },
  6: { label: 'Velocidade', marker: 'V' },
  7: { label: 'Precisão', marker: 'P' },
  8: { label: 'Acerto Crítico', marker: 'C' },
  9: { label: 'Poder Crítico', marker: 'PC' }
};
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

function clearTeamNameError() {
  document.getElementById('teamNameError').classList.add('hidden');
  document.getElementById('teamName').removeAttribute('aria-invalid');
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
    <div class="battle-resource-track" role="progressbar" aria-label="${label}: ${value} de ${maxValue}" aria-valuemin="0" aria-valuemax="${maxValue}" aria-valuenow="${value}">
      <span style="width:${percentage}%"></span>
      <b>${value}/${maxValue}</b>
    </div>
  </div>`;
}

function getCombatantState(name, side) {
  return gameState.combatants[side][name];
}

function createCombatantState(name, position) {
  return {
    health: gameCharacter(name).stats[0],
    energy: 0,
    cooldowns: [0, 0, 0],
    statuses: [],
    buffs: [],
    immunities: [],
    shield: 0,
    shieldDuration: 0,
    shieldAppliedRound: 0,
    shieldAppliedBySide: null,
    position,
    previousPosition: null,
    passiveState: { actionCount: 0, familiarTurns: 0 }
  };
}

function getCombatantEffect(combatant, name) {
  return combatant && combatant.statuses.find(effect => effect.name === name);
}

function hasCombatantEffect(combatant, name) {
  return Boolean(getCombatantEffect(combatant, name));
}

function addCombatStatus(target, name, sourceName) {
  const rule = {
    'Queimadura': combatEffectRules.burn,
    'Veneno': combatEffectRules.poison,
    'Sangramento': combatEffectRules.bleed,
    'Congelamento': combatEffectRules.freeze,
    'Atordoamento': combatEffectRules.stun,
    'Prisão': combatEffectRules.prison,
    'Cegueira': combatEffectRules.blindness,
    'Lentidão': combatEffectRules.slow,
    'Silêncio': combatEffectRules.silence,
    'Maldição': combatEffectRules.curse,
    'Enraizamento': combatEffectRules.root,
    'Provocação': combatEffectRules.taunt
  }[name];
  if (!rule) return false;
  const combatant = getCombatantState(target.name, target.side);
  const passive = passiveCombatRules[target.name];
  if (combatant.immunities.some(immunity => immunity.name === name || immunity.name === '*')
    || (passive?.type === 'attribute-immunity' && ['Cegueira', 'Lentidão', 'Maldição'].includes(name))) return false;
  const current = getCombatantEffect(combatant, name);
  if (current) {
    current.duration = rule.duration;
    current.stacks = Math.min(rule.maxStacks, current.stacks + (rule.maxStacks > 1 ? 1 : 0));
    current.sourceName = sourceName;
    current.appliedRound = gameState.round;
    current.appliedBySide = getCombatantSide(sourceName);
  } else {
    combatant.statuses.push({
      name,
      duration: rule.duration,
      stacks: 1,
      sourceName,
      appliedRound: gameState.round,
      appliedBySide: getCombatantSide(sourceName)
    });
  }
  return true;
}

function addCombatBuff(target, name, attribute, percent, debuff = false, sourceSide = 'player') {
  const combatant = getCombatantState(target.name, target.side);
  const kind = debuff ? 'debuff' : 'buff';
  const cap = attribute === 6 ? combatEffectRules.speedCap : combatEffectRules.attributeCap;
  const existing = combatant.buffs.find(buff => buff.name === name);
  const total = combatant.buffs
    .filter(buff => buff.attribute === attribute && buff.kind === kind && buff !== existing)
    .reduce((sum, buff) => sum + Math.abs(buff.percent), 0);
  const appliedPercent = Math.min(percent, Math.max(0, cap - total));
  if (existing) {
    existing.attribute = attribute;
    existing.percent = debuff ? -appliedPercent : appliedPercent;
    existing.duration = combatEffectRules.buffDuration;
    existing.kind = kind;
    existing.cap = cap;
    existing.appliedRound = gameState.round;
    existing.appliedBySide = sourceSide;
  } else if (appliedPercent > 0) {
    combatant.buffs.push({
      name,
      attribute,
      percent: debuff ? -appliedPercent : appliedPercent,
      duration: combatEffectRules.buffDuration,
      cap,
      kind,
      appliedRound: gameState.round,
      appliedBySide: sourceSide
    });
  }
}

function getCombatantSide(name) {
  return gameState.combatants.player[name] ? 'player' : 'computer';
}

function getEffectiveStats(character, side) {
  const combatant = getCombatantState(character.name, side);
  const stats = [...character.stats];
  if (!combatant) return stats;

  const groupedBuffs = new Map();
  combatant.buffs.forEach(buff => {
    const key = `${buff.attribute}:${buff.kind}`;
    groupedBuffs.set(key, (groupedBuffs.get(key) || 0) + buff.percent);
  });
  groupedBuffs.forEach((percent, key) => {
    const attribute = Number(key.split(':')[0]);
    stats[attribute] = Math.round(stats[attribute] * (1 + percent / 100));
  });

  const blindness = getCombatantEffect(combatant, 'Cegueira');
  if (blindness) stats[7] = Math.max(0, Math.round(stats[7] * 0.75));
  const slow = getCombatantEffect(combatant, 'Lentidão');
  if (slow) stats[6] = Math.max(0, Math.round(stats[6] * 0.75));
  const curse = getCombatantEffect(combatant, 'Maldição');
  if (curse) [2, 3, 4, 5, 6, 7].forEach(index => {
    stats[index] = Math.max(0, Math.round(stats[index] * (1 - 0.1 * curse.stacks)));
  });

  const passive = passiveCombatRules[character.name];
  if (!passive) return stats;
  const increase = index => { stats[index] = Math.round(stats[index] * (1 + passive.amount / 100)); };
  if (passive.type === 'precision') increase(7);
  if (passive.type === 'resistance') { increase(2); increase(3); }
  if (passive.type === 'precision-evasion') { increase(7); increase(6); }
  if (passive.type === 'precision-critical') { increase(7); increase(8); }
  if (passive.type === 'evasion-speed') increase(6);
  if (passive.type === 'low-ally-resistance') {
    const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
    const combatantSide = side;
    if (slots.some(name => name && name !== character.name
      && getCombatantState(name, combatantSide).health <= gameCharacter(name).stats[0] * passive.threshold)) {
      increase(2);
      increase(3);
    }
  }
  if (passive.type === 'adjacent-allies') {
    const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
    const position = combatant.position;
    const adjacentCount = slots.filter((name, index) => {
      if (!name || name === character.name || !isCombatantAlive(name, side)) return false;
      return Math.abs(Math.floor(index / 3) - Math.floor(position / 3))
        + Math.abs(index % 3 - position % 3) === 1;
    }).length;
    const bonus = Math.min(passive.cap, adjacentCount * passive.amount) / 100;
    stats[2] = Math.round(stats[2] * (1 + bonus));
    stats[7] = Math.round(stats[7] * (1 + bonus));
  }
  if (passive.type === 'team-composition') {
    const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
    const roles = new Set(slots.filter(Boolean).map(name => gameCharacter(name).role));
    const bonus = Math.min(12, Math.max(0, roles.size - 1) * passive.amount) / 100;
    stats[4] = Math.round(stats[4] * (1 + bonus));
    stats[5] = Math.round(stats[5] * (1 + bonus));
  }
  if (passive.type === 'lost-health-damage') {
    const missingHealth = 1 - combatant.health / character.stats[0];
    stats[4] = Math.round(stats[4] * (1 + Math.min(passive.amount, missingHealth * passive.amount) / 100));
  }
  if (passive.type === 'alternate-magic' && combatant.passiveState.actionCount % 2 === 1) increase(5);
  if (passive.type === 'familiar-bonus' && combatant.passiveState.familiarTurns > 0) {
    increase(4);
    increase(5);
  }
  if (passive.type === 'wounded-target') {
    const opposingSide = side === 'player' ? 'computer' : 'player';
    const opposingSlots = side === 'player' ? gameState.enemySlots : gameState.playerSlots;
    if (opposingSlots.some(name => name && getCombatantState(name, opposingSide).health
      <= gameCharacter(name).stats[0] * passive.threshold)) {
      stats[4] = Math.round(stats[4] * (1 + passive.amount / 100));
      stats[5] = Math.round(stats[5] * (1 + passive.amount / 100));
    }
  }
  return stats;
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

function isActionAvailable(actor, actionType, side = 'player') {
  const combatant = getCombatantState(actor.name, side);
  if (!combatant || hasCombatantEffect(combatant, 'Atordoamento') || hasCombatantEffect(combatant, 'Congelamento')) return false;
  const ability = getActionAbility(actor, actionType);
  const description = `${ability.name} ${ability.description || ability.desc || ''}`;
  if (actionType.startsWith('skill-') && hasCombatantEffect(combatant, 'Silêncio')
    && /m[aá]gic|magia|elemental|feiti[cç]/i.test(description)) return false;
  if (actionType.startsWith('skill-') && hasCombatantEffect(combatant, 'Enraizamento')
    && /teletransport|portal|desloca/i.test(description)) return false;
  if (actionType.startsWith('skill-') && hasCombatantEffect(combatant, 'Prisão')
    && /teletransport|portal|desloca/i.test(description)) return false;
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
    return `<div class="game-roster-card-wrap" style="--accent:${roleColors[character.role]}">
      <button class="game-roster-card${isSelected ? ' chosen' : ''}" style="--accent:${roleColors[character.role]}" type="button" data-game-action="toggle-team" data-name="${escapeGameText(character.name)}" aria-pressed="${isSelected}">
        <img src="${character.portrait}" alt="" loading="lazy">
        <span><strong>${escapeGameText(character.name)}</strong><small>${escapeGameText(character.role)}</small></span>
      </button>
      <button class="game-character-info" type="button" data-game-action="show-character-info" data-name="${escapeGameText(character.name)}" aria-label="Informações e habilidades de ${escapeGameText(character.name)}" title="Informações e habilidades">i</button>
    </div>`;
  }).join('');
  document.getElementById('toPlacement').disabled = gameState.selected.length !== 5;
}

function openCharacterInfo(name) {
  const character = gameCharacter(name);
  if (!character) return;
  const skills = character.skills.map((skill, index) => `
    <article class="character-info-ability">
      <div><small>HABILIDADE ${index + 1}</small><strong>${escapeGameText(skill.name)}</strong></div>
      <p>${escapeGameText(skill.desc)}</p>
      <span>Alvo: ${escapeGameText(targetModeLabels[skill.targetMode])} · +${skill.energyGain} energia · Recarga: ${skill.cooldownTurns} turnos</span>
    </article>`).join('');
  document.getElementById('characterInfoContent').innerHTML = `
    <header class="character-info-heading" style="--accent:${roleColors[character.role]}">
      <img src="${character.portrait}" alt="Retrato de ${escapeGameText(character.name)}">
      <div><small>${escapeGameText(character.role)}</small><h2 id="characterInfoTitle">${escapeGameText(character.name)}</h2></div>
    </header>
    <section class="character-info-passive">
      <small>PASSIVA</small><strong>${escapeGameText(character.passive.name)}</strong>
      <p>${escapeGameText(character.passive.desc)}</p>
    </section>
    <div class="character-info-abilities">${skills}</div>
    <article class="character-info-ultimate">
      <div><small>SUPREMA · 100 ENERGIA</small><strong>${escapeGameText(character.ultimate.name)}</strong></div>
      <p>${escapeGameText(character.ultimate.desc)}</p>
      <span>Alvo: ${escapeGameText(targetModeLabels[character.ultimate.targetMode])}</span>
    </article>`;
  const modal = document.getElementById('characterInfoModal');
  modal.classList.remove('hidden');
  modal.querySelector('.character-info-close').focus();
}

function closeCharacterInfo() {
  document.getElementById('characterInfoModal').classList.add('hidden');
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
    const targetAllowed = !options.targetNames || options.targetNames.includes(name);
    const targetLineHasLiving = ['row', 'column'].includes(options.targetMode)
      ? slots.some((slotName, slotPosition) => {
        const sameLine = options.targetMode === 'row'
          ? Math.floor(slotPosition / 3) === Math.floor(position / 3)
          : slotPosition % 3 === position % 3;
        const side = options.boardSide === 'enemy' ? 'computer' : options.boardSide;
        return sameLine && slotName && (!options.showResources || isCombatantAlive(slotName, side));
      })
      : true;
    const areaTargetable = options.targetMode === 'area' && Boolean(character) && !defeated && targetAllowed;
    const isSelected = options.targetMode === 'area'
      ? areaTargetable && options.selectedTarget === 'all'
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
        ? areaTargetable && (options.selectedTarget === null || isSelected)
        : ['row', 'column'].includes(options.targetMode) && targetLineHasLiving && (options.selectedTarget === null || isSelected);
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
      areaTargetable ? 'area-target' : '',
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
      ? `${renderResourceBar('Vida', combatant.health, character.stats[0], 'health-resource')}${renderResourceBar('Energia', combatant.energy, MAX_ENERGY, 'energy-resource')}${combatant.shield > 0 ? renderResourceBar('Escudo', combatant.shield, Math.floor(character.stats[0] * combatEffectRules.shieldCapPercent / 100), 'shield-resource') : ''}`
      : '';
    const activeEffects = combatant
      ? [
        ...combatant.statuses.map(effect => ({
          name: effect.name,
          ...effectBadgeMetadata[effect.name]
        })),
        ...combatant.buffs.map(buff => {
          const attribute = buffAttributeMarkers[buff.attribute];
          const modifier = buff.kind === 'debuff' ? '-' : '+';
          return {
            name: `${buff.name.split(':')[0]} (${attribute.label} ${modifier})`,
            marker: `${attribute.marker}${modifier}`,
            className: buff.kind === 'debuff' ? 'effect-debuff' : 'effect-buff'
          };
        }),
        ...combatant.immunities.map(immunity => ({
          name: `Imunidade: ${immunity.name === '*' ? 'todos os efeitos' : immunity.name}`,
          marker: immunity.name === 'Congelamento' ? 'IC' : immunity.name === 'Atordoamento' ? 'IA' : 'IT',
          className: 'effect-immunity'
        })),
        ...(combatant.shield > 0 ? [{ name: 'Escudo', ...effectBadgeMetadata['Escudo'] }] : [])
      ]
      : [];
    const effectMarkup = activeEffects.length
      ? `<span class="battle-cell-effect-badges" aria-hidden="true">${activeEffects.slice(0, 3).map(effect => `<span class="${effect.className}" title="${escapeGameText(effect.name)}">${effect.marker}</span>`).join('')}</span>`
      : '';
    const content = character
      ? `<img src="${character.portrait}" alt=""><span class="battle-cell-position">${position + 1}</span>${effectMarkup}`
      : `<span class="battle-cell-number">${position + 1}</span>`;
    const element = clickable || (options.targetMode && options.targetMode !== 'area' && selectableTarget);
    const resourcePanel = resources ? `<div class="battle-tile-resources">${resources}</div>` : '';
    const effectLabel = activeEffects.length ? `, efeitos: ${activeEffects.map(effect => effect.name).join(', ')}` : '';
    return `<div class="${tileClasses}"><button class="${classes}" type="button" ${element ? '' : 'disabled'} ${action} ${boardSide} ${characterName} ${positionData} aria-label="Posição ${position + 1}${character ? `: ${escapeGameText(character.name)}${hasActed ? ', já agiu nesta rodada' : ''}${effectLabel}` : ', vazia'}">${content}</button>${resourcePanel}</div>`;
  }).join('');
  container.setAttribute('data-team-size', String(teamNames.length));
  container.classList.toggle('choosing-destination', options.allowEmptyTarget === true);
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
  document.getElementById('saveGameTeam').disabled = gameState.playerSlots.filter(Boolean).length !== 5;
  document.getElementById('placementRoster').innerHTML = gameState.selected.map(name => {
    const placed = gameState.playerSlots.includes(name);
    const character = gameCharacter(name);
    return `<div class="placement-chip-wrap">
      <button class="placement-chip${gameState.placementSelection === name ? ' selected' : ''}${placed ? ' placed' : ''}" style="--accent:${roleColors[character.role]}" type="button" data-game-action="pick-placement" data-name="${escapeGameText(name)}" aria-pressed="${gameState.placementSelection === name}">
        <img src="${character.portrait}" alt=""><span>${escapeGameText(name)}</span><small>${placed ? 'Posicionado' : 'Escolher'}</small>
      </button>
      <button class="placement-character-info" type="button" data-game-action="show-character-info" data-name="${escapeGameText(name)}" aria-label="Informações e habilidades de ${escapeGameText(name)}" title="Informações e habilidades">i</button>
    </div>`;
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
  return /caus(?:a|ando|am)?\s+dano|dano em área|(?:executa|realiza|desfere|contra-ataca|ordena).{0,45}(?:ataques?|golpes?|familiares)|sequ[eê]ncia de ataques|ataque extremamente|ataque m[aá]gico|golpe|corte|mordida|investida|proj[eé]til|explos[aã]o|tempestade|destrui[cç][aã]o|atravessa inimigos|contra-ataca/i.test(description);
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
    || /\bregenera(?:r)?\s+(?:a\s+)?(?:própri[oa]\s+)?vida\b/i.test(description)
    || /\brecupera\s+(?:a\s+)?própri[oa]\s+vida\b/i.test(description);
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
  const stats = getEffectiveStats(character, getCombatantSide(character.name));
  return readsAsMagic && readsAsPhysical
    ? ['Físico', 'Mágico']
    : readsAsMagic
      ? ['Mágico']
      : readsAsPhysical
        ? ['Físico']
        : [stats[5] > stats[4] ? 'Mágico' : 'Físico'];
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
  const attackerStats = getEffectiveStats(attacker, getCombatantSide(attacker.name));
  const targetStats = getEffectiveStats(target, getCombatantSide(target.name));
  return Math.max(0, Math.min(100, targetStats[6] - attackerStats[7]));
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
  const attackerStats = getEffectiveStats(attacker, getCombatantSide(attacker.name));
  const targetStats = getEffectiveStats(target, getCombatantSide(target.name));
  const attackerPassive = passiveCombatRules[attacker.name];
  const targetHealth = getCombatantState(target.name, getCombatantSide(target.name)).health;
  const targetMaxHealth = target.stats[0];
  const passiveBonus = attackerPassive?.type === 'weak-point'
    || (attackerPassive?.type === 'wounded-target' && targetHealth <= targetMaxHealth * attackerPassive.threshold)
      ? attackerPassive.amount
      : 0;
  const familiarBonus = attackerPassive?.type === 'familiar-bonus'
    && getCombatantState(attacker.name, getCombatantSide(attacker.name)).passiveState.familiarTurns > 0
      ? attackerPassive.amount
      : 0;
  return damageTypes.reduce((total, type) => {
    const attributeIndex = type === 'Mágico' ? 5 : 4;
    const defenseIndex = type === 'Mágico' ? 3 : 2;
    const baseDamage = rule.base / damageTypes.length;
    const attributeDamage = attackerStats[attributeIndex] * rule.attributePercent / 100;
    const defense = targetStats[defenseIndex];
    const passiveMultiplier = 1 + (passiveBonus + familiarBonus) / 100;
    return total + (baseDamage + attributeDamage) * passiveMultiplier * 100 / (100 + defense);
  }, 0);
}

function applyDamage(attacker, target, actionType, targetSide) {
  const combatantSide = targetSide === 'enemy' ? 'computer' : targetSide;
  const targetCombatant = getCombatantState(target.name, combatantSide);
  if (!targetCombatant || targetCombatant.health <= 0) return null;
  if (hasCombatantEffect(targetCombatant, 'Invulnerabilidade')) {
    return { name: target.name, damage: 0, invulnerable: true, health: targetCombatant.health, maxHealth: target.stats[0] };
  }

  const evasionChance = calculateEvasionChance(attacker, target);
  if (Math.random() * 100 < evasionChance) {
    gameState.pendingHitFeedback.push({ name: target.name, side: targetSide, type: 'miss' });
    return { name: target.name, evaded: true, evasionChance };
  }

  const damageAfterDefense = calculateDamageAfterDefense(attacker, target, actionType);
  const attackerStats = getEffectiveStats(attacker, getCombatantSide(attacker.name));
  const criticalChance = Math.max(0, Math.min(100, attackerStats[8]));
  const critical = Math.random() * 100 < criticalChance;
  const criticalMultiplier = critical ? 1 + Math.max(0, attackerStats[9]) / 100 : 1;
  const healthBefore = targetCombatant.health;
  const totalDamage = Math.min(healthBefore + targetCombatant.shield, Math.max(1, Math.round(damageAfterDefense * criticalMultiplier)));
  const shieldDamage = Math.min(targetCombatant.shield, totalDamage);
  targetCombatant.shield -= shieldDamage;
  const damage = Math.min(healthBefore, totalDamage - shieldDamage);
  targetCombatant.health -= damage;
  if (damage > 0) gameState.pendingHitFeedback.push({ name: target.name, side: targetSide, type: 'damage', amount: damage, critical });
  let counterReflected = 0;
  const counter = getCombatantEffect(targetCombatant, 'Contra-ataque');
  if (counter && totalDamage > 0) {
    const attackerSide = getCombatantSide(attacker.name);
    const attackerCombatant = getCombatantState(attacker.name, attackerSide);
    const reflected = Math.min(attackerCombatant.health, Math.max(1, Math.round(totalDamage * 0.25)));
    const reflectedShieldDamage = Math.min(attackerCombatant.shield, reflected);
    attackerCombatant.shield -= reflectedShieldDamage;
    counterReflected = Math.min(attackerCombatant.health, reflected - reflectedShieldDamage);
    attackerCombatant.health -= counterReflected;
    if (counterReflected > 0) {
      gameState.pendingHitFeedback.push({
        name: attacker.name,
        side: attackerSide === 'computer' ? 'enemy' : attackerSide,
        type: 'damage',
        amount: counterReflected
      });
    }
    if (Math.random() < 0.5) addCombatStatus({ name: attacker.name, side: attackerSide }, 'Atordoamento', target.name);
    targetCombatant.statuses = targetCombatant.statuses.filter(effect => effect.name !== 'Contra-ataque');
  }

  return {
    name: target.name,
    damage,
    shieldDamage,
    counterReflected,
    critical,
    health: targetCombatant.health,
    maxHealth: target.stats[0]
  };
}

function resolveActionDamage(actor, actionType, targetMode, selectedTarget, targetSide) {
  const slots = targetSide === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const targets = getActionTargetNames(slots, targetSide, targetMode, selectedTarget);
  const ability = getActionAbility(actor, actionType);
  const description = `${ability.name} ${ability.description || ability.desc || ''}`;
  const hitCount = /dois ataques|dois golpes/i.test(description) ? 2
    : /sequ[eê]ncia de ataques|sequ[eê]ncia de golpes|v[aá]rios golpes/i.test(description) ? 3 : 1;
  return targets.flatMap(name => Array.from({ length: hitCount }, () =>
    applyDamage(actor, gameCharacter(name), actionType, targetSide)).filter(Boolean));
}

function applyHealing(healer, target, actionType, targetSide = 'player') {
  const combatantSide = targetSide === 'enemy' ? 'computer' : targetSide;
  const targetCombatant = getCombatantState(target.name, combatantSide);
  if (!targetCombatant || targetCombatant.health <= 0) return null;

  const rule = abilityDamageRules[actionType === 'ultimate' ? 'ultimate' : 'skill'];
  const healerStats = getEffectiveStats(healer, getCombatantSide(healer.name));
  let baseHealing = rule.base + healerStats[5] * rule.attributePercent / 100;
  const passive = passiveCombatRules[healer.name];
  if (passive?.type === 'healing') baseHealing *= 1 + passive.amount / 100;
  if (passive?.type === 'low-health-healing'
    && getCombatantState(healer.name, getCombatantSide(healer.name)).health <= healer.stats[0] * passive.threshold) {
    baseHealing *= 1 + passive.amount / 100;
  }
  if (hasCombatantEffect(targetCombatant, 'Maldição')) {
    baseHealing *= 1 - 0.1 * getCombatantEffect(targetCombatant, 'Maldição').stacks;
  }
  const maxHealth = target.stats[0];
  const healthBefore = targetCombatant.health;
  const healed = Math.max(0, Math.min(maxHealth - healthBefore, Math.max(1, Math.round(baseHealing))));
  targetCombatant.health += healed;
  if (healed > 0) gameState.pendingHitFeedback.push({ name: target.name, side: targetSide, type: 'heal', amount: healed });

  return { name: target.name, healed, health: targetCombatant.health, maxHealth };
}

function resolveActionHealing(healer, actionType, targetMode, selectedTarget, targetSide = 'player') {
  const slots = targetSide === 'enemy' ? gameState.enemySlots : gameState.playerSlots;
  const targets = getActionTargetNames(slots, targetSide, targetMode, selectedTarget);
  return targets
    .map(name => applyHealing(healer, gameCharacter(name), actionType, targetSide))
    .filter(Boolean);
}

function getActionTargetSide(actor, actionType, actorSide = 'player') {
  const ability = getActionAbility(actor, actionType);
  const description = `${ability.name} ${ability.description || ability.desc || ''}`;
  if (/imun(?:idade|e)|contra-ataque/i.test(description)) return actorSide === 'player' ? 'player' : 'enemy';
  if (isDamageAction(actor, actionType)
    || /inimig|alvo|prende|congel|atordoa|sangr|queim|cega|venen|lentid|sil[eê]ncio|maldi[cç][aã]o|enraiz|drena|desloca|reduz.{0,30}(?:inim|alvo)/i.test(description)) {
    return actorSide === 'player' ? 'enemy' : 'player';
  }
  return actorSide === 'player' ? 'player' : 'enemy';
}

function applyActionEffects(actor, actionType, targetName, targetSide, actorSide, destinationPosition) {
  const ability = getActionAbility(actor, actionType);
  const description = `${ability.name} ${ability.description || ability.desc || ''}`;
  const normalized = description.toLocaleLowerCase('pt-BR');
  const target = gameCharacter(targetName);
  const combatantSide = targetSide === 'enemy' ? 'computer' : targetSide;
  const combatant = getCombatantState(targetName, combatantSide);
  if (!target || !combatant || !isCombatantAlive(targetName, combatantSide)) return [];
  const applied = [];
  const immunityClause = description.match(/imun(?:idade|e)\s+(?:a|contra)\s+([^.;]+)/i);
  const immuneClauseText = immunityClause ? immunityClause[1].toLocaleLowerCase('pt-BR') : '';
  const statusRules = [
    ['Queimadura', /queimad/],
    ['Veneno', /venen/],
    ['Sangramento', /sangr/],
    ['Congelamento', /congel/],
    ['Atordoamento', /atordoa|atordoamento/],
    ['Prisão', /pris[aã]o|prende|aprision/],
    ['Cegueira', /cegueir|cega/],
    ['Lentidão', /lentid/],
    ['Silêncio', /sil[eê]ncio/],
    ['Maldição', /maldi[cç][aã]o/],
    ['Enraizamento', /enraiz/],
    ['Provocação', /provoca[cç][aã]o|obriga.{0,35}priorizar/]
  ];
  statusRules.forEach(([name, pattern]) => {
    if (pattern.test(normalized) && !immuneClauseText.includes(name.toLocaleLowerCase('pt-BR'))
      && !(name === 'Atordoamento' && /contra-ataque/i.test(description))
      && addCombatStatus({ name: targetName, side: combatantSide }, name, actor.name)) {
      applied.push(name);
    }
  });

  if (/purifica|remove efeitos negativos/i.test(description)) {
    const removable = new Set(['Queimadura', 'Veneno', 'Congelamento', 'Cegueira', 'Prisão', 'Atordoamento', 'Lentidão', 'Sangramento', 'Silêncio', 'Maldição', 'Enraizamento', 'Provocação']);
    const previousCount = combatant.statuses.length;
    combatant.statuses = combatant.statuses.filter(effect => !removable.has(effect.name));
    if (combatant.statuses.length < previousCount) applied.push('Purificação');
  }
  if (/dissipa|remove efeitos positivos/i.test(description)) {
    const hadBuffs = combatant.buffs.length > 0 || combatant.immunities.length > 0 || combatant.shield > 0
      || combatant.statuses.some(effect => ['Regeneração', 'Invulnerabilidade', 'Ganho de Energia', 'Contra-ataque'].includes(effect.name));
    combatant.buffs = [];
    combatant.immunities = [];
    combatant.shield = 0;
    combatant.statuses = combatant.statuses.filter(effect =>
      !['Regeneração', 'Invulnerabilidade', 'Ganho de Energia', 'Contra-ataque'].includes(effect.name));
    if (hadBuffs) applied.push('Dissipação');
  }

  const debuff = /reduz|diminui|enfraquece|suprime/i.test(description);
  const incomingDamageReduction = /reduz.{0,35}dano recebido/i.test(description);
  const attributePatterns = [
    [4, /for[cç]a|dano f[ií]sico/],
    [5, /poder m[aá]gico|dano m[aá]gico/],
    [2, /defesa/],
    [3, /resist[eê]ncia m[aá]gica/],
    [6, /velocidade|evas[aã]o/],
    [7, /precis[aã]o/],
    [8, /acerto cr[ií]tico|chance de cr[ií]tico/],
    [9, /poder cr[ií]tico/]
  ];
  if (/\baumenta|\bfortalece|\bconcede|\beleva|\bfortifica|\bmelhora/i.test(description) || debuff) {
    attributePatterns.forEach(([attribute, pattern]) => {
      if (!pattern.test(normalized)) return;
      const buffName = `${ability.name}:${attribute}`;
      if (debuff && passiveCombatRules[targetName]?.type !== 'attribute-immunity') {
        addCombatBuff({ name: targetName, side: combatantSide }, buffName, attribute, combatEffectRules.debuffPercent, true, actorSide);
        applied.push('Redução de atributos');
      } else if (!debuff) {
        addCombatBuff({ name: targetName, side: combatantSide }, buffName, attribute, combatEffectRules.buffPercent, false, actorSide);
        applied.push('Aprimoramento');
      }
    });
    if (/dano|ataque/i.test(normalized) && !incomingDamageReduction
      && !attributePatterns.some(([, pattern]) => pattern.test(normalized))) {
      addCombatBuff({ name: targetName, side: combatantSide }, `${ability.name}:ataque-físico`, 4, combatEffectRules.buffPercent, debuff, actorSide);
      addCombatBuff({ name: targetName, side: combatantSide }, `${ability.name}:ataque-mágico`, 5, combatEffectRules.buffPercent, debuff, actorSide);
      applied.push(debuff ? 'Redução de atributos' : 'Aprimoramento');
    }
  }

  if (incomingDamageReduction && passiveCombatRules[targetName]?.type !== 'attribute-immunity') {
    addCombatBuff({ name: targetName, side: combatantSide }, `${ability.name}:defesa`, 2, combatEffectRules.buffPercent, false, actorSide);
    addCombatBuff({ name: targetName, side: combatantSide }, `${ability.name}:resistência`, 3, combatEffectRules.buffPercent, false, actorSide);
    applied.push('Redução de dano recebido');
  }

  if (/escudo|barreira|prote[cç][aã]o|reduz.{0,30} dano recebido/i.test(description)) {
    const cap = Math.floor(target.stats[0] * combatEffectRules.shieldCapPercent / 100);
    const shieldAmount = Math.min(cap, Math.max(1, Math.round(target.stats[0] * (actionType === 'ultimate' ? 0.3 : 0.2))));
    combatant.shield = Math.min(cap, Math.max(combatant.shield, shieldAmount));
    combatant.shieldDuration = combatEffectRules.buffDuration;
    combatant.shieldAppliedRound = gameState.round;
    combatant.shieldAppliedBySide = actorSide;
    applied.push('Escudo');
  }
  const immunityMatch = description.match(/imun(?:idade|e) (?:a|contra) ([^.!,;]+)/i);
  if (immunityMatch) {
    const effectName = immunityMatch[1].trim().toLocaleLowerCase('pt-BR');
    const immuneEffect = effectName.includes('atordo') ? 'Atordoamento'
      : effectName.includes('congel') ? 'Congelamento'
        : effectName.includes('efeito') ? '*' : null;
    if (immuneEffect) {
      const existing = combatant.immunities.find(immunity => immunity.name === immuneEffect);
      if (existing) {
        existing.duration = combatEffectRules.buffDuration;
        existing.appliedRound = gameState.round;
        existing.appliedBySide = actorSide;
      } else {
        combatant.immunities.push({
          name: immuneEffect,
          duration: combatEffectRules.buffDuration,
          appliedRound: gameState.round,
          appliedBySide: actorSide
        });
      }
      applied.push('Imunidade');
    }
  }
  if (/invulner[aá]vel|invulnerabilidade/i.test(description)) {
    const existing = combatant.statuses.find(effect => effect.name === 'Invulnerabilidade');
    if (existing) {
      existing.duration = 1;
      existing.appliedRound = gameState.round;
      existing.appliedBySide = actorSide;
    } else {
      combatant.statuses.push({
        name: 'Invulnerabilidade',
        duration: 1,
        stacks: 1,
        sourceName: actor.name,
        appliedRound: gameState.round,
        appliedBySide: actorSide
      });
    }
    applied.push('Invulnerabilidade');
  }
  if (/regenera[cç][aã]o|regenera vida/i.test(description)) {
    const existing = combatant.statuses.find(effect => effect.name === 'Regeneração');
    if (existing) {
      existing.duration = combatEffectRules.buffDuration;
      existing.appliedRound = gameState.round;
      existing.appliedBySide = actorSide;
    } else {
      combatant.statuses.push({
        name: 'Regeneração',
        duration: combatEffectRules.buffDuration,
        stacks: 1,
        sourceName: actor.name,
        appliedRound: gameState.round,
        appliedBySide: actorSide
      });
    }
    applied.push('Regeneração');
  }
  if (/ganho de energia|energia recebida/i.test(description)) {
    const existing = combatant.statuses.find(effect => effect.name === 'Ganho de Energia');
    if (existing) {
      existing.duration = combatEffectRules.buffDuration;
      existing.appliedRound = gameState.round;
      existing.appliedBySide = actorSide;
    } else {
      combatant.statuses.push({
        name: 'Ganho de Energia',
        duration: combatEffectRules.buffDuration,
        stacks: 1,
        sourceName: actor.name,
        appliedRound: gameState.round,
        appliedBySide: actorSide
      });
    }
    applied.push('Ganho de Energia');
  }
  if (/f[uú]ria/i.test(`${ability.name} ${description}`) && !debuff) {
    addCombatBuff({ name: targetName, side: combatantSide }, `${ability.name}:defesa`, 2, combatEffectRules.debuffPercent, true, actorSide);
    applied.push('Defesa reduzida');
  }
  if (/invoca|familiar/i.test(description) && actor.name === 'Perugius Dola') {
    const actorCombatant = getCombatantState(actor.name, actorSide);
    actorCombatant.passiveState.familiarTurns = combatEffectRules.buffDuration;
    applied.push('Familiares invocados');
  }
  if (/drena|absorve.{0,20}energia/i.test(description)) {
    const actorCombatant = getCombatantState(actor.name, actorSide);
    const drained = Math.min(20, combatant.energy);
    combatant.energy -= drained;
    actorCombatant.energy = Math.min(MAX_ENERGY, actorCombatant.energy + drained);
    if (drained) applied.push(`Energia drenada: ${drained}`);
  }
  if (/reduz.{0,25}recarga/i.test(description)) {
    const actorCombatant = getCombatantState(targetName, combatantSide);
    actorCombatant.cooldowns = actorCombatant.cooldowns.map(turns => Math.max(0, turns - 1));
    applied.push('Recarga reduzida');
  }
  if (/revela atributos|identifica.{0,20}resist[eê]ncias/i.test(description)) {
    const stats = getEffectiveStats(target, combatantSide);
    applied.push(`Atributos revelados: Defesa ${stats[2]}, Resistência Mágica ${stats[3]}`);
  }
  if (/teletransport|portal|desloca.{0,20}inim|transporta.{0,20}aliad/i.test(description)) {
    const moved = actorSide === 'computer' || getActionTargetMode(actor, actionType) === 'area' || Number.isInteger(destinationPosition)
      ? moveCombatant(targetName, combatantSide, ability.name, destinationPosition)
      : false;
    if (moved) applied.push('Deslocamento');
  }
  if (/contra-ataque|devolve dano/i.test(description)) {
    const existing = combatant.statuses.find(effect => effect.name === 'Contra-ataque');
    if (existing) {
      existing.duration = 1;
      existing.appliedRound = gameState.round;
      existing.appliedBySide = actorSide;
    }
    else combatant.statuses.push({
      name: 'Contra-ataque',
      duration: 1,
      stacks: 1,
      sourceName: actor.name,
      appliedRound: gameState.round,
      appliedBySide: actorSide
    });
    applied.push('Contra-ataque');
  }
  return applied;
}

function moveCombatant(name, side, abilityName, requestedPosition) {
  const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const combatant = getCombatantState(name, side);
  if (!combatant || hasCombatantEffect(combatant, 'Enraizamento') || hasCombatantEffect(combatant, 'Prisão')) return false;
  const currentPosition = slots.indexOf(name);
  if (currentPosition < 0) return false;
  if (/portal de retorno/i.test(abilityName) && !Number.isInteger(combatant.previousPosition)) return false;
  const emptyPositions = slots.map((slot, index) => slot ? -1 : index).filter(index => index >= 0);
  let destination = Number.isInteger(requestedPosition) ? requestedPosition
    : abilityName === 'Portal de Retorno'
      && Number.isInteger(combatant.previousPosition)
        ? combatant.previousPosition
        : emptyPositions[emptyPositions.length - 1];
  if (!Number.isInteger(destination) || destination < 0 || destination >= slots.length || destination === currentPosition) return false;
  if (/portal de retorno/i.test(abilityName) && Number.isInteger(combatant.previousPosition)
    && destination !== combatant.previousPosition) return false;
  const occupant = slots[destination];
  const otherCombatant = occupant && getCombatantState(occupant, side);
  combatant.previousPosition = currentPosition;
  slots[destination] = name;
  slots[currentPosition] = occupant || null;
  combatant.position = destination;
  if (otherCombatant) {
    otherCombatant.previousPosition = destination;
    otherCombatant.position = currentPosition;
  }
  return true;
}

function prepareTeamTurn(side) {
  advanceCooldowns(side);
  const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const combatantSide = side === 'enemy' ? 'computer' : side;
  slots.forEach(name => {
    if (!name || !isCombatantAlive(name, combatantSide)) return;
    const character = gameCharacter(name);
    const combatant = getCombatantState(name, combatantSide);
    const passive = passiveCombatRules[name];
    let healing = passive?.type === 'regeneration'
      ? Math.round(character.stats[0] * passive.amount / 100)
      : 0;
    if (hasCombatantEffect(combatant, 'Regeneração')) {
      healing += Math.round(character.stats[0] * combatEffectRules.regenerationPercent / 100);
    }
    if (healing > 0) {
      const appliedHealing = Math.min(healing, character.stats[0] - combatant.health);
      combatant.health += appliedHealing;
      if (appliedHealing > 0) {
        gameState.pendingHitFeedback.push({ name, side: side === 'computer' ? 'enemy' : side, type: 'heal', amount: appliedHealing });
        addLog(`${name} regenerou ${appliedHealing} de vida.`);
      }
    }
    ['Queimadura', 'Veneno', 'Sangramento'].forEach(effectName => {
      const effect = getCombatantEffect(combatant, effectName);
      if (!effect || combatant.health <= 0) return;
      const damage = Math.min(combatant.health + combatant.shield,
        Math.max(1, Math.round(character.stats[0] * combatEffectRules.damageOverTimePercent / 100 * effect.stacks)));
      const shieldDamage = Math.min(combatant.shield, damage);
      combatant.shield -= shieldDamage;
      const healthDamage = Math.min(combatant.health, damage - shieldDamage);
      combatant.health -= healthDamage;
      if (healthDamage > 0) {
        gameState.pendingHitFeedback.push({ name, side: side === 'computer' ? 'enemy' : side, type: 'damage', amount: healthDamage });
      }
      addLog(`${name} sofreu ${healthDamage} de dano de ${effectName.toLocaleLowerCase('pt-BR')}${shieldDamage ? ` (${shieldDamage} absorvido pelo escudo)` : ''}${effect.stacks > 1 ? ` (${effect.stacks} acúmulos)` : ''}.`);
    });
    if (combatant.passiveState.familiarTurns > 0) combatant.passiveState.familiarTurns -= 1;
  });
  if (!hasLivingCombatants(side === 'player' ? 'player' : 'enemy')) {
    finishBattle(side === 'player' ? 'computer' : 'player');
    return false;
  }
  if (side === 'player') {
    gameState.playerSlots.forEach(name => {
      if (!name || !isCombatantAlive(name, 'player')) return;
      const combatant = getCombatantState(name, 'player');
      if (hasCombatantEffect(combatant, 'Atordoamento') || hasCombatantEffect(combatant, 'Congelamento')) {
        gameState.selectedActors.push(name);
        addLog(`${name} não pode agir devido a ${hasCombatantEffect(combatant, 'Atordoamento') ? 'atordoamento' : 'congelamento'}.`);
      }
    });
    const livingPlayerCount = gameState.playerSlots.filter(name => name && isCombatantAlive(name, 'player')).length;
    if (gameState.selectedActors.length >= Math.min(3, livingPlayerCount)) {
      window.setTimeout(() => {
        if (gameState.stage === 'battle' && gameState.activeSide === 'player' && gameState.phase === 'select') endActiveTurn();
      }, 0);
    }
  }
  return true;
}

function expireTeamEffects(side) {
  const combatantSide = side === 'enemy' ? 'computer' : side;
  Object.entries(gameState.combatants[combatantSide]).forEach(([name, combatant]) => {
    const shouldExpire = effect => !(effect.appliedRound === gameState.round && effect.appliedBySide === side);
    combatant.statuses = combatant.statuses.filter(effect => {
      if (!shouldExpire(effect)) return true;
      effect.duration -= 1;
      return effect.duration > 0;
    });
    combatant.buffs = combatant.buffs.filter(buff => {
      if (!shouldExpire(buff)) return true;
      buff.duration -= 1;
      return buff.duration > 0;
    });
    combatant.immunities = combatant.immunities.filter(immunity => {
      if (!shouldExpire(immunity)) return true;
      immunity.duration -= 1;
      return immunity.duration > 0;
    });
    if (combatant.shield > 0 && shouldExpire({
      appliedRound: combatant.shieldAppliedRound,
      appliedBySide: combatant.shieldAppliedBySide
    })) {
      combatant.shieldDuration -= 1;
      if (combatant.shieldDuration <= 0) combatant.shield = 0;
    }
    if (!isCombatantAlive(name, combatantSide)) {
      combatant.statuses = [];
      combatant.buffs = [];
      combatant.immunities = [];
      combatant.shield = 0;
    }
  });
}

function formatDamageOutcome(outcome) {
  const counterLabel = outcome.counterReflected > 0 ? ` Contra-ataque devolveu ${outcome.counterReflected} de dano.` : '';
  if (outcome.invulnerable) return `${outcome.name} está invulnerável e não recebeu dano.`;
  if (outcome.evaded) return `${outcome.name} desviou (${outcome.evasionChance}% de evasão).`;
  if (outcome.shieldDamage && !outcome.damage) return `${outcome.name} absorveu ${outcome.shieldDamage} de dano com o escudo.${counterLabel}`;
  if (outcome.shieldDamage) return `${outcome.name} absorveu ${outcome.shieldDamage} com o escudo e recebeu ${outcome.damage} de dano.${counterLabel}`;
  return `${outcome.name} recebeu ${outcome.damage} de dano${outcome.critical ? ' crítico' : ''} e ficou com ${outcome.health}/${outcome.maxHealth} de vida.${counterLabel}`;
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

function isSelfTargetAction(actor, actionType) {
  const ability = getActionAbility(actor, actionType);
  const description = `${ability.name} ${ability.description || ability.desc}`;
  if (isDamageAction(actor, actionType) || isHealingAction(actor, actionType)) return false;
  return !/aliad|equipe|time|inimig|alvo/i.test(description);
}

function isDisplacementAction(actor, actionType) {
  const ability = getActionAbility(actor, actionType);
  return /teletransport|portal|desloca.{0,20}inim/i.test(`${ability.name} ${ability.description || ability.desc}`);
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
    { value: 'basic', key: 'A', name: 'Ataque básico', description: 'Ataque básico.' },
    ...character.skills.map((skill, index) => ({
      value: `skill-${index}`,
      key: ['Q', 'W', 'E'][index],
      name: skill.name,
      description: skill.desc
    })),
    {
      value: 'ultimate',
      key: 'R',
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
        : `+${character.skills[skillIndex].energyGain}`
      : action.value === 'ultimate'
        ? `-${MAX_ENERGY}`
        : action.value === 'basic'
          ? `+${BASIC_ATTACK_ENERGY}`
          : '';
    const isEnergyIndicator = skillIndex >= 0 && combatant.cooldowns[skillIndex] === 0
      || action.value === 'basic'
      || action.value === 'ultimate';
    return `<button class="ability-button${action.value === 'ultimate' ? ' ultimate-button' : ''}${selectedAction === action.value ? ' selected' : ''}" type="button" data-game-action="select-action" data-action-type="${action.value}" aria-label="${escapeGameText(action.key + ': ' + action.name)}" aria-describedby="ability-tooltip-${index}" aria-pressed="${selectedAction === action.value}" ${available ? '' : 'disabled'}>
      <span class="ability-key">${action.key}</span><span class="ability-name">${escapeGameText(action.name)}</span>${status ? `<small class="ability-status${isEnergyIndicator ? ' energy-indicator' : ''}">${status}</small>` : ''}${getAbilityTooltip(character, action, index)}
    </button>`;
  }).join('');
}

function renderBattleBoards() {
  const canChooseActor = gameState.activeSide === 'player' && ['select', 'resolve'].includes(gameState.phase);
  const isChoosingTarget = gameState.activeSide === 'player' && gameState.phase === 'resolve';
  const isChoosingDestination = isChoosingTarget && Boolean(gameState.pendingMovement);
  const actor = isChoosingTarget ? gameCharacter(gameState.currentActor) : null;
  const targetSide = actor ? getActionTargetSide(actor, gameState.currentAction) : 'enemy';
  const targetIntent = actor
    ? isHealingAction(actor, gameState.currentAction) ? 'heal'
      : isDamageAction(actor, gameState.currentAction) ? 'damage' : 'support'
    : null;
  const targetNames = actor && (isSelfHealingAction(actor, gameState.currentAction)
    || isSelfTargetAction(actor, gameState.currentAction)) ? [actor.name] : null;
  renderBoard('playerBattleBoard', gameState.selected, gameState.playerSlots, {
    clickAction: isChoosingDestination
      ? gameState.pendingMovement.side === 'player' ? 'select-destination' : null
      : isChoosingTarget && targetSide === 'player' ? 'select-target'
        : canChooseActor ? 'select-actor' : null,
    allowOccupied: true,
    selectedActor: gameState.currentActor,
    computerTarget: gameState.computerTarget,
    actedActors: gameState.selectedActors,
    targetMode: isChoosingTarget && !isChoosingDestination && targetSide === 'player' ? gameState.targetMode : null,
    selectedTarget: isChoosingTarget && !isChoosingDestination && targetSide === 'player' ? gameState.selectedTarget : null,
    targetIntent: isChoosingTarget && !isChoosingDestination && targetSide === 'player' ? targetIntent : null,
    targetNames: isChoosingTarget && !isChoosingDestination && targetSide === 'player' ? targetNames : null,
    allowEmptyTarget: isChoosingDestination && gameState.pendingMovement.side === 'player',
    showResources: true,
    boardSide: 'player'
  });
  renderBoard('enemyBattleBoard', gameState.enemyTeam, gameState.enemySlots, {
    clickAction: isChoosingDestination
      ? gameState.pendingMovement.side === 'enemy' ? 'select-destination' : null
      : isChoosingTarget && targetSide === 'enemy' ? 'select-target' : null,
    allowOccupied: true,
    computerActor: gameState.computerActor,
    computerTarget: gameState.computerTarget,
    targetMode: isChoosingTarget && !isChoosingDestination && targetSide === 'enemy' ? gameState.targetMode : null,
    selectedTarget: isChoosingTarget && !isChoosingDestination && targetSide === 'enemy' ? gameState.selectedTarget : null,
    targetIntent: isChoosingTarget && !isChoosingDestination && targetSide === 'enemy' ? targetIntent : null,
    allowEmptyTarget: isChoosingDestination && gameState.pendingMovement.side === 'enemy',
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
  if (gameState.pendingMovement) {
    picker.innerHTML = '<p class="game-muted">Escolha a posição de destino no tabuleiro. Uma posição ocupada será trocada.</p>';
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

function getEnergyGainAmount(name, side, amount) {
  const combatant = getCombatantState(name, side);
  return Math.round(amount * (hasCombatantEffect(combatant, 'Ganho de Energia') ? 1.1 : 1));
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
  gameState.pendingMovement = null;
  gameState.targetMode = getActionTargetMode(actor, actionType);
  gameState.selectedTarget = null;
  renderBattle();
}

function executeCurrentAction(destinationPosition) {
  if (gameState.pendingMovement && Number.isInteger(destinationPosition)) {
    gameState.selectedTarget = gameState.pendingMovement.sourcePosition;
  }
  if (gameState.selectedTarget === null || !gameState.currentActor) return;
  const actor = gameCharacter(gameState.currentActor);
  if (!actor) return;
  const actionType = gameState.currentAction;
  if (!isActionAvailable(actor, actionType)) return;
  const targetMode = getActionTargetMode(actor, actionType);
  const targetSide = getActionTargetSide(actor, actionType);
  if (isDisplacementAction(actor, actionType) && targetMode === 'single' && !Number.isInteger(destinationPosition)) {
    const targetSlots = targetSide === 'enemy' ? gameState.enemySlots : gameState.playerSlots;
    const targetName = targetSlots[gameState.selectedTarget];
    if (!targetName) return;
    const targetCombatant = getCombatantState(targetName, targetSide === 'enemy' ? 'computer' : 'player');
    if (/portal de retorno/i.test(getActionAbility(actor, actionType).name)
      && !Number.isInteger(targetCombatant.previousPosition)) {
      addLog(`${targetName} ainda não possui uma posição anterior para retornar.`);
      gameState.selectedTarget = null;
      renderBattle();
      return;
    }
    gameState.pendingMovement = { targetName, side: targetSide, sourcePosition: gameState.selectedTarget };
    gameState.selectedTarget = null;
    renderBattle();
    return;
  }
  if (gameState.pendingMovement && Number.isInteger(destinationPosition)) {
    const pending = gameState.pendingMovement;
    const slots = pending.side === 'enemy' ? gameState.enemySlots : gameState.playerSlots;
    const targetCombatant = getCombatantState(pending.targetName, pending.side === 'enemy' ? 'computer' : 'player');
    const currentPosition = slots.indexOf(pending.targetName);
    if (destinationPosition === currentPosition || !targetCombatant
      || hasCombatantEffect(targetCombatant, 'Enraizamento') || hasCombatantEffect(targetCombatant, 'Prisão')
      || (/portal de retorno/i.test(getActionAbility(actor, actionType).name)
        && Number.isInteger(targetCombatant.previousPosition)
        && destinationPosition !== targetCombatant.previousPosition)) return;
    gameState.selectedTarget = pending.sourcePosition;
    gameState.pendingMovement = null;
  }
  const targetLabel = getSelectedTargetLabel(targetMode, gameState.selectedTarget, targetSide);
  const combatant = getCombatantState(actor.name, 'player');
  playGameActionSound(actor, actionType);
  const healingOutcomes = isHealingAction(actor, actionType)
    ? resolveActionHealing(actor, actionType, targetMode, gameState.selectedTarget, targetSide)
    : [];
  const damageOutcomes = isDamageAction(actor, actionType)
    ? resolveActionDamage(actor, actionType, targetMode, gameState.selectedTarget, targetSide)
    : [];
  const targetSlots = targetSide === 'enemy' ? gameState.enemySlots : gameState.playerSlots;
  const selectedTargets = getActionTargetNames(targetSlots, targetSide, targetMode, gameState.selectedTarget);
  const effectTargets = isDamageAction(actor, actionType)
    ? damageOutcomes.filter(outcome => !outcome.evaded && !outcome.invulnerable).map(outcome => outcome.name)
    : selectedTargets;
  const appliedEffects = [...new Set(effectTargets.flatMap(name =>
    applyActionEffects(actor, actionType, name, targetSide, 'player', destinationPosition)))];
  combatant.passiveState.actionCount += 1;
  let resourceLog = '';
  if (actionType === 'ultimate') {
    const consumedEnergy = combatant.energy;
    combatant.energy = 0;
    resourceLog = ` Consome toda a energia (${consumedEnergy}).`;
  } else if (actionType === 'basic') {
    const gainedEnergy = Math.min(getEnergyGainAmount(actor.name, 'player', BASIC_ATTACK_ENERGY), MAX_ENERGY - combatant.energy);
    combatant.energy += gainedEnergy;
    resourceLog = ` +${gainedEnergy} energia (${combatant.energy}/${MAX_ENERGY}).`;
  } else if (actionType.startsWith('skill-')) {
    const skillIndex = Number(actionType.slice(-1));
    const skill = actor.skills[skillIndex];
    const gainedEnergy = Math.min(getEnergyGainAmount(actor.name, 'player', skill.energyGain), MAX_ENERGY - combatant.energy);
    combatant.energy += gainedEnergy;
    combatant.cooldowns[skillIndex] = skill.cooldownTurns;
    resourceLog = ` +${gainedEnergy} energia (${combatant.energy}/${MAX_ENERGY}); recarga de ${skill.cooldownTurns} turnos.`;
  }
  const outcomeLog = healingOutcomes.length
    ? ` ${healingOutcomes.map(formatHealingOutcome).join(' ')}`
    : damageOutcomes.length
      ? ` ${damageOutcomes.map(formatDamageOutcome).join(' ')}`
      : appliedEffects.length
        ? ` Efeitos aplicados: ${[...new Set(appliedEffects)].join(', ')}.`
        : ' Nenhum efeito aplicado.';
  addLog(`${actor.name}: ${getActionLabel(actor, actionType)} → ${targetLabel}.${resourceLog}${outcomeLog}`);
  gameState.selectedActors.push(gameState.currentActor);
  gameState.currentActor = null;
  gameState.currentAction = 'basic';
  gameState.selectedTarget = null;
  gameState.pendingMovement = null;
  if (!hasLivingCombatants('enemy')) {
    finishBattle('player');
    return;
  }
  if (!hasLivingCombatants('player')) {
    finishBattle('computer');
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
  gameState.computerAction = null;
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
  gameState.pendingMovement = null;
  gameState.computerActor = null;
  gameState.computerTarget = null;
  gameState.computerAction = null;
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
    player: Object.fromEntries(gameState.selected.map(name => [name, createCombatantState(name, gameState.playerSlots.indexOf(name))])),
    computer: Object.fromEntries(gameState.enemyTeam.map(name => [name, createCombatantState(name, gameState.enemySlots.indexOf(name))]))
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
  gameState.computerAction = null;
  gameState.computerActionStep = null;
  gameState.computerTurnToken += 1;
  gameState.currentAction = 'basic';
  gameState.selectedTarget = null;
  gameState.pendingMovement = null;
  addLog('A batalha começou. Você age primeiro na rodada 1.');
  showRoundIntro(() => {
    if (!prepareTeamTurn('player')) return;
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
  const targetSide = actor ? getActionTargetSide(actor, gameState.currentAction) : 'enemy';
  const board = document.getElementById(`${targetSide === 'enemy' ? 'enemy' : 'player'}BattleBoard`);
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

function chooseComputerAction(actor) {
  const combatant = getCombatantState(actor.name, 'computer');
  const candidates = [
    ...(combatant.energy >= MAX_ENERGY ? ['ultimate'] : []),
    ...actor.skills.map((skill, index) => `skill-${index}`),
    'basic'
  ].filter(actionType => isActionAvailable(actor, actionType, 'computer')
    && (!/portal de retorno/i.test(getActionAbility(actor, actionType).name)
      || gameState.enemySlots.some(name => name && Number.isInteger(getCombatantState(name, 'computer').previousPosition))));
  const healing = candidates.find(actionType => {
    if (!isHealingAction(actor, actionType)) return false;
    const side = getActionTargetSide(actor, actionType, 'computer');
    const slots = side === 'player' ? gameState.playerSlots : gameState.enemySlots;
    const combatantSide = side === 'player' ? 'player' : 'computer';
    return slots.some(name => name && isCombatantAlive(name, combatantSide)
      && getCombatantState(name, combatantSide).health < gameCharacter(name).stats[0]);
  });
  if (healing) return healing;
  return candidates.find(actionType => actionType !== 'basic') || 'basic';
}

function chooseComputerTarget(actor, actionType) {
  const targetSide = getActionTargetSide(actor, actionType, 'computer');
  const slots = targetSide === 'player' ? gameState.playerSlots : gameState.enemySlots;
  const combatantSide = targetSide === 'player' ? 'player' : 'computer';
  const mode = getActionTargetMode(actor, actionType);
  const living = slots.map((name, position) => ({ name, position }))
    .filter(target => target.name && isCombatantAlive(target.name, combatantSide));
  if (!living.length) return null;
  if (mode === 'area') return { target: 'all', name: living[0].name, side: targetSide };
  if (mode === 'single') {
    let selected = null;
    if (isSelfHealingAction(actor, actionType) || isSelfTargetAction(actor, actionType)) {
      selected = living.find(target => target.name === actor.name);
    }
    if (!selected && isHealingAction(actor, actionType)) {
      selected = living.slice().sort((first, second) =>
        getCombatantState(first.name, combatantSide).health / gameCharacter(first.name).stats[0]
        - getCombatantState(second.name, combatantSide).health / gameCharacter(second.name).stats[0])[0];
    }
    if (!selected && targetSide === 'enemy') {
      selected = living.find(target => {
        const combatant = getCombatantState(target.name, combatantSide);
        return combatant.statuses.some(effect => effect.name === 'Cegueira' || effect.name === 'Maldição');
      });
    }
    if (!selected && targetSide === 'player') {
      const taunt = getCombatantEffect(getCombatantState(actor.name, 'computer'), 'Provocação');
      if (taunt) selected = living.find(target => target.name === taunt.sourceName);
    }
    selected = selected || living[0];
    return { target: selected.position, name: selected.name, side: targetSide };
  }
  const groupedTargets = [0, 1, 2].map(line => living.filter(target => (
    mode === 'row' ? Math.floor(target.position / 3) : target.position % 3
  ) === line));
  const selectedLine = groupedTargets.reduce((best, line, index) =>
    line.length > groupedTargets[best].length ? index : best, 0);
  return {
    target: selectedLine,
    name: groupedTargets[selectedLine][0].name,
    side: targetSide
  };
}

function runComputerTurn(onComplete) {
  gameState.activeSide = 'computer';
  gameState.phase = 'computer';
  if (!prepareTeamTurn('computer')) return;
  const livingActors = gameState.enemySlots.filter(name => name && isCombatantAlive(name, 'computer'));
  const actors = livingActors.filter(name => {
    const combatant = getCombatantState(name, 'computer');
    const disabled = hasCombatantEffect(combatant, 'Atordoamento') || hasCombatantEffect(combatant, 'Congelamento');
    if (disabled) addLog(`${name} não pode agir devido a ${hasCombatantEffect(combatant, 'Atordoamento') ? 'atordoamento' : 'congelamento'}.`);
    return !disabled;
  }).slice(0, 3);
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
      expireTeamEffects('computer');
      addLog('O turno do computador terminou.');
      if (onComplete) onComplete();
      else renderBattle();
      return;
    }

    const name = actors[actorIndex++];
    const actor = gameCharacter(name);
    const actionType = chooseComputerAction(actor);
    const target = chooseComputerTarget(actor, actionType);
    if (!target) {
      attackNext();
      return;
    }

    gameState.computerActor = name;
    gameState.computerTarget = null;
    gameState.computerAction = actionType;
    gameState.computerActionStep = 'selecting';
    renderBattle();

    window.setTimeout(() => {
      if (!isCurrentTurn()) return;
      gameState.computerTarget = target.name;
      gameState.computerActionStep = 'attacking';
      playGameActionSound(actor, actionType);
      renderBattle();

      window.setTimeout(() => {
        if (!isCurrentTurn()) return;
        const targetMode = getActionTargetMode(actor, actionType);
        const targetLabel = getSelectedTargetLabel(targetMode, target.target, target.side);
        const healingOutcomes = isHealingAction(actor, actionType)
          ? resolveActionHealing(actor, actionType, targetMode, target.target, target.side)
          : [];
        const damageOutcomes = isDamageAction(actor, actionType)
          ? resolveActionDamage(actor, actionType, targetMode, target.target, target.side)
          : [];
        const targetSlots = target.side === 'player' ? gameState.playerSlots : gameState.enemySlots;
        const selectedTargets = getActionTargetNames(targetSlots, target.side, targetMode, target.target);
        const effectTargets = isDamageAction(actor, actionType)
          ? damageOutcomes.filter(outcome => !outcome.evaded && !outcome.invulnerable).map(outcome => outcome.name)
          : selectedTargets;
        const effects = [...new Set(effectTargets.flatMap(targetName =>
          applyActionEffects(actor, actionType, targetName, target.side, 'computer')))];
        const actorCombatant = getCombatantState(name, 'computer');
        actorCombatant.passiveState.actionCount += 1;
        let resourceLog = '';
        if (actionType === 'ultimate') {
          const consumedEnergy = actorCombatant.energy;
          actorCombatant.energy = 0;
          resourceLog = ` Consome toda a energia (${consumedEnergy}).`;
        } else if (actionType === 'basic') {
          const gainedEnergy = Math.min(getEnergyGainAmount(name, 'computer', BASIC_ATTACK_ENERGY), MAX_ENERGY - actorCombatant.energy);
          actorCombatant.energy += gainedEnergy;
          resourceLog = ` +${gainedEnergy} energia (${actorCombatant.energy}/${MAX_ENERGY}).`;
        } else if (actionType.startsWith('skill-')) {
          const skillIndex = Number(actionType.slice(-1));
          const skill = actor.skills[skillIndex];
          const gainedEnergy = Math.min(getEnergyGainAmount(name, 'computer', skill.energyGain), MAX_ENERGY - actorCombatant.energy);
          actorCombatant.energy += gainedEnergy;
          actorCombatant.cooldowns[skillIndex] = skill.cooldownTurns;
          resourceLog = ` +${gainedEnergy} energia (${actorCombatant.energy}/${MAX_ENERGY}); recarga de ${skill.cooldownTurns} turnos.`;
        }
        const outcomes = healingOutcomes.length ? healingOutcomes.map(formatHealingOutcome)
          : damageOutcomes.length ? damageOutcomes.map(formatDamageOutcome)
            : effects.length ? [`Efeitos aplicados: ${effects.join(', ')}.`] : ['Nenhum efeito aplicado.'];
        addLog(`Computador: ${name} usou ${getActionLabel(actor, actionType)} em ${targetLabel}.${resourceLog} ${outcomes.join(' ')}`);
        gameState.computerActionStep = 'impact';
        renderBattle();
        if (!hasLivingCombatants('player')) {
          finishBattle('computer');
          return;
        }
        if (!hasLivingCombatants('enemy')) {
          finishBattle('player');
          return;
        }

        window.setTimeout(() => {
          if (!isCurrentTurn()) return;
          gameState.computerActor = null;
          gameState.computerTarget = null;
          gameState.computerAction = null;
          gameState.computerActionStep = null;
          attackNext();
        }, COMPUTER_IMPACT_DELAY);
      }, COMPUTER_ATTACK_DELAY);
    }, COMPUTER_SELECTION_DELAY);
  }

  attackNext();
}

function endActiveTurn() {
  if (gameState.activeSide === 'player') {
    expireTeamEffects('player');
    addLog('Seu turno terminou.');
  }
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
        if (!prepareTeamTurn('player')) return;
        gameState.phase = 'select';
        renderBattle();
      });
      return;
    }
    if (!prepareTeamTurn('player')) return;
    gameState.phase = 'select';
    renderBattle();
  });
}

function advanceCooldowns(side) {
  const combatantSide = side === 'enemy' ? 'computer' : side;
  Object.entries(gameState.combatants[combatantSide]).forEach(([name, combatant]) => {
    const character = gameCharacter(name);
    combatant.cooldowns = combatant.cooldowns.map((turns, index) => {
      const reduced = Math.max(0, turns - 1);
      return passiveCombatRules[name]?.type === 'mobility-cooldown'
        && /portal|distor[cç][aã]o espacial|teletransport/i.test(character.skills[index].name)
        ? Math.max(0, reduced - 1)
        : reduced;
    });
  });
}

function saveCurrentTeam() {
  const name = document.getElementById('teamName').value.trim();
  if (!name) {
    const teamName = document.getElementById('teamName');
    teamName.setAttribute('aria-invalid', 'true');
    document.getElementById('teamNameError').classList.remove('hidden');
    teamName.focus();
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
  clearTeamNameError();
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
  } else if (action === 'show-character-info' && name) {
    openCharacterInfo(name);
  } else if (action === 'close-character-info') {
    closeCharacterInfo();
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
    clearTeamNameError();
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
    const combatant = getCombatantState(name, 'player');
    const controlEffect = hasCombatantEffect(combatant, 'Atordoamento') ? 'atordoamento'
      : hasCombatantEffect(combatant, 'Congelamento') ? 'congelamento' : null;
    if (controlEffect) {
      gameState.selectedActors.push(name);
      addLog(`${name} não pode agir devido a ${controlEffect}.`);
      gameState.phase = 'select';
      if (gameState.selectedActors.length >= Math.min(3, livingPlayerCount)) endActiveTurn();
      else renderBattle();
      return;
    }
    gameState.currentActor = name;
    gameState.phase = 'resolve';
    gameState.currentAction = 'basic';
    gameState.selectedTarget = null;
    gameState.targetMode = 'single';
    renderBattle();
  } else if (action === 'select-destination') {
    const pending = gameState.pendingMovement;
    const destinationSide = control.dataset.side === 'enemy' ? 'enemy' : 'player';
    const position = Number(control.dataset.position);
    if (!pending || pending.side !== destinationSide) return;
    const slots = pending.side === 'enemy' ? gameState.enemySlots : gameState.playerSlots;
    const combatant = getCombatantState(pending.targetName, pending.side === 'enemy' ? 'computer' : 'player');
    const currentPosition = slots.indexOf(pending.targetName);
    if (!combatant || position === currentPosition
      || hasCombatantEffect(combatant, 'Enraizamento') || hasCombatantEffect(combatant, 'Prisão')) return;
    if (/portal de retorno/i.test(getActionAbility(gameCharacter(gameState.currentActor), gameState.currentAction).name)
      && Number.isInteger(combatant.previousPosition) && position !== combatant.previousPosition) return;
    executeCurrentAction(position);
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
document.getElementById('teamName').addEventListener('input', event => {
  renderPlacement();
  if (event.target.value.trim()) clearTeamNameError();
});
gameRoot.addEventListener('pointerover', handleTargetPreview);
gameRoot.addEventListener('pointerout', clearTargetPreview);
document.addEventListener('keydown', handleGameKeydown);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.getElementById('characterInfoModal').classList.contains('hidden')) {
    closeCharacterInfo();
  }
});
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
