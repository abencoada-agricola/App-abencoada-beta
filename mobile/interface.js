// Presentational helpers only. Reference codes and offline records stay unchanged.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
  back: '<path d="m14 5-7 7 7 7M7 12h13"/>',
  location: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  material: '<path d="m12 3 9 5v9l-9 5-9-5V8l9-5Z"/><path d="m3 8 9 5 9-5M12 13v9M7.5 5.5l9 5"/>',
  front: '<path d="M5 21V3m0 1c5-4 9 4 14 0v10c-5 4-9-4-14 0"/>',
  swap: '<path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4"/>'
};
export const interfaceSvg = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === 'back' ? '2.4' : '1.8'}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;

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
