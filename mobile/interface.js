// Presentational helpers only. Reference codes and offline records stay unchanged.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
  back: '<path d="m14 5-7 7 7 7M7 12h13"/>',
  location: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  material: '<path d="m12 3 9 5v9l-9 5-9-5V8l9-5Z"/><path d="m3 8 9 5 9-5M12 13v9M7.5 5.5l9 5"/>',
  front: '<path d="M5 21V3m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0"/>',
  swap: '<path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4"/>',
  pending: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',
  warning: '<path d="m12 3 10 18H2L12 3ZM12 9v5M12 17h.01"/>',
  validate: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>'
};
export const interfaceSvg = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === 'back' ? '2.4' : '1.8'}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;

export function homeNoticeState({queue = [], busy = false, needsNetworkLogin = false, online = true, syncIssue = null} = {}) {
  const count = queue.length, review = queue.filter(r => r.deliveryState === 'needs_review' || r.error).length;
  const records = n => `${n} ${n === 1 ? 'REGISTRO' : 'REGISTROS'}`;
  if (needsNetworkLogin) return {kind:'validate', icon:'validate', title:['VALIDE A CONTA'], detail:'PARA RETOMAR O ENVIO', action:'validate'};
  if (review) return {kind:'review', icon:'warning', title:['ENVIO NÃO', 'CONCLUÍDO'], detail:`${records(review)} PARA REVISAR`, action:'pending'};
  if (!count) return syncIssue?.message ? {kind:'update', icon:'warning', title:['ATUALIZAÇÃO', 'PENDENTE'], detail:'DADOS ANTERIORES PRESERVADOS', action:'refresh'} : null;
  if (busy && online) return {kind:'sending', icon:'swap', title:['ENVIANDO…'], detail:`${records(count)} AGUARDANDO CONFIRMAÇÃO`, action:'pending'};
  if (online && (syncIssue || queue.some(r => r.lastSendError || ['unknown','blocked'].includes(r.deliveryState)))) return {kind:'failed', icon:'warning', title:['ENVIO NÃO', 'CONCLUÍDO'], detail:'REGISTROS SALVOS NO CELULAR', action:'pending'};
  return {kind:'pending', icon:'pending', title:[records(count), 'AGUARDANDO ENVIO'], detail:'SALVOS NO CELULAR', action:'pending'};
}

export function homeNoticeHTML(notice) {
  return `<section class="home-context home-notice" data-home-state="${notice.kind}" aria-label="AVISO DE ENVIO" aria-live="polite" aria-atomic="true"><button class="home-notice-content" type="button" ${notice.action === 'validate' ? 'id="validate-upload"' : ''} data-home-notice-action="${notice.action}" aria-label="${esc(notice.title.join(' ') + '. ' + notice.detail + '. ' + (notice.action === 'validate' ? 'VALIDAR ENVIO' : notice.action === 'refresh' ? 'ATUALIZAR DADOS' : 'VER DETALHES'))}">${interfaceSvg(notice.icon)}<strong>${notice.title.map(esc).join('<br>')}</strong><span>${esc(notice.detail)}</span></button></section>`;
}

export function referenceName(session, kind, code, materialCode = '') {
  if (!code) return '';
  if (kind === 'localCode') {
    const matches = (session.locations || []).filter(l => String(l.local_code) === String(code));
    return String((matches.find(l => String(l.material_code) === String(materialCode)) || matches[0])?.name || '').trim();
  }
  return String((session.materials || []).find(m => String(m.material_code) === String(code))?.material_name ||
    (session.locations || []).find(m => String(m.material_code) === String(code))?.material_name || '').trim();
}

