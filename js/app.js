/* Torneos Sim v4 */
const I = {
  trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4a2 2 0 01-2-2V5a2 2 0 012-2h2m12 6h2a2 2 0 002-2V5a2 2 0 00-2-2h-2M6 9v9a2 2 0 002 2h8a2 2 0 002-2V9M6 9h12"/><path d="M12 17v4m-3 0h6"/></svg>`,
  building: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14m-7-7h14"/></svg>`,
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5m7 7l-7-7 7-7"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
  skip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>`,
  speedUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 19V5l8 7-8 7zM3 19V5l8 7-8 7z"/></svg>`,
  speedDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5v14L3 12l8-7zM21 5v14l-8-7 8-7z"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>`,
};

let DB = {
  teams: [], players: [], federations: [], tournaments: [], seasons: [],
  competitions: [], matches: [], settings: { defaultSpeed: 100 }, nextId: 1
};
function uid() { return DB.nextId++; }
function load() {
  try {
    const raw = localStorage.getItem('torneosSim');
    if (raw) { const d = JSON.parse(raw); Object.assign(DB, d); }
    if (!DB.tournaments) DB.tournaments = [];
    if (!DB.seasons) DB.seasons = [];
    if (!DB.players) DB.players = [];
  } catch (e) { console.error(e); }
}
function save() { localStorage.setItem('torneosSim', JSON.stringify(DB)); }

// ========== NAV ==========
let navStack = [], currentScreen = { view: 'home', data: null }, currentCompTab = 'standings';
function navigateTo(view, data, replace) {
  if (!replace && (currentScreen.view !== view || currentScreen.data !== data))
    navStack.push({ ...currentScreen, tab: currentCompTab });
  currentScreen = { view, data };
  renderScreen();
}
function goBack() {
  if (currentScreen.view === 'comp') {
    const c = DB.competitions.find(x => x.id === currentScreen.data);
    const tabs = getCompTabs(c);
    const idx = tabs.indexOf(currentCompTab);
    if (idx > 0) { currentCompTab = tabs[idx - 1]; renderScreen(); return; }
  }
  if (navStack.length) {
    const prev = navStack.pop();
    currentScreen = { view: prev.view, data: prev.data };
    if (prev.tab) currentCompTab = prev.tab;
    renderScreen();
  } else { currentScreen = { view: 'home', data: null }; renderScreen(); }
}
function showView(name) {
  navStack = [];
  currentScreen = { view: name, data: null };
  renderScreen();
}
function getCompTabs(c) {
  if (!c) return ['standings'];
  const tabs = [];
  if (c.type !== 'cup') tabs.push('standings');
  tabs.push('matches');
  if (c.type === 'cup' || c.bracket) tabs.push('bracket');
  // Repechaje tab if this comp has or should have playoff matches
  const hasRep = DB.matches.some(m => m.competitionId === c.id && m.phase === 'repechaje')
    || (c.formatConfig?.zoneRules || []).some(r => r.action === 'repechaje_releg' || r.action === 'repechaje_promo');
  if (hasRep) tabs.push('repechaje');
  tabs.push('teams');
  tabs.push('info');
  return tabs;
}
function renderScreen() {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const v = currentScreen.view;
  if (['home', 'fed', 'tournament'].includes(v)) {
    document.getElementById('view-home').classList.add('active');
    if (v === 'home') renderFederations();
    else if (v === 'fed') renderFederation(currentScreen.data);
    else renderTournament(currentScreen.data);
  } else if (v === 'comp') {
    document.getElementById('view-comp').classList.add('active');
    renderCompetition(currentScreen.data);
  } else if (v === 'match') {
    document.getElementById('view-match').classList.add('active');
    // don't full re-render if already built
    if (!document.getElementById('sim-minute')) buildMatchUI();
    else updateMatchUI();
  } else if (v === 'teams') {
    document.getElementById('view-teams').classList.add('active');
    renderTeams();
  } else if (v === 'settings') {
    document.getElementById('view-settings').classList.add('active');
    const sel = document.getElementById('defaultSpeed');
    if (sel) sel.value = DB.settings.defaultSpeed || 100;
  }
  document.querySelectorAll('nav button').forEach(b => {
    const nv = b.dataset.view;
    b.classList.toggle('active', (nv === 'home' && ['home','fed','tournament','comp','match'].includes(v)) || nv === v);
  });
}

