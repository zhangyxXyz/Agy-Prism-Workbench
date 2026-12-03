// Ch35 Prism Workbench Standalone Chat Client (Code / Chat switcher, outside-of-project standalone sessions, zero HTML-sink)
(function (root, factory) {
  try {
    const prev = (typeof window !== 'undefined' && window.__agPrismWbChat) || (root && root.__agPrismWbChat);
    if (prev && typeof prev.destroy === 'function') prev.destroy();
  } catch {}
  const api = factory(root);
  if (root) root.__agPrismWbChat = api;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismWbChat = api;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function (G) {
  'use strict';

  const STYLE_ID = 'ag-prism-wb-chat-css';
  const ROOT_ATTR = 'data-ag-wb-chat-owned';
  const STORAGE_MODE_KEY = 'ag-prism:wb-chat-mode';
  const OUTSIDE_PROJECT_ID = 'outside-of-project';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const LOCALES = Object.freeze({
    'zh-CN': {
      newChat: '\u65b0\u5efa\u5bf9\u8bdd',
      searchPh: '\u641c\u7d22\u72ec\u7acb\u5bf9\u8bdd...',
      searchTitle: '\u641c\u7d22\u5bf9\u8bdd',
      empty: '\u6682\u65e0\u72ec\u7acb\u5bf9\u8bdd\uff0c\u70b9\u51fb\u4e0a\u65b9\u300c\u65b0\u5efa\u5bf9\u8bdd\u300d\u5f00\u59cb',
      emptySearch: '\u672a\u627e\u5230\u5339\u914d\u7684\u5bf9\u8bdd',
      pinnedSec: '\u7f6e\u9876',
      chatsSec: '\u5bf9\u8bdd',
      archived: '\u5df2\u5f52\u6863',
      untitled: '\u65b0\u5bf9\u8bdd',
      moreTitle: '\u66f4\u591a\u64cd\u4f5c',
      rename: '\u91cd\u547d\u540d',
      pin: '\u7f6e\u9876',
      unpin: '\u53d6\u6d88\u7f6e\u9876',
      archive: '\u5f52\u6863',
      unarchive: '\u53d6\u6d88\u5f52\u6863',
      del: '\u5220\u9664',
      renameTitle: '\u91cd\u547d\u540d\u5bf9\u8bdd',
      renamePh: '\u8f93\u5165\u65b0\u6807\u9898',
      delTitle: '\u5220\u9664\u5bf9\u8bdd',
      delBody: '\u786e\u5b9a\u8981\u6c38\u4e45\u5220\u9664\u300c{0}\u300d\u5417\uff1f\u6b64\u64cd\u4f5c\u65e0\u6cd5\u64a4\u9500\u3002',
      cancel: '\u53d6\u6d88',
      save: '\u4fdd\u5b58',
      confirmDel: '\u786e\u8ba4\u5220\u9664',
      justNow: '\u521a\u521a',
    },
    'zh-TW': {
      newChat: '\u65b0\u589e\u5c0d\u8a71',
      searchPh: '\u641c\u5c0b\u7368\u7acb\u5c0d\u8a71...',
      searchTitle: '\u641c\u5c0b\u5c0d\u8a71',
      empty: '\u66ab\u7121\u7368\u7acb\u5c0d\u8a71\uff0c\u9ede\u64ca\u4e0a\u65b9\u300c\u65b0\u589e\u5c0d\u8a71\u300d\u958b\u59cb',
      emptySearch: '\u627e\u4e0d\u5230\u7b26\u5408\u7684\u5c0d\u8a71',
      pinnedSec: '\u7f6e\u9802',
      chatsSec: '\u5c0d\u8a71',
      archived: '\u5df2\u5c01\u5b58',
      untitled: '\u65b0\u5c0d\u8a71',
      moreTitle: '\u66f4\u591a\u64cd\u4f5c',
      rename: '\u91cd\u65b0\u547d\u540d',
      pin: '\u7f6e\u9802',
      unpin: '\u53d6\u6d88\u7f6e\u9802',
      archive: '\u5c01\u5b58',
      unarchive: '\u53d6\u6d88\u5c01\u5b58',
      del: '\u522a\u9664',
      renameTitle: '\u91cd\u65b0\u547d\u540d\u5c0d\u8a71',
      renamePh: '\u8f38\u5165\u65b0\u6a19\u984c',
      delTitle: '\u522a\u9664\u5c0d\u8a71',
      delBody: '\u78ba\u5b9a\u8981\u6c38\u4e45\u522a\u9664\u300c{0}\u300d\u55ce\uff1f\u6b64\u64cd\u4f5c\u7121\u6cd5\u5fa9\u539f\u3002',
      cancel: '\u53d6\u6d88',
      save: '\u5132\u5b58',
      confirmDel: '\u78ba\u8a8d\u522a\u9664',
      justNow: '\u525b\u525b',
    },
    en: {
      newChat: 'New Chat',
      searchPh: 'Search chats...',
      searchTitle: 'Search chats',
      empty: 'No standalone chats yet. Click "New Chat" above to start.',
      emptySearch: 'No matching chats',
      pinnedSec: 'Pinned',
      chatsSec: 'Chats',
      archived: 'Archived',
      untitled: 'New Chat',
      moreTitle: 'More actions',
      rename: 'Rename',
      pin: 'Pin',
      unpin: 'Unpin',
      archive: 'Archive',
      unarchive: 'Unarchive',
      del: 'Delete',
      renameTitle: 'Rename chat',
      renamePh: 'Enter new title',
      delTitle: 'Delete chat',
      delBody: 'Permanently delete "{0}"? This action cannot be undone.',
      cancel: 'Cancel',
      save: 'Save',
      confirmDel: 'Delete',
      justNow: 'now',
    },
    ja: {
      newChat: '\u65b0\u3057\u3044\u30c1\u30e3\u30c3\u30c8',
      searchPh: '\u30c1\u30e3\u30c3\u30c8\u3092\u691c\u7d22...',
      searchTitle: '\u30c1\u30e3\u30c3\u30c8\u3092\u691c\u7d22',
      empty: '\u72ec\u7acb\u30c1\u30e3\u30c3\u30c8\u306f\u307e\u3060\u3042\u308a\u307e\u305b\u3093\u3002\u4e0a\u306e\u300c\u65b0\u3057\u3044\u30c1\u30e3\u30c3\u30c8\u300d\u304b\u3089\u958b\u59cb\u3067\u304d\u307e\u3059\u3002',
      emptySearch: '\u4e00\u81f4\u3059\u308b\u30c1\u30e3\u30c3\u30c8\u304c\u3042\u308a\u307e\u305b\u3093',
      pinnedSec: '\u30d4\u30f3\u7559\u3081',
      chatsSec: '\u30c1\u30e3\u30c3\u30c8',
      archived: '\u30a2\u30fc\u30ab\u30a4\u30d6\u6e08\u307f',
      untitled: '\u65b0\u3057\u3044\u30c1\u30e3\u30c3\u30c8',
      moreTitle: '\u305d\u306e\u4ed6\u306e\u64cd\u4f5c',
      rename: '\u540d\u524d\u3092\u5909\u66f4',
      pin: '\u30d4\u30f3\u7559\u3081',
      unpin: '\u30d4\u30f3\u7559\u3081\u89e3\u9664',
      archive: '\u30a2\u30fc\u30ab\u30a4\u30d6',
      unarchive: '\u30a2\u30fc\u30ab\u30a4\u30d6\u89e3\u9664',
      del: '\u524a\u9664',
      renameTitle: '\u30c1\u30e3\u30c3\u30c8\u540d\u3092\u5909\u66f4',
      renamePh: '\u65b0\u3057\u3044\u30bf\u30a4\u30c8\u30eb\u3092\u5165\u529b',
      delTitle: '\u30c1\u30e3\u30c3\u30c8\u3092\u524a\u9664',
      delBody: '\u300c{0}\u300d\u3092\u5b8c\u5168\u306b\u524a\u9664\u3057\u307e\u3059\u304b\uff1f\u3053\u306e\u64cd\u4f5c\u306f\u53d6\u308a\u6d88\u305b\u307e\u305b\u3093\u3002',
      cancel: '\u30ad\u30e3\u30f3\u30bb\u30eb',
      save: '\u4fdd\u5b58',
      confirmDel: '\u524a\u9664',
      justNow: '\u4eca',
    },
    ko: {
      newChat: '\uc0c8 \ub300\ud654',
      searchPh: '\ub300\ud654 \uac80\uc0c9...',
      searchTitle: '\ub300\ud654 \uac80\uc0c9',
      empty: '\ub3c5\ub9bd \ub300\ud654\uac00 \uc5c6\uc2b5\ub2c8\ub2e4. \uc704\uc758 "\uc0c8 \ub300\ud654"\ub97c \ub20c\ub7ec \uc2dc\uc791\ud558\uc138\uc694.',
      emptySearch: '\uc77c\uce58\ud558\ub294 \ub300\ud654\uac00 \uc5c6\uc2b5\ub2c8\ub2e4',
      pinnedSec: '\uace0\uc815\ub428',
      chatsSec: '\ub300\ud654',
      archived: '\ubcf4\uad00\ub428',
      untitled: '\uc0c8 \ub300\ud654',
      moreTitle: '\ub354 \ubcf4\uae30',
      rename: '\uc774\ub984 \ubcc0\uacbd',
      pin: '\uace0\uc815',
      unpin: '\uace0\uc815 \ud574\uc81c',
      archive: '\ubcf4\uad00',
      unarchive: '\ubcf4\uad00 \ud574\uc81c',
      del: '\uc0ad\uc81c',
      renameTitle: '\ub300\ud654 \uc774\ub984 \ubcc0\uacbd',
      renamePh: '\uc0c8 \uc81c\ubaa9 \uc785\ub825',
      delTitle: '\ub300\ud654 \uc0ad\uc81c',
      delBody: '"{0}"\uc744(\ub97c) \uc601\uad6c\uc801\uc73c\ub85c \uc0ad\uc81c\ud558\uc2dc\uaca0\uc2b5\ub2c8\uae4c? \ub418\ub3cc\ub9b4 \uc218 \uc5c6\uc2b5\ub2c8\ub2e4.',
      cancel: '\ucde8\uc18c',
      save: '\uc800\uc7a5',
      confirmDel: '\uc0ad\uc81c',
      justNow: '\ubc29\uae08',
    },
    es: {
      newChat: 'Nuevo chat',
      searchPh: 'Buscar chats...',
      searchTitle: 'Buscar chats',
      empty: 'No hay chats independientes. Haz clic en "Nuevo chat" arriba.',
      emptySearch: 'Sin coincidencias',
      pinnedSec: 'Fijados',
      chatsSec: 'Chats',
      archived: 'Archivados',
      untitled: 'Nuevo chat',
      moreTitle: 'Mas acciones',
      rename: 'Renombrar',
      pin: 'Fijar',
      unpin: 'Desfijar',
      archive: 'Archivar',
      unarchive: 'Desarchivar',
      del: 'Eliminar',
      renameTitle: 'Renombrar chat',
      renamePh: 'Nuevo titulo',
      delTitle: 'Eliminar chat',
      delBody: 'Eliminar permanentemente "{0}"? Esta accion no se puede deshacer.',
      cancel: 'Cancelar',
      save: 'Guardar',
      confirmDel: 'Eliminar',
      justNow: 'ahora',
    },
    fr: {
      newChat: 'Nouveau chat',
      searchPh: 'Rechercher...',
      searchTitle: 'Rechercher',
      empty: 'Aucun chat autonome. Cliquez sur "Nouveau chat" ci-dessus.',
      emptySearch: 'Aucun resultat',
      pinnedSec: 'Epingles',
      chatsSec: 'Chats',
      archived: 'Archives',
      untitled: 'Nouveau chat',
      moreTitle: 'Plus d actions',
      rename: 'Renommer',
      pin: 'Epingler',
      unpin: 'Desepingler',
      archive: 'Archiver',
      unarchive: 'Desarchiver',
      del: 'Supprimer',
      renameTitle: 'Renommer le chat',
      renamePh: 'Nouveau titre',
      delTitle: 'Supprimer le chat',
      delBody: 'Supprimer definitivement "{0}" ? Cette action est irreversible.',
      cancel: 'Annuler',
      save: 'Enregistrer',
      confirmDel: 'Supprimer',
      justNow: 'a l instant',
    },
    de: {
      newChat: 'Neuer Chat',
      searchPh: 'Chats suchen...',
      searchTitle: 'Chats suchen',
      empty: 'Noch keine eigenstaendigen Chats. Oben auf "Neuer Chat" klicken.',
      emptySearch: 'Keine Treffer',
      pinnedSec: 'Angeheftet',
      chatsSec: 'Chats',
      archived: 'Archiviert',
      untitled: 'Neuer Chat',
      moreTitle: 'Weitere Aktionen',
      rename: 'Umbenennen',
      pin: 'Anheften',
      unpin: 'Loesen',
      archive: 'Archivieren',
      unarchive: 'Dearchivieren',
      del: 'Loeschen',
      renameTitle: 'Chat umbenennen',
      renamePh: 'Neuer Titel',
      delTitle: 'Chat loeschen',
      delBody: '"{0}" dauerhaft loeschen? Dies kann nicht rueckgaengig gemacht werden.',
      cancel: 'Abbrechen',
      save: 'Speichern',
      confirmDel: 'Loeschen',
      justNow: 'jetzt',
    },
    tr: {
      newChat: 'Yeni sohbet',
      searchPh: 'Sohbetlerde ara...',
      searchTitle: 'Sohbetlerde ara',
      empty: 'Henuz bagimsiz sohbet yok. Baslamak icin yukaridan "Yeni sohbet"e tiklayin.',
      emptySearch: 'Eslesen sohbet yok',
      pinnedSec: 'Sabitlenenler',
      chatsSec: 'Sohbetler',
      archived: 'Arsivlenenler',
      untitled: 'Yeni sohbet',
      moreTitle: 'Diger islemler',
      rename: 'Yeniden adlandir',
      pin: 'Sabitle',
      unpin: 'Sabitlemeyi kaldir',
      archive: 'Arsivle',
      unarchive: 'Arsivden cikar',
      del: 'Sil',
      renameTitle: 'Sohbeti yeniden adlandir',
      renamePh: 'Yeni baslik girin',
      delTitle: 'Sohbeti sil',
      delBody: '"{0}" kalici olarak silinsin mi? Bu islem geri alinamaz.',
      cancel: 'Iptal',
      save: 'Kaydet',
      confirmDel: 'Sil',
      justNow: 'simdi',
    },
  });

  const CSS_TEXT = [
    'html .ag-wb-chat-native-hidden:not(#_),.ag-wb-chat-native-hidden{display:none!important}',
    '.ag-wb-chat-row-hidden{display:none!important}',
    '.ag-wb-chat-group-hidden{display:none!important}',
    '.ag-wb-chat-dock{--ag-wc-track:rgba(0,0,0,.28);--ag-wc-track-sh:inset 0 1px 2px rgba(0,0,0,.30);--ag-wc-pill:linear-gradient(180deg,rgba(255,255,255,.115),rgba(255,255,255,.065));--ag-wc-pill-bd:rgba(255,255,255,.085);--ag-wc-pill-sh:0 2px 6px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,255,255,.12);--ag-wc-bd:rgba(255,255,255,.065);--ag-wc-fg:var(--foreground,#ECECEA);--ag-wc-muted:var(--muted-foreground,#9B9A94);--ag-wc-accent:var(--primary,#6CA6F0);--ag-wc-hover:rgba(255,255,255,.055);padding:4px 8px 8px;flex-shrink:0}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dock,html[data-ag-cs-theme="light"] .ag-wb-chat-pane{--ag-wc-track:rgba(15,23,42,.055);--ag-wc-track-sh:inset 0 1px 2px rgba(15,23,42,.06);--ag-wc-pill:#FFFFFF;--ag-wc-pill-bd:rgba(15,23,42,.06);--ag-wc-pill-sh:0 1px 4px rgba(15,23,42,.10),0 .5px 1px rgba(15,23,42,.05);--ag-wc-bd:rgba(15,23,42,.08);--ag-wc-fg:#0F172A;--ag-wc-muted:#64748B;--ag-wc-accent:#2563EB;--ag-wc-hover:rgba(15,23,42,.05)}',
    '.ag-wb-chat-seg{position:relative;display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:3px;border-radius:10px;background:var(--ag-wc-track);border:1px solid var(--ag-wc-bd);box-shadow:var(--ag-wc-track-sh);gap:2px}',
    '.ag-wb-chat-thumb{position:absolute;top:3px;bottom:3px;left:3px;width:calc(50% - 4px);border-radius:7px;background:var(--ag-wc-pill);border:1px solid var(--ag-wc-pill-bd);box-shadow:var(--ag-wc-pill-sh);box-sizing:border-box;transition:transform 220ms cubic-bezier(.22,1,.36,1);pointer-events:none}',
    '.ag-wb-chat-seg[data-mode="chat"] .ag-wb-chat-thumb{transform:translateX(calc(100% + 2px))}',
    '.ag-wb-chat-mode-btn{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:26px;padding:0 8px;border:0;border-radius:7px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 54%,transparent);font-size:12.5px;font-weight:450;letter-spacing:.01em;line-height:1;cursor:pointer;transition:color 150ms ease;user-select:none;white-space:nowrap}',
    '.ag-wb-chat-mode-btn > svg{display:block;flex-shrink:0;opacity:.76;transition:color 160ms ease,opacity 160ms ease}',
    '.ag-wb-chat-mode-btn > span{display:block;line-height:1}',
    '.ag-wb-chat-mode-btn:hover{color:color-mix(in srgb,var(--ag-wc-fg) 84%,transparent)}',
    '.ag-wb-chat-mode-btn:hover > svg{opacity:.92}',
    '.ag-wb-chat-mode-btn[data-active="1"]{color:var(--ag-wc-fg);font-weight:500}',
    '.ag-wb-chat-mode-btn[data-active="1"] > svg{opacity:1}',
    '.ag-wb-chat-mode-btn[data-mode-btn="code"][data-active="1"] > svg{color:#60A5FA}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-mode-btn[data-mode-btn="code"][data-active="1"] > svg{color:#2563EB}',
    '.ag-wb-chat-mode-btn[data-mode-btn="chat"][data-active="1"] > svg{color:#34D399}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-mode-btn[data-mode-btn="chat"][data-active="1"] > svg{color:#059669}',
    '.ag-wb-chat-pane{--ag-wc-fg:var(--foreground,#ECECEA);--ag-wc-muted:var(--muted-foreground,#9B9A94);--ag-wc-accent:var(--primary,#6CA6F0);--ag-wc-hover:rgba(255,255,255,.055);--ag-wc-active:rgba(255,255,255,.085);--ag-wc-bd:rgba(255,255,255,.08);display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow:hidden;padding:0 8px 10px}',
    '.ag-wb-chat-pane[data-active="0"]{display:none}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-pane{--ag-wc-active:rgba(15,23,42,.07)}',
    '.ag-wb-chat-head{display:flex;align-items:center;gap:2px;padding:0 0 2px;flex-shrink:0}',
    '.ag-wb-chat-new-btn{flex:1 1 auto;min-width:0;display:inline-flex;align-items:center;gap:10px;height:32px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 86%,transparent);font-size:13.5px;font-weight:450;cursor:pointer;text-align:left;transition:background 130ms ease,color 130ms ease}',
    '.ag-wb-chat-new-btn:hover{background:var(--ag-wc-hover);color:var(--ag-wc-fg)}',
    '.ag-wb-chat-icon-btn{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 52%,transparent);cursor:pointer;flex-shrink:0;transition:background 130ms ease,color 130ms ease}',
    '.ag-wb-chat-icon-btn:hover,.ag-wb-chat-icon-btn[data-active="1"]{background:var(--ag-wc-hover);color:var(--ag-wc-fg)}',
    '.ag-wb-chat-search-wrap{display:none;padding:4px 0 6px;flex-shrink:0}',
    '.ag-wb-chat-search-wrap[data-open="1"]{display:block}',
    '.ag-wb-chat-search-box{display:flex;align-items:center;gap:7px;height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--ag-wc-bd);background:rgba(128,128,128,.08);color:var(--ag-wc-muted)}',
    '.ag-wb-chat-search-inp{flex:1 1 auto;min-width:0;border:0;background:transparent;color:var(--ag-wc-fg);font-size:12.5px;outline:0}',
    '.ag-wb-chat-list{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:2px;padding-top:4px;padding-right:1px}',
    '.ag-wb-chat-empty{padding:20px 10px;font-size:12.5px;line-height:1.5;color:color-mix(in srgb,var(--ag-wc-fg) 48%,transparent);text-align:center}',
    '.ag-wb-chat-sec-head{width:100%;display:flex;align-items:center;gap:4px;min-height:24px;padding:4px 6px 4px 10px;margin-top:12px;margin-bottom:2px;border:0;border-radius:6px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 50%,transparent);font-size:12px;font-weight:450;letter-spacing:.01em;text-align:left;user-select:none}',
    '.ag-wb-chat-sec-head[data-first="1"]{margin-top:8px}',
    'button.ag-wb-chat-sec-head{cursor:pointer;transition:color 130ms ease}',
    'button.ag-wb-chat-sec-head:hover{color:color-mix(in srgb,var(--ag-wc-fg) 76%,transparent)}',
    '.ag-wb-chat-sec-body{display:flex;flex-direction:column;gap:2px}',
    '.ag-wb-chat-sec-body[hidden]{display:none}',
    '.ag-wb-chat-row-wrap{position:relative;display:flex;align-items:center;min-height:32px;border-radius:8px;color:color-mix(in srgb,var(--ag-wc-fg) 84%,transparent);transition:background-color .14s ease,color .14s ease}',
    '.ag-wb-chat-row-wrap:hover:not([data-active="1"]){background:var(--ag-wc-hover);color:var(--ag-wc-fg)}',
    '.ag-wb-chat-row-wrap[data-active="1"]{border-radius:8px;background-color:var(--ag-wc-active);color:var(--ag-wc-fg);font-weight:450}',
    '.ag-wb-chat-row-wrap[data-running="1"]{color:var(--ag-wc-fg);font-weight:450}',
    '.ag-wb-chat-row{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;min-height:32px;padding:5px 10px;border:0;background:transparent;color:inherit;font-size:13.5px;font-weight:inherit;text-align:left;cursor:pointer}',
    '.ag-wb-chat-row-title{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ag-wb-chat-row-right{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;margin-left:6px}',
    '.ag-wb-chat-row-time{flex-shrink:0;font-size:11px;font-weight:400;color:color-mix(in srgb,var(--ag-wc-fg) 42%,transparent);font-variant-numeric:tabular-nums}',
    '.ag-wb-chat-row-wrap:hover .ag-wb-chat-row-right{display:none}',
    '.ag-wb-chat-row-acts{display:none;align-items:center;gap:1px;padding-right:4px;flex-shrink:0}',
    '.ag-wb-chat-row-wrap:hover .ag-wb-chat-row-acts,.ag-wb-chat-row-acts:focus-within{display:inline-flex}',
    '.ag-wb-chat-row-act{width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 56%,transparent);cursor:pointer;flex-shrink:0;transition:background 120ms ease,color 120ms ease}',
    '.ag-wb-chat-row-act:hover{background:rgba(128,128,128,.18);color:var(--ag-wc-fg)}',
    '.ag-wb-chat-row-act[data-on="1"]{color:var(--ag-wc-fg)}',
    '.ag-wb-chat-dot{width:6px;height:6px;border-radius:999px;flex-shrink:0}',
    '.ag-wb-chat-dot[data-kind="unread"]{background:#60A5FA;box-shadow:0 0 6px rgba(96,165,250,.55)}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dot[data-kind="unread"]{background:#2F75C3;box-shadow:0 0 5px rgba(47,117,195,.45)}',
    '.ag-wb-chat-dot[data-kind="error"]{background:#EF4444;box-shadow:0 0 6px rgba(239,68,68,.55)}',
    '@keyframes agWbChatDot4{0%,100%{opacity:.26}25%{opacity:1}55%{opacity:.52}}',
    '.ag-wb-chat-dot4{display:inline-grid;grid-template-columns:repeat(2,3.5px);grid-template-rows:repeat(2,3.5px);gap:2px;width:9px;height:9px;align-items:center;justify-items:center;flex-shrink:0;color:#60A5FA}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-dot4{color:#2F75C3}',
    '.ag-wb-chat-dot4 i{display:block;width:3.5px;height:3.5px;border-radius:999px;background:currentColor;animation:agWbChatDot4 1.15s ease-in-out infinite}',
    '.ag-wb-chat-dot4 i:nth-child(1){animation-delay:0s}',
    '.ag-wb-chat-dot4 i:nth-child(2){animation-delay:.28s}',
    '.ag-wb-chat-dot4 i:nth-child(4){animation-delay:.56s}',
    '.ag-wb-chat-dot4 i:nth-child(3){animation-delay:.84s}',
    'html[data-ag-cs-style][data-ag-cs-motion="off"] .ag-wb-chat-dot4 i{animation:none!important}',
    'html[data-ag-cs-style][data-ag-cs-blur-p="1"] .ag-wb-chat-dot4 i{animation-play-state:paused!important}',
    '@media (prefers-reduced-motion:reduce){html[data-ag-cs-style]:not([data-ag-cs-ignore-rm="1"]) .ag-wb-chat-dot4 i{animation:none!important}}',
    '.ag-wb-chat-arch-sec{margin-top:4px}',
    '.ag-wb-chat-arch-cnt{margin-left:auto;font-size:11px;font-variant-numeric:tabular-nums;opacity:.75}',
    '.ag-wb-chat-pop{position:fixed;z-index:2147483000;min-width:146px;padding:4px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#1F1F1D;color:#ECECEA;box-shadow:0 12px 30px rgba(0,0,0,.42);display:flex;flex-direction:column;gap:1px}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-pop{background:#FFFFFF;color:#0F172A;border-color:rgba(15,23,42,.12);box-shadow:0 12px 28px rgba(15,23,42,.16)}',
    '.ag-wb-chat-menu-btn{display:flex;align-items:center;gap:8px;height:28px;padding:0 9px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:12px;text-align:left;cursor:pointer;white-space:nowrap}',
    '.ag-wb-chat-menu-btn:hover{background:rgba(128,128,128,.16)}',
    '.ag-wb-chat-menu-btn[data-danger="1"]{color:#E5534B}',
    '.ag-wb-chat-modal-bg{position:fixed;inset:0;z-index:2147483010;background:rgba(0,0,0,.46);display:flex;align-items:center;justify-content:center;padding:16px}',
    '.ag-wb-chat-modal{width:100%;max-width:340px;padding:16px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:#1F1F1D;color:#ECECEA;box-shadow:0 18px 46px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:12px}',
    'html[data-ag-cs-theme="light"] .ag-wb-chat-modal{background:#FFFFFF;color:#0F172A;border-color:rgba(15,23,42,.12)}',
    '.ag-wb-chat-modal-title{margin:0;font-size:14px;font-weight:600}',
    '.ag-wb-chat-modal-body{margin:0;font-size:12.5px;line-height:1.5;opacity:.82}',
    '.ag-wb-chat-modal-inp{height:32px;padding:0 10px;border-radius:8px;border:1px solid rgba(148,163,184,.28);background:rgba(128,128,128,.10);color:inherit;font-size:12.5px;outline:0}',
    '.ag-wb-chat-modal-inp:focus{border-color:var(--primary,#6CA6F0)}',
    '.ag-wb-chat-modal-acts{display:flex;justify-content:flex-end;gap:8px}',
    '.ag-wb-chat-modal-btn{height:30px;padding:0 13px;border-radius:7px;border:1px solid rgba(148,163,184,.24);background:transparent;color:inherit;font-size:12px;font-weight:500;cursor:pointer}',
    '.ag-wb-chat-modal-btn[data-variant="primary"]{border-color:transparent;background:#5B9DF9;color:#FFFFFF}',
    '.ag-wb-chat-modal-btn[data-variant="danger"]{border-color:transparent;background:#E5534B;color:#FFFFFF}',
  ].join('\n');

  let destroyed = false;
  let activeCfg = { wbChatMode: 'on' };
  let activeMode = 'code';
  let searchOpen = false;
  let searchQuery = '';
  let searchComposing = false;
  let archivedOpen = false;
  let pinnedOpen = true;
  let lastCodeProjectId = '';
  let lastCodeView = '';
  let lastChatView = '';
  let lastListSig = '';
  let isMutating = false;
  let renderTimer = null;
  let discoveryTimer = null;
  let discoveryAttempts = 0;

  let hostStore = null;
  let hostRouter = null;
  let hostLsWrapper = null;
  let hostServices = null;
  let unsubStore = null;
  let unsubRouter = null;
  let busUnsub = null;
  let mo = null;

  let modeDockEl = null;
  let modeDockRefs = null;
  let chatPaneEl = null;
  let chatPaneRefs = null;
  let parkedNativeNodes = [];
  let activePopover = null;
  let activeModal = null;
  let standaloneIdSet = new Set();

  function getDoc() {
    return typeof document !== 'undefined' ? document : null;
  }

  function isEnabled(cfg) {
    if (!cfg || typeof cfg !== 'object') return true;
    return cfg.wbChatMode !== 'off' && cfg.wbChatMode !== false;
  }

  function normalizeLang(raw) {
    const s = String(raw || '').trim().toLowerCase().replace(/_/g, '-');
    if (!s || s === 'auto') return 'zh-CN';
    if (s === 'zh-tw' || s === 'zh-hk' || s === 'zh-mo' || s.startsWith('zh-hant')) return 'zh-TW';
    if (s.startsWith('zh') || s === 'yue' || s.startsWith('yue-')) return 'zh-CN';
    if (s.startsWith('ja') || s.startsWith('jp')) return 'ja';
    if (s.startsWith('ko') || s.startsWith('kr')) return 'ko';
    if (s.startsWith('es')) return 'es';
    if (s.startsWith('fr')) return 'fr';
    if (s.startsWith('de')) return 'de';
    if (s.startsWith('tr')) return 'tr';
    return 'en';
  }

  function getLang() {
    const doc = getDoc();
    const htmlLang = doc?.documentElement?.getAttribute?.('data-ag-cs-lang');
    if (htmlLang) return normalizeLang(htmlLang);
    const navLang = typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en';
    return normalizeLang(navLang);
  }

  function T(key, ...args) {
    const lang = getLang();
    const table = LOCALES[lang] || LOCALES.en;
    let v = table[key] !== undefined ? table[key] : LOCALES.en[key] || '';
    for (let i = 0; i < args.length; i++) {
      v = v.split(`{${i}}`).join(String(args[i]));
    }
    return v;
  }

  function el(doc, tag, cls, txt) {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (txt !== undefined && txt !== null) node.textContent = String(txt);
    return node;
  }

  function markOwned(node) {
    if (node && typeof node.setAttribute === 'function') {
      node.setAttribute(ROOT_ATTR, '1');
      node.setAttribute('data-ag-prism-owned', '1');
    }
    return node;
  }

  function svgIcon(doc, kind, size) {
    const s = Number(size) || 14;
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', String(s));
    svg.setAttribute('height', String(s));
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.5');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const addPath = (d) => {
      const p = doc.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    };
    if (kind === 'briefcase') {
      addPath('M5.75 4.75V3.5a1.25 1.25 0 0 1 1.25-1.25h2a1.25 1.25 0 0 1 1.25 1.25v1.25');
      const rect = doc.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', '2');
      rect.setAttribute('y', '4.75');
      rect.setAttribute('width', '12');
      rect.setAttribute('height', '8.75');
      rect.setAttribute('rx', '1.75');
      svg.appendChild(rect);
      addPath('M2 8.5h12');
    } else if (kind === 'code') {
      addPath('M5.5 4.5L2 8l3.5 3.5');
      addPath('M10.5 4.5L14 8l-3.5 3.5');
      addPath('M9 3.5L7 12.5');
    } else if (kind === 'chat') {
      addPath('M8 2.25a5.75 5.75 0 1 0 3.53 10.28l2.22.57-.57-2.22A5.75 5.75 0 0 0 8 2.25Z');
    } else if (kind === 'compose') {
      addPath('M8.5 3H4a1.5 1.5 0 0 0-1.5 1.5v7.5A1.5 1.5 0 0 0 4 13.5h7.5A1.5 1.5 0 0 0 13 12V7.5');
      addPath('M11.6 2.4a1.3 1.3 0 0 1 1.85 1.85L8 9.7l-2.3.5.5-2.3 5.4-5.5Z');
    } else if (kind === 'plus') {
      addPath('M8 3.25v9.5');
      addPath('M3.25 8h9.5');
    } else if (kind === 'search') {
      const c = doc.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', '7.25');
      c.setAttribute('cy', '7.25');
      c.setAttribute('r', '4.25');
      svg.appendChild(c);
      addPath('M10.5 10.5L13.5 13.5');
    } else if (kind === 'more') {
      for (const cx of ['3.5', '8', '12.5']) {
        const c = doc.createElementNS(SVG_NS, 'circle');
        c.setAttribute('cx', cx);
        c.setAttribute('cy', '8');
        c.setAttribute('r', '1.1');
        c.setAttribute('fill', 'currentColor');
        c.setAttribute('stroke', 'none');
        svg.appendChild(c);
      }
    } else if (kind === 'pin') {
      addPath('M9.8 2.7l3.5 3.5-1.2 1.2-.8-.2-2.2 2.2.3 1.6-1.1 1.1-2.2-2.2-2.7 2.7');
      addPath('M6.6 6.8l2.2-2.2-.2-.8 1.2-1.1');
    } else if (kind === 'archive') {
      addPath('M2.5 3.5h11v2.5h-11z');
      addPath('M3.5 6v6.5h9V6');
      addPath('M6.5 9h3');
    } else if (kind === 'chevRight') {
      addPath('M6 4l4 4-4 4');
    } else if (kind === 'chevDown') {
      addPath('M4 6l4 4 4-4');
    } else if (kind === 'edit') {
      addPath('M11.2 2.8l2 2-7.4 7.4-2.5.5.5-2.5 7.4-7.4z');
    } else if (kind === 'trash') {
      addPath('M3 4.5h10');
      addPath('M6 4.5V3h4v1.5');
      addPath('M4.5 4.5l.6 8.5h5.8l.6-8.5');
    }
    return svg;
  }

  function runGuarded(fn) {
    isMutating = true;
    try {
      return fn();
    } finally {
      isMutating = false;
    }
  }

  function ensureStyle(doc) {
    if (!doc || !doc.head) return;
    let st = doc.getElementById(STYLE_ID);
    if (!st) {
      st = doc.createElement('style');
      st.id = STYLE_ID;
      markOwned(st);
      st.textContent = CSS_TEXT;
      doc.head.appendChild(st);
    } else if (st.textContent !== CSS_TEXT) {
      st.textContent = CSS_TEXT;
    }
  }

  function parseTsMs(raw) {
    if (raw === null || raw === undefined || raw === '') return 0;
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw <= 0) return 0;
      return raw < 1e11 ? Math.floor(raw * 1000) : Math.floor(raw);
    }
    if (typeof raw === 'string') {
      const s = raw.trim();
      if (!s) return 0;
      if (/^\d+(?:\.\d+)?$/.test(s)) {
        const n = Number(s);
        return Number.isFinite(n) && n > 0 ? (n < 1e11 ? Math.floor(n * 1000) : Math.floor(n)) : 0;
      }
      const p = Date.parse(s);
      return Number.isFinite(p) && p > 0 ? p : 0;
    }
    if (typeof raw === 'object') {
      const sec = Number(raw.seconds ?? raw.sec);
      if (Number.isFinite(sec) && sec > 0) {
        const nanos = Number(raw.nanos || 0);
        return Math.floor(sec * 1000 + (Number.isFinite(nanos) ? nanos / 1e6 : 0));
      }
    }
    return 0;
  }

  function formatRelTime(tsMs) {
    if (!tsMs || !Number.isFinite(tsMs)) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - tsMs) / 1000));
    if (diffSec < 60) return T('justNow');
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d`;
    const mos = Math.floor(days / 30);
    return `${mos}mo`;
  }

  function isTopLevelSummary(s) {
    if (!s || typeof s !== 'object') return false;
    const meta = s.trajectoryMetadata || {};
    if (meta.parentConversationId || meta.isBattleModeFork) return false;
    if (meta.sourceMetadata && meta.sourceMetadata.hideFromConversationList) return false;
    const tt = s.trajectoryType;
    if (tt === 'SIDE_QUESTION' || tt === 'COMMIT_MESSAGE_GENERATION' || tt === 2 || tt === 3) return false;
    return true;
  }

  function isStandaloneChatSummary(s) {
    if (!isTopLevelSummary(s)) return false;
    const meta = s.trajectoryMetadata || {};
    const pid = String(s.projectId || meta.projectId || '').trim();
    if (pid === OUTSIDE_PROJECT_ID) return true;
    const wsLen = (Array.isArray(s.workspaces) ? s.workspaces.length : 0) + (Array.isArray(meta.workspaces) ? meta.workspaces.length : 0);
    if (!pid && wsLen === 0) return true;
    return false;
  }

  function computeStatus(s, cid, st) {
    const stNum = typeof s.status === 'number' ? s.status : -1;
    const stStr = String(s.status || s.runStatus || s.cascadeStatus || '').toUpperCase();
    const isRunning =
      !s.killed &&
      (stNum === 2 ||
        stNum === 3 ||
        stNum === 4 ||
        Boolean(s.hasRunningSubagents) ||
        ((stNum === 0 || stNum === 1) && Boolean(s.notFullyIdle)) ||
        stStr.includes('RUNNING') ||
        s.isRunning === true);
    if (isRunning) return 'running';
    const isError =
      stNum === 5 ||
      stNum === 6 ||
      s.latestExecutorTerminationReason === 1 ||
      stStr.includes('ERROR') ||
      stStr.includes('FAIL') ||
      Boolean(s.error || s.lastError || s.errorMessage);
    if (isError) return 'error';
    const localViews = st?.conversation?.localLastViewedTimes || {};
    const activeId = getCurrentRouteCascadeId();
    const lastMod = parseTsMs(s.lastModifiedTime);
    const lastView = Math.max(parseTsMs(s.annotations?.lastUserViewTime), parseTsMs(localViews[cid]));
    const unread = Boolean(s.annotations?.markedAsUnread) || (activeId !== cid && lastMod > 0 && lastMod > lastView);
    if (unread) return 'unread';
    return 'idle';
  }

  function readStandaloneSessions() {
    const active = [];
    const archived = [];
    const nextStandaloneIds = new Set();
    if (!hostStore || typeof hostStore.getState !== 'function') {
      return { active, archived, standaloneIds: nextStandaloneIds };
    }
    try {
      const st = hostStore.getState();
      const sums = st?.trajectorySummaries?.summaries || {};
      const entries = Object.entries(sums);
      for (let i = 0; i < entries.length; i++) {
        const [cid, s] = entries[i];
        if (!cid || !isStandaloneChatSummary(s)) continue;
        nextStandaloneIds.add(cid);
        const isArch = Boolean(s.archived || s.annotations?.archived);
        const updatedAt = parseTsMs(s.lastModifiedTime) || parseTsMs(s.updatedAt) || parseTsMs(s.createdTime) || 0;
        const item = {
          cascadeId: cid,
          title: String(s.annotations?.title || s.summary || s.title || '').trim() || T('untitled'),
          pinned: Boolean(s.annotations?.pinned),
          archived: isArch,
          updatedAt,
          status: isArch ? 'idle' : computeStatus(s, cid, st),
        };
        if (isArch) archived.push(item);
        else active.push(item);
      }
    } catch {}
    const byPinThenTime = (a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    };
    active.sort(byPinThenTime);
    archived.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    standaloneIdSet = nextStandaloneIds;
    return { active, archived, standaloneIds: nextStandaloneIds };
  }

  function getSessionOwnerMode(cid) {
    if (!cid || typeof cid !== 'string') return 'code';
    if (standaloneIdSet.has(cid)) return 'chat';
    try {
      const s = hostStore?.getState?.()?.trajectorySummaries?.summaries?.[cid];
      if (s) return isStandaloneChatSummary(s) ? 'chat' : 'code';
    } catch {}
    return 'code';
  }

  function getCurrentLocation() {
    if (hostRouter && hostRouter.state && hostRouter.state.location) {
      return {
        pathname: String(hostRouter.state.location.pathname || ''),
        search: hostRouter.state.location.search || {},
      };
    }
    const loc = typeof location !== 'undefined' ? location : null;
    const search = {};
    if (loc && loc.search) {
      try {
        const sp = new URLSearchParams(loc.search);
        sp.forEach((v, k) => { search[k] = v; });
      } catch {}
    }
    return { pathname: String(loc?.pathname || ''), search };
  }

  function getCurrentRouteCascadeId() {
    const { pathname } = getCurrentLocation();
    const m = pathname.match(/^\/c\/([^/?#]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function getHostLsClient() {
    const pms = hostServices?.core?.projectManagementService;
    if (pms && pms.lsClient && typeof pms.lsClient === 'object') return pms.lsClient;
    const core = hostServices?.core;
    if (core && core.lsClient && typeof core.lsClient === 'object') return core.lsClient;
    return null;
  }

  async function updateAnnotations(cid, annotations) {
    const ls = getHostLsClient();
    try {
      if (hostLsWrapper && typeof hostLsWrapper.updateConversationAnnotations === 'function') {
        await hostLsWrapper.updateConversationAnnotations([cid], annotations, true);
        return true;
      }
      if (ls && typeof ls.updateConversationAnnotations === 'function') {
        await ls.updateConversationAnnotations({
          cascadeIds: [cid],
          annotations,
          mergeAnnotations: true,
        });
        return true;
      }
    } catch {}
    return false;
  }

  async function deleteTrajectory(cid) {
    const ls = getHostLsClient();
    try {
      if (hostLsWrapper && typeof hostLsWrapper.deleteCascadeTrajectory === 'function') {
        await hostLsWrapper.deleteCascadeTrajectory(cid);
        return true;
      }
      if (ls && typeof ls.deleteCascadeTrajectory === 'function') {
        await ls.deleteCascadeTrajectory({ cascadeId: cid });
        return true;
      }
    } catch {}
    return false;
  }

  function navigateToConversation(cid) {
    if (!cid) return;
    if (hostRouter && typeof hostRouter.navigate === 'function') {
      try {
        void hostRouter.navigate({ to: '/c/$cascadeId', params: { cascadeId: cid } });
        return;
      } catch {
        try {
          void hostRouter.navigate({ to: `/c/${encodeURIComponent(cid)}` });
          return;
        } catch {}
      }
    }
    const doc = getDoc();
    const link = doc?.querySelector?.(`[data-testid="conversation-row-sidebar"][data-cascade-id="${cid}"] a[href]`);
    if (link && typeof link.click === 'function') link.click();
  }

  function openNewStandaloneChat() {
    if (hostRouter && typeof hostRouter.navigate === 'function') {
      try {
        void hostRouter.navigate({
          to: '/',
          search: { project: OUTSIDE_PROJECT_ID },
        });
      } catch {
        try {
          void hostRouter.navigate({ to: `/?project=${OUTSIDE_PROJECT_ID}` });
        } catch {}
      }
    }
    setTimeout(() => {
      if (destroyed) return;
      const doc = getDoc();
      const inp = doc?.querySelector?.('[data-testid="agent-input-box"] [contenteditable="true"], [data-testid="agent-input-box"] textarea');
      if (inp && typeof inp.focus === 'function') {
        try { inp.focus(); } catch {}
      }
    }, 80);
  }

  function discoverHostContexts() {
    const doc = getDoc();
    if (!doc) return false;
    const rootEl = doc.getElementById('root') || (doc.body && doc.body.firstElementChild) || null;
    if (!rootEl) return false;
    const fk = Object.keys(rootEl).find((k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$'));
    if (!fk) return false;

    const q = [rootEl[fk]];
    let head = 0;
    let visited = 0;
    while (head < q.length && visited < 8000) {
      const cur = q[head++];
      if (!cur || typeof cur !== 'object') continue;
      visited++;
      if (cur.tag === 10 && cur.memoizedProps && cur.memoizedProps.value) {
        const v = cur.memoizedProps.value;
        if (!hostStore && v.store && typeof v.store.getState === 'function' && typeof v.store.subscribe === 'function') {
          hostStore = v.store;
        }
        if (!hostRouter && typeof v.navigate === 'function' && v.state && v.state.location) {
          hostRouter = v;
        }
        if (!hostServices && v.core && v.core.projectManagementService) {
          hostServices = v;
        }
        if (
          !hostLsWrapper &&
          typeof v.sendUserCascadeMessage === 'function' &&
          typeof v.startCascade === 'function' &&
          typeof v.deleteCascadeTrajectory === 'function'
        ) {
          hostLsWrapper = v;
        }
      }
      if (hostStore && hostRouter && hostServices && hostLsWrapper) break;
      if (cur.child) q.push(cur.child);
      if (cur.sibling) q.push(cur.sibling);
    }

    if (hostStore && !unsubStore) {
      try {
        unsubStore = hostStore.subscribe(() => scheduleRender());
      } catch {
        unsubStore = null;
      }
    }
    if (hostRouter && !unsubRouter && typeof hostRouter.subscribe === 'function') {
      try {
        unsubRouter = hostRouter.subscribe('onResolved', () => {
          if (destroyed) return;
          const loc = getCurrentLocation();
          const proj = loc.search && typeof loc.search.project === 'string' ? loc.search.project : '';
          if (loc.pathname === '/' && proj && proj !== OUTSIDE_PROJECT_ID) {
            lastCodeProjectId = proj;
          }
          if (loc.pathname.startsWith('/c/')) {
            const cid = getCurrentRouteCascadeId();
            if (cid) {
              if (getSessionOwnerMode(cid) === 'chat') lastChatView = loc.pathname;
              else lastCodeView = loc.pathname;
            }
          }
          scheduleRender();
        });
      } catch {
        unsubRouter = null;
      }
    }
    return Boolean(hostStore && hostRouter);
  }

  function resolveSidebarSlots(doc) {
    const nativeList = doc.querySelector('[data-testid="conversation-list-sidebar"]');
    if (!nativeList || !nativeList.parentElement) return null;
    const nav =
      doc.querySelector('div[role="navigation"][aria-label="Sidebar"]') ||
      (typeof nativeList.closest === 'function' ? nativeList.closest('[role="navigation"]') : null) ||
      nativeList.parentElement;
    if (!nav) return null;
    const rawChildren = Array.from(nav.children).filter(
      (c) => c && c.getAttribute && c.getAttribute(ROOT_ATTR) !== '1' && c.getAttribute('data-ag-prism-sidebar-root') !== '1'
    );
    let headerSlot = null;
    let codeBodySlots = [];
    if (rawChildren.length >= 4 && rawChildren[0] && !rawChildren[0].contains(nativeList)) {
      headerSlot = rawChildren[0];
      let endIdx = rawChildren.length;
      const last = rawChildren[endIdx - 1];
      if (last && !last.contains(nativeList)) {
        const lr = typeof last.getBoundingClientRect === 'function' ? last.getBoundingClientRect() : null;
        if (!lr || (lr.height > 0 && lr.height <= 220) || last.id === 'ag-prism-wb-sidebar-footer' || Boolean(last.querySelector?.('#ag-prism-wb-sidebar-footer, [data-testid="settings-button"]'))) {
          endIdx -= 1;
          const prev = rawChildren[endIdx - 1];
          if (prev && !prev.contains(nativeList)) {
            const pr = typeof prev.getBoundingClientRect === 'function' ? prev.getBoundingClientRect() : null;
            if (pr && pr.height <= 4) endIdx -= 1;
          }
        }
      }
      codeBodySlots = rawChildren.slice(1, endIdx);
    } else {
      codeBodySlots = [nativeList];
    }
    if (codeBodySlots.length === 0) codeBodySlots = [nativeList];
    return { nav, nativeList, headerSlot, codeBodySlots };
  }

  function closePopover() {
    if (activePopover) {
      try { activePopover.remove(); } catch {}
      activePopover = null;
    }
  }

  function closeModal() {
    if (activeModal) {
      try { activeModal.remove(); } catch {}
      activeModal = null;
    }
  }

  function openPopover(doc, anchorEl, items) {
    closePopover();
    const pop = markOwned(el(doc, 'div', 'ag-wb-chat-pop'));
    pop.setAttribute('role', 'menu');
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const b = el(doc, 'button', 'ag-wb-chat-menu-btn');
      b.type = 'button';
      if (it.danger) b.setAttribute('data-danger', '1');
      if (it.icon) b.appendChild(svgIcon(doc, it.icon, 13));
      b.appendChild(el(doc, 'span', '', it.label));
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closePopover();
        it.onClick();
      });
      pop.appendChild(b);
    }
    doc.body.appendChild(pop);
    activePopover = pop;
    const rect = anchorEl && typeof anchorEl.getBoundingClientRect === 'function' ? anchorEl.getBoundingClientRect() : null;
    const pr = typeof pop.getBoundingClientRect === 'function' ? pop.getBoundingClientRect() : { width: 150, height: 120 };
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 800;
    let left = rect ? rect.left : 24;
    let top = rect ? rect.bottom + 4 : 80;
    if (left + pr.width > vw - 8) left = Math.max(8, vw - pr.width - 8);
    if (top + pr.height > vh - 8 && rect) top = Math.max(8, rect.top - pr.height - 4);
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  }

  function openRenameModal(doc, item) {
    closeModal();
    const bg = markOwned(el(doc, 'div', 'ag-wb-chat-modal-bg'));
    const box = el(doc, 'div', 'ag-wb-chat-modal');
    box.appendChild(el(doc, 'h3', 'ag-wb-chat-modal-title', T('renameTitle')));
    const inp = el(doc, 'input', 'ag-wb-chat-modal-inp');
    inp.type = 'text';
    inp.maxLength = 140;
    inp.value = item.title || '';
    inp.placeholder = T('renamePh');
    box.appendChild(inp);
    const acts = el(doc, 'div', 'ag-wb-chat-modal-acts');
    const cBtn = el(doc, 'button', 'ag-wb-chat-modal-btn', T('cancel'));
    cBtn.type = 'button';
    const sBtn = el(doc, 'button', 'ag-wb-chat-modal-btn', T('save'));
    sBtn.type = 'button';
    sBtn.setAttribute('data-variant', 'primary');
    const submit = async () => {
      const next = String(inp.value || '').trim();
      if (!next) return;
      closeModal();
      await updateAnnotations(item.cascadeId, { title: next });
      scheduleRender();
    };
    cBtn.addEventListener('click', closeModal);
    sBtn.addEventListener('click', () => { void submit(); });
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); void submit(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); closeModal(); }
    });
    bg.addEventListener('click', (ev) => { if (ev.target === bg) closeModal(); });
    acts.appendChild(cBtn);
    acts.appendChild(sBtn);
    box.appendChild(acts);
    bg.appendChild(box);
    doc.body.appendChild(bg);
    activeModal = bg;
    setTimeout(() => { try { inp.focus(); inp.select(); } catch {} }, 16);
  }

  function openDeleteModal(doc, item) {
    closeModal();
    const bg = markOwned(el(doc, 'div', 'ag-wb-chat-modal-bg'));
    const box = el(doc, 'div', 'ag-wb-chat-modal');
    box.appendChild(el(doc, 'h3', 'ag-wb-chat-modal-title', T('delTitle')));
    box.appendChild(el(doc, 'p', 'ag-wb-chat-modal-body', T('delBody', item.title || item.cascadeId)));
    const acts = el(doc, 'div', 'ag-wb-chat-modal-acts');
    const cBtn = el(doc, 'button', 'ag-wb-chat-modal-btn', T('cancel'));
    cBtn.type = 'button';
    const dBtn = el(doc, 'button', 'ag-wb-chat-modal-btn', T('confirmDel'));
    dBtn.type = 'button';
    dBtn.setAttribute('data-variant', 'danger');
    cBtn.addEventListener('click', closeModal);
    dBtn.addEventListener('click', async () => {
      closeModal();
      const wasActive = getCurrentRouteCascadeId() === item.cascadeId;
      await deleteTrajectory(item.cascadeId);
      if (wasActive) openNewStandaloneChat();
      scheduleRender();
    });
    bg.addEventListener('click', (ev) => { if (ev.target === bg) closeModal(); });
    acts.appendChild(cBtn);
    acts.appendChild(dBtn);
    box.appendChild(acts);
    bg.appendChild(box);
    doc.body.appendChild(bg);
    activeModal = bg;
  }

  function setMode(nextMode) {
    const mode = nextMode === 'chat' ? 'chat' : 'code';
    if (mode === activeMode) return;
    activeMode = mode;
    try { localStorage.setItem(STORAGE_MODE_KEY, mode); } catch {}
    const loc = getCurrentLocation();
    if (mode === 'chat') {
      if (loc.pathname === '/' && loc.search?.project !== OUTSIDE_PROJECT_ID) {
        openNewStandaloneChat();
      }
    } else {
      if (loc.pathname === '/' && loc.search?.project === OUTSIDE_PROJECT_ID && hostRouter && typeof hostRouter.navigate === 'function') {
        try {
          if (lastCodeProjectId) void hostRouter.navigate({ to: '/', search: { project: lastCodeProjectId } });
          else void hostRouter.navigate({ to: '/', search: {} });
        } catch {}
      }
    }
    renderAll();
    try { (G.__agPrismWbSidebarFooter || window.__agPrismWbSidebarFooter)?.sync?.(); } catch {}
  }

  function ensureModeDock(doc, slots) {
    const { nav, headerSlot } = slots;
    const insertBeforeNode = headerSlot ? headerSlot.nextSibling : nav.firstChild;
    if (!modeDockEl || modeDockEl.parentElement !== nav) {
      if (modeDockEl) { try { modeDockEl.remove(); } catch {} }
      const dock = markOwned(el(doc, 'div', 'ag-wb-chat-dock'));
      dock.setAttribute('data-testid', 'prism-wb-chat-mode-dock');
      const seg = el(doc, 'div', 'ag-wb-chat-seg');
      seg.setAttribute('role', 'tablist');
      seg.setAttribute('data-mode', activeMode);
      const thumb = el(doc, 'div', 'ag-wb-chat-thumb');
      thumb.setAttribute('aria-hidden', 'true');
      seg.appendChild(thumb);

      const mkBtn = (mode, iconKind, label) => {
        const b = el(doc, 'button', 'ag-wb-chat-mode-btn');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('data-mode-btn', mode);
        b.setAttribute('data-active', activeMode === mode ? '1' : '0');
        b.appendChild(svgIcon(doc, iconKind, 13.5));
        b.appendChild(el(doc, 'span', '', label));
        b.addEventListener('click', () => setMode(mode));
        return b;
      };

      const codeBtn = mkBtn('code', 'briefcase', 'Work');
      const chatBtn = mkBtn('chat', 'chat', 'Chat');
      seg.appendChild(codeBtn);
      seg.appendChild(chatBtn);
      dock.appendChild(seg);
      nav.insertBefore(dock, insertBeforeNode);
      modeDockEl = dock;
      modeDockRefs = { seg, codeBtn, chatBtn };
    }
    modeDockRefs.seg.setAttribute('data-mode', activeMode);
    modeDockRefs.codeBtn.setAttribute('data-active', activeMode === 'code' ? '1' : '0');
    modeDockRefs.codeBtn.setAttribute('aria-selected', activeMode === 'code' ? 'true' : 'false');
    modeDockRefs.chatBtn.setAttribute('data-active', activeMode === 'chat' ? '1' : '0');
    modeDockRefs.chatBtn.setAttribute('aria-selected', activeMode === 'chat' ? 'true' : 'false');
  }

  function ensureChatPane(doc, slots) {
    const { nav } = slots;
    const anchor = modeDockEl ? modeDockEl.nextSibling : nav.firstChild;
    if (!chatPaneEl || chatPaneEl.parentElement !== nav) {
      if (chatPaneEl) { try { chatPaneEl.remove(); } catch {} }
      const pane = markOwned(el(doc, 'div', 'ag-wb-chat-pane'));
      pane.setAttribute('data-testid', 'prism-wb-chat-pane');
      pane.setAttribute('data-active', activeMode === 'chat' ? '1' : '0');

      const head = el(doc, 'div', 'ag-wb-chat-head');
      const newBtn = el(doc, 'button', 'ag-wb-chat-new-btn');
      newBtn.type = 'button';
      newBtn.setAttribute('data-testid', 'prism-wb-chat-new-btn');
      newBtn.appendChild(svgIcon(doc, 'compose', 15));
      const newLbl = el(doc, 'span', '', T('newChat'));
      newBtn.appendChild(newLbl);
      newBtn.addEventListener('click', () => openNewStandaloneChat());
      head.appendChild(newBtn);

      const searchBtn = el(doc, 'button', 'ag-wb-chat-icon-btn');
      searchBtn.type = 'button';
      searchBtn.title = T('searchTitle');
      searchBtn.setAttribute('data-testid', 'prism-wb-chat-search-btn');
      searchBtn.appendChild(svgIcon(doc, 'search', 14));
      head.appendChild(searchBtn);
      pane.appendChild(head);

      const searchWrap = el(doc, 'div', 'ag-wb-chat-search-wrap');
      searchWrap.setAttribute('data-open', searchOpen ? '1' : '0');
      const searchBox = el(doc, 'div', 'ag-wb-chat-search-box');
      searchBox.appendChild(svgIcon(doc, 'search', 12.5));
      const searchInp = el(doc, 'input', 'ag-wb-chat-search-inp');
      searchInp.type = 'text';
      searchInp.placeholder = T('searchPh');
      searchInp.value = searchQuery;
      searchInp.addEventListener('compositionstart', () => { searchComposing = true; });
      searchInp.addEventListener('compositionend', () => {
        searchComposing = false;
        searchQuery = searchInp.value;
        renderChatList(doc);
      });
      searchInp.addEventListener('input', () => {
        searchQuery = searchInp.value;
        if (!searchComposing) renderChatList(doc);
      });
      searchBox.appendChild(searchInp);
      searchWrap.appendChild(searchBox);
      pane.appendChild(searchWrap);

      searchBtn.addEventListener('click', () => {
        searchOpen = !searchOpen;
        searchBtn.setAttribute('data-active', searchOpen ? '1' : '0');
        searchWrap.setAttribute('data-open', searchOpen ? '1' : '0');
        if (!searchOpen) {
          searchQuery = '';
          searchInp.value = '';
          renderChatList(doc);
        } else {
          setTimeout(() => { try { searchInp.focus(); } catch {} }, 20);
        }
      });

      const list = el(doc, 'div', 'ag-wb-chat-list');
      list.setAttribute('data-testid', 'prism-wb-chat-list');
      pane.appendChild(list);

      nav.insertBefore(pane, anchor);
      chatPaneEl = pane;
      chatPaneRefs = { newLbl, searchBtn, searchWrap, searchInp, list };
    } else if (chatPaneRefs) {
      chatPaneRefs.newLbl.textContent = T('newChat');
      chatPaneRefs.searchBtn.title = T('searchTitle');
      chatPaneRefs.searchInp.placeholder = T('searchPh');
    }
  }

  function buildChatRow(doc, item, activeCid, isArchived) {
    const wrap = el(doc, 'div', 'ag-wb-chat-row-wrap');
    wrap.setAttribute('data-cascade-id', item.cascadeId);
    wrap.setAttribute('data-active', item.cascadeId === activeCid ? '1' : '0');
    wrap.setAttribute('data-selected', item.cascadeId === activeCid ? 'true' : 'false');
    if (item.status === 'running') wrap.setAttribute('data-running', '1');

    const btn = el(doc, 'button', 'ag-wb-chat-row');
    btn.type = 'button';
    btn.appendChild(el(doc, 'span', 'ag-wb-chat-row-title', item.title));

    const right = el(doc, 'span', 'ag-wb-chat-row-right');
    if (item.status === 'running') {
      const sp = el(doc, 'span', 'ag-wb-chat-dot4');
      sp.setAttribute('data-testid', 'prism-wb-chat-running-dot4');
      sp.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 4; i++) sp.appendChild(el(doc, 'i'));
      right.appendChild(sp);
    } else {
      if (item.status === 'error' || item.status === 'unread') {
        const dot = el(doc, 'span', 'ag-wb-chat-dot');
        dot.setAttribute('data-kind', item.status);
        right.appendChild(dot);
      }
      const timeText = formatRelTime(item.updatedAt);
      if (timeText) right.appendChild(el(doc, 'span', 'ag-wb-chat-row-time', timeText));
    }
    if (right.children.length > 0) btn.appendChild(right);
    btn.addEventListener('click', () => navigateToConversation(item.cascadeId));

    const acts = el(doc, 'div', 'ag-wb-chat-row-acts');
    if (!isArchived) {
      const pinBtn = el(doc, 'button', 'ag-wb-chat-row-act');
      pinBtn.type = 'button';
      pinBtn.title = item.pinned ? T('unpin') : T('pin');
      if (item.pinned) pinBtn.setAttribute('data-on', '1');
      pinBtn.appendChild(svgIcon(doc, 'pin', 12.5));
      pinBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        void updateAnnotations(item.cascadeId, { pinned: !item.pinned }).then(() => scheduleRender());
      });
      acts.appendChild(pinBtn);
    }

    const archBtn = el(doc, 'button', 'ag-wb-chat-row-act');
    archBtn.type = 'button';
    archBtn.title = isArchived ? T('unarchive') : T('archive');
    archBtn.appendChild(svgIcon(doc, 'archive', 12.5));
    archBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      void updateAnnotations(item.cascadeId, { archived: !isArchived }).then(() => scheduleRender());
    });
    acts.appendChild(archBtn);

    const more = el(doc, 'button', 'ag-wb-chat-row-act');
    more.type = 'button';
    more.title = T('moreTitle');
    more.appendChild(svgIcon(doc, 'more', 13));
    more.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const menu = [];
      menu.push({
        icon: 'edit',
        label: T('rename'),
        onClick: () => openRenameModal(doc, item),
      });
      if (!isArchived) {
        menu.push({
          icon: 'pin',
          label: item.pinned ? T('unpin') : T('pin'),
          onClick: async () => {
            await updateAnnotations(item.cascadeId, { pinned: !item.pinned });
            scheduleRender();
          },
        });
      }
      menu.push({
        icon: 'archive',
        label: isArchived ? T('unarchive') : T('archive'),
        onClick: async () => {
          await updateAnnotations(item.cascadeId, { archived: !isArchived });
          scheduleRender();
        },
      });
      menu.push({
        icon: 'trash',
        label: T('del'),
        danger: true,
        onClick: () => openDeleteModal(doc, item),
      });
      openPopover(doc, more, menu);
    });
    acts.appendChild(more);

    wrap.appendChild(btn);
    wrap.appendChild(acts);
    return wrap;
  }

  function renderChatList(doc) {
    if (!chatPaneRefs || !chatPaneRefs.list) return;
    const { active, archived } = readStandaloneSessions();
    const activeCid = getCurrentRouteCascadeId();
    const q = searchQuery.trim().toLowerCase();
    const matchQ = (it) => !q || String(it.title || '').toLowerCase().includes(q);
    const activeFiltered = active.filter(matchQ);
    const archivedFiltered = archived.filter(matchQ);

    const sig = JSON.stringify([
      getLang(),
      activeCid,
      q,
      pinnedOpen ? 1 : 0,
      archivedOpen ? 1 : 0,
      activeFiltered.map((x) => `${x.cascadeId}:${x.title}:${x.pinned ? 1 : 0}:${x.status}:${formatRelTime(x.updatedAt)}`),
      archivedFiltered.map((x) => `${x.cascadeId}:${x.title}:${formatRelTime(x.updatedAt)}`),
    ]);
    if (sig === lastListSig) return;
    lastListSig = sig;

    const list = chatPaneRefs.list;
    list.replaceChildren();

    const pinnedItems = activeFiltered.filter((x) => x.pinned);
    const regularItems = activeFiltered.filter((x) => !x.pinned);

    if (activeFiltered.length === 0) {
      list.appendChild(el(doc, 'div', 'ag-wb-chat-empty', q ? T('emptySearch') : T('empty')));
    } else {
      let hasRenderedSec = false;
      if (pinnedItems.length > 0) {
        const pHead = el(doc, 'button', 'ag-wb-chat-sec-head');
        pHead.type = 'button';
        pHead.setAttribute('data-first', '1');
        pHead.appendChild(el(doc, 'span', '', T('pinnedSec')));
        pHead.appendChild(svgIcon(doc, pinnedOpen || q ? 'chevDown' : 'chevRight', 11));
        pHead.addEventListener('click', () => {
          pinnedOpen = !pinnedOpen;
          lastListSig = '';
          renderChatList(doc);
        });
        list.appendChild(pHead);
        const pBody = el(doc, 'div', 'ag-wb-chat-sec-body');
        pBody.hidden = !(pinnedOpen || Boolean(q));
        for (let i = 0; i < pinnedItems.length; i++) {
          pBody.appendChild(buildChatRow(doc, pinnedItems[i], activeCid, false));
        }
        list.appendChild(pBody);
        hasRenderedSec = true;
      }
      if (regularItems.length > 0) {
        const cHead = el(doc, 'div', 'ag-wb-chat-sec-head', T('chatsSec'));
        if (!hasRenderedSec) cHead.setAttribute('data-first', '1');
        list.appendChild(cHead);
        const cBody = el(doc, 'div', 'ag-wb-chat-sec-body');
        for (let i = 0; i < regularItems.length; i++) {
          cBody.appendChild(buildChatRow(doc, regularItems[i], activeCid, false));
        }
        list.appendChild(cBody);
      }
    }

    if (archivedFiltered.length > 0) {
      const sec = el(doc, 'div', 'ag-wb-chat-arch-sec');
      const head = el(doc, 'button', 'ag-wb-chat-sec-head');
      head.type = 'button';
      head.appendChild(el(doc, 'span', '', T('archived')));
      head.appendChild(svgIcon(doc, archivedOpen || q ? 'chevDown' : 'chevRight', 11));
      head.appendChild(el(doc, 'span', 'ag-wb-chat-arch-cnt', String(archivedFiltered.length)));
      head.addEventListener('click', () => {
        archivedOpen = !archivedOpen;
        lastListSig = '';
        renderChatList(doc);
      });
      sec.appendChild(head);

      const body = el(doc, 'div', 'ag-wb-chat-sec-body');
      body.hidden = !(archivedOpen || Boolean(q));
      for (let i = 0; i < archivedFiltered.length; i++) {
        body.appendChild(buildChatRow(doc, archivedFiltered[i], activeCid, true));
      }
      sec.appendChild(body);
      list.appendChild(sec);
    }
  }

  function applyCodeModeFilter(doc, nativeList) {
    if (!nativeList) return;
    const { standaloneIds } = readStandaloneSessions();
    try {
      const prevGroups = nativeList.querySelectorAll('.ag-wb-chat-group-hidden');
      for (let i = 0; i < prevGroups.length; i++) {
        prevGroups[i].classList.remove('ag-wb-chat-group-hidden');
      }
      const rows = nativeList.querySelectorAll('[data-testid="conversation-row-sidebar"]');
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        let cid = row.getAttribute('data-cascade-id') || '';
        if (!cid) {
          const a = row.querySelector('a[href^="/c/"]');
          const m = a ? String(a.getAttribute('href') || '').match(/^\/c\/([^/?#]+)/) : null;
          if (m) cid = decodeURIComponent(m[1]);
        }
        const hide = Boolean(cid && standaloneIds.has(cid));
        if (hide) row.classList.add('ag-wb-chat-row-hidden');
        else row.classList.remove('ag-wb-chat-row-hidden');
      }
    } catch {}

    try {
      const oopLinks = nativeList.querySelectorAll(`a[href*="project=${OUTSIDE_PROJECT_ID}"]`);
      for (let i = 0; i < oopLinks.length; i++) {
        const header = oopLinks[i].closest('[data-testid="project-header-container"]') || oopLinks[i].parentElement;
        const groupBox = header && header.parentElement && header.parentElement !== nativeList ? header.parentElement : header;
        if (groupBox && groupBox !== nativeList) {
          groupBox.classList.add('ag-wb-chat-group-hidden');
        }
      }
    } catch {}

    // Hide virtualized standalone section (preceding empty divider + "Conversations / 会话列表" header + standalone row wrappers + its "See all")
    try {
      const wrap = nativeList.firstElementChild;
      if (wrap && wrap.children && wrap.children.length > 1) {
        const kids = Array.from(wrap.children);
        const getRowCid = (node) => {
          const r = node.querySelector?.('[data-testid="conversation-row-sidebar"]');
          if (!r) return '';
          const c = r.getAttribute('data-cascade-id') || '';
          if (c) return c;
          const a = r.querySelector?.('a[href^="/c/"]');
          const m = a ? String(a.getAttribute('href') || '').match(/^\/c\/([^/?#]+)/) : null;
          return m ? decodeURIComponent(m[1]) : '';
        };
        for (let i = 0; i < kids.length; i++) {
          const cid = getRowCid(kids[i]);
          if (cid && standaloneIds.has(cid)) {
            kids[i].classList.add('ag-wb-chat-group-hidden');
          }
        }
        for (let i = 0; i < kids.length; i++) {
          const c = kids[i];
          if (!c || !c.classList || !c.classList.contains('bg-sidebar')) continue;
          if (c.querySelector?.('[data-testid="project-header-container"], [data-testid="conversation-row-sidebar"]')) continue;
          // Check all siblings following this section header until the next .bg-sidebar section header
          let end = i + 1;
          let hasStandaloneRow = false;
          let hasCodeOrProject = false;
          while (end < kids.length) {
            const nxt = kids[end];
            if (nxt.classList?.contains('bg-sidebar') && !nxt.querySelector?.('[data-testid="project-header-container"]')) break;
            if (nxt.querySelector?.('[data-testid="project-header-container"]')) {
              hasCodeOrProject = true;
              break;
            }
            const rcid = getRowCid(nxt);
            if (rcid) {
              if (standaloneIds.has(rcid)) hasStandaloneRow = true;
              else { hasCodeOrProject = true; break; }
            }
            end++;
          }
          if (hasStandaloneRow && !hasCodeOrProject) {
            c.classList.add('ag-wb-chat-group-hidden');
            if (i > 0 && !(kids[i - 1].textContent || '').trim() && !kids[i - 1].querySelector?.('[data-testid="conversation-row-sidebar"], [data-testid="project-header-container"]')) {
              kids[i - 1].classList.add('ag-wb-chat-group-hidden');
            }
            for (let j = i + 1; j < end; j++) {
              kids[j].classList.add('ag-wb-chat-group-hidden');
            }
          }
        }
      }
    } catch {}
  }

  function restoreNativeVisibility(doc) {
    for (let i = 0; i < parkedNativeNodes.length; i++) {
      const n = parkedNativeNodes[i];
      if (n && n.classList) n.classList.remove('ag-wb-chat-native-hidden');
    }
    parkedNativeNodes = [];
    if (!doc) return;
    try {
      doc.querySelectorAll('.ag-wb-chat-row-hidden').forEach((n) => n.classList.remove('ag-wb-chat-row-hidden'));
      doc.querySelectorAll('.ag-wb-chat-group-hidden').forEach((n) => n.classList.remove('ag-wb-chat-group-hidden'));
    } catch {}
  }

  function teardownLegacyBetaSidebar() {
    try {
      const legacy = (typeof window !== 'undefined' && window.__agPrismSidebar) || G.__agPrismSidebar;
      if (legacy && typeof legacy.destroy === 'function') legacy.destroy();
    } catch {}
  }

  function renderAll() {
    if (destroyed) return;
    const doc = getDoc();
    if (!doc || !doc.body) return;
    if (!isEnabled(activeCfg)) {
      cleanupUi(doc);
      return;
    }

    teardownLegacyBetaSidebar();
    if (!hostStore || !hostRouter) discoverHostContexts();

    const slots = resolveSidebarSlots(doc);
    if (!slots) return;

    runGuarded(() => {
      ensureStyle(doc);
      ensureModeDock(doc, slots);
      ensureChatPane(doc, slots);

      if (doc.documentElement) {
        doc.documentElement.setAttribute('data-ag-prism-mode', activeMode);
      }

      if (activeMode === 'code') {
        restoreNativeVisibility(doc);
        applyCodeModeFilter(doc, slots.nativeList);
        if (chatPaneEl) chatPaneEl.setAttribute('data-active', '0');
      } else {
        const nextParked = [];
        for (let i = 0; i < slots.codeBodySlots.length; i++) {
          const n = slots.codeBodySlots[i];
          if (n && n.classList) {
            n.classList.add('ag-wb-chat-native-hidden');
            nextParked.push(n);
          }
        }
        parkedNativeNodes = nextParked;
        if (chatPaneEl) chatPaneEl.setAttribute('data-active', '1');
        renderChatList(doc);
      }
    });
  }

  function scheduleRender() {
    if (destroyed || renderTimer) return;
    const doc = getDoc();
    if (doc && doc.hidden) return;
    renderTimer = setTimeout(() => {
      renderTimer = null;
      if (!destroyed) renderAll();
    }, 50);
  }

  function scheduleDiscovery() {
    if (destroyed) return;
    const ok = discoverHostContexts();
    renderAll();
    if (ok || discoveryAttempts >= 12) return;
    discoveryAttempts++;
    if (discoveryTimer) clearTimeout(discoveryTimer);
    discoveryTimer = setTimeout(() => {
      discoveryTimer = null;
      scheduleDiscovery();
    }, 350);
  }

  function onGlobalClick(ev) {
    if (activePopover && ev && ev.target && !activePopover.contains(ev.target)) {
      closePopover();
    }
  }

  function onGlobalKeydown(ev) {
    if (ev && ev.key === 'Escape') {
      if (activePopover) closePopover();
      else if (activeModal) closeModal();
    }
  }

  function onVisChange() {
    const doc = getDoc();
    if (doc && !doc.hidden && !destroyed) scheduleRender();
  }

  function isChatOnlyMuts(muts) {
    if (!Array.isArray(muts) || muts.length === 0) return false;
    for (let i = 0; i < muts.length; i++) {
      const t = muts[i].target;
      if (!t || t.nodeType !== 1) return false;
      if (!t.closest?.('[data-testid="conversation-view"], [data-markdown-root], #antigravity\\.agentSidePanelInputBox')) {
        return false;
      }
    }
    return true;
  }

  function startWatchers() {
    const doc = getDoc();
    if (!doc || !doc.body) return;
    doc.addEventListener('click', onGlobalClick, true);
    doc.addEventListener('keydown', onGlobalKeydown, true);
    doc.addEventListener('visibilitychange', onVisChange);

    const onMut = (muts) => {
      if (isMutating || destroyed || doc.hidden || isChatOnlyMuts(muts)) return;
      scheduleRender();
    };
    const bus = G.__agDomBus || G.__agPrismDomBus;
    if (bus && typeof bus.subscribe === 'function') {
      busUnsub = bus.subscribe(onMut, {
        priority: 'normal',
        throttleMs: 120,
        skipProse: true,
        targetSelector: '[role="navigation"], [data-testid="conversation-list-sidebar"]',
      });
    } else if (typeof MutationObserver === 'function') {
      mo = new MutationObserver(onMut);
      mo.observe(doc.body, { childList: true, subtree: true });
    }
  }

  function cleanupUi(doc) {
    closePopover();
    closeModal();
    restoreNativeVisibility(doc);
    if (modeDockEl) { try { modeDockEl.remove(); } catch {} modeDockEl = null; modeDockRefs = null; }
    if (chatPaneEl) { try { chatPaneEl.remove(); } catch {} chatPaneEl = null; chatPaneRefs = null; }
    if (doc) {
      try { doc.getElementById(STYLE_ID)?.remove(); } catch {}
      try { doc.querySelectorAll(`[${ROOT_ATTR}="1"]`).forEach((n) => n.remove()); } catch {}
      try { doc.documentElement?.removeAttribute?.('data-ag-prism-mode'); } catch {}
    }
    lastListSig = '';
  }

  function sync(cfg) {
    if (destroyed) return;
    if (cfg && typeof cfg === 'object') {
      activeCfg = Object.assign({}, activeCfg, cfg);
    }
    if (!isEnabled(activeCfg)) {
      cleanupUi(getDoc());
      return;
    }
    scheduleDiscovery();
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (renderTimer) { clearTimeout(renderTimer); renderTimer = null; }
    if (discoveryTimer) { clearTimeout(discoveryTimer); discoveryTimer = null; }
    if (unsubStore) { try { unsubStore(); } catch {} unsubStore = null; }
    if (unsubRouter) { try { unsubRouter(); } catch {} unsubRouter = null; }
    if (busUnsub) { try { busUnsub(); } catch {} busUnsub = null; }
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    const doc = getDoc();
    if (doc) {
      try { doc.removeEventListener('click', onGlobalClick, true); } catch {}
      try { doc.removeEventListener('keydown', onGlobalKeydown, true); } catch {}
      try { doc.removeEventListener('visibilitychange', onVisChange); } catch {}
    }
    cleanupUi(doc);
    hostStore = null;
    hostRouter = null;
    hostLsWrapper = null;
    hostServices = null;
    standaloneIdSet = new Set();
  }

  try {
    const saved = localStorage.getItem(STORAGE_MODE_KEY);
    if (saved === 'chat' || saved === 'code') activeMode = saved;
  } catch {}

  startWatchers();
  scheduleDiscovery();

  return {
    STYLE_ID,
    OUTSIDE_PROJECT_ID,
    sync,
    destroy,
    setMode,
    openNewStandaloneChat,
    getSessionOwnerMode,
    isStandaloneChatSummary,
    getStatus: () => ({
      status: destroyed ? 'destroyed' : isEnabled(activeCfg) ? 'active' : 'off',
      mode: activeMode,
      standaloneCount: standaloneIdSet.size,
      hasStore: Boolean(hostStore),
      hasRouter: Boolean(hostRouter),
    }),
  };
});
