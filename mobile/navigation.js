const svg = content => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + content + '</svg>';
export const shellIcons = {
 home: svg('<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>'),
 logout: svg('<path d="M9 4H4v16h5M9 12h12m-4-4 4 4-4 4"/>'),
 check: svg('<path d="m5 12 4 4L19 6"/>'),
 cloud: svg('<path d="M7 18H6a4 4 0 0 1-1-8 7 7 0 0 1 13-2 5 5 0 0 1 0 10h-1M12 21V11m-4 4 4-4 4 4"/>'),
 info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>'),
 chevron: svg('<path d="m9 5 7 7-7 7"/>')
};
export function setAppearance(theme) {
 if (!['light','dark'].includes(theme)) throw Error('Aparência inválida.');
 localStorage.setItem('abencoada-beta-mobile-theme',theme);
 document.documentElement.dataset.theme=theme;
 window.dispatchEvent(new Event('app-theme-change'));
}
export function settingsHTML({theme,version,escape}) {
 return '<section class="settings-content"><h1>Configurações</h1><section class="settings-card"><h2>Aparência</h2><div class="appearance-options" role="group" aria-label="Modo de cor">' + [['light','Claro'],['dark','Escuro']].map(([id,label]) => '<button type="button" class="appearance-choice" data-appearance="'+id+'" aria-pressed="'+(theme===id)+'">'+label+(theme===id ? shellIcons.check : '')+'</button>').join('') + '</div></section><section class="settings-card settings-links"><button type="button" data-screen="pending">'+shellIcons.cloud+'<span><b>Conexão e envios</b><small>Ver registros pendentes</small></span>'+shellIcons.chevron+'</button><button type="button" data-screen="about">'+shellIcons.info+'<span><b>Sobre o aplicativo</b><small>'+escape(version)+'</small></span>'+shellIcons.chevron+'</button></section><div id="settings-account"></div></section>';
}