// ========== HELPERS ==========
function toast(msg, ms = 2500) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), ms);
}
function getTeam(id) { return DB.teams.find(t => t.id === id) || { name: '???', abbr: '???', strength: 5, color: '#666' }; }
function esc(s) { return (s || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'); }
function emptyStanding() { return { played:0, won:0, drawn:0, lost:0, gf:0, ga:0, pts:0, form:[] }; }
function modalHeader(title) {
  return `<div class="modal-header"><h2>${title}</h2><button class="close-btn" onclick="closeModal()">${I.x}</button></div>`;
}
function closeModal() { document.getElementById('modalOverlay').classList.remove('open'); }

// Prevent modal close when selecting text
document.addEventListener('DOMContentLoaded', () => {
  const overlay = document.getElementById('modalOverlay');
  let downOnOverlay = false;
  overlay.addEventListener('mousedown', e => { downOnOverlay = e.target === overlay; });
  overlay.addEventListener('click', e => {
    if (e.target === overlay && downOnOverlay) closeModal();
    downOnOverlay = false;
  });
});

// ========== MODALS ==========
function openModal(type, data) {
  const content = document.getElementById('modalContent');
  let html = '';

  if (type === 'fed') {
    const f = data ? DB.federations.find(x => x.id === data) : null;
    html = modalHeader(f ? 'Editar Federación' : 'Nueva Federación') + `
      <div class="form-group"><label>Nombre</label><input id="m-name" value="${esc(f?.name)}" autofocus></div>
      <div class="form-group"><label>Región</label><input id="m-region" value="${esc(f?.region)}"></div>
      <button class="btn" style="width:100%" onclick="saveFederation(${f?.id||'null'})">${f?'Guardar':'Crear'}</button>
      ${f?`<button class="btn btn-danger" style="width:100%;margin-top:8px" onclick="if(confirm('¿Eliminar?'))deleteFederation(${f.id})">Eliminar</button>`:''}`;
  } else if (type === 'team') {
    const t = typeof data === 'object' ? data : (data ? DB.teams.find(x => x.id === data) : null);
    const feds = DB.federations.map(f => `<option value="${f.id}" ${t?.federationId===f.id?'selected':''}>${f.name}</option>`).join('');
    html = modalHeader(t ? 'Editar Equipo' : 'Nuevo Equipo') + `
      <div class="form-group"><label>Nombre</label><input id="m-name" value="${esc(t?.name)}" autofocus></div>
      <div class="form-group"><label>Abreviatura</label><input id="m-abbr" value="${esc(t?.abbr)}" maxlength="4"></div>
      <div class="form-group"><label>Federación</label><select id="m-fed"><option value="">Sin federación</option>${feds}</select></div>
      <div class="form-group"><label>Fuerza (1-10)</label>
        <input type="range" id="m-strength" min="1" max="10" value="${t?.strength||5}" oninput="document.getElementById('strVal').textContent=this.value">
        <div style="text-align:center;font-weight:700;font-size:1.3rem" id="strVal">${t?.strength||5}</div>
      </div>
      <div class="form-group"><label>Color</label><input type="color" id="m-color" value="${t?.color||'#3b82f6'}" style="height:44px;padding:4px"></div>
      <div class="form-group"><label>Jugadores</label>
        <button type="button" class="btn btn-sm btn-outline" style="margin-bottom:8px" onclick="addPlayerRow()">${I.plus} Jugador</button>
        <div id="m-players" class="player-list"></div>
      </div>
      <button class="btn" style="width:100%" onclick="saveTeam(${t?.id||'null'})">${t?'Guardar':'Crear'}</button>
      ${t?`<button class="btn btn-danger" style="width:100%;margin-top:8px" onclick="if(confirm('¿Eliminar?'))deleteTeam(${t.id})">Eliminar</button>`:''}`;
    setTimeout(() => {
      const box = document.getElementById('m-players');
      const players = t ? DB.players.filter(p => p.teamId === t.id) : [];
      box.innerHTML = players.length ? players.map(p => playerRow(p.name, p.position, p.overall, p.id)).join('')
        : '<p style="color:var(--text3);font-size:0.8rem;text-align:center;padding:8px">Sin jugadores</p>';
    }, 20);
  } else if (type === 'tournament') {
    const t = typeof data === 'number' ? null : DB.tournaments.find(x => x.id === data?.id || x.id === data);
    const fedId = t ? t.federationId : (typeof data === 'number' ? data : data?.fedId);
    html = modalHeader(t ? 'Editar Torneo' : 'Nuevo Torneo') + `
      <div class="form-group"><label>Nombre</label><input id="m-name" value="${esc(t?.name)}" autofocus></div>
      <div class="form-group"><label>Tipo</label>
        <select id="m-kind" onchange="document.getElementById('levelGroup').style.display=this.value==='category'?'block':'none'">
          <option value="category" ${!t||t.kind==='category'?'selected':''}>Categoría (ascenso/descenso)</option>
          <option value="cup" ${t?.kind==='cup'?'selected':''}>Copa (no saca de categoría)</option>
        </select>
      </div>
      <div class="form-group" id="levelGroup" style="display:${!t||t.kind==='category'?'block':'none'}">
        <label>Nivel (1 = máxima categoría)</label>
        <input type="number" id="m-level" value="${t?.level||1}" min="1" max="20">
        <p style="font-size:0.75rem;color:var(--text3);margin-top:4px">Nivel 1 repechajea con nivel 2, nivel 2 con nivel 3, etc.</p>
      </div>
      <button class="btn" style="width:100%" onclick="saveTournament(${t?.id||'null'},${fedId})">${t?'Guardar':'Crear'}</button>
      ${t?`<button class="btn btn-danger" style="width:100%;margin-top:8px" onclick="if(confirm('¿Eliminar torneo?'))deleteTournament(${t.id})">Eliminar</button>`:''}`;
  } else if (type === 'editSeason') {
    const s = DB.seasons.find(x => x.id === data);
    html = modalHeader('Editar Temporada') + `
      <div class="form-group"><label>Etiqueta</label><input id="m-season" value="${esc(s?.label)}" autofocus></div>
      <div class="form-group"><label>Estado</label>
        <select id="m-status">
          <option value="active" ${s?.status==='active'?'selected':''}>En curso</option>
          <option value="finished" ${s?.status==='finished'?'selected':''}>Finalizada</option>
          <option value="draft" ${s?.status==='draft'?'selected':''}>Borrador</option>
        </select>
      </div>
      <button class="btn" style="width:100%" onclick="saveSeason(${data})">Guardar</button>`;
  } else if (type === 'newSeason') {
    const fedId = data;
    const prev = DB.seasons.filter(s => s.federationId === fedId).sort((a,b) => b.createdAt - a.createdAt);
    const next = suggestSeason(prev);
    html = modalHeader('Nueva Temporada') + `
      <p style="font-size:0.85rem;color:var(--text2);margin-bottom:14px">Aplica a toda la federación. Respeta ascensos/descensos de la temporada anterior.</p>
      <div class="form-group"><label>Etiqueta</label><input id="m-season" value="${next}" autofocus></div>
      <button class="btn btn-accent" style="width:100%" onclick="createFedSeason(${fedId})">${I.calendar} Crear</button>`;
  } else if (type === 'setupComp' || type === 'editFormat') {
    const comp = DB.competitions.find(c => c.id === data);
    const isEdit = type === 'editFormat' && comp.formatConfig;
    const cfg = comp.formatConfig || {};
    const prevComps = DB.competitions.filter(c => c.tournamentId === comp.tournamentId && c.id !== comp.id && c.formatConfig);
    html = modalHeader((isEdit ? 'Editar formato' : 'Configurar formato') + ' — ' + comp.name) + `
      <div class="form-group"><label>Copiar formato de</label>
        <select id="m-copyFrom" onchange="applyCopiedFormat(${comp.id})">
          <option value="">— Desde cero —</option>
          ${prevComps.map(c => `<option value="${c.id}">${c.seasonLabel}</option>`).join('')}
        </select>
      </div>
      <div class="form-group"><label>Formato</label>
        <select id="m-type" onchange="updateFormatVisibility()">
          <option value="league" ${comp.type==='league'||cfg.type==='league'?'selected':''}>Liga</option>
          <option value="cup" ${comp.type==='cup'?'selected':''}>Eliminatoria</option>
          <option value="groups_knockout" ${comp.type==='groups_knockout'?'selected':''}>Grupos + Eliminatoria</option>
          <option value="multi" ${comp.type==='multi'?'selected':''}>Mixto (múltiples fases)</option>
        </select>
      </div>

      <div id="cfg-league" class="config-section" style="display:none">
        <h4>Liga</h4>
        <div class="form-row">
          <div class="form-group"><label>Vueltas</label>
            <select id="m-rounds"><option value="1" ${cfg.rounds===1?'selected':''}>Ida</option><option value="2" ${cfg.rounds!==1?'selected':''}>Ida y vuelta</option></select>
          </div>
          <div class="form-group"><label>¿Se admiten empates?</label>
            <select id="m-allowDraw" onchange="document.getElementById('league-et-opts').style.display=this.value==='no'?'block':'none'">
              <option value="yes" ${cfg.allowDraw!==false?'selected':''}>Sí (resultado final)</option>
              <option value="no" ${cfg.allowDraw===false?'selected':''}>No (alargue/penales)</option>
            </select>
          </div>
        </div>
        <div id="league-et-opts" style="display:${cfg.allowDraw===false?'block':'none'}">
          <div class="checkbox-row"><input type="checkbox" id="m-league-extra" ${cfg.extraTime!==false?'checked':''}><label>Tiempo extra</label></div>
          <div class="checkbox-row"><input type="checkbox" id="m-league-pens" ${cfg.penalties!==false?'checked':''}><label>Penales</label></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Pts victoria</label><input type="number" id="m-ptsWin" value="${cfg.ptsWin??3}" min="0" max="10"></div>
          <div class="form-group"><label>Pts empate</label><input type="number" id="m-ptsDraw" value="${cfg.ptsDraw??1}" min="0" max="5"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Pts derrota</label><input type="number" id="m-ptsLoss" value="${cfg.ptsLoss??0}" min="0" max="5"></div>
          <div class="form-group"><label>Pts victoria alargue/pen</label><input type="number" id="m-ptsWinET" value="${cfg.ptsWinET??cfg.ptsWin??3}" min="0" max="10"></div>
        </div>
        <div class="form-group"><label>Prioridad de desempate</label>
          <select id="m-tiebreak">
            <option value="gd_gf" ${cfg.tiebreak==='gd_gf'||!cfg.tiebreak?'selected':''}>Diferencia de gol → Goles a favor</option>
            <option value="gf_gd" ${cfg.tiebreak==='gf_gd'?'selected':''}>Goles a favor → Diferencia de gol</option>
            <option value="h2h_gd" ${cfg.tiebreak==='h2h_gd'?'selected':''}>Partidos entre sí → Dif. gol</option>
            <option value="h2h_gf" ${cfg.tiebreak==='h2h_gf'?'selected':''}>Partidos entre sí → Goles a favor</option>
          </select>
        </div>
      </div>

      <div id="cfg-cup" class="config-section" style="display:none">
        <h4>Eliminatoria</h4>
        <div class="checkbox-row"><input type="checkbox" id="m-extra" ${cfg.extraTime!==false?'checked':''}><label>Tiempo extra</label></div>
        <div class="checkbox-row"><input type="checkbox" id="m-pens" ${cfg.penalties!==false?'checked':''}><label>Penales</label></div>
        <div class="form-group"><label>Partidos por llave</label>
          <select id="m-legs"><option value="1" ${cfg.legs!==2?'selected':''}>Único</option><option value="2" ${cfg.legs===2?'selected':''}>Ida y vuelta</option></select>
        </div>
        <div class="form-group"><label>Emparejamiento</label>
          <select id="m-pairing">
            <option value="random" ${cfg.pairing==='random'||!cfg.pairing?'selected':''}>Aleatorio</option>
            <option value="position" ${cfg.pairing==='position'?'selected':''}>Por posición (1 vs 2, 3 vs 4…)</option>
            <option value="opposite" ${cfg.pairing==='opposite'?'selected':''}>Posiciones opuestas (1 vs último…)</option>
          </select>
        </div>
      </div>

      <div id="cfg-groups" class="config-section" style="display:none">
        <h4>Grupos</h4>
        <div class="form-row">
          <div class="form-group"><label>Equipos por grupo</label><input type="number" id="m-groupSize" value="${cfg.groupSize??4}" min="2" max="12"></div>
          <div class="form-group"><label>Clasifican por grupo</label><input type="number" id="m-groupQual" value="${cfg.groupQual??2}" min="1" max="6"></div>
        </div>
        <div class="form-group"><label>Los clasificados…</label>
          <select id="m-groupAdvance">
            <option value="knockout" ${cfg.groupAdvance!=='other'?'selected':''}>Pasan a eliminatoria</option>
            <option value="other" ${cfg.groupAdvance==='other'?'selected':''}>Van a otro destino (zona)</option>
          </select>
        </div>
        <div class="form-group"><label>Emparejamiento eliminatoria</label>
          <select id="m-groupPairing">
            <option value="opposite" ${cfg.groupPairing==='opposite'||!cfg.groupPairing?'selected':''}>Posiciones opuestas (1°A vs 2°B…)</option>
            <option value="position" ${cfg.groupPairing==='position'?'selected':''}>Por posición</option>
            <option value="random" ${cfg.groupPairing==='random'?'selected':''}>Aleatorio</option>
          </select>
        </div>
        <div class="checkbox-row"><input type="checkbox" id="m-extra-g" ${cfg.extraTime!==false?'checked':''}><label>Tiempo extra en elim.</label></div>
        <div class="checkbox-row"><input type="checkbox" id="m-pens-g" ${cfg.penalties!==false?'checked':''}><label>Penales en elim.</label></div>
      </div>

      <div id="cfg-multi" class="config-section" style="display:none">
        <h4>Fases mixtas</h4>
        <p style="font-size:0.8rem;color:var(--text3);margin-bottom:8px">Ordená las fases del torneo.</p>
        <div id="phasesList"></div>
        <div class="btn-group">
          <button type="button" class="btn btn-sm btn-outline" onclick="addPhase('league')">+ Liga</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="addPhase('groups')">+ Grupos</button>
          <button type="button" class="btn btn-sm btn-outline" onclick="addPhase('knockout')">+ Eliminatoria</button>
        </div>
      </div>

      <div class="config-section" id="cfg-zones">
        <h4>Zonas (ascenso / descenso / copa / repechaje)</h4>
        <p style="font-size:0.78rem;color:var(--text3);margin-bottom:8px">Pos negativa = desde abajo (-1 = último). El destino no puede ser este mismo torneo.</p>
        <div id="zoneRules"></div>
        <button type="button" class="btn btn-sm btn-outline" onclick="addZoneRule(${comp.id})">${I.plus} Zona</button>
      </div>

      <button class="btn btn-accent" style="width:100%;margin-top:8px" onclick="confirmSetupComp(${comp.id},${isEdit})">
        ${isEdit ? 'Guardar cambios' : 'Guardar y generar fixture'}
      </button>`;
    setTimeout(() => {
      updateFormatVisibility();
      window._zoneRules = cfg.zoneRules ? JSON.parse(JSON.stringify(cfg.zoneRules)) : [];
      window._seasonPhases = cfg.phases ? JSON.parse(JSON.stringify(cfg.phases)) : [];
      if (!window._zoneRules.length && (comp.kind === 'category')) {
        // smart defaults: promo to level-1, releg to level+1
        const tourney = DB.tournaments.find(t => t.id === comp.tournamentId);
        const others = DB.tournaments.filter(t => t.federationId === comp.federationId && t.kind === 'category' && t.id !== tourney.id);
        const above = others.filter(t => t.level < (tourney.level||1)).sort((a,b)=>b.level-a.level)[0];
        const below = others.filter(t => t.level > (tourney.level||1)).sort((a,b)=>a.level-b.level)[0];
        if (above) window._zoneRules.push({ from:1, to:1, action:'promo', destTournamentId: above.id });
        if (below) window._zoneRules.push({ from:-1, to:-1, action:'releg', destTournamentId: below.id });
      }
      renderZoneRules(comp);
      renderPhasesList();
    }, 30);
  } else if (type === 'addTeams') {
    const comp = DB.competitions.find(c => c.id === data);
    const existing = new Set(comp.teamIds);
    const available = DB.teams.filter(t => !existing.has(t.id));
    html = modalHeader('Agregar equipos') + `
      <div id="m-teamSelect" style="max-height:300px;overflow-y:auto"></div>
      <button class="btn" style="width:100%;margin-top:12px" onclick="addTeamsToComp(${data})">Agregar</button>`;
    setTimeout(() => {
      const box = document.getElementById('m-teamSelect');
      box.innerHTML = available.length ? available.map(t => `
        <div class="checkbox-row"><input type="checkbox" class="m-team-cb" value="${t.id}" id="at${t.id}">
        <label for="at${t.id}">${t.name}</label></div>`).join('') : '<p style="color:var(--text3)">No hay más equipos</p>';
    }, 20);
  } else if (type === 'editMatch') {
    const m = DB.matches.find(x => x.id === data);
    const home = getTeam(m.homeId), away = getTeam(m.awayId);
    html = modalHeader(`Editar partido`) + `
      <div style="text-align:center;margin-bottom:12px;font-weight:600">${home.name} vs ${away.name}</div>
      <div class="form-row">
        <div class="form-group"><label>${home.abbr}</label><input type="number" id="m-hs" value="${m.homeScore||0}" min="0"></div>
        <div class="form-group"><label>${away.abbr}</label><input type="number" id="m-as" value="${m.awayScore||0}" min="0"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Penales ${home.abbr}</label><input type="number" id="m-ph" value="${m.pensHome??''}" min="0" placeholder="—"></div>
        <div class="form-group"><label>Penales ${away.abbr}</label><input type="number" id="m-pa" value="${m.pensAway??''}" min="0" placeholder="—"></div>
      </div>
      <div class="checkbox-row"><input type="checkbox" id="m-aet" ${m.aet?'checked':''}><label>Hubo tiempo extra</label></div>
      <div class="form-group"><label>Eventos (un por línea: min' texto)</label>
        <textarea id="m-events" rows="5" style="font-size:0.85rem">${(m.events||[]).map(e=>`${e.min}' ${e.text}`).join('\n')}</textarea>
      </div>
      <div class="btn-group" style="width:100%">
        <button class="btn" style="flex:1" onclick="saveMatchEdit(${data})">Guardar resultado</button>
        <button class="btn btn-danger btn-sm" onclick="clearMatchResult(${data})">Vaciar</button>
      </div>`;
  }

  content.innerHTML = html;
  document.getElementById('modalOverlay').classList.add('open');
  setTimeout(() => content.querySelector('input,select,textarea')?.focus(), 40);
}

function playerRow(name='', pos='MED', ovr=70, id=null) {
  return `<div class="player-item" data-pid="${id||''}">
    <input type="text" class="p-name" value="${esc(name)}" placeholder="Nombre" style="width:38%">
    <select class="p-pos" style="width:22%">
      <option value="POR" ${pos==='POR'?'selected':''}>POR</option>
      <option value="DEF" ${pos==='DEF'?'selected':''}>DEF</option>
      <option value="MED" ${pos==='MED'?'selected':''}>MED</option>
      <option value="DEL" ${pos==='DEL'?'selected':''}>DEL</option>
    </select>
    <input type="number" class="p-ovr" value="${ovr}" min="40" max="99" style="width:16%">
    <button type="button" class="btn btn-sm btn-danger" style="padding:2px 8px" onclick="this.parentElement.remove()">${I.x}</button>
  </div>`;
}
function addPlayerRow() {
  const box = document.getElementById('m-players');
  if (box.querySelector('p')) box.innerHTML = '';
  box.insertAdjacentHTML('beforeend', playerRow());
}

function updateFormatVisibility() {
  const type = document.getElementById('m-type')?.value;
  ['cfg-league','cfg-cup','cfg-groups','cfg-multi'].forEach(id => {
    const el = document.getElementById(id); if (el) el.style.display = 'none';
  });
  if (type === 'league') document.getElementById('cfg-league').style.display = 'block';
  else if (type === 'cup') document.getElementById('cfg-cup').style.display = 'block';
  else if (type === 'groups_knockout') document.getElementById('cfg-groups').style.display = 'block';
  else if (type === 'multi') document.getElementById('cfg-multi').style.display = 'block';
}

function addPhase(t) {
  if (!window._seasonPhases) window._seasonPhases = [];
  window._seasonPhases.push({ type: t, id: uid() });
  renderPhasesList();
}
function renderPhasesList() {
  const el = document.getElementById('phasesList');
  if (!el) return;
  const labels = { league:'Liga', groups:'Grupos', knockout:'Eliminatoria' };
  if (!window._seasonPhases?.length) { el.innerHTML = '<p style="font-size:0.8rem;color:var(--text3)">Agregá fases</p>'; return; }
  el.innerHTML = window._seasonPhases.map((p,i) => `
    <div class="qual-rule"><strong>Fase ${i+1}:</strong> ${labels[p.type]||p.type}
    <button type="button" class="btn btn-sm btn-danger" style="padding:2px 6px;margin-left:auto" onclick="window._seasonPhases.splice(${i},1);renderPhasesList()">${I.x}</button></div>
  `).join('');
}

function addZoneRule(compId) {
  if (!window._zoneRules) window._zoneRules = [];
  window._zoneRules.push({ from:1, to:1, action:'qual', destTournamentId: null });
  renderZoneRules(DB.competitions.find(c => c.id === compId));
}
function renderZoneRules(comp) {
  const el = document.getElementById('zoneRules');
  if (!el) return;
  // Exclude self from destinations
  const tourneys = DB.tournaments.filter(t => t.federationId === comp.federationId && t.id !== comp.tournamentId);
  const actions = [
    {v:'promo',l:'Ascenso directo'}, {v:'releg',l:'Descenso directo'},
    {v:'repechaje_promo',l:'Repechaje ascenso'}, {v:'repechaje_releg',l:'Repechaje descenso'},
    {v:'qual',l:'Clasifica a copa'}, {v:'stay',l:'Permanece'}
  ];
  if (!window._zoneRules?.length) { el.innerHTML = '<p style="font-size:0.8rem;color:var(--text3)">Sin zonas</p>'; return; }
  el.innerHTML = window._zoneRules.map((r,i) => `
    <div class="qual-rule">
      <span>Pos</span>
      <input type="number" value="${r.from}" style="width:48px" onchange="window._zoneRules[${i}].from=+this.value">
      <span>–</span>
      <input type="number" value="${r.to}" style="width:48px" onchange="window._zoneRules[${i}].to=+this.value">
      <select onchange="window._zoneRules[${i}].action=this.value">
        ${actions.map(a=>`<option value="${a.v}" ${r.action===a.v?'selected':''}>${a.l}</option>`).join('')}
      </select>
      <select onchange="window._zoneRules[${i}].destTournamentId=this.value?+this.value:null">
        <option value="">— Destino —</option>
        ${tourneys.map(t=>`<option value="${t.id}" ${r.destTournamentId===t.id?'selected':''}>${t.name}${t.level?' (N'+t.level+')':''}</option>`).join('')}
      </select>
      <button type="button" class="btn btn-sm btn-danger" style="padding:2px 6px" onclick="window._zoneRules.splice(${i},1);renderZoneRules({federationId:${comp.federationId},tournamentId:${comp.tournamentId}})">${I.x}</button>
    </div>`).join('');
}

function applyCopiedFormat(compId) {
  const id = +document.getElementById('m-copyFrom').value;
  if (!id) return;
  const src = DB.competitions.find(c => c.id === id);
  if (!src?.formatConfig) return;
  const cfg = src.formatConfig;
  document.getElementById('m-type').value = src.type;
  updateFormatVisibility();
  const set = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.value = val; };
  const setC = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };
  set('m-rounds', cfg.rounds); set('m-ptsWin', cfg.ptsWin); set('m-ptsDraw', cfg.ptsDraw);
  set('m-ptsLoss', cfg.ptsLoss); set('m-ptsWinET', cfg.ptsWinET); set('m-tiebreak', cfg.tiebreak);
  set('m-legs', cfg.legs); set('m-groupSize', cfg.groupSize); set('m-groupQual', cfg.groupQual);
  set('m-pairing', cfg.pairing); set('m-groupPairing', cfg.groupPairing); set('m-groupAdvance', cfg.groupAdvance);
  setC('m-extra', cfg.extraTime); setC('m-pens', cfg.penalties);
  setC('m-extra-g', cfg.extraTime); setC('m-pens-g', cfg.penalties);
  if (cfg.allowDraw === false) { set('m-allowDraw', 'no'); document.getElementById('league-et-opts').style.display = 'block'; }
  window._zoneRules = cfg.zoneRules ? JSON.parse(JSON.stringify(cfg.zoneRules)) : [];
  window._seasonPhases = cfg.phases ? JSON.parse(JSON.stringify(cfg.phases)) : [];
  renderZoneRules(DB.competitions.find(c => c.id === compId));
  renderPhasesList();
  toast('Formato copiado');
}

function suggestSeason(prev) {
  if (!prev.length) { const y = new Date().getFullYear(); return `${y}/${String(y+1).slice(2)}`; }
  const m = (prev[0].label||'').match(/(\d{4})\/(\d{2,4})/);
  if (m) { const s = +m[1]+1; return `${s}/${String(s+1).slice(2)}`; }
  return prev[0].label + '+1';
}

// ========== CRUD ==========
function saveFederation(id) {
  const name = document.getElementById('m-name').value.trim();
  const region = document.getElementById('m-region').value.trim();
  if (!name) return toast('Nombre requerido');
  if (DB.federations.some(x => x.id !== id && x.name.trim().toLowerCase() === name.toLowerCase())) return toast('Ya existe una federación con ese nombre');
  if (id) { const f = DB.federations.find(x => x.id === id); Object.assign(f, { name, region }); }
  else DB.federations.push({ id: uid(), name, region, createdAt: Date.now() });
  save(); closeModal(); renderScreen(); toast(id ? 'Actualizada' : 'Creada');
}
function deleteFederation(id) {
  const tIds = DB.tournaments.filter(t => t.federationId === id).map(t => t.id);
  const sIds = DB.seasons.filter(s => s.federationId === id).map(s => s.id);
  const cIds = DB.competitions.filter(c => tIds.includes(c.tournamentId)).map(c => c.id);
  DB.matches = DB.matches.filter(m => !cIds.includes(m.competitionId));
  DB.competitions = DB.competitions.filter(c => !cIds.includes(c.id));
  DB.seasons = DB.seasons.filter(s => s.federationId !== id);
  DB.tournaments = DB.tournaments.filter(t => t.federationId !== id);
  DB.federations = DB.federations.filter(f => f.id !== id);
  save(); closeModal(); navigateTo('home', null, true); toast('Eliminada');
}
function saveTournament(id, fedId) {
  const name = document.getElementById('m-name').value.trim();
  const kind = document.getElementById('m-kind').value;
  const level = kind === 'category' ? (+document.getElementById('m-level').value || 1) : null;
  if (!name) return toast('Nombre requerido');
  if (DB.tournaments.some(x => x.id !== id && x.federationId === fedId && x.name.trim().toLowerCase() === name.toLowerCase())) return toast('Ya existe un torneo con ese nombre en esta federación');
  if (id) {
    const t = DB.tournaments.find(x => x.id === id);
    Object.assign(t, { name, kind, level });
    // sync name to competitions
    DB.competitions.filter(c => c.tournamentId === id).forEach(c => { c.name = name; c.kind = kind; });
  } else {
    DB.tournaments.push({ id: uid(), federationId: fedId, name, kind, level, createdAt: Date.now() });
  }
  save(); closeModal(); renderScreen(); toast(id ? 'Actualizado' : 'Creado');
}
function deleteTournament(id) {
  const cIds = DB.competitions.filter(c => c.tournamentId === id).map(c => c.id);
  DB.matches = DB.matches.filter(m => !cIds.includes(m.competitionId));
  DB.competitions = DB.competitions.filter(c => c.tournamentId !== id);
  DB.tournaments = DB.tournaments.filter(t => t.id !== id);
  save(); closeModal(); goBack(); toast('Eliminado');
}
function saveSeason(id) {
  const s = DB.seasons.find(x => x.id === id);
  s.label = document.getElementById('m-season').value.trim() || s.label;
  s.status = document.getElementById('m-status').value;
  DB.competitions.filter(c => c.seasonId === id).forEach(c => { c.seasonLabel = s.label; });
  save(); closeModal(); renderScreen(); toast('Temporada actualizada');
}
function saveTeam(id) {
  const name = document.getElementById('m-name').value.trim();
  const abbr = document.getElementById('m-abbr').value.trim().toUpperCase() || name.slice(0,3).toUpperCase();
  const strength = +document.getElementById('m-strength').value || 5;
  const color = document.getElementById('m-color').value;
  const federationId = document.getElementById('m-fed').value ? +document.getElementById('m-fed').value : null;
  if (!name) return toast('Nombre requerido');
  if (DB.teams.some(x => x.id !== id && x.name.trim().toLowerCase() === name.toLowerCase())) return toast('Ya existe un equipo con ese nombre');
  let teamId = id;
  if (id) Object.assign(DB.teams.find(x => x.id === id), { name, abbr, strength, color, federationId });
  else { teamId = uid(); DB.teams.push({ id: teamId, name, abbr, strength, color, federationId }); }
  const existing = DB.players.filter(p => p.teamId === teamId);
  const kept = new Set();
  document.querySelectorAll('#m-players .player-item').forEach(row => {
    const pname = row.querySelector('.p-name').value.trim(); if (!pname) return;
    const pos = row.querySelector('.p-pos').value, ovr = +row.querySelector('.p-ovr').value || 70;
    const pid = row.dataset.pid ? +row.dataset.pid : null;
    if (pid && existing.find(p => p.id === pid)) {
      Object.assign(DB.players.find(x => x.id === pid), { name: pname, position: pos, overall: ovr });
      kept.add(pid);
    } else { const nid = uid(); DB.players.push({ id: nid, teamId, name: pname, position: pos, overall: ovr }); kept.add(nid); }
  });
  DB.players = DB.players.filter(p => p.teamId !== teamId || kept.has(p.id));
  save(); closeModal(); renderScreen(); toast(id ? 'Actualizado' : 'Creado');
}
function deleteTeam(id) {
  DB.teams = DB.teams.filter(t => t.id !== id);
  DB.players = DB.players.filter(p => p.teamId !== id);
  DB.matches = DB.matches.filter(m => m.homeId !== id && m.awayId !== id);
  DB.competitions.forEach(c => { c.teamIds = c.teamIds.filter(tid => tid !== id); if (c.standings) delete c.standings[id]; if (c.bracket) c.bracket.forEach(r => { r.matches = r.matches.filter(mid => DB.matches.some(m => m.id === mid)); }); });
  save(); closeModal(); renderScreen(); toast('Eliminado');
}

// ========== RENDER VIEWS ==========
function renderFederations() {
  const el = document.getElementById('fedList');
  el.innerHTML = `<div class="card-header"><h2>Federaciones</h2>
    <button class="btn btn-sm" onclick="openModal('fed')">${I.plus} Nueva</button></div>`;
  if (!DB.federations.length) {
    el.innerHTML += `<div class="empty-state"><div class="icon-wrap">${I.building}</div><p>No hay federaciones</p>
      <button class="btn" style="margin-top:14px" onclick="openModal('fed')">${I.plus} Nueva</button></div>`;
    return;
  }
  el.innerHTML += DB.federations.map(f => {
    const n = DB.tournaments.filter(t => t.federationId === f.id).length;
    const seasons = DB.seasons.filter(s => s.federationId === f.id);
    const cur = seasons.find(s => s.status === 'active') || seasons.sort((a,b)=>b.createdAt-a.createdAt)[0];
    return `<div class="card clickable" onclick="navigateTo('fed',${f.id})">
      <div class="card-header" style="margin:0"><div>
        <h3 style="margin:0">${f.name}</h3>
        <div style="font-size:0.8rem;color:var(--text2);margin-top:3px">${f.region||''} · ${n} torneos
          ${cur?` · <span class="badge badge-primary">${cur.label}</span>`:''}</div>
      </div><span class="chevron">${I.chevron}</span></div></div>`;
  }).join('');
}

function renderFederation(id) {
  const f = DB.federations.find(x => x.id === id);
  if (!f) return navigateTo('home', null, true);
  const tourneys = DB.tournaments.filter(t => t.federationId === id).sort((a,b) => (a.level||99)-(b.level||99));
  const seasons = DB.seasons.filter(s => s.federationId === id).sort((a,b) => b.createdAt - a.createdAt);
  const current = seasons.find(s => s.status === 'active') || seasons[0];
  const el = document.getElementById('fedList');
  el.innerHTML = `
    <div class="breadcrumb"><span onclick="navigateTo('home',null,true)">Federaciones</span><span class="sep">/</span><span class="current">${f.name}</span></div>
    <div class="card-header">
      <div>
        <button class="btn btn-sm btn-outline" onclick="goBack()">${I.back} Atrás</button>
        <h2 style="margin-top:10px">${f.name}
          <button class="btn btn-sm btn-ghost" onclick="event.stopPropagation();openModal('fed',${id})" title="Editar">${I.edit}</button>
        </h2>
        <div style="font-size:0.85rem;color:var(--text2)">${f.region||''}</div>
      </div>
      <div class="btn-group">
        <button class="btn btn-sm" onclick="openModal('tournament',${id})">${I.plus} Torneo</button>
        <button class="btn btn-sm btn-accent" onclick="openModal('newSeason',${id})">${I.calendar} Nueva temporada</button>
      </div>
    </div>
    ${current ? `<div class="season-bar">
      <div><div class="label">Temporada</div><div class="value">${current.label}</div></div>
      <span class="badge ${current.status==='active'?'badge-primary':current.status==='finished'?'badge-green':'badge-yellow'}">${current.status}</span>
      <button class="btn btn-sm btn-ghost" onclick="openModal('editSeason',${current.id})">${I.edit}</button>
    </div>` : ''}
    ${seasons.length > 1 ? `<div class="season-list">${seasons.map(s =>
      `<div class="season-chip ${current&&s.id===current.id?'active':''}" onclick="openModal('editSeason',${s.id})">${s.label}</div>`
    ).join('')}</div>` : ''}
    <h3 style="font-size:0.85rem;color:var(--text2);margin:16px 0 10px;text-transform:uppercase;letter-spacing:0.04em">Torneos</h3>
    ${tourneys.length ? tourneys.map(t => {
      const comps = DB.competitions.filter(c => c.tournamentId === t.id);
      const ac = current ? comps.find(c => c.seasonId === current.id) : null;
      return `<div class="card clickable" onclick="navigateTo('tournament',${t.id})">
        <div class="card-header" style="margin:0"><div>
          <h3 style="margin:0">${t.name}</h3>
          <div style="font-size:0.8rem;color:var(--text2);margin-top:3px">
            <span class="type-pill ${t.kind}">${t.kind==='category'?'Cat. N'+(t.level||'?') :'Copa'}</span>
            ${ac?`<span class="badge ${ac.status==='active'?'badge-primary':ac.status==='finished'?'badge-green':'badge-yellow'}">${ac.status}</span>`:''}
          </div>
        </div><span class="chevron">${I.chevron}</span></div></div>`;
    }).join('') : `<div class="empty-state"><div class="icon-wrap">${I.trophy}</div><p>Sin torneos</p></div>`}`;
}

function renderTournament(id) {
  const t = DB.tournaments.find(x => x.id === id);
  if (!t) return navigateTo('home', null, true);
  const fed = DB.federations.find(f => f.id === t.federationId);
  const comps = DB.competitions.filter(c => c.tournamentId === id).sort((a,b) => b.createdAt - a.createdAt);
  const el = document.getElementById('fedList');
  el.innerHTML = `
    <div class="breadcrumb">
      <span onclick="navigateTo('home',null,true)">Federaciones</span><span class="sep">/</span>
      <span onclick="navigateTo('fed',${t.federationId})">${fed?.name}</span><span class="sep">/</span>
      <span class="current">${t.name}</span>
    </div>
    <div class="card-header">
      <div>
        <button class="btn btn-sm btn-outline" onclick="goBack()">${I.back} Atrás</button>
        <h2 style="margin-top:10px">${t.name}
          <button class="btn btn-sm btn-ghost" onclick="openModal('tournament',{id:${id}})">${I.edit}</button>
        </h2>
        <span class="type-pill ${t.kind}">${t.kind==='category'?'Categoría N'+(t.level||1):'Copa'}</span>
      </div>
    </div>
    ${comps.length ? comps.map(c => `
      <div class="card clickable" onclick="currentCompTab='${c.type==='cup'?'matches':'standings'}';navigateTo('comp',${c.id})">
        <div class="card-header" style="margin:0"><div>
          <h3 style="margin:0">${c.seasonLabel}</h3>
          <div style="font-size:0.8rem;color:var(--text2);margin-top:3px">${c.teamIds.length} equipos
            <span class="badge ${c.status==='active'?'badge-primary':c.status==='finished'?'badge-green':'badge-yellow'}">${c.status==='setup'?'Configurar':c.status}</span>
          </div>
        </div><span class="chevron">${I.chevron}</span></div></div>
    `).join('') : `<div class="empty-state"><div class="icon-wrap">${I.calendar}</div><p>Sin temporadas. Creá una desde la federación.</p></div>`}`;
}

function renderTeams() {
  const q = (document.getElementById('teamSearch')?.value || '').toLowerCase();
  const el = document.getElementById('teamsList');
  let teams = DB.teams;
  if (q) teams = teams.filter(t => t.name.toLowerCase().includes(q) || t.abbr.toLowerCase().includes(q));
  el.innerHTML = `<div class="card-header"><h2>Equipos</h2><button class="btn btn-sm" onclick="openModal('team')">${I.plus} Nuevo</button></div>
    <div class="form-group"><input type="text" id="teamSearch" placeholder="Buscar..." value="${esc(q)}" oninput="renderTeams()"></div>`;
  if (!teams.length) {
    el.innerHTML += `<div class="empty-state"><div class="icon-wrap">${I.users}</div><p>${q?'Sin resultados':'No hay equipos'}</p></div>`;
    return;
  }
  el.innerHTML += `<div class="card" style="padding:0">` + teams.map(t => {
    const fed = DB.federations.find(f => f.id === t.federationId);
    const pc = DB.players.filter(p => p.teamId === t.id).length;
    return `<div class="list-item" onclick='openModal("team",${JSON.stringify(t).replace(/'/g,"&#39;")})'>
      <div class="color-swatch" style="background:${t.color}"></div>
      <div class="info"><div class="name">${t.name} <span class="badge">${t.abbr}</span></div>
      <div class="meta">Fuerza ${t.strength}/10 · ${pc} jug.${fed?' · '+fed.name:''}</div></div>
      <span class="chevron">${I.chevron}</span></div>`;
  }).join('') + `</div>`;
}

// ========== SEASON CREATION ==========
function createFedSeason(fedId) {
  const label = document.getElementById('m-season').value.trim();
  if (!label) return toast('Etiqueta requerida');
  const prevSeasons = DB.seasons.filter(s => s.federationId === fedId).sort((a,b) => b.createdAt - a.createdAt);
  const prev = prevSeasons[0];
  if (prev && prev.status === 'active') return toast('Finalizá la temporada anterior antes de crear otra');
  if (prev && DB.competitions.some(c => c.seasonId === prev.id && c.status !== 'finished')) return toast('No se puede crear otra temporada: hay competiciones sin finalizar');
  const season = { id: uid(), federationId: fedId, label, status: 'active', createdAt: Date.now() };
  DB.seasons.push(season);
  const tourneys = DB.tournaments.filter(t => t.federationId === fedId);
  tourneys.forEach(t => {
    let teamIds = [];
    if (prev) {
      const prevComp = DB.competitions.find(c => c.tournamentId === t.id && c.seasonId === prev.id);
      if (prevComp) teamIds = resolveTeamsForNewSeason(t, prevComp, prev, fedId);
    }
    const comp = {
      id: uid(), tournamentId: t.id, seasonId: season.id, federationId: fedId,
      name: t.name, seasonLabel: label, kind: t.kind, type: null, teamIds,
      status: 'setup', standings: {}, formatConfig: null, groups: null, bracket: null, createdAt: Date.now()
    };
    teamIds.forEach(tid => { comp.standings[tid] = emptyStanding(); });
    DB.competitions.push(comp);
  });
  save(); closeModal(); renderScreen(); toast(`Temporada ${label} creada`);
}

function resolveTeamsForNewSeason(tournament, prevComp, prevSeason, fedId) {
  let teams = new Set(prevComp.teamIds);
  if (tournament.kind === 'category' && prevComp.formatConfig?.zoneRules) {
    const zones = resolveZoneTeams(prevComp);
    zones.releg.forEach(tid => teams.delete(tid));
    zones.promo.forEach(tid => {
      const rule = prevComp.formatConfig.zoneRules.find(r => r.action === 'promo');
      if (rule?.destTournamentId && rule.destTournamentId !== tournament.id) teams.delete(tid);
    });
    // Also remove repechaje losers (they relegated)
    (prevComp.destinations?.repechajeLosers || []).forEach(tid => teams.delete(tid));
    // Add from other categories
    DB.competitions.filter(c => c.seasonId === prevSeason.id && c.tournamentId !== tournament.id).forEach(pc => {
      if (!pc.formatConfig?.zoneRules) return;
      pc.formatConfig.zoneRules.filter(r =>
        (r.action === 'promo' || r.action === 'releg') && r.destTournamentId === tournament.id
      ).forEach(r => {
        getZoneTeamIds(pc, r).forEach(tid => teams.add(tid));
      });
      // Repechaje winners into this category
      (pc.destinations?.repechajeWinners || []).forEach(tid => {
        // check if dest was this tournament
        const rules = (pc.formatConfig.zoneRules || []).filter(r =>
          (r.action === 'repechaje_promo' || r.action === 'repechaje_releg') && r.destTournamentId === tournament.id);
        if (rules.length) teams.add(tid);
      });
    });
  }
  if (tournament.kind === 'cup') {
    teams = new Set();
    DB.competitions.filter(c => c.seasonId === prevSeason.id).forEach(pc => {
      (pc.formatConfig?.zoneRules || []).filter(r => r.action === 'qual' && r.destTournamentId === tournament.id)
        .forEach(r => getZoneTeamIds(pc, r).forEach(tid => teams.add(tid)));
    });
    if (!teams.size && prevComp) prevComp.teamIds.forEach(tid => teams.add(tid));
  }
  return [...teams];
}

function getOrderedStandings(comp) {
  const cfg = comp.formatConfig || {};
  const tb = cfg.tiebreak || 'gd_gf';
  return comp.teamIds.map(tid => {
    const s = comp.standings[tid] || emptyStanding();
    return { tid, pts: s.pts, gd: s.gf - s.ga, gf: s.gf, ga: s.ga, s };
  }).sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    // Head to head simplified: skip full H2H for now, use GD/GF
    if (tb.startsWith('h2h') || tb === 'gd_gf') {
      if (b.gd !== a.gd) return b.gd - a.gd;
      return b.gf - a.gf;
    }
    if (tb === 'gf_gd') {
      if (b.gf !== a.gf) return b.gf - a.gf;
      return b.gd - a.gd;
    }
    return b.gd - a.gd || b.gf - a.gf;
  }).map(r => r.tid);
}

function getZoneTeamIds(comp, rule) {
  const ordered = getOrderedStandings(comp);
  const n = ordered.length;
  let from = rule.from > 0 ? rule.from : n + rule.from + 1;
  let to = rule.to > 0 ? rule.to : n + rule.to + 1;
  if (from > to) [from, to] = [to, from];
  const ids = [];
  for (let i = from - 1; i < to && i < n; i++) if (i >= 0) ids.push(ordered[i]);
  return ids;
}

function resolveZoneTeams(comp) {
  const result = { promo:[], releg:[], qual:[], repechajeRel:[], repechajePromo:[] };
  (comp.formatConfig?.zoneRules || []).forEach(r => {
    const ids = getZoneTeamIds(comp, r);
    if (r.action === 'promo') result.promo.push(...ids);
    else if (r.action === 'releg') result.releg.push(...ids);
    else if (r.action === 'qual') result.qual.push(...ids);
    else if (r.action === 'repechaje_releg') result.repechajeRel.push(...ids);
    else if (r.action === 'repechaje_promo') result.repechajePromo.push(...ids);
  });
  return result;
}

// ========== SETUP COMP ==========
function confirmSetupComp(compId, isEdit) {
  const comp = DB.competitions.find(c => c.id === compId);
  const type = document.getElementById('m-type').value;
  // Validate zone destinations != self
  for (const r of (window._zoneRules || [])) {
    if (r.destTournamentId === comp.tournamentId) {
      return toast('Un equipo no puede ascender/descender a su mismo torneo');
    }
  }
  const config = {
    rounds: Math.max(1, Number(document.getElementById('m-rounds')?.value ?? 2) || 2),
    ptsWin: Number(document.getElementById('m-ptsWin')?.value ?? 3),
    ptsDraw: Number.isFinite(Number(document.getElementById('m-ptsDraw')?.value)) ? Number(document.getElementById('m-ptsDraw').value) : 1,
    ptsLoss: Number(document.getElementById('m-ptsLoss')?.value ?? 0),
    ptsWinET: Number(document.getElementById('m-ptsWinET')?.value ?? 3),
    allowDraw: document.getElementById('m-allowDraw')?.value !== 'no',
    extraTime: document.getElementById('m-extra')?.checked ?? document.getElementById('m-extra-g')?.checked ?? document.getElementById('m-league-extra')?.checked ?? true,
    penalties: document.getElementById('m-pens')?.checked ?? document.getElementById('m-pens-g')?.checked ?? document.getElementById('m-league-pens')?.checked ?? true,
    legs: Math.max(1, Number(document.getElementById('m-legs')?.value ?? 1) || 1),
    groupSize: +document.getElementById('m-groupSize')?.value || 4,
    groupQual: +document.getElementById('m-groupQual')?.value || 2,
    groupAdvance: document.getElementById('m-groupAdvance')?.value || 'knockout',
    groupPairing: document.getElementById('m-groupPairing')?.value || 'opposite',
    pairing: document.getElementById('m-pairing')?.value || 'random',
    tiebreak: document.getElementById('m-tiebreak')?.value || 'gd_gf',
    zoneRules: window._zoneRules || [],
    phases: window._seasonPhases || []
  };
  if (comp.teamIds.length < 2) return toast('Agregá al menos 2 equipos');
  comp.type = type;
  comp.formatConfig = config;
  comp.config = config;

  if (isEdit && DB.matches.some(m => m.competitionId === compId && m.status === 'finished')) {
    return toast('No se puede cambiar el formato después de jugar partidos; creá una nueva competición para conservar la integridad.');
  }
  DB.matches = DB.matches.filter(m => m.competitionId !== compId);
  comp.bracket = null; comp.groups = null; comp.currentPhaseIndex = 0; delete comp.championId;
  if (type === 'league') generateLeagueFixtures(comp);
  else if (type === 'cup') generateCupFixtures(comp);
  else if (type === 'groups_knockout') generateGroupsKnockout(comp);
  else if (type === 'multi') {
    const phases = config.phases || [];
    if (!phases.length) return toast('Agregá al menos una fase');
    const first = phases[0];
    if (first.type === 'league') generateLeagueFixtures(comp);
    else if (first.type === 'groups') generateGroupsKnockout(comp);
    else if (first.type === 'knockout') generateCupFixtures(comp);
  }
  comp.status = 'active';
  save(); closeModal();
  currentCompTab = type === 'cup' ? 'matches' : 'standings';
  navigateTo('comp', compId, true);
  toast(isEdit ? 'Formato actualizado' : 'Fixture generado');
}

function addTeamsToComp(compId) {
  const comp = DB.competitions.find(c => c.id === compId);
  const ids = [...document.querySelectorAll('.m-team-cb:checked')].map(cb => +cb.value);
  const validIds = ids.filter(tid => {
    const team = DB.teams.find(t => t.id === tid);
    if (team && team.federationId !== comp.federationId) { toast(`El equipo ${team.name} pertenece a otra federación`); return false; }
    return true;
  });
  const added = validIds.filter(tid => !comp.teamIds.includes(tid));
  if (added.length && DB.matches.some(m => m.competitionId === compId && m.status === 'finished')) return toast('No se pueden agregar equipos después de jugar partidos.');
  added.forEach(tid => { comp.teamIds.push(tid); comp.standings[tid] = emptyStanding(); });
  if (added.length && comp.type) {
    DB.matches = DB.matches.filter(m => m.competitionId !== compId);
    comp.bracket = null; comp.groups = null;
    if (comp.type === 'league') generateLeagueFixtures(comp);
    else if (comp.type === 'cup') generateCupFixtures(comp);
    else if (comp.type === 'groups_knockout') generateGroupsKnockout(comp);
  }
  save(); closeModal(); renderScreen(); toast(`${added.length} agregados`);
}

function removeTeamFromComp(compId, teamId) {
  const comp = DB.competitions.find(c => c.id === compId);
  if (comp.status === 'active' || comp.status === 'finished') {
    if (!confirm('La competición ya empezó. ¿Remover igual?')) return;
  }
  comp.teamIds = comp.teamIds.filter(t => t !== teamId);
  delete comp.standings[teamId];
  // Remove pending matches involving this team
  DB.matches = DB.matches.filter(m => !(m.competitionId === compId && (m.homeId === teamId || m.awayId === teamId) && m.status === 'pending'));
  save(); renderScreen(); toast('Equipo removido');
}

// ========== COMPETITION VIEW ==========
function renderCompetition(id) {
  const c = DB.competitions.find(x => x.id === id);
  if (!c) return navigateTo('home', null, true);
  document.getElementById('compTitle').textContent = `${c.name} · ${c.seasonLabel}`;
  document.getElementById('compMeta').innerHTML = `
    <span class="type-pill ${c.kind}">${c.kind==='cup'?'Copa':'Categoría'}</span>
    <span class="badge ${c.status==='active'?'badge-primary':c.status==='finished'?'badge-green':'badge-yellow'}">${c.status==='setup'?'Sin configurar':c.status}</span>`;
  const fed = DB.federations.find(f => f.id === c.federationId);
  const bc = document.getElementById('compBreadcrumb');
  if (bc) bc.innerHTML = `<span onclick="navigateTo('home',null,true)">Federaciones</span><span class="sep">/</span>
    <span onclick="navigateTo('fed',${c.federationId})">${fed?.name}</span><span class="sep">/</span>
    <span onclick="navigateTo('tournament',${c.tournamentId})">${c.name}</span><span class="sep">/</span>
    <span class="current">${c.seasonLabel}</span>`;

  const tabs = getCompTabs(c);
  if (!tabs.includes(currentCompTab)) currentCompTab = tabs[0];
  const labels = { standings:'Tabla', matches:'Partidos', bracket:'Cuadro', repechaje:'Repechaje', teams:'Equipos', info:'Info' };
  document.getElementById('compTabs').innerHTML = tabs.map(t =>
    `<button class="tab ${currentCompTab===t?'active':''}" onclick="currentCompTab='${t}';renderCompetition(${id})">${labels[t]}</button>`
  ).join('');

  const content = document.getElementById('compContent');
  if (c.status === 'setup') {
    content.innerHTML = `<div class="empty-state"><div class="icon-wrap">${I.settings}</div>
      <p>Configurá el formato para empezar</p>
      <div class="btn-group" style="justify-content:center;margin-top:14px">
        <button class="btn btn-accent" onclick="openModal('setupComp',${id})">Configurar formato</button>
        <button class="btn btn-outline btn-sm" onclick="openModal('addTeams',${id})">${I.plus} Equipos</button>
      </div>
      <p style="margin-top:12px;font-size:0.85rem;color:var(--text3)">${c.teamIds.length} equipos</p></div>`;
    return;
  }
  if (currentCompTab === 'standings') content.innerHTML = renderStandings(c);
  else if (currentCompTab === 'matches') content.innerHTML = renderMatches(c);
  else if (currentCompTab === 'bracket') content.innerHTML = renderBracket(c);
  else if (currentCompTab === 'repechaje') content.innerHTML = renderRepechaje(c);
  else if (currentCompTab === 'teams') content.innerHTML = renderCompTeams(c);
  else if (currentCompTab === 'info') content.innerHTML = renderCompInfo(c);
}

function renderStandings(c) {
  const ordered = getOrderedStandings(c);
  const zones = resolveZoneTeams(c);
  const sets = {
    promo: new Set(zones.promo), qual: new Set(zones.qual),
    repR: new Set(zones.repechajeRel), repP: new Set(zones.repechajePromo),
    releg: new Set(zones.releg)
  };
  let html = `<div class="card" style="padding:0;overflow-x:auto"><table><thead><tr>
    <th class="num">#</th><th>Equipo</th><th class="num">PJ</th><th class="num">G</th><th class="num">E</th><th class="num">P</th>
    <th class="num">GF</th><th class="num">GC</th><th class="num">DG</th><th class="num">Pts</th>
  </tr></thead><tbody>`;
  ordered.forEach((tid, i) => {
    const s = c.standings[tid] || emptyStanding();
    const t = getTeam(tid); const gd = s.gf - s.ga;
    let rc = '', pc = '';
    if (sets.promo.has(tid)) { rc='row-promo'; pc='pos-up'; }
    else if (sets.qual.has(tid)) { rc='row-qual'; pc='pos-cup'; }
    else if (sets.repR.has(tid) || sets.repP.has(tid)) { rc='row-repechaje'; pc='pos-repechaje'; }
    else if (sets.releg.has(tid)) { rc='row-releg'; pc='pos-down'; }
    html += `<tr class="${rc}"><td class="pos ${pc}">${i+1}</td>
      <td><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${t.color};margin-right:6px"></span>${t.name}</td>
      <td class="num">${s.played}</td><td class="num">${s.won}</td><td class="num">${s.drawn}</td><td class="num">${s.lost}</td>
      <td class="num">${s.gf}</td><td class="num">${s.ga}</td><td class="num">${gd>0?'+':''}${gd}</td>
      <td class="num" style="font-weight:700">${s.pts}</td></tr>`;
  });
  html += `</tbody></table></div>
    <div class="zone-legend">
      ${zones.promo.length?`<span><span class="zone-dot" style="background:var(--accent)"></span>Ascenso</span>`:''}
      ${zones.qual.length?`<span><span class="zone-dot" style="background:var(--primary)"></span>Copa</span>`:''}
      ${zones.repechajePromo.length||zones.repechajeRel.length?`<span><span class="zone-dot" style="background:#fb923c"></span>Repechaje</span>`:''}
      ${zones.releg.length?`<span><span class="zone-dot" style="background:var(--danger)"></span>Descenso</span>`:''}
    </div>`;
  if (c.status === 'active') {
    const pending = DB.matches.filter(m => m.competitionId === c.id && m.status === 'pending' && m.homeId && m.awayId && m.phase !== 'repechaje');
    html += `<div class="btn-group" style="margin-top:16px">
      ${pending.length?`<button class="btn btn-accent" onclick="simNextMatch(${c.id})">Simular siguiente (${pending.length})</button>
      <button class="btn btn-outline" onclick="simAllMatches(${c.id})">Simular todos</button>`:''}
      <button class="btn btn-sm btn-outline" onclick="tryGenerateRepechaje(${c.id})">Generar repechajes</button>
      <button class="btn btn-sm btn-outline" onclick="if(confirm('¿Finalizar?')){finishComp(${c.id})}">Finalizar</button>
    </div>`;
  }
  return html;
}

function renderMatches(c) {
  const matches = DB.matches.filter(m => m.competitionId === c.id && m.phase !== 'repechaje')
    .sort((a,b) => a.round - b.round || a.id - b.id);
  if (!matches.length) return `<div class="empty-state"><div class="icon-wrap">${I.play}</div><p>Sin partidos</p></div>`;
  const byRound = {};
  matches.forEach(m => {
    const key = m.phase === 'group' ? `Grupo ${m.group} · J${m.round}` :
      m.phase === 'knockout' ? (m.roundName || `Ronda ${m.round}`) : `Jornada ${m.round}`;
    if (!byRound[key]) byRound[key] = [];
    byRound[key].push(m);
  });
  let html = '';
  if (c.status === 'active') {
    const pending = matches.filter(m => m.status === 'pending' && m.homeId && m.awayId);
    if (pending.length) html += `<div class="btn-group" style="margin-bottom:12px">
      <button class="btn btn-accent btn-sm" onclick="simNextMatch(${c.id})">Simular siguiente</button>
      <button class="btn btn-sm btn-outline" onclick="simAllMatches(${c.id})">Todos (${pending.length})</button></div>`;
  }
  Object.entries(byRound).forEach(([round, ms]) => {
    html += `<div class="card"><h3>${round}</h3>`;
    ms.forEach(m => { html += matchRow(m); });
    html += `</div>`;
  });
  return html;
}

function matchRow(m) {
  const home = getTeam(m.homeId), away = getTeam(m.awayId);
  let score;
  if (m.status === 'finished') {
    score = `<span style="font-weight:700">${m.homeScore} – ${m.awayScore}${m.pensHome!=null?` <span style="font-size:0.72rem;color:var(--text3)">(${m.pensHome}-${m.pensAway})</span>`:''}${m.aet?' <span class="badge badge-yellow">t.e.</span>':''}</span>`;
  } else if (m.status === 'live') score = `<span class="badge badge-primary"><span class="live-pulse"></span>EN VIVO</span>`;
  else score = `<span class="badge">Pendiente</span>`;
  const canPlay = m.status === 'pending' && m.homeId && m.awayId;
  return `<div class="list-item">
    <div class="info" style="display:flex;align-items:center;gap:8px;flex:1;cursor:pointer"
      onclick="${canPlay?`startMatchSim(${m.id})`:`showMatchDetail(${m.id})`}">
      <span style="flex:1;text-align:right;font-weight:600;font-size:0.88rem">${home.abbr}</span>
      <span style="min-width:90px;text-align:center">${score}</span>
      <span style="flex:1;font-weight:600;font-size:0.88rem">${away.abbr}</span>
    </div>
    <button class="btn btn-sm btn-ghost" onclick="event.stopPropagation();openModal('editMatch',${m.id})" title="Editar">${I.edit}</button>
  </div>`;
}

function renderBracket(c) {
  if (!c.bracket?.length) return `<div class="empty-state"><div class="icon-wrap">${I.trophy}</div><p>Sin cuadro</p></div>`;
  let html = `<div class="bracket">`;
  c.bracket.forEach(round => {
    html += `<div class="bracket-round"><h4>${round.name}</h4>`;
    round.matches.forEach(mid => {
      const m = DB.matches.find(x => x.id === mid); if (!m) return;
      const home = getTeam(m.homeId), away = getTeam(m.awayId);
      const hS = m.status==='finished'?m.homeScore:'–', aS = m.status==='finished'?m.awayScore:'–';
      const hW = m.status==='finished'&&(m.homeScore>m.awayScore||(m.pensHome!=null&&m.pensHome>m.pensAway));
      const aW = m.status==='finished'&&(m.awayScore>m.homeScore||(m.pensAway!=null&&m.pensAway>m.pensHome));
      html += `<div class="bracket-match" onclick="${m.status==='pending'&&m.homeId&&m.awayId?`startMatchSim(${m.id})`:''}">
        <div class="bm-team ${hW?'winner':''}"><span>${home.abbr}</span><span class="bm-score">${hS}</span></div>
        <div class="bm-team ${aW?'winner':''}"><span>${away.abbr}</span><span class="bm-score">${aS}</span></div>
      </div>`;
    });
    html += `</div>`;
  });
  return html + `</div>`;
}

function renderRepechaje(c) {
  const matches = DB.matches.filter(m => m.competitionId === c.id && m.phase === 'repechaje');
  // Also show linked matches from partner competitions
  const linked = DB.matches.filter(m => m.phase === 'repechaje' && m.linkedCompId === c.id);
  const all = [...matches, ...linked];

  let html = `<p style="font-size:0.85rem;color:var(--text2);margin-bottom:12px">
    Repechaje entre categorías adyacentes (N y N+1). Los perdedores descienden / no ascienden.</p>`;

  if (!all.length) {
    html += `<div class="empty-state"><div class="icon-wrap">${I.play}</div>
      <p>No hay partidos de repechaje generados.</p>
      <button class="btn" style="margin-top:12px" onclick="tryGenerateRepechaje(${c.id})">Generar repechajes</button></div>`;
    return html;
  }
  const pending = all.filter(m => m.status === 'pending');
  if (pending.length) html += `<div class="btn-group" style="margin-bottom:12px">
    <button class="btn btn-accent btn-sm" onclick="startMatchSim(${pending[0].id})">Simular siguiente</button>
    <button class="btn btn-sm btn-outline" onclick="simAllRepechaje(${c.id})">Simular todos</button></div>`;

  html += `<div class="card"><h3>Partidos de repechaje</h3>`;
  all.forEach(m => { html += matchRow(m); });
  html += `</div>`;
  return html;
}

function renderCompTeams(c) {
  let html = `<div class="btn-group" style="margin-bottom:12px">
    <button class="btn btn-sm" onclick="openModal('addTeams',${c.id})">${I.plus} Agregar</button></div>
    <div class="card" style="padding:0">`;
  c.teamIds.forEach(tid => {
    const t = getTeam(tid);
    html += `<div class="list-item">
      <div class="color-swatch" style="background:${t.color}"></div>
      <div class="info"><div class="name">${t.name}</div><div class="meta">Fuerza ${t.strength}/10</div></div>
      <button class="btn btn-sm btn-danger" onclick="removeTeamFromComp(${c.id},${tid})">${I.trash}</button>
    </div>`;
  });
  return html + `</div>`;
}

function renderCompInfo(c) {
  const cfg = c.formatConfig || {};
  return `<div class="card"><h3>Información</h3>
    <div style="font-size:0.9rem;line-height:2">
      <div><strong>Temporada:</strong> ${c.seasonLabel}</div>
      <div><strong>Tipo:</strong> ${c.kind==='cup'?'Copa':'Categoría'}</div>
      <div><strong>Formato:</strong> ${c.type||'—'}</div>
      <div><strong>Equipos:</strong> ${c.teamIds.length}</div>
      <div><strong>Pts victoria/empate/derrota:</strong> ${cfg.ptsWin??3}/${cfg.ptsDraw??1}/${cfg.ptsLoss??0}</div>
      <div><strong>Empates:</strong> ${cfg.allowDraw===false?'No':'Sí'}</div>
      <div><strong>Tiempo extra / Penales:</strong> ${cfg.extraTime?'Sí':'No'} / ${cfg.penalties?'Sí':'No'}</div>
      <div><strong>Desempate:</strong> ${cfg.tiebreak||'gd_gf'}</div>
      <div><strong>Zonas:</strong> ${(cfg.zoneRules||[]).length}</div>
    </div></div>
    <div class="btn-group" style="margin-top:12px">
      <button class="btn btn-sm btn-outline" onclick="openModal('editFormat',${c.id})">${I.edit} Editar formato</button>
    </div>`;
}

function finishComp(id) {
  const c = DB.competitions.find(x => x.id === id);
  const pending = DB.matches.some(m => m.competitionId === id && m.phase !== 'repechaje' && m.status !== 'finished');
  if (pending) return toast('No se puede finalizar: todavía hay partidos pendientes');
  if (c.type === 'cup' && !c.championId) return toast('La copa todavía no tiene campeón');
  c.status = 'finished';
  save(); renderScreen(); toast('Finalizada');
}

// ========== REPECHAJE GENERATION ==========
function tryGenerateRepechaje(compId) {
  const c = DB.competitions.find(x => x.id === compId);
  const tourney = DB.tournaments.find(t => t.id === c.tournamentId);
  if (!tourney || tourney.kind !== 'category') return toast('Solo categorías tienen repechaje entre niveles');

  const zones = resolveZoneTeams(c);
  const level = tourney.level || 1;

  // Find adjacent category (level+1 for releg playoff, level-1 for promo playoff)
  const below = DB.tournaments.find(t => t.federationId === c.federationId && t.kind === 'category' && t.level === level + 1);
  const above = DB.tournaments.find(t => t.federationId === c.federationId && t.kind === 'category' && t.level === level - 1);

  let created = 0;
  const cfg = c.formatConfig || {};
  const pairing = cfg.groupPairing || cfg.pairing || 'opposite';

  // This category's releg playoff teams vs below's promo playoff teams
  if (zones.repechajeRel.length && below) {
    const belowComp = DB.competitions.find(x => x.tournamentId === below.id && x.seasonId === c.seasonId);
    if (belowComp) {
      const belowZones = resolveZoneTeams(belowComp);
      const promoTeams = belowZones.repechajePromo.length ? belowZones.repechajePromo : belowZones.promo;
      created += createRepechajeMatches(c, belowComp, zones.repechajeRel, promoTeams, pairing, 'releg');
    }
  }

  // This category's promo playoff vs above's releg playoff
  if (zones.repechajePromo.length && above) {
    const aboveComp = DB.competitions.find(x => x.tournamentId === above.id && x.seasonId === c.seasonId);
    if (aboveComp) {
      const aboveZones = resolveZoneTeams(aboveComp);
      const relegTeams = aboveZones.repechajeRel.length ? aboveZones.repechajeRel : aboveZones.releg;
      created += createRepechajeMatches(aboveComp, c, relegTeams, zones.repechajePromo, pairing, 'promo');
    }
  }

  // Internal repechaje if no adjacent
  if (!created && zones.repechajeRel.length >= 2) {
    created += createInternalRepechaje(c, zones.repechajeRel, pairing);
  }

  if (created) {
    save();
    currentCompTab = 'repechaje';
    renderScreen();
    toast(`${created} partido(s) de repechaje generados`);
  } else {
    toast('No se pudieron generar repechajes. Verificá zonas y categorías adyacentes.');
  }
}

function pairTeams(listA, listB, mode) {
  const a = [...listA], b = [...listB];
  const pairs = [];
  if (mode === 'random') {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; }
  } else if (mode === 'opposite') {
    b.reverse();
  }
  // position: keep order
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) pairs.push([a[i], b[i]]);
  return pairs;
}

function createRepechajeMatches(higherComp, lowerComp, higherTeams, lowerTeams, pairing, kind) {
  // Clear existing
  DB.matches = DB.matches.filter(m => !(m.phase === 'repechaje' && (m.competitionId === higherComp.id || m.competitionId === lowerComp.id) && m.repKind === kind));
  const pairs = pairTeams(higherTeams, lowerTeams, pairing);
  let count = 0;
  pairs.forEach(([h, l]) => {
    DB.matches.push({
      id: uid(), competitionId: higherComp.id, linkedCompId: lowerComp.id,
      homeId: h, awayId: l, round: 900, phase: 'repechaje', repKind: kind,
      status: 'pending', homeScore: 0, awayScore: 0, events: []
    });
    count++;
  });
  return count;
}

function createInternalRepechaje(comp, teams, pairing) {
  DB.matches = DB.matches.filter(m => !(m.competitionId === comp.id && m.phase === 'repechaje'));
  let list = [...teams];
  if (pairing === 'random') {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [list[i],list[j]]=[list[j],list[i]]; }
  }
  let count = 0;
  for (let i = 0; i < list.length - 1; i += 2) {
    DB.matches.push({
      id: uid(), competitionId: comp.id, homeId: list[i], awayId: list[i+1],
      round: 900, phase: 'repechaje', repKind: 'internal',
      status: 'pending', homeScore: 0, awayScore: 0, events: []
    });
    count++;
  }
  return count;
}

function simAllRepechaje(compId) {
  const matches = DB.matches.filter(m =>
    (m.competitionId === compId || m.linkedCompId === compId) && m.phase === 'repechaje' && m.status === 'pending');
  matches.forEach(m => instantSim(m));
  save(); renderScreen(); toast(`${matches.length} repechajes simulados`);
}

// ========== FIXTURES ==========
function generateLeagueFixtures(c) {
  const original = [...c.teamIds];
  if (original.length < 2) return;
  const teams = [...original];
  if (teams.length % 2) teams.push(null);
  const n = teams.length, rounds = n - 1, half = n / 2;
  const legs = Math.max(1, Number(c.formatConfig?.rounds) || 1);
  for (let leg = 0; leg < legs; leg++) {
    for (let r = 0; r < rounds; r++) {
      const rot = [teams[0]];
      for (let i = 1; i < n; i++) rot.push(teams[((i - 1 + r) % (n - 1)) + 1]);
      for (let i = 0; i < half; i++) {
        let home = rot[i], away = rot[n - 1 - i];
        if (!home || !away) continue;
        if (leg % 2 === 1) [home, away] = [away, home];
        DB.matches.push({ id:uid(), competitionId:c.id, homeId:home, awayId:away,
          round:leg * rounds + r + 1, leg:leg + 1, phase:'league', status:'pending', homeScore:0, awayScore:0, events:[] });
      }
    }
  }
}

function generateCupFixtures(c) {
  let entrants = [...new Set(c.teamIds)].filter(Boolean);
  if (entrants.length < 2) return;
  const pairing = c.formatConfig?.pairing || 'random';
  if (pairing === 'random') {
    for (let i = entrants.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [entrants[i], entrants[j]] = [entrants[j], entrants[i]]; }
  } else if (pairing === 'opposite') {
    const first = entrants.slice(0, Math.ceil(entrants.length / 2));
    const second = entrants.slice(Math.ceil(entrants.length / 2)).reverse();
    entrants = first.flatMap((team, i) => [team, second[i]]).filter(Boolean);
  }
  let size = 1; while (size < entrants.length) size *= 2;
  const initial = [...entrants]; while (initial.length < size) initial.push(null);
  c.bracket = [];
  const names = {2:'Final',4:'Semifinales',8:'Cuartos',16:'Octavos',32:'Dieciseisavos'};
  let nodes = initial.map(team => ({team, source:null})), roundSize = size, rn = 1;
  while (roundSize > 1) {
    const roundName = names[roundSize] || `Ronda ${rn}`;
    const ids = [], next = [];
    for (let i = 0; i < nodes.length; i += 2) {
      const left = nodes[i], right = nodes[i+1];
      if (left.team && !right.team && !right.source) { ids.push(null); next.push({team:left.team,source:null}); continue; }
      if (right.team && !left.team && !left.source) { ids.push(null); next.push({team:right.team,source:null}); continue; }
      if (!left.team && !left.source && !right.team && !right.source) { ids.push(null); next.push({team:null,source:null}); continue; }
      const m = { id:uid(), competitionId:c.id, homeId:left.team || null, awayId:right.team || null,
        round:rn, roundName, phase:'knockout', status:'pending', homeScore:0, awayScore:0, events:[] };
      DB.matches.push(m); ids.push(m.id); next.push({team:null,source:m.id});
    }
    c.bracket.push({name:roundName,matches:ids});
    nodes = next; roundSize = nodes.length; rn++;
  }
}

function generateGroupsKnockout(c) {
  let teams = [...c.teamIds];
  for (let i = teams.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [teams[i],teams[j]]=[teams[j],teams[i]]; }
  const gs = c.formatConfig?.groupSize || 4;
  const numGroups = Math.max(1, Math.ceil(teams.length / gs));
  c.groups = [];
  const buckets = Array.from({length:numGroups}, () => []);
  teams.forEach((tid, i) => buckets[i % numGroups].push(tid));
  for (let g = 0; g < numGroups; g++) {
    const gt = buckets[g];
    if (gt.length < 2) continue;
    c.groups.push({ name: String.fromCharCode(65+g), teamIds: gt });
    const list = [...gt]; if (list.length % 2) list.push(null);
    const n = list.length, rounds = n-1, half = n/2;
    for (let r = 0; r < rounds; r++) {
      const rot = [list[0]];
      for (let i = 1; i < n; i++) rot.push(list[((i-1+r)%(n-1))+1]);
      for (let i = 0; i < half; i++) {
        const home = rot[i], away = rot[n-1-i];
        if (!home || !away) continue;
        DB.matches.push({ id:uid(), competitionId:c.id, homeId:home, awayId:away,
          round:r+1, group:String.fromCharCode(65+g), phase:'group', status:'pending',
          homeScore:0, awayScore:0, events:[] });
      }
    }
  }
}

function generateKnockoutFromGroups(c) {
  const nQual = c.formatConfig?.groupQual || 2;
  const advance = c.formatConfig?.groupAdvance || 'knockout';
  if (advance !== 'knockout') { toast('Clasificados van a destinos de zona (no eliminatoria)'); return; }

  // Collect qualifiers per group ordered
  const byGroup = [];
  c.groups.forEach(g => {
    const sorted = g.teamIds.map(tid => {
      const s = c.standings[tid];
      return { tid, pts:s.pts, gd:s.gf-s.ga, gf:s.gf };
    }).sort((a,b) => b.pts-a.pts||b.gd-a.gd||b.gf-a.gf);
    byGroup.push(sorted.slice(0, nQual).map(x => x.tid));
  });

  const pairing = c.formatConfig?.groupPairing || 'opposite';
  let qualifiers = [];
  if (pairing === 'opposite' && byGroup.length >= 2) {
    // 1A vs 2B, 1B vs 2A, etc.
    for (let g = 0; g < byGroup.length; g += 2) {
      const g1 = byGroup[g], g2 = byGroup[g+1];
      for (let i = 0; i < nQual; i++) {
        if (g1?.[i]) qualifiers.push(g1[i]);
        if (g2?.[nQual-1-i]) qualifiers.push(g2[nQual-1-i]);
      }
    }
  } else if (pairing === 'random') {
    byGroup.forEach(g => qualifiers.push(...g));
    for (let i = qualifiers.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [qualifiers[i],qualifiers[j]]=[qualifiers[j],qualifiers[i]]; }
  } else {
    byGroup.forEach(g => qualifiers.push(...g));
  }

  qualifiers = [...new Set(qualifiers)];
  if (qualifiers.length < 2) return;
  // Use cup generator logic with these teams
  const orig = c.teamIds, oldPairing = c.formatConfig?.pairing;
  c.teamIds = qualifiers;
  if (c.formatConfig) c.formatConfig.pairing = pairing === 'random' ? 'random' : 'ordered';
  generateCupFixtures(c);
  if (c.formatConfig) c.formatConfig.pairing = oldPairing;
  c.teamIds = orig;
  save();
  toast('Cuadro eliminatorio generado');
}

// ========== MATCH SIM (stable, no flicker) ==========
let simInterval = null, simMatch = null, simSpeed = 100, simPaused = false;

function startMatchSim(matchId) {
  const m = DB.matches.find(x => x.id === matchId);
  if (!m) return;
  if (m.status === 'finished') { showMatchDetail(matchId); return; }
  if (!m.homeId || !m.awayId) return toast('Faltan equipos');
  if (simInterval) { clearInterval(simInterval); simInterval = null; }
  simMatch = m; simSpeed = DB.settings.defaultSpeed || 100; simPaused = false;
  m.status = 'live'; m.homeScore = 0; m.awayScore = 0; m.events = []; m.minute = 0;
  m.aet = false; m.pensHome = null; m.pensAway = null; m.redCards = {home:0,away:0};
  save();
  navigateTo('match', matchId);
  runSimulation();
}
function showMatchDetail(matchId) {
  simMatch = DB.matches.find(x => x.id === matchId);
  if (simMatch) navigateTo('match', matchId);
}

function buildMatchUI() {
  if (!simMatch) return;
  const home = getTeam(simMatch.homeId), away = getTeam(simMatch.awayId);
  const area = document.getElementById('matchSimArea');
  area.innerHTML = `
    <div class="match-status" id="sim-status"></div>
    <div class="match-time" id="sim-minute">0'</div>
    <div class="progress-bar"><div class="fill" id="sim-progress" style="width:0%"></div></div>
    <div class="match-score">
      <div class="team-box"><div class="team-name" style="color:${home.color}">${home.name}</div>
        <div class="score-num" id="sim-hs">0</div></div>
      <div class="score-sep">–</div>
      <div class="team-box"><div class="team-name" style="color:${away.color}">${away.name}</div>
        <div class="score-num" id="sim-as">0</div></div>
    </div>
    <div id="sim-pens" style="font-size:1.15rem;margin:8px 0;font-weight:600;display:none"></div>
    <div class="sim-controls" id="sim-controls"></div>
    <div class="events-log" id="eventsLog"></div>`;
  updateMatchUI();
}

function updateMatchUI() {
  if (!simMatch) return;
  const m = simMatch;
  const statusEl = document.getElementById('sim-status');
  const minEl = document.getElementById('sim-minute');
  const progEl = document.getElementById('sim-progress');
  const hsEl = document.getElementById('sim-hs');
  const asEl = document.getElementById('sim-as');
  const pensEl = document.getElementById('sim-pens');
  const ctrlEl = document.getElementById('sim-controls');
  const logEl = document.getElementById('eventsLog');
  if (!statusEl) { buildMatchUI(); return; }

  let status = 'En juego';
  if (m.status === 'finished') status = m.pensHome != null ? 'Final (penales)' : m.aet ? 'Final (t.e.)' : 'Final';
  if (simPaused && m.status !== 'finished') status = 'Pausado';
  statusEl.innerHTML = (m.status==='live'&&!simPaused?'<span class="live-pulse"></span>':'') + status;

  minEl.textContent = (m.minute||0) + "'";
  const maxMin = m.aet ? 120 : 90;
  progEl.style.width = Math.min(100, ((m.minute||0)/maxMin)*100) + '%';
  hsEl.textContent = m.homeScore;
  asEl.textContent = m.awayScore;

  if (m.pensHome != null) {
    pensEl.style.display = 'block';
    pensEl.textContent = `Penales: ${m.pensHome} – ${m.pensAway}`;
  } else pensEl.style.display = 'none';

  // Controls — only rebuild if state changed
  const ctrlKey = `${m.status}-${simPaused}-${simSpeed}`;
  if (ctrlEl.dataset.key !== ctrlKey) {
    ctrlEl.dataset.key = ctrlKey;
    if (m.status !== 'finished') {
      ctrlEl.innerHTML = `
        <button class="btn btn-sm btn-outline" id="btn-pause">${simPaused||!simInterval?I.play:I.pause}</button>
        <button class="btn btn-sm btn-outline" id="btn-skip">${I.skip}</button>
        <button class="btn btn-sm btn-outline" id="btn-slower">${I.speedDown}</button>
        <button class="btn btn-sm btn-outline" id="btn-faster">${I.speedUp}</button>
        <span class="badge" style="align-self:center">${simSpeed}ms</span>`;
      document.getElementById('btn-pause').onclick = togglePause;
      document.getElementById('btn-skip').onclick = skipToEnd;
      document.getElementById('btn-slower').onclick = () => changeSpeed(1);
      document.getElementById('btn-faster').onclick = () => changeSpeed(-1);
    } else {
      ctrlEl.innerHTML = `
        <button class="btn btn-accent" id="btn-continue">Continuar</button>
        <button class="btn btn-sm btn-outline" id="btn-edit-m">${I.edit} Editar</button>`;
      document.getElementById('btn-continue').onclick = () => goBack();
      document.getElementById('btn-edit-m').onclick = () => openModal('editMatch', m.id);
    }
  }

  // Events — append only new ones
  const prevCount = +logEl.dataset.count || 0;
  const events = m.events || [];
  if (events.length < prevCount) {
    // reset
    logEl.innerHTML = '';
    logEl.dataset.count = 0;
  }
  for (let i = (+logEl.dataset.count || 0); i < events.length; i++) {
    const e = events[i];
    const div = document.createElement('div');
    div.className = 'event-item';
    const cls = e.type==='goal'?'event-goal':e.type==='yellow'?'event-card-y':e.type==='red'?'event-card-r':e.type==='pen'?'event-pen':'';
    div.innerHTML = `<span class="event-min">${e.min}'</span><span class="${cls}">${e.text}</span>`;
    logEl.appendChild(div);
  }
  logEl.dataset.count = events.length;
  if (events.length) logEl.scrollTop = logEl.scrollHeight;
  if (!events.length && !logEl.innerHTML) logEl.innerHTML = '<div style="color:var(--text3);text-align:center">Esperando el inicio...</div>';
}