export function contextPanel(context, {home = false, front = true, editable = true, session = {}} = {}) {
  const local = String(context.localCode || '—'), material = String(context.materialCode || '—');
  const localName = referenceName(session, 'localCode', context.localCode, context.materialCode);
  const materialName = referenceName(session, 'materialCode', context.materialCode);
  const workFront = context.workFront || 'NÃO INFORMADA';
  return `<section class="${home ? 'home-context' : 'context context-box'} compact-context" aria-label="LOCAL, MATERIAL E FRENTE"><div class="context-item" title="${esc('LOCAL DO MATERIAL ' + local + (localName ? ' - ' + localName : ''))}">${interfaceSvg('location')}<span>LOCAL <b>${esc(local)}</b></span></div><div class="context-item" title="${esc('MATERIAL ' + material + (materialName ? ' - ' + materialName : ''))}">${interfaceSvg('material')}<span>MATERIAL <b>${esc(material)}</b></span></div>${front ? `<div class="context-item context-front" title="${esc('FRENTE DE TRABALHO: ' + workFront)}">${interfaceSvg('front')}<span>${esc(workFront)}</span></div>` : ''}${editable ? `<button class="context-switch" id="${home ? 'change-home-context' : 'edit-context'}" type="button" aria-label="TROCAR LOCAL / MATERIAL / FRENTE" title="TROCAR LOCAL / MATERIAL / FRENTE">${interfaceSvg('swap')}</button>` : ''}</section>`;
}

export function backButtonHTML(returnToOccurrence = false) {
  return `<div class="back-row"><button class="secondary back-button" ${returnToOccurrence ? 'id="back-observation"' : 'data-screen="menu"'} type="button" aria-label="VOLTAR" title="VOLTAR">${interfaceSvg('back')}</button></div>`;
}

export function referenceFieldHTML(kind, label, code = '') {
  const list = kind === 'localCode' ? 'locations' : 'materials';
  return `<label>${esc(label)}<span class="reference-field"><input name="${kind}" type="text" inputmode="numeric" pattern="[0-9]{1,30}" required maxlength="30" value="${esc(code)}" list="${list}" data-reference="${kind}" autocomplete="off"><span class="reference-display" aria-hidden="true"></span></span></label>`;
}

export function bindReferenceFields(root, session) {
  const inputs = [...root.querySelectorAll('input[data-reference]')];
  const update = () => {
    for (const input of inputs) {
      const name = referenceName(session, input.dataset.reference, input.value, input.form?.elements.materialCode?.value);
      const text = input.value + (name ? ' - ' + name : '');
      const wrapper = input.parentElement;
      wrapper.classList.toggle('has-name', Boolean(name));
      wrapper.querySelector('.reference-display').textContent = text;
      input.title = text;
    }
  };
  for (const input of inputs) input.addEventListener('input', update);
  update();
}

const availableFleets = fleets => [...new Map(fleets.filter(f => f.active).map(f => [String(f.id), f])).values()]
  .sort((a, b) => String(a.id).localeCompare(String(b.id), 'pt-BR', {numeric:true}));

export function fleetSearchHTML(fleets, value = '') {
  return `<label>FROTA<input name="fleet" type="text" inputmode="numeric" pattern="[0-9]{1,30}" required maxlength="30" value="${esc(value)}" autocomplete="off" data-fleet-search aria-controls="fleet-suggestions" aria-describedby="fleet-search-status"></label><div class="fleet-search-results"><div class="fleet-suggestions" id="fleet-suggestions" role="group" aria-label="FROTAS ENCONTRADAS" hidden></div><p id="fleet-search-status" role="status">${availableFleets(fleets).length ? '' : 'CATÁLOGO SEM FROTAS. CONECTE PARA ATUALIZAR.'}</p></div>`;
}

export function bindFleetSearch(root, fleets) {
  const catalog = availableFleets(fleets);
  for (const input of root.querySelectorAll('input[data-fleet-search]')) {
    const form = input.closest('form'), results = form.querySelector('.fleet-suggestions'), status = form.querySelector('#fleet-search-status');
    const update = () => {
      input.value = input.value.replace(/\D/g, '');
      const prefix = input.value, matches = prefix ? catalog.filter(f => String(f.id).startsWith(prefix)) : [];
      results.innerHTML = matches.slice(0, 8).map(f => `<button type="button" class="fleet-suggestion" data-fleet-code="${esc(f.id)}" aria-label="FROTA ${esc(f.id)}">${esc(f.id)}</button>`).join('');
      results.hidden = matches.length === 0;
      status.textContent = !catalog.length ? 'CATÁLOGO SEM FROTAS. CONECTE PARA ATUALIZAR.' : prefix && !matches.length ? 'FROTA NÃO ENCONTRADA.' : '';
      for (const button of results.querySelectorAll('button')) button.onclick = () => {
        input.value = button.dataset.fleetCode;
        input.dispatchEvent(new Event('input', {bubbles:true}));
        results.hidden = true;
        input.blur();
      };
    };
    input.addEventListener('input', update);
    update();
  }
}