function togglePause() {
  if (simMatch?.status === 'finished') return;
  if (simInterval) { clearInterval(simInterval); simInterval = null; simPaused = true; }
  else { simPaused = false; runSimulation(); }
  updateMatchUI();
}
function changeSpeed(dir) {
  const speeds = [30, 50, 100, 200, 400, 800];
  let idx = speeds.indexOf(simSpeed); if (idx < 0) idx = 2;
  idx = Math.max(0, Math.min(speeds.length-1, idx + dir));
  simSpeed = speeds[idx];
  if (simInterval) { clearInterval(simInterval); runSimulation(); }
  // force control rebuild
  const ctrl = document.getElementById('sim-controls');
  if (ctrl) ctrl.dataset.key = '';
  updateMatchUI();
}
function skipToEnd() {
  if (!simMatch || simMatch.status === 'finished') return;
  if (simInterval) { clearInterval(simInterval); simInterval = null; }
  simPaused = false;
  const m = simMatch;
  const target = m.aet ? 120 : 90;
  while (m.minute < target && m.status !== 'finished') { m.minute++; processMinute(m); }
  if (m.status !== 'finished') {
    if (!m.aet) finishRegulation(m);
    else finishExtraTime(m);
  }
}

function runSimulation() {
  if (simInterval) clearInterval(simInterval);
  simPaused = false;
  simInterval = setInterval(() => {
    if (!simMatch || simMatch.status === 'finished') { clearInterval(simInterval); simInterval = null; return; }
    simMatch.minute = (simMatch.minute || 0) + 1;
    processMinute(simMatch);
    updateMatchUI();
    if (simMatch.minute >= 90 && !simMatch.aet) {
      clearInterval(simInterval); simInterval = null; finishRegulation(simMatch);
    } else if (simMatch.aet && simMatch.minute >= 120) {
      clearInterval(simInterval); simInterval = null; finishExtraTime(simMatch);
    }
  }, simSpeed);
}

function processMinute(m) {
  const home = getTeam(m.homeId), away = getTeam(m.awayId);
  const redCount = (m.redCards || {home:0,away:0});
  const avgOverall = tid => { const ps = DB.players.filter(p => p.teamId === tid); return ps.length ? ps.reduce((n,p)=>n+(Number(p.overall)||50),0)/ps.length : 65; };
  const hA = home.strength/10 * (0.75 + avgOverall(m.homeId)/400) * Math.max(0.55, 1-(redCount.home||0)*0.12);
  const aA = away.strength/10 * (0.75 + avgOverall(m.awayId)/400) * Math.max(0.55, 1-(redCount.away||0)*0.12);
  const hChance = Math.max(0.001, Math.min(0.08, 0.012 + (hA-aA)*0.008));
  const aChance = Math.max(0.001, Math.min(0.08, 0.010 + (aA-hA)*0.008));
  const hP = DB.players.filter(p => p.teamId === m.homeId && (p.position==='DEL'||p.position==='MED'));
  const aP = DB.players.filter(p => p.teamId === m.awayId && (p.position==='DEL'||p.position==='MED'));
  if (Math.random() < hChance) {
    m.homeScore++;
    const scorer = hP.length ? hP[Math.floor(Math.random()*hP.length)].name : 'Jugador';
    m.events.push({ min:m.minute, type:'goal', text:`Gol de ${home.abbr} (${scorer})` });
  }
  if (Math.random() < aChance) {
    m.awayScore++;
    const scorer = aP.length ? aP[Math.floor(Math.random()*aP.length)].name : 'Jugador';
    m.events.push({ min:m.minute, type:'goal', text:`Gol de ${away.abbr} (${scorer})` });
  }
  if (Math.random() < 0.008) {
    const team = Math.random()<0.5?home:away;
    m.events.push({ min:m.minute, type:'yellow', text:`Amarilla (${team.abbr})` });
  }
  if (Math.random() < 0.001) {
    const isHome = Math.random()<0.5; const team = isHome ? home : away;
    m.redCards = m.redCards || {home:0,away:0}; m.redCards[isHome?'home':'away']++;
    m.events.push({ min:m.minute, type:'red', text:`Roja (${team.abbr})` });
  }
}

function getMatchConfig(m) {
  const c = DB.competitions.find(x => x.id === m.competitionId);
  return c?.formatConfig || c?.config || {};
}

function finishRegulation(m) {
  const cfg = getMatchConfig(m);
  const isKO = m.phase === 'knockout' || m.phase === 'repechaje';
  const needsWinner = isKO || cfg.allowDraw === false;
  if (needsWinner && m.homeScore === m.awayScore) {
    if (cfg.extraTime !== false) {
      m.aet = true;
      m.events.push({ min:90, type:'info', text:'Tiempo extra' });
      updateMatchUI();
      simInterval = setInterval(() => {
        m.minute++; processMinute(m); updateMatchUI();
        if (m.minute >= 120) { clearInterval(simInterval); simInterval = null; finishExtraTime(m); }
      }, simSpeed);
      return;
    } else if (cfg.penalties !== false) { doPenalties(m); return; }
    else { m.events.push({min:90,type:'info',text:'Empate sin método de desempate: partido pendiente de resolución'}); m.status = 'pending'; save(); updateMatchUI(); return; }
  }
  completeMatch(m);
}

function finishExtraTime(m) {
  const cfg = getMatchConfig(m);
  if (m.homeScore === m.awayScore && cfg.penalties !== false) {
    m.events.push({ min:120, type:'info', text:'Definición por penales' });
    doPenalties(m);
  } else if (m.homeScore === m.awayScore && (m.phase === 'knockout' || m.phase === 'repechaje')) { m.status = 'pending'; save(); updateMatchUI(); return; }
  else completeMatch(m);
}

function doPenalties(m) {
  let h=0, a=0;
  const home = getTeam(m.homeId), away = getTeam(m.awayId);
  for (let i=1; i<=5; i++) {
    if (Math.random()<0.75) { h++; m.events.push({min:120,type:'pen',text:`Penal ${i} ${home.abbr} — Gol`}); }
    else m.events.push({min:120,type:'pen',text:`Penal ${i} ${home.abbr} — Fallo`});
    if (Math.random()<0.75) { a++; m.events.push({min:120,type:'pen',text:`Penal ${i} ${away.abbr} — Gol`}); }
    else m.events.push({min:120,type:'pen',text:`Penal ${i} ${away.abbr} — Fallo`});
  }
  let i=6;
  while (h===a) {
    if (Math.random()<0.75) { h++; m.events.push({min:120,type:'pen',text:`Penal ${i} ${home.abbr} — Gol`}); }
    else m.events.push({min:120,type:'pen',text:`Penal ${i} ${home.abbr} — Fallo`});
    if (Math.random()<0.75) { a++; m.events.push({min:120,type:'pen',text:`Penal ${i} ${away.abbr} — Gol`}); }
    else m.events.push({min:120,type:'pen',text:`Penal ${i} ${away.abbr} — Fallo`});
    i++;
  }
  m.pensHome = h; m.pensAway = a;
  completeMatch(m);
}

function completeMatch(m) {
  // If was previously finished, reverse standings first
  const wasFinished = m._wasFinished;
  m.status = 'finished';
  if (simInterval) { clearInterval(simInterval); simInterval = null; }
  const c = DB.competitions.find(x => x.id === m.competitionId);
  if (m.phase === 'league' || m.phase === 'group') {
    if (!wasFinished) updateStandings(c, m);
  }
  if (m.phase === 'knockout') advanceBracket(c, m);
  if (m.phase === 'repechaje') handleRepechajeResult(m);

  if (c.type === 'groups_knockout' && m.phase === 'group') {
    const gm = DB.matches.filter(x => x.competitionId === c.id && x.phase === 'group');
    if (gm.every(x => x.status === 'finished') && !c.bracket) generateKnockoutFromGroups(c);
  }
  // Multi-phase advance
  if (c.type === 'multi' && c.formatConfig?.phases) advanceMultiPhase(c);
  save();
  // force control rebuild
  const ctrl = document.getElementById('sim-controls');
  if (ctrl) ctrl.dataset.key = '';
  updateMatchUI();
  toast(`${getTeam(m.homeId).abbr} ${m.homeScore}–${m.awayScore} ${getTeam(m.awayId).abbr}`);
}

function updateStandings(c, m, reverse) {
  const hs = c.standings[m.homeId], as = c.standings[m.awayId];
  if (!hs || !as) return;
  const cfg = c.formatConfig || {};
  const ptsW = cfg.ptsWin ?? 3, ptsD = cfg.ptsDraw ?? 1, ptsL = cfg.ptsLoss ?? 0;
  const ptsWET = cfg.ptsWinET ?? ptsW;
  const usedET = !!m.aet && m.pensHome == null;
  const wPts = usedET ? ptsWET : ptsW;

  const sign = reverse ? -1 : 1;
  hs.played += sign; as.played += sign;
  hs.gf += sign * m.homeScore; hs.ga += sign * m.awayScore;
  as.gf += sign * m.awayScore; as.ga += sign * m.homeScore;

  let hWin = m.homeScore > m.awayScore || (m.pensHome != null && m.pensHome > m.pensAway);
  let aWin = m.awayScore > m.homeScore || (m.pensAway != null && m.pensAway > m.pensHome);

  if (hWin) { hs.won += sign; as.lost += sign; hs.pts += sign * wPts; as.pts += sign * ptsL; }
  else if (aWin) { as.won += sign; hs.lost += sign; as.pts += sign * wPts; hs.pts += sign * ptsL; }
  else { hs.drawn += sign; as.drawn += sign; hs.pts += sign * ptsD; as.pts += sign * ptsD; }
}

function advanceBracket(c, m) {
  if (!c.bracket) return;
  if (m.homeScore === m.awayScore && m.pensHome == null) return;
  const winnerId = m.pensHome != null ? (m.pensHome > m.pensAway ? m.homeId : m.awayId) : (m.homeScore > m.awayScore ? m.homeId : m.awayId);
  const ri = c.bracket.findIndex(r => r.matches.includes(m.id));
  if (ri < 0) return;
  if (ri === c.bracket.length - 1) { c.status = 'finished'; c.championId = winnerId; toast(`Campeón: ${getTeam(winnerId)?.name || 'Equipo'}`); return; }
  const mi = c.bracket[ri].matches.indexOf(m.id);
  const nextMatchId = c.bracket[ri + 1].matches[Math.floor(mi / 2)];
  const nextMatch = DB.matches.find(x => x.id === nextMatchId);
  if (nextMatch) { if (mi % 2 === 0) nextMatch.homeId = winnerId; else nextMatch.awayId = winnerId; }
  else {
    // Both paths can be byes; carry the winner into the next round recursively.
    const nextSlot = Math.floor(mi / 2);
    if (ri + 1 === c.bracket.length - 1) { c.status = 'finished'; c.championId = winnerId; }
    else {
      const targetId = c.bracket[ri + 2].matches[Math.floor(nextSlot / 2)];
      const target = DB.matches.find(x => x.id === targetId);
      if (target) { if (nextSlot % 2 === 0) target.homeId = winnerId; else target.awayId = winnerId; }
    }
  }
}

function handleRepechajeResult(m) {
  let winnerId, loserId;
  if (m.pensHome != null) {
    winnerId = m.pensHome > m.pensAway ? m.homeId : m.awayId;
    loserId = m.pensHome > m.pensAway ? m.awayId : m.homeId;
  } else {
    winnerId = m.homeScore >= m.awayScore ? m.homeId : m.awayId;
    loserId = m.homeScore >= m.awayScore ? m.awayId : m.homeId;
  }
  const c = DB.competitions.find(x => x.id === m.competitionId);
  if (!c.destinations) c.destinations = {};
  if (!c.destinations.repechajeWinners) c.destinations.repechajeWinners = [];
  if (!c.destinations.repechajeLosers) c.destinations.repechajeLosers = [];
  c.destinations.repechajeWinners = c.destinations.repechajeWinners.filter(id => id !== m._previousWinner);
  c.destinations.repechajeLosers = c.destinations.repechajeLosers.filter(id => id !== m._previousLoser);
  m._previousWinner = winnerId; m._previousLoser = loserId;
  c.destinations.repechajeWinners.push(winnerId);
  c.destinations.repechajeLosers.push(loserId);
  // Also update linked
  if (m.linkedCompId) {
    const lc = DB.competitions.find(x => x.id === m.linkedCompId);
    if (lc) {
      if (!lc.destinations) lc.destinations = {};
      if (!lc.destinations.repechajeWinners) lc.destinations.repechajeWinners = [];
      if (!lc.destinations.repechajeLosers) lc.destinations.repechajeLosers = [];
      lc.destinations.repechajeWinners.push(winnerId);
      lc.destinations.repechajeLosers.push(loserId);
    }
  }
}

function rebuildBracketFromMatch(c, m) {
  const ri = c.bracket?.findIndex(r => r.matches.includes(m.id)) ?? -1;
  if (ri < 0) return advanceBracket(c, m);
  resetBracketAfterMatch(c, m);
  c.bracket[ri].matches.map(id => DB.matches.find(x => x.id === id))
    .filter(x => x && x.status === 'finished').forEach(x => advanceBracket(c, x));
}

function resetBracketAfterMatch(c, m) {
  const ri = c.bracket?.findIndex(r => r.matches.includes(m.id)) ?? -1;
  if (ri < 0) return;
  for (let r = ri + 1; r < c.bracket.length; r++) {
    for (const id of c.bracket[r].matches) {
      const next = DB.matches.find(x => x.id === id);
      if (!next) continue;
      next.homeId = null; next.awayId = null; next.homeScore = 0; next.awayScore = 0;
      next.pensHome = null; next.pensAway = null; next.aet = false; next.status = 'pending'; next.events = [];
    }
  }
  c.status = 'active'; delete c.championId;
}

function removeRepechajeOutcome(m) {
  const c = DB.competitions.find(x => x.id === m.competitionId);
  const remove = comp => {
    if (!comp?.destinations) return;
    comp.destinations.repechajeWinners = (comp.destinations.repechajeWinners || []).filter(id => id !== m._previousWinner);
    comp.destinations.repechajeLosers = (comp.destinations.repechajeLosers || []).filter(id => id !== m._previousLoser);
  };
  remove(c); if (m.linkedCompId) remove(DB.competitions.find(x => x.id === m.linkedCompId));
  delete m._previousWinner; delete m._previousLoser;
}

// ========== MANUAL MATCH EDIT ==========
function saveMatchEdit(matchId) {
  const m = DB.matches.find(x => x.id === matchId);
  const c = DB.competitions.find(x => x.id === m.competitionId);
  if (m.phase === 'knockout' && c.bracket) resetBracketAfterMatch(c, m);
  if (m.phase === 'repechaje') removeRepechajeOutcome(m);
  // Reverse old standings if was finished
  if (m.status === 'finished' && (m.phase === 'league' || m.phase === 'group')) {
    updateStandings(c, m, true);
  }
  m.homeScore = +document.getElementById('m-hs').value || 0;
  m.awayScore = +document.getElementById('m-as').value || 0;
  const ph = document.getElementById('m-ph').value;
  const pa = document.getElementById('m-pa').value;
  m.pensHome = ph !== '' ? +ph : null;
  m.pensAway = pa !== '' ? +pa : null;
  m.aet = document.getElementById('m-aet').checked;
  const evText = document.getElementById('m-events').value.trim();
  m.events = evText ? evText.split('\n').map(line => {
    const match = line.match(/^(\d+)'?\s*(.*)/);
    return match ? { min:+match[1], type:'info', text:match[2] } : { min:0, type:'info', text:line };
  }) : [];
  m.status = 'finished';
  m._wasFinished = false;
  if (m.phase === 'league' || m.phase === 'group') updateStandings(c, m);
  if (m.phase === 'knockout') rebuildBracketFromMatch(c, m);
  if (m.phase === 'repechaje') { removeRepechajeOutcome(m); handleRepechajeResult(m); }
  save(); closeModal();
  if (currentScreen.view === 'match') { simMatch = m; buildMatchUI(); }
  else renderScreen();
  toast('Resultado guardado');
}

function clearMatchResult(matchId) {
  const m = DB.matches.find(x => x.id === matchId);
  const c = DB.competitions.find(x => x.id === m.competitionId);
  if (m.phase === 'knockout' && c.bracket) resetBracketAfterMatch(c, m);
  if (m.phase === 'repechaje') removeRepechajeOutcome(m);
  if (m.status === 'finished' && (m.phase === 'league' || m.phase === 'group')) {
    updateStandings(c, m, true);
  }
  m.homeScore = 0; m.awayScore = 0; m.events = []; m.minute = 0;
  m.aet = false; m.pensHome = null; m.pensAway = null; m.status = 'pending';
  if (m.phase === 'knockout' && c.bracket) { const ri = c.bracket.findIndex(r => r.matches.includes(m.id)); if (ri >= 0) c.bracket[ri].matches.map(id => DB.matches.find(x => x.id === id)).filter(x => x && x.status === 'finished').forEach(x => advanceBracket(c, x)); }
  save(); closeModal(); renderScreen(); toast('Resultado vaciado');
}

// ========== BATCH SIM ==========
function instantSim(m) {
  m.status = 'live'; m.homeScore = 0; m.awayScore = 0; m.events = []; m.minute = 0;
  m.aet = false; m.pensHome = null; m.pensAway = null; m.redCards = {home:0,away:0};
  for (let min = 1; min <= 90; min++) { m.minute = min; processMinute(m); }
  const cfg = getMatchConfig(m), isKO = m.phase === 'knockout' || m.phase === 'repechaje';
  if ((isKO || cfg.allowDraw === false) && m.homeScore === m.awayScore) {
    if (cfg.extraTime !== false) { m.aet = true; for (let min = 91; min <= 120; min++) { m.minute = min; processMinute(m); } }
    if (m.homeScore === m.awayScore) {
      if (cfg.penalties !== false) doPenalties(m);
      else { m.status = 'pending'; return; }
    }
  }
  m.status = 'finished';
  const c = DB.competitions.find(x => x.id === m.competitionId);
  if (m.phase === 'league' || m.phase === 'group') updateStandings(c, m);
  if (m.phase === 'knockout') advanceBracket(c, m);
  if (m.phase === 'repechaje') handleRepechajeResult(m);
  if (c?.type === 'multi') advanceMultiPhase(c);
}

function advanceMultiPhase(c) {
  const phases = c.formatConfig?.phases || [];
  if (c.type !== 'multi' || !phases.length) return;
  const active = DB.matches.filter(m => m.competitionId === c.id && m.phase !== 'repechaje');
  if (!active.length || active.some(m => m.status !== 'finished')) return;
  const completedPhaseCount = c.currentPhaseIndex || 0;
  if (completedPhaseCount + 1 >= phases.length) { c.status = 'finished'; return; }
  const next = phases[completedPhaseCount + 1];
  let advancing = [];
  if (next.from === 'qualifiers' || next.type === 'knockout') {
    advancing = getOrderedStandings(c);
    if (next.qualifiers) advancing = advancing.slice(0, Number(next.qualifiers));
  } else advancing = [...c.teamIds];
  c.currentPhaseIndex = completedPhaseCount + 1;
  if (next.type === 'knockout') { c.teamIds = advancing; generateCupFixtures(c); }
  else if (next.type === 'league') { c.teamIds = advancing; generateLeagueFixtures(c); }
  else if (next.type === 'groups') { c.teamIds = advancing; generateGroupsKnockout(c); }
}

function simNextMatch(compId) {
  const pending = DB.matches.filter(m => m.competitionId === compId && m.status === 'pending' && m.homeId && m.awayId && m.phase !== 'repechaje');
  if (!pending.length) return toast('No hay partidos pendientes');
  startMatchSim(pending[0].id);
}
function simAllMatches(compId) {
  if (!confirm('¿Simular todos los pendientes?')) return;
  const pending = DB.matches.filter(m => m.competitionId === compId && m.status === 'pending' && m.homeId && m.awayId && m.phase !== 'repechaje');
  pending.forEach(m => instantSim(m));
  const c = DB.competitions.find(x => x.id === compId);
  if (c.type === 'groups_knockout') {
    const gm = DB.matches.filter(x => x.competitionId === c.id && x.phase === 'group');
    if (gm.every(x => x.status === 'finished') && !c.bracket) generateKnockoutFromGroups(c);
  }
  save(); renderScreen(); toast(`${pending.length} simulados`);
}

// ========== EXPORT ==========
function exportData() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(DB,null,2)],{type:'application/json'}));
  a.download = `torneos-sim-${new Date().toISOString().slice(0,10)}.json`;
  a.click(); toast('Exportado');
}
function importData(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try { const d = JSON.parse(ev.target.result); const required = ['teams','players','federations','tournaments','seasons','competitions','matches','settings']; if (!d || required.some(k => !Array.isArray(d[k]) && k !== 'settings') || !d.settings || typeof d.settings !== 'object') throw new Error('Estructura JSON inválida'); const allIds = [...d.teams,...d.players,...d.federations,...d.tournaments,...d.seasons,...d.competitions,...d.matches].map(x=>Number(x.id)).filter(Number.isFinite); if (new Set(allIds).size !== allIds.length) throw new Error('Hay identificadores duplicados'); d.nextId = Math.max(Number(d.nextId)||1, ...allIds.map(x=>x+1)); Object.keys(DB).forEach(k=>delete DB[k]); Object.assign(DB,d); save(); location.reload(); }
    catch(err) { toast('Error: '+err.message); }
  };
  reader.readAsText(file);
}

// ========== KEYBOARD ==========
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const overlay = document.getElementById('modalOverlay');
    if (overlay.classList.contains('open')) {
      const btn = overlay.querySelector('.modal .btn:not(.btn-outline):not(.btn-danger):not(.btn-sm)');
      if (btn) { e.preventDefault(); btn.click(); }
    } else if (currentScreen.view === 'match' && simMatch?.status === 'finished') {
      e.preventDefault(); goBack();
    }
  }
  if (e.key === 'Escape') {
    if (document.getElementById('modalOverlay').classList.contains('open')) closeModal();
  }
});

// ========== INIT ==========
load();
// Setup modal overlay after DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => renderScreen());
} else {
  renderScreen();
}
