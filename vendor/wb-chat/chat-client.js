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
  const STORAGE_PREFS_KEY = 'ag-prism:wb-chat-view-prefs';
  const OUTSIDE_PROJECT_ID = 'outside-of-project';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const LOCALES = Object.freeze({
    'zh-CN': {
      newChat: '新建对话',
      searchPh: '搜索独立对话...',
      searchTitle: '搜索对话',
      empty: '暂无独立对话，点击上方「新建对话」开始',
      emptySearch: '未找到匹配的对话',
      pinnedSec: '置顶',
      chatsSec: '对话',
      workProjects: '项目列表',
      archived: '已归档',
      untitled: '新对话',
      moreTitle: '更多操作',
      rename: '重命名',
      pin: '置顶',
      unpin: '取消置顶',
      archive: '归档',
      unarchive: '取消归档',
      del: '删除',
      renameTitle: '重命名对话',
      renamePh: '输入新标题',
      delTitle: '删除对话',
      delBody: '确定要永久删除「{0}」吗？此操作无法撤销。',
      cancel: '取消',
      save: '保存',
      confirmDel: '确认删除',
      justNow: '刚刚',
      filterTitle: '筛选与排序',
      sortBy: '排序方式',
      sortUpdated: '最近更新',
      sortCreated: '创建时间',
      sortTitle: '标题',
      onlyArchived: '仅已归档',
      onlyPinned: '仅置顶',
      showArchivedSec: '显示已归档',
      resetFilter: '重置筛选',
      emptyArchived: '暂无已归档的对话',
      emptyPinned: '暂无置顶的对话',
      deviceBy: '设备',
      allDevices: '全部设备',
      thisComputer: '此电脑',
      emptyDevice: '当前设备下暂无独立对话',
      onlyOne: '仅选',
    },
    'zh-TW': {
      newChat: '新增對話',
      searchPh: '搜尋獨立對話...',
      searchTitle: '搜尋對話',
      empty: '暫無獨立對話，點擊上方「新增對話」開始',
      emptySearch: '找不到符合的對話',
      pinnedSec: '置頂',
      chatsSec: '對話',
      workProjects: '專案列表',
      archived: '已封存',
      untitled: '新對話',
      moreTitle: '更多操作',
      rename: '重新命名',
      pin: '置頂',
      unpin: '取消置頂',
      archive: '封存',
      unarchive: '取消封存',
      del: '刪除',
      renameTitle: '重新命名對話',
      renamePh: '輸入新標題',
      delTitle: '刪除對話',
      delBody: '確定要永久刪除「{0}」嗎？此操作無法復原。',
      cancel: '取消',
      save: '儲存',
      confirmDel: '確認刪除',
      justNow: '剛剛',
      filterTitle: '篩選與排序',
      sortBy: '排序方式',
      sortUpdated: '最近更新',
      sortCreated: '建立時間',
      sortTitle: '標題',
      onlyArchived: '僅已封存',
      onlyPinned: '僅置頂',
      showArchivedSec: '顯示已封存',
      resetFilter: '重設篩選',
      emptyArchived: '暫無已封存的對話',
      emptyPinned: '暫無置頂的對話',
      deviceBy: '裝置',
      allDevices: '全部裝置',
      thisComputer: '此電腦',
      emptyDevice: '目前裝置下暫無獨立對話',
      onlyOne: '僅選',
    },
    en: {
      newChat: 'New Chat',
      searchPh: 'Search chats...',
      searchTitle: 'Search chats',
      empty: 'No standalone chats yet. Click "New Chat" above to start.',
      emptySearch: 'No matching chats',
      pinnedSec: 'Pinned',
      chatsSec: 'Chats',
      workProjects: 'Projects',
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
      filterTitle: 'Filter & Sort',
      sortBy: 'Sort by',
      sortUpdated: 'Last updated',
      sortCreated: 'Created',
      sortTitle: 'Title',
      onlyArchived: 'Archived only',
      onlyPinned: 'Pinned only',
      showArchivedSec: 'Show archived',
      resetFilter: 'Reset filters',
      emptyArchived: 'No archived chats',
      emptyPinned: 'No pinned chats',
      deviceBy: 'Device',
      allDevices: 'All devices',
      thisComputer: 'This computer',
      emptyDevice: 'No standalone chats on this device',
      onlyOne: 'Only',
    },
    ja: {
      newChat: '新しいチャット',
      searchPh: 'チャットを検索...',
      searchTitle: 'チャットを検索',
      empty: '独立チャットはまだありません。上の「新しいチャット」から開始できます。',
      emptySearch: '一致するチャットがありません',
      pinnedSec: 'ピン留め',
      chatsSec: 'チャット',
      workProjects: 'プロジェクト',
      archived: 'アーカイブ済み',
      untitled: '新しいチャット',
      moreTitle: 'その他の操作',
      rename: '名前を変更',
      pin: 'ピン留め',
      unpin: 'ピン留め解除',
      archive: 'アーカイブ',
      unarchive: 'アーカイブ解除',
      del: '削除',
      renameTitle: 'チャット名を変更',
      renamePh: '新しいタイトルを入力',
      delTitle: 'チャットを削除',
      delBody: '「{0}」を完全に削除しますか？この操作は取り消せません。',
      cancel: 'キャンセル',
      save: '保存',
      confirmDel: '削除',
      justNow: '今',
      filterTitle: 'フィルターと並べ替え',
      sortBy: '並べ替え',
      sortUpdated: '更新順',
      sortCreated: '作成順',
      sortTitle: 'タイトル',
      onlyArchived: 'アーカイブのみ',
      onlyPinned: 'ピン留めのみ',
      showArchivedSec: 'アーカイブを表示',
      resetFilter: 'リセット',
      emptyArchived: 'アーカイブ済みのチャットはありません',
      emptyPinned: 'ピン留めされたチャットはありません',
      deviceBy: 'デバイス',
      allDevices: 'すべて',
      thisComputer: 'この PC',
      emptyDevice: 'このデバイスに独立チャットはありません',
    },
    ko: {
      newChat: '새 대화',
      searchPh: '대화 검색...',
      searchTitle: '대화 검색',
      empty: '독립 대화가 없습니다. 위의 "새 대화"를 눌러 시작하세요.',
      emptySearch: '일치하는 대화가 없습니다',
      pinnedSec: '고정됨',
      chatsSec: '대화',
      workProjects: '프로젝트',
      archived: '보관됨',
      untitled: '새 대화',
      moreTitle: '더 보기',
      rename: '이름 변경',
      pin: '고정',
      unpin: '고정 해제',
      archive: '보관',
      unarchive: '보관 해제',
      del: '삭제',
      renameTitle: '대화 이름 변경',
      renamePh: '새 제목 입력',
      delTitle: '대화 삭제',
      delBody: '"{0}"을(를) 영구적으로 삭제하시겠습니까? 되돌릴 수 없습니다.',
      cancel: '취소',
      save: '저장',
      confirmDel: '삭제',
      justNow: '방금',
      filterTitle: '필터 및 정렬',
      sortBy: '정렬 기준',
      sortUpdated: '최근 업데이트',
      sortCreated: '생성일',
      sortTitle: '제목',
      onlyArchived: '보관됨만',
      onlyPinned: '고정됨만',
      showArchivedSec: '보관됨 표시',
      resetFilter: '필터 초기화',
      emptyArchived: '보관된 대화가 없습니다',
      emptyPinned: '고정된 대화가 없습니다',
      deviceBy: '기기',
      allDevices: '전체',
      thisComputer: '이 컴퓨터',
      emptyDevice: '이 기기에 독립 대화가 없습니다',
    },
    es: {
      newChat: 'Nuevo chat',
      searchPh: 'Buscar chats...',
      searchTitle: 'Buscar chats',
      empty: 'No hay chats independientes. Haz clic en "Nuevo chat" arriba.',
      emptySearch: 'Sin coincidencias',
      pinnedSec: 'Fijados',
      chatsSec: 'Chats',
      workProjects: 'Proyectos',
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
      filterTitle: 'Filtrar y ordenar',
      sortBy: 'Ordenar por',
      sortUpdated: 'Recientes',
      sortCreated: 'Creacion',
      sortTitle: 'Titulo',
      onlyArchived: 'Solo archivados',
      onlyPinned: 'Solo fijados',
      showArchivedSec: 'Mostrar archivados',
      resetFilter: 'Restablecer filtros',
      emptyArchived: 'No hay chats archivados',
      emptyPinned: 'No hay chats fijados',
      deviceBy: 'Dispositivo',
      allDevices: 'Todos',
      thisComputer: 'Este equipo',
      emptyDevice: 'No hay chats en este dispositivo',
    },
    fr: {
      newChat: 'Nouveau chat',
      searchPh: 'Rechercher...',
      searchTitle: 'Rechercher',
      empty: 'Aucun chat autonome. Cliquez sur "Nouveau chat" ci-dessus.',
      emptySearch: 'Aucun resultat',
      pinnedSec: 'Epingles',
      chatsSec: 'Chats',
      workProjects: 'Projets',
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
      filterTitle: 'Filtrer et trier',
      sortBy: 'Trier par',
      sortUpdated: 'Mis a jour',
      sortCreated: 'Date de creation',
      sortTitle: 'Titre',
      onlyArchived: 'Archives uniquement',
      onlyPinned: 'Epingles uniquement',
      showArchivedSec: 'Afficher les archives',
      resetFilter: 'Reinitialiser',
      emptyArchived: 'Aucun chat archive',
      emptyPinned: 'Aucun chat epingle',
      deviceBy: 'Appareil',
      allDevices: 'Tous',
      thisComputer: 'Cet ordinateur',
      emptyDevice: 'Aucun chat sur cet appareil',
    },
    de: {
      newChat: 'Neuer Chat',
      searchPh: 'Chats suchen...',
      searchTitle: 'Chats suchen',
      empty: 'Noch keine eigenstaendigen Chats. Oben auf "Neuer Chat" klicken.',
      emptySearch: 'Keine Treffer',
      pinnedSec: 'Angeheftet',
      chatsSec: 'Chats',
      workProjects: 'Projekte',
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
      filterTitle: 'Filtern & Sortieren',
      sortBy: 'Sortieren nach',
      sortUpdated: 'Zuletzt aktualisiert',
      sortCreated: 'Erstellt',
      sortTitle: 'Titel',
      onlyArchived: 'Nur archivierte',
      onlyPinned: 'Nur angeheftete',
      showArchivedSec: 'Archivierte anzeigen',
      resetFilter: 'Filter zuruecksetzen',
      emptyArchived: 'Keine archivierten Chats',
      emptyPinned: 'Keine angehefteten Chats',
      deviceBy: 'Geraet',
      allDevices: 'Alle',
      thisComputer: 'Dieser PC',
      emptyDevice: 'Keine Chats auf diesem Geraet',
    },
    tr: {
      newChat: 'Yeni sohbet',
      searchPh: 'Sohbetlerde ara...',
      searchTitle: 'Sohbetlerde ara',
      empty: 'Henuz bagimsiz sohbet yok. Baslamak icin yukaridan "Yeni sohbet"e tiklayin.',
      emptySearch: 'Eslesen sohbet yok',
      pinnedSec: 'Sabitlenenler',
      chatsSec: 'Sohbetler',
      workProjects: 'Projeler',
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
      filterTitle: 'Filtrele ve sirala',
      sortBy: 'Siralama',
      sortUpdated: 'Son guncelleme',
      sortCreated: 'Olusturulma',
      sortTitle: 'Baslik',
      onlyArchived: 'Yalnizca arsivlenenler',
      onlyPinned: 'Yalnizca sabitlenenler',
      showArchivedSec: 'Arsivlenenleri goster',
      resetFilter: 'Filtreleri sifirla',
      emptyArchived: 'Arsivlenmis sohbet yok',
      emptyPinned: 'Sabitlenmis sohbet yok',
      deviceBy: 'Cihaz',
      allDevices: 'Tumu',
      thisComputer: 'Bu bilgisayar',
      emptyDevice: 'Bu cihazda sohbet yok',
    },
  });

  const CSS_TEXT = `html .ag-wb-chat-native-hidden:not(#_),.ag-wb-chat-native-hidden{display:none!important}.ag-wb-chat-row-hidden{display:none!important}.ag-wb-chat-group-hidden{display:none!important}.ag-wb-chat-dock{--ag-wc-track:rgba(0,0,0,.28);--ag-wc-track-sh:inset 0 1px 2px rgba(0,0,0,.30);--ag-wc-pill:linear-gradient(180deg,rgba(255,255,255,.115),rgba(255,255,255,.065));--ag-wc-pill-bd:rgba(255,255,255,.085);--ag-wc-pill-sh:0 2px 6px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,255,255,.12);--ag-wc-bd:rgba(255,255,255,.065);--ag-wc-fg:var(--foreground,#ECECEA);--ag-wc-muted:var(--muted-foreground,#9B9A94);--ag-wc-accent:var(--primary,#6CA6F0);--ag-wc-hover:rgba(255,255,255,.055);padding:4px 8px 8px;flex-shrink:0}html[data-ag-cs-theme="light"] .ag-wb-chat-dock,html[data-ag-cs-theme="light"] .ag-wb-chat-pane{--ag-wc-track:rgba(15,23,42,.055);--ag-wc-track-sh:inset 0 1px 2px rgba(15,23,42,.06);--ag-wc-pill:#FFFFFF;--ag-wc-pill-bd:rgba(15,23,42,.06);--ag-wc-pill-sh:0 1px 4px rgba(15,23,42,.10),0 .5px 1px rgba(15,23,42,.05);--ag-wc-bd:rgba(15,23,42,.08);--ag-wc-fg:#0F172A;--ag-wc-muted:#64748B;--ag-wc-accent:#2563EB;--ag-wc-hover:rgba(15,23,42,.05)}.ag-wb-chat-seg{position:relative;display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:3px;border-radius:10px;background:var(--ag-wc-track);border:1px solid var(--ag-wc-bd);box-shadow:var(--ag-wc-track-sh);gap:2px}.ag-wb-chat-thumb{position:absolute;top:3px;bottom:3px;left:3px;width:calc(50% - 4px);border-radius:7px;background:var(--ag-wc-pill);border:1px solid var(--ag-wc-pill-bd);box-shadow:var(--ag-wc-pill-sh);box-sizing:border-box;transition:transform 220ms cubic-bezier(.22,1,.36,1);pointer-events:none}.ag-wb-chat-seg[data-mode="chat"] .ag-wb-chat-thumb{transform:translateX(calc(100% + 2px))}.ag-wb-chat-mode-btn{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:26px;padding:0 8px;border:0;border-radius:7px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 54%,transparent);font-size:12.5px;font-weight:450;letter-spacing:.01em;line-height:1;cursor:pointer;transition:color 150ms ease;user-select:none;white-space:nowrap}.ag-wb-chat-mode-btn > svg{display:block;flex-shrink:0;opacity:.76;transition:color 160ms ease,opacity 160ms ease}.ag-wb-chat-mode-btn > span{display:block;line-height:1}.ag-wb-chat-mode-btn:hover{color:color-mix(in srgb,var(--ag-wc-fg) 84%,transparent)}.ag-wb-chat-mode-btn:hover > svg{opacity:.92}.ag-wb-chat-mode-btn[data-active="1"]{color:var(--ag-wc-fg);font-weight:500}.ag-wb-chat-mode-btn[data-active="1"] > svg{opacity:1}.ag-wb-chat-mode-btn[data-mode-btn="code"][data-active="1"] > svg{color:#60A5FA}html[data-ag-cs-theme="light"] .ag-wb-chat-mode-btn[data-mode-btn="code"][data-active="1"] > svg{color:#2563EB}.ag-wb-chat-mode-btn[data-mode-btn="chat"][data-active="1"] > svg{color:#34D399}html[data-ag-cs-theme="light"] .ag-wb-chat-mode-btn[data-mode-btn="chat"][data-active="1"] > svg{color:#059669}.ag-wb-chat-pane{--ag-wc-fg:var(--foreground,#ECECEA);--ag-wc-muted:var(--muted-foreground,#9B9A94);--ag-wc-accent:var(--primary,#6CA6F0);--ag-wc-hover:rgba(255,255,255,.055);--ag-wc-active:rgba(255,255,255,.085);--ag-wc-bd:rgba(255,255,255,.08);display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow:hidden;padding:0 8px 10px}.ag-wb-chat-pane[data-active="0"]{display:none}html[data-ag-cs-theme="light"] .ag-wb-chat-pane{--ag-wc-active:rgba(15,23,42,.07)}.ag-wb-chat-head{display:flex;align-items:center;gap:2px;padding:0 0 2px;flex-shrink:0}.ag-wb-chat-new-btn{flex:1 1 auto;min-width:0;display:inline-flex;align-items:center;gap:10px;height:32px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 86%,transparent);font-size:13.5px;font-weight:450;cursor:pointer;text-align:left;transition:background 130ms ease,color 130ms ease}.ag-wb-chat-new-btn:hover{background:var(--ag-wc-hover);color:var(--ag-wc-fg)}.ag-wb-chat-icon-btn{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 52%,transparent);cursor:pointer;flex-shrink:0;transition:background 130ms ease,color 130ms ease}.ag-wb-chat-icon-btn:hover,.ag-wb-chat-icon-btn[data-active="1"]{background:var(--ag-wc-hover);color:var(--ag-wc-fg)}.ag-wb-chat-search-wrap{display:none;padding:4px 0 6px;flex-shrink:0}.ag-wb-chat-search-wrap[data-open="1"]{display:block}.ag-wb-chat-search-box{display:flex;align-items:center;gap:7px;height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--ag-wc-bd);background:rgba(128,128,128,.08);color:var(--ag-wc-muted)}.ag-wb-chat-search-inp{flex:1 1 auto;min-width:0;border:0;background:transparent;color:var(--ag-wc-fg);font-size:12.5px;outline:0}.ag-wb-chat-list{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:2px;padding-top:4px;padding-right:1px}.ag-wb-chat-empty{padding:20px 10px;font-size:12.5px;line-height:1.5;color:color-mix(in srgb,var(--ag-wc-fg) 48%,transparent);text-align:center}.ag-wb-chat-sec-head{width:100%;display:flex;align-items:center;gap:4px;min-height:24px;padding:4px 6px 4px 10px;margin-top:12px;margin-bottom:2px;border:0;border-radius:6px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 50%,transparent);font-size:12px;font-weight:450;letter-spacing:.01em;text-align:left;user-select:none}.ag-wb-chat-sec-head[data-first="1"]{margin-top:8px}.ag-wb-chat-sec-row{display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:24px;padding:0 4px 0 0;margin-top:12px;margin-bottom:2px}.ag-wb-chat-sec-row[data-first="1"]{margin-top:8px}.ag-wb-chat-sec-row > .ag-wb-chat-sec-head{flex:1 1 auto;min-width:0;width:auto;margin-top:0;margin-bottom:0}.ag-wb-chat-filter-btn{position:relative;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 48%,transparent);cursor:pointer;flex-shrink:0;transition:background 130ms ease,color 130ms ease}.ag-wb-chat-filter-btn:hover,.ag-wb-chat-filter-btn[data-open="1"]{background:var(--ag-wc-hover);color:var(--ag-wc-fg)}.ag-wb-chat-filter-btn[data-filtered="1"]{color:var(--ag-wc-accent)}.ag-wb-chat-filter-btn[data-filtered="1"]::after{content:"";position:absolute;top:3px;right:3px;width:5px;height:5px;border-radius:999px;background:var(--ag-wc-accent)}button.ag-wb-chat-sec-head{cursor:pointer;transition:color 130ms ease}button.ag-wb-chat-sec-head:hover{color:color-mix(in srgb,var(--ag-wc-fg) 76%,transparent)}.ag-wb-chat-sec-body{display:flex;flex-direction:column;gap:2px}.ag-wb-chat-sec-body[hidden]{display:none}.ag-wb-chat-row-wrap{position:relative;display:flex;align-items:center;min-height:32px;border-radius:8px;color:color-mix(in srgb,var(--ag-wc-fg) 84%,transparent);transition:background-color .14s ease,color .14s ease}.ag-wb-chat-row-wrap:hover:not([data-active="1"]){background:var(--ag-wc-hover);color:var(--ag-wc-fg)}.ag-wb-chat-row-wrap[data-active="1"]{border-radius:8px;background-color:var(--ag-wc-active);color:var(--ag-wc-fg);font-weight:450}.ag-wb-chat-row-wrap[data-running="1"]{color:var(--ag-wc-fg);font-weight:450}.ag-wb-chat-row{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;min-height:32px;padding:5px 10px;border:0;background:transparent;color:inherit;font-size:13.5px;font-weight:inherit;text-align:left;cursor:pointer}.ag-wb-chat-row-title{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ag-wb-chat-row-right{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;margin-left:6px}.ag-wb-chat-row-time{flex-shrink:0;font-size:11px;font-weight:400;color:color-mix(in srgb,var(--ag-wc-fg) 42%,transparent);font-variant-numeric:tabular-nums}.ag-wb-chat-row-wrap:hover .ag-wb-chat-row-right{display:none}.ag-wb-chat-row-acts{display:none;align-items:center;gap:1px;padding-right:4px;flex-shrink:0}.ag-wb-chat-row-wrap:hover .ag-wb-chat-row-acts,.ag-wb-chat-row-acts:focus-within{display:inline-flex}.ag-wb-chat-row-act{width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 56%,transparent);cursor:pointer;flex-shrink:0;transition:background 120ms ease,color 120ms ease}.ag-wb-chat-row-act:hover{background:rgba(128,128,128,.18);color:var(--ag-wc-fg)}.ag-wb-chat-row-act[data-on="1"]{color:var(--ag-wc-fg)}.ag-wb-chat-dot{width:6px;height:6px;border-radius:999px;flex-shrink:0}.ag-wb-chat-dot[data-kind="unread"]{background:#60A5FA;box-shadow:0 0 6px rgba(96,165,250,.55)}html[data-ag-cs-theme="light"] .ag-wb-chat-dot[data-kind="unread"]{background:#2F75C3;box-shadow:0 0 5px rgba(47,117,195,.45)}.ag-wb-chat-dot[data-kind="error"]{background:#EF4444;box-shadow:0 0 6px rgba(239,68,68,.55)}@keyframes agWbChatDot4{0%,100%{opacity:.26}25%{opacity:1}55%{opacity:.52}}.ag-wb-chat-dot4{display:inline-grid;grid-template-columns:repeat(2,3.5px);grid-template-rows:repeat(2,3.5px);gap:2px;width:9px;height:9px;align-items:center;justify-items:center;flex-shrink:0;color:#60A5FA}html[data-ag-cs-theme="light"] .ag-wb-chat-dot4{color:#2F75C3}.ag-wb-chat-dot4 i{display:block;width:3.5px;height:3.5px;border-radius:999px;background:currentColor;animation:agWbChatDot4 1.15s ease-in-out infinite}.ag-wb-chat-dot4 i:nth-child(1){animation-delay:0s}.ag-wb-chat-dot4 i:nth-child(2){animation-delay:.28s}.ag-wb-chat-dot4 i:nth-child(4){animation-delay:.56s}.ag-wb-chat-dot4 i:nth-child(3){animation-delay:.84s}html[data-ag-cs-style][data-ag-cs-motion="off"] .ag-wb-chat-dot4 i{animation:none!important}html[data-ag-cs-style][data-ag-cs-blur-p="1"] .ag-wb-chat-dot4 i{animation-play-state:paused!important}@media (prefers-reduced-motion:reduce){html[data-ag-cs-style]:not([data-ag-cs-ignore-rm="1"]) .ag-wb-chat-dot4 i{animation:none!important}}.ag-wb-chat-arch-sec{margin-top:4px}.ag-wb-chat-arch-cnt{margin-left:auto;font-size:11px;font-variant-numeric:tabular-nums;opacity:.75}.ag-wb-work-arch-sec{--ag-wc-fg:var(--foreground,#ECECEA);--ag-wc-hover:rgba(255,255,255,.055);--ag-wc-active:rgba(255,255,255,.085);margin-top:14px;padding-bottom:8px;display:flex;flex-direction:column;gap:2px}html[data-ag-cs-theme="light"] .ag-wb-work-arch-sec{--ag-wc-fg:#0F172A;--ag-wc-hover:rgba(15,23,42,.05);--ag-wc-active:rgba(15,23,42,.07)}.ag-wb-work-arch-body{display:flex;flex-direction:column;gap:4px}.ag-wb-work-arch-body[hidden],.ag-wb-work-proj-items[hidden]{display:none}.ag-wb-work-proj-group{display:flex;flex-direction:column;gap:1px}.ag-wb-work-proj-head{width:100%;height:32px;min-height:32px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:color-mix(in srgb,var(--ag-wc-fg) 86%,transparent);font-size:13.5px;font-weight:450;display:flex;align-items:center;gap:10px;cursor:pointer;text-align:left;user-select:none;transition:background-color .13s ease,color .13s ease}.ag-wb-work-proj-head:hover{background:var(--ag-wc-hover);color:var(--ag-wc-fg)}.ag-wb-work-proj-ico{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;flex-shrink:0;color:color-mix(in srgb,var(--ag-wc-fg) 58%,transparent)}.ag-wb-work-proj-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ag-wb-work-proj-meta{display:inline-flex;align-items:center;gap:5px;flex-shrink:0;font-size:11px;color:color-mix(in srgb,var(--ag-wc-fg) 46%,transparent);font-variant-numeric:tabular-nums}.ag-wb-work-proj-items{display:flex;flex-direction:column;gap:1px}.ag-wb-work-arch-item > .ag-wb-chat-row{padding-left:36px}.ag-wb-work-menu-item{width:100%;padding:4px 8px;border-radius:6px;display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;user-select:none;color:var(--secondary-foreground,inherit);line-height:1.4;transition:background-color .12s ease,color .12s ease}.ag-wb-work-menu-item:hover{background:var(--secondary,rgba(128,128,128,.16));color:var(--foreground,#ECECEA)}.ag-wb-work-menu-item[aria-checked="true"]{color:var(--foreground,#ECECEA)}.ag-wb-work-menu-item[data-disabled="1"]{opacity:.45;cursor:not-allowed}.ag-wb-work-menu-item[data-disabled="1"]:hover{background:transparent}.ag-wb-chat-pop{position:fixed;z-index:2147483000;min-width:146px;padding:5px;border-radius:10px;border:1px solid var(--ag-cs-menu-bd,rgba(255,255,255,.10));background:var(--ag-cs-menu-bg,rgba(36,36,34,.96));backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);color:var(--foreground,#ECECEA);box-shadow:0 12px 30px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.06);display:flex;flex-direction:column;gap:1px}html[data-ag-cs-theme="light"] .ag-wb-chat-pop{background:var(--ag-cs-menu-bg-l,rgba(245,243,238,.97));color:var(--foreground,#0F172A);border-color:var(--ag-cs-menu-bd,rgba(15,23,42,.12));box-shadow:0 12px 28px rgba(15,23,42,.14),inset 0 1px 0 rgba(255,255,255,.85)}html[data-ag-cs-perf-mode="performance"] .ag-wb-chat-pop,html[data-ag-cs-motion="off"] .ag-wb-chat-pop{backdrop-filter:none;-webkit-backdrop-filter:none}.ag-wb-chat-filter-pop{min-width:212px;padding:5px;border-radius:10px;gap:1px}.ag-wb-chat-filter-row{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:30px;height:30px;padding:4px 9px;border:0;border-radius:8px;background:transparent;color:var(--secondary-foreground,#B8B7B2);font-size:12.5px;font-weight:400;text-align:left;cursor:pointer;white-space:nowrap;transition:background-color 120ms ease,color 120ms ease}.ag-wb-chat-filter-row[role="menuitemcheckbox"]{color:var(--muted-foreground,#8E8D88)}.ag-wb-chat-filter-row[role="menuitemcheckbox"][aria-checked="true"]{color:var(--foreground,#ECECEA);font-weight:500}.ag-wb-chat-filter-row:hover:not([disabled]){background:var(--ag-cs-hover-wash,rgba(255,255,255,.08));color:var(--foreground,#ECECEA)}html[data-ag-cs-theme="light"] .ag-wb-chat-filter-row:hover:not([disabled]){background:var(--ag-cs-hover-wash,rgba(15,23,42,.06));color:var(--foreground,#0F172A)}.ag-wb-chat-filter-row[disabled]{opacity:.42;cursor:default}.ag-wb-chat-filter-row[disabled]:hover{background:transparent}.ag-wb-chat-filter-val{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--muted-foreground,#8E8D88)}.ag-wb-chat-switch{position:relative;width:30px;height:18px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.08);flex-shrink:0;transition:background 150ms ease,border-color 150ms ease}html[data-ag-cs-theme="light"] .ag-wb-chat-switch{border-color:rgba(15,23,42,.16);background:rgba(15,23,42,.10)}.ag-wb-chat-switch::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:999px;background:rgba(255,255,255,.72);transition:transform 150ms cubic-bezier(.22,1,.36,1),background 150ms ease}html[data-ag-cs-theme="light"] .ag-wb-chat-switch::after{background:#FFFFFF;box-shadow:0 1px 2px rgba(15,23,42,.22)}.ag-wb-chat-switch[data-on="1"]{background:#5B9DF9;border-color:transparent}.ag-wb-chat-switch[data-on="1"]::after{transform:translateX(12px);background:#FFFFFF}.ag-wb-chat-pop-sep{height:1px;margin:4px 4px;background:rgba(255,255,255,.08)}html[data-ag-cs-theme="light"] .ag-wb-chat-pop-sep{background:rgba(15,23,42,.08)}.ag-wb-chat-menu-btn{display:flex;align-items:center;gap:8px;height:28px;padding:0 9px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:12px;text-align:left;cursor:pointer;white-space:nowrap}.ag-wb-chat-menu-btn:hover{background:rgba(128,128,128,.16)}.ag-wb-chat-menu-btn[data-danger="1"]{color:#E5534B}.ag-wb-chat-modal-bg{position:fixed;inset:0;z-index:2147483010;background:rgba(0,0,0,.46);display:flex;align-items:center;justify-content:center;padding:16px}.ag-wb-chat-modal{width:100%;max-width:340px;padding:16px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:#1F1F1D;color:#ECECEA;box-shadow:0 18px 46px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:12px}html[data-ag-cs-theme="light"] .ag-wb-chat-modal{background:#FFFFFF;color:#0F172A;border-color:rgba(15,23,42,.12)}.ag-wb-chat-modal-title{margin:0;font-size:14px;font-weight:600}.ag-wb-chat-modal-body{margin:0;font-size:12.5px;line-height:1.5;opacity:.82}.ag-wb-chat-modal-inp{height:32px;padding:0 10px;border-radius:8px;border:1px solid rgba(148,163,184,.28);background:rgba(128,128,128,.10);color:inherit;font-size:12.5px;outline:0}.ag-wb-chat-modal-inp:focus{border-color:var(--primary,#6CA6F0)}.ag-wb-chat-modal-acts{display:flex;justify-content:flex-end;gap:8px}.ag-wb-chat-modal-btn{height:30px;padding:0 13px;border-radius:7px;border:1px solid rgba(148,163,184,.24);background:transparent;color:inherit;font-size:12px;font-weight:500;cursor:pointer}.ag-wb-chat-modal-btn[data-variant="primary"]{border-color:transparent;background:#5B9DF9;color:#FFFFFF}.ag-wb-chat-modal-btn[data-variant="danger"]{border-color:transparent;background:#E5534B;color:#FFFFFF}.ag-wb-dev-wrap[hidden],[data-ag-wb-pin-hide="1"]{display:none!important}`;

  let destroyed = false;
  let activeCfg = { wbChatMode: 'on' };
  let activeMode = 'code';
  let searchOpen = false;
  let searchQuery = '';
  let searchComposing = false;
  let archivedOpen = false;
  let pinnedOpen = true;
  let sortBy = 'updated';
  let onlyArchived = false;
  let onlyPinned = false;
  let showArchivedSection = true;
  let selectedDevices = ['local'];
  let deviceScope = '';
  let initialNativeEnvSynced = false;
  let lastObservedNativeEnv = null;
  let pendingNativeEnvKey = null;
  let pendingNativeEnvUntil = 0;
  let lastDevBarSig = '';
  const knownMachineLabels = new Map();
  let workShowArchived = false;
  let workArchivedOpen = true;
  let workCollapsedProjs = {};
  let nativeWorkOnlyArchived = false;
  let lastWorkArchSig = '';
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
  let listMo = null;
  let listMoTarget = null;
  let listMoTimer = null;
  let menuMo = null;
  let menuMoTimer = null;
  let cachedSlots = null;
  let lastStoreSummaries = null;
  let lastStoreLastViewed = null;
  let lastStoreProjects = null;
  let lastStoreActiveCid = '';
  let lastStoreStructSig = '';

  let modeDockEl = null;
  let modeDockRefs = null;
  let chatPaneEl = null;
  let chatPaneRefs = null;
  let parkedNativeNodes = [];
  let activePopover = null;
  let activePopoverKind = '';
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

  function setAttrIfDiff(node, name, val) {
    if (!node || typeof node.getAttribute !== 'function') return;
    const next = String(val);
    if (node.getAttribute(name) !== next) node.setAttribute(name, next);
  }

  function setPropIfDiff(node, prop, val) {
    if (!node) return;
    const next = String(val);
    if (node[prop] !== next) node[prop] = next;
  }

  function toggleClsIfDiff(node, cls, on) {
    if (!node || !node.classList) return;
    const has = node.classList.contains(cls);
    if (on && !has) node.classList.add(cls);
    else if (!on && has) node.classList.remove(cls);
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
    const addRect = (x, y, w, h, rx) => {
      const r = doc.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', x);
      r.setAttribute('y', y);
      r.setAttribute('width', w);
      r.setAttribute('height', h);
      r.setAttribute('rx', rx);
      svg.appendChild(r);
    };
    if (kind === 'briefcase') {
      addPath('M5.75 4.75V3.5a1.25 1.25 0 0 1 1.25-1.25h2a1.25 1.25 0 0 1 1.25 1.25v1.25');
      addRect('2', '4.75', '12', '8.75', '1.75');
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
    } else if (kind === 'sliders') {
      addPath('M2 3.5h4.5M9.5 3.5H14M9.5 2v3');
      addPath('M2 8h3M8 8h6M5 6.5v3');
      addPath('M2 12.5h5.5M10.5 12.5H14M10.5 11v3');
    } else if (kind === 'monitor') {
      addRect('2', '2.75', '12', '8.5', '1.5');
      addPath('M5.5 13.75h5M8 11.25v2.5');
    } else if (kind === 'laptop') {
      addRect('2.75', '3.25', '10.5', '7.25', '1.2');
      addPath('M1.5 12.75h13');
    } else if (kind === 'devices') {
      addPath('M2 4.25A1.25 1.25 0 0 1 3.25 3h7.5A1.25 1.25 0 0 1 12 4.25V6M1.5 11.25H7.75');
      addPath('M3.25 3v6.25M9.75 7.5h3.5a1 1 0 0 1 1 1v3.75a1 1 0 0 1-1 1h-3.5a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z');
    } else if (kind === 'check') {
      addPath('M3.25 8.25l3 3 6.5-6.5');
    } else if (kind === 'folder') {
      svg.setAttribute('viewBox', '0 -960 960 960');
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('stroke', 'none');
      addPath('M172.31-180Q142-180 121-201t-21-51.31V-707.69Q100-738 121-759t51.31-21H362q14.46,0 27.81,5.62T413-758.92L471.92-700H787.69Q818-700 839-679t21,51.31v375.38Q860-222 839-201t-51.31,21H172.31Zm0-60H787.69q5.39,0 8.85-3.46t3.46-8.85V-627.69q0-5.39-3.46-8.85T787.69-640H447.38l-76.54-76.54q-1.92-1.92-4.04-2.69T362.38-720H172.31q-5.39,0-8.85,3.46T160-707.69v455.38q0,5.39 3.46,8.85t8.85,3.46Z');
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
    if (pid === OUTSIDE_PROJECT_ID || /^rc~[^~]+~outside-of-project$/.test(pid)) return true;
    const wsLen = (Array.isArray(s.workspaces) ? s.workspaces.length : 0) + (Array.isArray(meta.workspaces) ? meta.workspaces.length : 0);
    if (!pid && wsLen === 0) return true;
    return false;
  }

  function resolveTrajectoryLocationId(cid, s) {
    const mCid = /^rc~([^~]+)~/.exec(String(cid || ''));
    if (mCid) return `rc~${mCid[1]}`;
    const meta = (s && s.trajectoryMetadata) || {};
    const pid = String((s && s.projectId) || meta.projectId || '');
    const mPid = /^rc~([^~]+)~/.exec(pid);
    if (mPid) return `rc~${mPid[1]}`;
    const envId = String((s && s.environmentId) || meta.environmentId || '').trim();
    if (envId && envId !== 'local') return envId;
    return 'local';
  }

  function findNativeCustomizeMenuFiber(doc) {
    if (!doc) return null;
    try {
      const listEl = doc.querySelector('[data-testid="conversation-list-sidebar"]');
      if (!listEl) return null;
      const navEl =
        doc.querySelector('div[role="navigation"][aria-label="Sidebar"]') ||
        (typeof listEl.closest === 'function' ? listEl.closest('[role="navigation"]') : null);
      const fk = Object.keys(listEl).find((k) => k.startsWith('__reactFiber'));
      if (!fk) return null;
      let root = listEl[fk];
      for (let i = 0; i < 22 && root && root.return; i++) {
        root = root.return;
        if (navEl && root.stateNode === navEl) break;
      }
      const q = [root];
      const seen = new Set();
      while (q.length > 0 && seen.size < 260) {
        const n = q.shift();
        if (!n || typeof n !== 'object' || seen.has(n)) continue;
        seen.add(n);
        const p = n.memoizedProps;
        if (p && typeof p === 'object' && 'showEnvironmentOptions' in p && typeof p.toggleFilter === 'function' && Array.isArray(p.filterBy)) {
          return n;
        }
        if (n.child) q.push(n.child);
        if (n.sibling) q.push(n.sibling);
      }
    } catch {}
    return null;
  }

  function recordMachineLabel(locId, rawLabel) {
    const id = String(locId || '').trim();
    const lbl = String(rawLabel || '').replace(/^\s*\u00b7\s*/, '').trim();
    if (!id || id === 'local' || id === 'all' || !lbl) return;
    if (/^this computer$/i.test(lbl)) return;
    knownMachineLabels.set(id, lbl);
    const shared = (G.__agPrismWbHostRefs = G.__agPrismWbHostRefs || {});
    shared.machineLabels = knownMachineLabels;
  }

  function collectKnownMachines(doc) {
    const remoteOrder = [];
    const seenRemote = new Set();
    let hasLocal = false;
    const addLoc = (rawId, rawLbl) => {
      const id = String(rawId || '').trim();
      if (!id || id === 'all' || id === 'cloud') return;
      if (id === 'local') {
        hasLocal = true;
        return;
      }
      if (rawLbl) recordMachineLabel(id, rawLbl);
      if (!seenRemote.has(id)) {
        seenRemote.add(id);
        remoteOrder.push(id);
      }
    };

    const npeFiber = findNativeCustomizeMenuFiber(doc);
    if (npeFiber) {
      try {
        for (let h = npeFiber.memoizedState, hi = 0; h && hi < 22; h = h.next, hi++) {
          const ms = h.memoizedState;
          const cands = [
            ms,
            ms && ms[0] && ms[0]._resultCache && ms[0]._resultCache.value,
            ms && ms[0] && ms[0]._providerState,
            ms && ms[1] && ms[1][0] && ms[1][0].state,
          ];
          for (let c = 0; c < cands.length; c++) {
            const arr = cands[c];
            if (Array.isArray(arr) && arr.some((x) => x && x.kind === 'machine' && typeof x.id === 'string')) {
              for (let j = 0; j < arr.length; j++) {
                const it = arr[j];
                if (it && it.kind === 'machine' && typeof it.id === 'string') {
                  addLoc(it.id, it.label || '');
                }
              }
            }
          }
        }
      } catch {}
    }

    if (doc) {
      try {
        const listEl = doc.querySelector('[data-testid="conversation-list-sidebar"]');
        if (listEl && typeof listEl.querySelectorAll === 'function') {
          const hdrs = listEl.querySelectorAll('button[data-testid="project-header"]');
          for (let i = 0; i < hdrs.length; i++) {
            const b = hdrs[i];
            const locId = String(b.getAttribute('data-location-id') || '').trim();
            const machTxt = String(b.querySelector?.('[data-testid="project-header-machine"]')?.textContent || '')
              .replace(/^\s*\u00b7\s*/, '')
              .trim();
            let ariaMach = '';
            if (!machTxt) {
              const aria = String(b.getAttribute('aria-label') || '');
              const pLbl = String(b.getAttribute('data-project-label') || '');
              if (pLbl && aria.startsWith(`${pLbl}, `)) ariaMach = aria.slice(pLbl.length + 2).trim();
            }
            if (locId) addLoc(locId, machTxt || ariaMach);
          }
          const rows = listEl.querySelectorAll('[data-testid="conversation-row-sidebar"]');
          for (let i = 0; i < rows.length; i++) {
            const cid = String(rows[i].getAttribute('data-cascade-id') || '');
            const m = /^rc~([^~]+)~/.exec(cid);
            if (m) {
              const sub = String(rows[i].getAttribute('data-subtext') || '').trim();
              addLoc(`rc~${m[1]}`, sub && !/[\\/]/.test(sub) ? sub : '');
            }
          }
        }
      } catch {}
    }

    if (hostStore && typeof hostStore.getState === 'function') {
      try {
        const st = hostStore.getState();
        const projs = Array.isArray(st?.sidebarProjects?.projects) ? st.sidebarProjects.projects : [];
        for (let i = 0; i < projs.length; i++) {
          const pid = String(projs[i]?.id || '').trim();
          if (!pid) continue;
          const m = /^rc~([^~]+)~/.exec(pid);
          if (m) addLoc(`rc~${m[1]}`, '');
          else hasLocal = true;
        }
        const sums = st?.trajectorySummaries?.summaries || {};
        const entries = Object.entries(sums);
        for (let i = 0; i < entries.length; i++) {
          const [cid, s] = entries[i];
          if (!cid || !isTopLevelSummary(s)) continue;
          addLoc(resolveTrajectoryLocationId(cid, s), '');
        }
      } catch {}
    }

    const out = [];
    if (hasLocal || remoteOrder.length === 0) {
      out.push({ id: 'local', label: T('thisComputer'), isRemote: false });
    }
    for (let i = 0; i < remoteOrder.length; i++) {
      const rid = remoteOrder[i];
      const fallback = rid.replace(/^rc~/, '').replace(/-v\d+$/, '').slice(0, 12) || rid;
      out.push({ id: rid, label: knownMachineLabels.get(rid) || fallback, isRemote: true });
    }
    return out;
  }

  function reconcileSingleOrStaleDevices(machines) {
    if (!Array.isArray(machines) || machines.length === 0) return;
    if (machines.length === 1) {
      const onlyId = machines[0].id;
      if (selectedDevices.length > 0 && (selectedDevices.length !== 1 || selectedDevices[0] !== onlyId)) {
        selectedDevices = [onlyId];
      }
      return;
    }
    if (selectedDevices.length > 0) {
      const valid = new Set(machines.map((m) => m.id));
      const kept = selectedDevices.filter((id) => valid.has(id));
      if (kept.length !== selectedDevices.length) {
        selectedDevices = kept.length > 0 ? kept : (valid.has('local') ? ['local'] : []);
      }
    }
  }

  function isAllDevices() {
    return selectedDevices.length === 0;
  }

  function isLocMatched(locId) {
    return selectedDevices.length === 0 || selectedDevices.includes(locId);
  }

  function envArrayKey(ids) {
    return Array.isArray(ids) && ids.length > 0 ? [...ids].sort().join(',') : '';
  }

  function normalizeSelectedDevices(raw, machines) {
    let arr = [];
    if (Array.isArray(raw)) arr = raw;
    else if (typeof raw === 'string' && raw.trim() && raw.trim() !== 'all') arr = [raw.trim()];
    const seen = new Set();
    const clean = [];
    for (let i = 0; i < arr.length; i++) {
      const id = String(arr[i] || '').trim();
      if (!id || id === 'all' || seen.has(id)) continue;
      seen.add(id);
      clean.push(id);
    }
    if (Array.isArray(machines) && machines.length >= 2 && clean.length >= machines.length && machines.every((m) => seen.has(m.id))) {
      return [];
    }
    return clean;
  }

  function formatSelectedDevicesLabel(machines, withCount) {
    if (selectedDevices.length === 0) {
      const base = T('allDevices');
      return withCount && Array.isArray(machines) && machines.length >= 2 ? `${base} (${machines.length})` : base;
    }
    const lbls = selectedDevices.map((id) => {
      if (id === 'local') return T('thisComputer');
      const hit = Array.isArray(machines) ? machines.find((m) => m.id === id) : null;
      return (hit && hit.label) || knownMachineLabels.get(id) || id.replace(/^rc~/, '').replace(/-v\d+$/, '').slice(0, 12);
    });
    return lbls.join(' + ');
  }

  function pushNativeWorkEnvFilter(npeFiber, targetIds) {
    const p = npeFiber && npeFiber.memoizedProps;
    if (!p || typeof p.toggleFilter !== 'function' || !Array.isArray(p.filterBy)) return false;
    const curEnvs = p.filterBy.filter((x) => typeof x === 'string' && x.startsWith('env:'));
    const wantSet = new Set((Array.isArray(targetIds) ? targetIds : []).map((id) => `env:${id}`));
    for (let i = 0; i < curEnvs.length; i++) {
      if (!wantSet.has(curEnvs[i])) p.toggleFilter(curEnvs[i]);
    }
    wantSet.forEach((w) => {
      if (!curEnvs.includes(w)) p.toggleFilter(w);
    });
    return true;
  }

  function syncWithNativeWorkEnvFilter(doc) {
    const npeFiber = findNativeCustomizeMenuFiber(doc);
    if (!npeFiber) return false;
    const p = npeFiber.memoizedProps;
    const nativeIds = (p.filterBy || [])
      .filter((x) => typeof x === 'string' && x.startsWith('env:'))
      .map((x) => x.slice(4))
      .filter(Boolean);
    const nativeKey = envArrayKey(nativeIds);
    if (pendingNativeEnvKey !== null) {
      if (nativeKey === pendingNativeEnvKey) {
        lastObservedNativeEnv = nativeKey;
        pendingNativeEnvKey = null;
        pendingNativeEnvUntil = 0;
        return true;
      }
      if (Date.now() < pendingNativeEnvUntil) return true;
      pendingNativeEnvKey = null;
      pendingNativeEnvUntil = 0;
    }
    const machines = collectKnownMachines(doc);
    if (!initialNativeEnvSynced) {
      if (nativeIds.length > 0) {
        initialNativeEnvSynced = true;
        selectedDevices = normalizeSelectedDevices(nativeIds, machines);
        deviceScope = selectedDevices.length === 0 ? 'all' : 'custom';
        saveViewPrefs();
        lastObservedNativeEnv = envArrayKey(selectedDevices);
      } else if (machines.length >= 2) {
        initialNativeEnvSynced = true;
        if (selectedDevices.length > 0) {
          const curKey = envArrayKey(selectedDevices);
          pushNativeWorkEnvFilter(npeFiber, selectedDevices);
          pendingNativeEnvKey = curKey;
          pendingNativeEnvUntil = Date.now() + 400;
          lastObservedNativeEnv = curKey;
        } else {
          lastObservedNativeEnv = '';
        }
      }
      return true;
    }
    if (nativeKey !== lastObservedNativeEnv) {
      lastObservedNativeEnv = nativeKey;
      const nextNorm = normalizeSelectedDevices(nativeIds, machines);
      if (envArrayKey(nextNorm) !== envArrayKey(selectedDevices)) {
        selectedDevices = nextNorm;
        deviceScope = nextNorm.length === 0 ? 'all' : 'custom';
        saveViewPrefs();
        lastListSig = '';
        lastWorkArchSig = '';
        lastDevBarSig = '';
      }
    }
    return true;
  }

  function setSelectedDevices(nextRaw) {
    const doc = getDoc();
    const machines = collectKnownMachines(doc);
    const next = normalizeSelectedDevices(nextRaw, machines);
    selectedDevices = next;
    deviceScope = next.length === 0 ? 'all' : 'custom';
    saveViewPrefs();
    const npeFiber = doc ? findNativeCustomizeMenuFiber(doc) : null;
    if (npeFiber) {
      const nextKey = envArrayKey(next);
      pushNativeWorkEnvFilter(npeFiber, next);
      pendingNativeEnvKey = nextKey;
      pendingNativeEnvUntil = Date.now() + 400;
      lastObservedNativeEnv = nextKey;
      initialNativeEnvSynced = true;
    }
    lastListSig = '';
    lastWorkArchSig = '';
    lastDevBarSig = '';
    renderAll();
  }

  function toggleDeviceFilter(locId) {
    const id = String(locId || '').trim();
    if (!id || id === 'all') {
      setSelectedDevices([]);
      return;
    }
    if (selectedDevices.length === 0) {
      setSelectedDevices([id]);
    } else if (selectedDevices.includes(id)) {
      setSelectedDevices(selectedDevices.filter((x) => x !== id));
    } else {
      setSelectedDevices([...selectedDevices, id]);
    }
  }

  function setDeviceFilter(nextLocId) {
    setSelectedDevices(nextLocId);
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
        const createdAt = parseTsMs(s.createdTime) || updatedAt;
        const locId = resolveTrajectoryLocationId(cid, s);
        const isRemote = locId !== 'local';
        const item = {
          cascadeId: cid,
          title: String(s.annotations?.title || s.summary || s.title || '').trim() || T('untitled'),
          pinned: Boolean(s.annotations?.pinned),
          archived: isArch,
          updatedAt,
          createdAt,
          status: isArch ? 'idle' : computeStatus(s, cid, st),
          locationId: locId,
          isRemote,
          machineLabel: isRemote ? (knownMachineLabels.get(locId) || '') : '',
        };
        if (isArch) archived.push(item);
        else active.push(item);
      }
    } catch {}
    const cmpItems = (a, b) => {
      if (sortBy === 'created') return (b.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === 'title') {
        return String(a.title || '').localeCompare(String(b.title || ''), undefined, { numeric: true, sensitivity: 'base' });
      }
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    };
    active.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return cmpItems(a, b);
    });
    archived.sort(cmpItems);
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

  function computeStoreStructuralSig(st, nextCid) {
    const sums = st?.trajectorySummaries?.summaries;
    const projs = st?.sidebarProjects?.projects;
    const parts = [activeMode, nextCid || ''];
    if (Array.isArray(projs)) {
      for (let i = 0; i < projs.length; i++) {
        const p = projs[i];
        if (p) parts.push(`P:${p.id || ''}:${p.name || ''}`);
      }
    }
    if (sums && typeof sums === 'object') {
      const keys = Object.keys(sums);
      for (let i = 0; i < keys.length; i++) {
        const cid = keys[i];
        const s = sums[cid];
        if (!isTopLevelSummary(s)) continue;
        const isStand = isStandaloneChatSummary(s);
        const isArch = Boolean(s.archived || s.annotations?.archived);
        if (activeMode === 'code') {
          if (isStand) {
            parts.push(`S:${cid}:${isArch ? 1 : 0}`);
          } else if (isArch) {
            const t = String(s.annotations?.title || s.summary || s.title || '');
            const pin = s.annotations?.pinned ? 1 : 0;
            const minBucket = Math.floor((parseTsMs(s.lastModifiedTime) || 0) / 60000);
            parts.push(`A:${cid}:${pin}:${minBucket}:${t}`);
          } else {
            parts.push(`C:${cid}`);
          }
        } else if (isStand) {
          const t = String(s.annotations?.title || s.summary || s.title || '');
          const pin = s.annotations?.pinned ? 1 : 0;
          const stKind = isArch ? 'idle' : computeStatus(s, cid, st);
          const halfMin = Math.floor((parseTsMs(s.lastModifiedTime) || 0) / 30000);
          parts.push(`M:${cid}:${isArch ? 1 : 0}:${pin}:${stKind}:${halfMin}:${t}`);
        }
      }
    }
    return parts.join('|');
  }

  function discoverHostContexts() {
    const shared = (G.__agPrismWbHostRefs = G.__agPrismWbHostRefs || {});
    if (!hostStore && shared.store) hostStore = shared.store;
    if (!hostRouter && shared.router) hostRouter = shared.router;
    if (!hostServices && shared.services) hostServices = shared.services;
    if (!hostLsWrapper && shared.lsWrapper) hostLsWrapper = shared.lsWrapper;
    const doc = getDoc();
    if (!doc) return false;
    if (!hostStore || !hostRouter || !hostServices || !hostLsWrapper) {
      const rootEl = doc.getElementById('root') || (doc.body && doc.body.firstElementChild) || null;
      const fk = rootEl ? Object.keys(rootEl).find((k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$')) : '';
      if (!fk) {
        if (!hostStore || !hostRouter) return false;
      } else {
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
      }
      if (hostStore) shared.store = hostStore;
      if (hostRouter) shared.router = hostRouter;
      if (hostServices) {
        shared.services = hostServices;
        if (hostServices.core?.storageService) shared.storageService = hostServices.core.storageService;
      }
      if (hostLsWrapper) {
        shared.lsWrapper = hostLsWrapper;
        if (typeof hostLsWrapper.getMcpServerStates === 'function') shared.lsMcpClient = hostLsWrapper;
      }
    }

    if (hostStore && !unsubStore) {
      try {
        const initSt = typeof hostStore.getState === 'function' ? hostStore.getState() : null;
        lastStoreSummaries = initSt?.trajectorySummaries?.summaries || null;
        lastStoreLastViewed = initSt?.conversation?.localLastViewedTimes || null;
        lastStoreProjects = initSt?.sidebarProjects?.projects || null;
        lastStoreActiveCid = getCurrentRouteCascadeId();
        lastStoreStructSig = computeStoreStructuralSig(initSt, lastStoreActiveCid);
        unsubStore = hostStore.subscribe(() => {
          if (destroyed) return;
          try {
            const st = typeof hostStore.getState === 'function' ? hostStore.getState() : null;
            const nextSums = st?.trajectorySummaries?.summaries || null;
            const nextViews = st?.conversation?.localLastViewedTimes || null;
            const nextProjs = st?.sidebarProjects?.projects || null;
            const nextCid = getCurrentRouteCascadeId();
            if (
              nextSums === lastStoreSummaries &&
              nextViews === lastStoreLastViewed &&
              nextProjs === lastStoreProjects &&
              nextCid === lastStoreActiveCid
            ) {
              return;
            }
            lastStoreSummaries = nextSums;
            lastStoreLastViewed = nextViews;
            lastStoreProjects = nextProjs;
            lastStoreActiveCid = nextCid;
            const nextSig = computeStoreStructuralSig(st, nextCid);
            if (nextSig === lastStoreStructSig) return;
            lastStoreStructSig = nextSig;
          } catch {}
          scheduleRender();
        });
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
    if (
      cachedSlots &&
      cachedSlots.doc === doc &&
      cachedSlots.nav &&
      cachedSlots.nativeList &&
      cachedSlots.nav.isConnected !== false &&
      cachedSlots.nativeList.isConnected !== false &&
      cachedSlots.nativeList.parentElement &&
      cachedSlots.nav.contains(cachedSlots.nativeList) &&
      cachedSlots.navChildCount === cachedSlots.nav.children.length
    ) {
      return cachedSlots;
    }
    const nativeList = doc.querySelector('[data-testid="conversation-list-sidebar"]');
    if (!nativeList || !nativeList.parentElement) {
      cachedSlots = null;
      return null;
    }
    const nav =
      doc.querySelector('div[role="navigation"][aria-label="Sidebar"]') ||
      (typeof nativeList.closest === 'function' ? nativeList.closest('[role="navigation"]') : null) ||
      nativeList.parentElement;
    if (!nav) {
      cachedSlots = null;
      return null;
    }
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
        const isKnownFooter =
          last.id === 'ag-prism-wb-sidebar-footer' ||
          Boolean(last.querySelector?.('#ag-prism-wb-sidebar-footer, [data-testid="settings-button"]'));
        const lr = !isKnownFooter && typeof last.getBoundingClientRect === 'function' ? last.getBoundingClientRect() : null;
        if (isKnownFooter || !lr || (lr.height > 0 && lr.height <= 220)) {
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
    cachedSlots = { doc, nav, nativeList, headerSlot, codeBodySlots, navChildCount: nav.children.length };
    return cachedSlots;
  }

  function saveViewPrefs() {
    try {
      localStorage.setItem(
        STORAGE_PREFS_KEY,
        JSON.stringify({ sortBy, onlyArchived, onlyPinned, showArchivedSection, selectedDevices, deviceScope, workShowArchived, workArchivedOpen, workCollapsedProjs })
      );
    } catch {}
  }

  function loadViewPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_PREFS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') {
        if (p.sortBy === 'updated' || p.sortBy === 'created' || p.sortBy === 'title') sortBy = p.sortBy;
        if (typeof p.onlyArchived === 'boolean') onlyArchived = p.onlyArchived;
        if (typeof p.onlyPinned === 'boolean') onlyPinned = p.onlyPinned && !onlyArchived;
        if (typeof p.showArchivedSection === 'boolean') showArchivedSection = p.showArchivedSection;
        if (p.deviceScope === 'all') {
          deviceScope = 'all';
          selectedDevices = [];
        } else if (p.deviceScope === 'custom' && Array.isArray(p.selectedDevices)) {
          deviceScope = 'custom';
          selectedDevices = normalizeSelectedDevices(p.selectedDevices, null);
          if (selectedDevices.length === 0) deviceScope = 'all';
        }
        if (typeof p.workShowArchived === 'boolean') workShowArchived = p.workShowArchived;
        if (typeof p.workArchivedOpen === 'boolean') workArchivedOpen = p.workArchivedOpen;
        if (p.workCollapsedProjs && typeof p.workCollapsedProjs === 'object') workCollapsedProjs = p.workCollapsedProjs;
      }
    } catch {}
  }

  function hasActiveFilter() {
    return sortBy !== 'updated' || onlyArchived || onlyPinned;
  }

  function getSortLabel() {
    if (sortBy === 'created') return T('sortCreated');
    if (sortBy === 'title') return T('sortTitle');
    return T('sortUpdated');
  }

  function closePopover() {
    if (activePopover) {
      try { activePopover.remove(); } catch {}
      activePopover = null;
      activePopoverKind = '';
    }
    const doc = getDoc();
    if (doc) {
      try {
        doc.querySelectorAll('.ag-wb-chat-filter-btn[data-open="1"],.ag-wb-dev-select[data-open="1"]').forEach((b) => b.removeAttribute('data-open'));
      } catch {}
    }
  }

  function closeModal() {
    if (activeModal) {
      try { activeModal.remove(); } catch {}
      activeModal = null;
    }
  }

  function placeFloatingPop(pop, anchorEl, side, gap, matchWidth) {
    const rect = anchorEl && typeof anchorEl.getBoundingClientRect === 'function' ? anchorEl.getBoundingClientRect() : null;
    if (matchWidth && rect && rect.width >= 140) pop.style.width = `${Math.round(rect.width)}px`;
    const pr = typeof pop.getBoundingClientRect === 'function' ? pop.getBoundingClientRect() : { width: 196, height: 140 };
    const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
    const vh = (typeof window !== 'undefined' && window.innerHeight) || 800;
    let left = rect ? (side === 'right' ? rect.right + gap : rect.left) : 24;
    let top = rect ? (side === 'right' ? rect.top - 4 : rect.bottom + gap) : 84;
    if (left + pr.width > vw - 8) left = Math.max(8, side === 'right' && rect ? rect.left - pr.width - gap : vw - pr.width - 8);
    if (top + pr.height > vh - 8) top = Math.max(8, side === 'right' || !rect ? vh - pr.height - 8 : rect.top - pr.height - gap);
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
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
    activePopoverKind = 'row';
    placeFloatingPop(pop, anchorEl, 'bottom', 4, false);
  }

  function buildDeviceOptionRows(doc, container, machines, testIdAttr, onAfterChange) {
    const mkRow = (id, label, iconKind, isAct, isRemote, extraRightEl, onPick) => {
      const btn = el(doc, 'button', 'ag-wb-chat-dev-opt');
      btn.type = 'button';
      btn.setAttribute('role', 'menuitemcheckbox');
      btn.setAttribute('aria-checked', isAct ? 'true' : 'false');
      btn.setAttribute('data-active', isAct ? '1' : '0');
      btn.setAttribute('data-device-id', id);
      if (testIdAttr) btn.setAttribute('data-testid', testIdAttr);
      if (isRemote) btn.setAttribute('data-remote', '1');
      const left = el(doc, 'span', 'ag-wb-chat-dev-opt-left');
      const tile = el(doc, 'span', 'ag-wb-dev-opt-ico');
      tile.appendChild(svgIcon(doc, iconKind, 12.5));
      left.appendChild(tile);
      left.appendChild(el(doc, 'span', '', label));
      btn.appendChild(left);
      const right = el(doc, 'span', 'ag-wb-chat-dev-opt-r');
      if (extraRightEl) right.appendChild(extraRightEl);
      const chk = el(doc, 'span', 'ag-wb-dev-chk');
      chk.setAttribute('data-checked', isAct ? '1' : '0');
      if (isAct) chk.appendChild(svgIcon(doc, 'check', 10.5));
      right.appendChild(chk);
      btn.appendChild(right);
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        onPick();
        onAfterChange();
      });
      container.appendChild(btn);
    };
    const allCntEl = machines.length >= 2 ? el(doc, 'span', 'ag-wb-dev-opt-cnt', String(machines.length)) : null;
    mkRow('all', T('allDevices'), 'devices', isAllDevices(), false, allCntEl, () => setSelectedDevices([]));
    if (machines.length > 0) container.appendChild(el(doc, 'div', 'ag-wb-chat-pop-sep ag-wb-dev-pop-sep'));

    for (let i = 0; i < machines.length; i++) {
      const opt = machines[i];
      let onlyBtn = null;
      if (machines.length >= 2) {
        onlyBtn = el(doc, 'span', 'ag-wb-dev-only', T('onlyOne'));
        onlyBtn.setAttribute('data-role', 'only-device');
        onlyBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          setSelectedDevices([opt.id]);
          onAfterChange();
        });
      }
      mkRow(opt.id, opt.label, opt.isRemote ? 'monitor' : 'laptop', selectedDevices.includes(opt.id), opt.isRemote, onlyBtn, () => toggleDeviceFilter(opt.id));
    }
  }

  function openDeviceSelectPopover(doc, anchorEl) {
    if (activePopover && activePopoverKind === 'device-select') {
      closePopover();
      return;
    }
    closePopover();
    const pop = markOwned(el(doc, 'div', 'ag-wb-chat-pop ag-wb-dev-pop'));
    pop.setAttribute('role', 'menu');
    pop.setAttribute('data-testid', 'prism-wb-device-menu');
    const renderOpts = () => {
      pop.replaceChildren();
      buildDeviceOptionRows(doc, pop, collectKnownMachines(doc), 'prism-wb-device-opt', renderOpts);
    };
    renderOpts();
    doc.body.appendChild(pop);
    activePopover = pop;
    activePopoverKind = 'device-select';
    if (anchorEl && typeof anchorEl.setAttribute === 'function') anchorEl.setAttribute('data-open', '1');
    placeFloatingPop(pop, anchorEl, 'bottom', 4, true);
  }

  function openFilterPopover(doc, anchorEl) {
    if (activePopover && activePopoverKind === 'filter') {
      closePopover();
      return;
    }
    closePopover();
    const pop = markOwned(el(doc, 'div', 'ag-wb-chat-pop ag-wb-chat-filter-pop'));
    pop.setAttribute('role', 'menu');
    pop.setAttribute('data-testid', 'prism-wb-chat-filter-menu');

    const renderBody = () => {
      pop.replaceChildren();

      const sortRow = el(doc, 'button', 'ag-wb-chat-filter-row');
      sortRow.type = 'button';
      sortRow.setAttribute('data-testid', 'prism-wb-chat-sort-btn');
      sortRow.appendChild(el(doc, 'span', '', T('sortBy')));
      const sortVal = el(doc, 'span', 'ag-wb-chat-filter-val');
      sortVal.appendChild(el(doc, 'span', '', getSortLabel()));
      sortVal.appendChild(svgIcon(doc, 'chevRight', 11));
      sortRow.appendChild(sortVal);
      sortRow.addEventListener('click', (ev) => {
        ev.stopPropagation();
        sortBy = sortBy === 'updated' ? 'created' : sortBy === 'created' ? 'title' : 'updated';
        saveViewPrefs();
        lastListSig = '';
        renderChatList(doc);
        renderBody();
      });
      pop.appendChild(sortRow);

      const mkSwitchRow = (label, checked, disabled, testId, onToggle) => {
        const row = el(doc, 'button', 'ag-wb-chat-filter-row');
        row.type = 'button';
        row.setAttribute('role', 'menuitemcheckbox');
        row.setAttribute('aria-checked', checked ? 'true' : 'false');
        row.setAttribute('data-testid', testId);
        if (disabled) row.disabled = true;
        row.appendChild(el(doc, 'span', '', label));
        const sw = el(doc, 'span', 'ag-wb-chat-switch');
        sw.setAttribute('data-on', checked ? '1' : '0');
        sw.setAttribute('aria-hidden', 'true');
        row.appendChild(sw);
        row.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (disabled) return;
          onToggle();
          saveViewPrefs();
          lastListSig = '';
          renderChatList(doc);
          renderBody();
        });
        return row;
      };

      pop.appendChild(
        mkSwitchRow(T('onlyArchived'), onlyArchived, false, 'prism-wb-chat-only-archived', () => {
          onlyArchived = !onlyArchived;
          if (onlyArchived) onlyPinned = false;
        })
      );

      pop.appendChild(
        mkSwitchRow(T('showArchivedSec'), showArchivedSection, onlyArchived, 'prism-wb-chat-show-archived', () => {
          showArchivedSection = !showArchivedSection;
        })
      );

      pop.appendChild(
        mkSwitchRow(T('onlyPinned'), onlyPinned, false, 'prism-wb-chat-only-pinned', () => {
          onlyPinned = !onlyPinned;
          if (onlyPinned) onlyArchived = false;
        })
      );

      if (hasActiveFilter()) {
        pop.appendChild(el(doc, 'div', 'ag-wb-chat-pop-sep'));
        const resetRow = el(doc, 'button', 'ag-wb-chat-filter-row');
        resetRow.type = 'button';
        resetRow.setAttribute('data-testid', 'prism-wb-chat-reset-filter');
        resetRow.appendChild(el(doc, 'span', '', T('resetFilter')));
        resetRow.addEventListener('click', (ev) => {
          ev.stopPropagation();
          sortBy = 'updated';
          onlyArchived = false;
          onlyPinned = false;
          showArchivedSection = true;
          saveViewPrefs();
          lastListSig = '';
          renderChatList(doc);
          closePopover();
        });
        pop.appendChild(resetRow);
      }
    };

    renderBody();
    doc.body.appendChild(pop);
    activePopover = pop;
    activePopoverKind = 'filter';
    if (anchorEl && typeof anchorEl.setAttribute === 'function') anchorEl.setAttribute('data-open', '1');
    placeFloatingPop(pop, anchorEl, 'bottom', 6, false);
  }

  function mountModalShell(doc, titleText, bodyNode, okLabel, variant, onConfirm) {
    closeModal();
    const bg = markOwned(el(doc, 'div', 'ag-wb-chat-modal-bg'));
    const box = el(doc, 'div', 'ag-wb-chat-modal');
    box.appendChild(el(doc, 'h3', 'ag-wb-chat-modal-title', titleText));
    box.appendChild(bodyNode);
    const acts = el(doc, 'div', 'ag-wb-chat-modal-acts');
    const cBtn = el(doc, 'button', 'ag-wb-chat-modal-btn', T('cancel'));
    cBtn.type = 'button';
    const okBtn = el(doc, 'button', 'ag-wb-chat-modal-btn', okLabel);
    okBtn.type = 'button';
    okBtn.setAttribute('data-variant', variant);
    cBtn.addEventListener('click', closeModal);
    okBtn.addEventListener('click', onConfirm);
    bg.addEventListener('click', (ev) => { if (ev.target === bg) closeModal(); });
    acts.appendChild(cBtn);
    acts.appendChild(okBtn);
    box.appendChild(acts);
    bg.appendChild(box);
    doc.body.appendChild(bg);
    activeModal = bg;
  }

  function openRenameModal(doc, item) {
    const inp = el(doc, 'input', 'ag-wb-chat-modal-inp');
    inp.type = 'text';
    inp.maxLength = 140;
    inp.value = item.title || '';
    inp.placeholder = T('renamePh');
    const submit = async () => {
      const next = String(inp.value || '').trim();
      if (!next) return;
      closeModal();
      await updateAnnotations(item.cascadeId, { title: next });
      scheduleRender();
    };
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); void submit(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); closeModal(); }
    });
    mountModalShell(doc, T('renameTitle'), inp, T('save'), 'primary', () => { void submit(); });
    setTimeout(() => { try { inp.focus(); inp.select(); } catch {} }, 16);
  }

  function openDeleteModal(doc, item) {
    mountModalShell(doc, T('delTitle'), el(doc, 'p', 'ag-wb-chat-modal-body', T('delBody', item.title || item.cascadeId)), T('confirmDel'), 'danger', async () => {
      closeModal();
      const wasActive = getCurrentRouteCascadeId() === item.cascadeId;
      await deleteTrajectory(item.cascadeId);
      if (wasActive) openNewStandaloneChat();
      scheduleRender();
    });
  }

  function setMode(nextMode) {
    const mode = nextMode === 'chat' ? 'chat' : 'code';
    if (mode === activeMode) return;
    activeMode = mode;
    lastStoreStructSig = '';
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
      const devWrap = el(doc, 'div', 'ag-wb-dev-wrap');
      devWrap.setAttribute('data-testid', 'prism-wb-device-bar');
      devWrap.hidden = true;
      dock.appendChild(devWrap);
      nav.insertBefore(dock, insertBeforeNode);
      modeDockEl = dock;
      modeDockRefs = { seg, codeBtn, chatBtn, devWrap };
      lastDevBarSig = '';
    }
    setAttrIfDiff(modeDockRefs.seg, 'data-mode', activeMode);
    setAttrIfDiff(modeDockRefs.codeBtn, 'data-active', activeMode === 'code' ? '1' : '0');
    setAttrIfDiff(modeDockRefs.codeBtn, 'aria-selected', activeMode === 'code' ? 'true' : 'false');
    setAttrIfDiff(modeDockRefs.chatBtn, 'data-active', activeMode === 'chat' ? '1' : '0');
    setAttrIfDiff(modeDockRefs.chatBtn, 'aria-selected', activeMode === 'chat' ? 'true' : 'false');
    syncDeviceBar(doc);
  }

  function syncDeviceBar(doc) {
    if (!modeDockRefs || !modeDockRefs.devWrap) return;
    const devWrap = modeDockRefs.devWrap;
    const machines = collectKnownMachines(doc);
    reconcileSingleOrStaleDevices(machines);
    const showBar = machines.length >= 2;
    if (!showBar) {
      if (activePopoverKind === 'device-select') closePopover();
      if (!devWrap.hidden) devWrap.hidden = true;
      if (lastDevBarSig !== 'hidden') {
        devWrap.replaceChildren();
        lastDevBarSig = 'hidden';
      }
      return;
    }
    if (devWrap.hidden) devWrap.hidden = false;
    const sig = JSON.stringify([getLang(), selectedDevices, machines]);
    if (sig === lastDevBarSig) return;
    lastDevBarSig = sig;
    devWrap.replaceChildren();

    const trig = el(doc, 'button', 'ag-wb-dev-select');
    trig.type = 'button';
    trig.setAttribute('aria-haspopup', 'menu');
    trig.setAttribute('data-testid', 'prism-wb-device-select');
    const allMode = isAllDevices();
    const onlyLocal = !allMode && selectedDevices.length === 1 && selectedDevices[0] === 'local';
    const onlyRemote = !allMode && selectedDevices.every((id) => id !== 'local');
    trig.setAttribute('data-scope', allMode ? 'all' : onlyLocal ? 'local' : onlyRemote ? 'remote' : 'multi');
    if (onlyRemote) trig.setAttribute('data-remote', '1');
    if (activePopover && activePopoverKind === 'device-select') trig.setAttribute('data-open', '1');

    const summary = formatSelectedDevicesLabel(machines, false);
    trig.title = formatSelectedDevicesLabel(machines, true);
    const left = el(doc, 'span', 'ag-wb-dev-sel-l');
    const ico = el(doc, 'span', 'ag-wb-dev-ico');
    ico.appendChild(svgIcon(doc, allMode || selectedDevices.length > 1 ? 'devices' : onlyLocal ? 'laptop' : 'monitor', 12.5));
    left.appendChild(ico);
    left.appendChild(el(doc, 'span', 'ag-wb-dev-sel-txt', summary));
    trig.appendChild(left);

    const right = el(doc, 'span', 'ag-wb-dev-sel-r');
    if (machines.length >= 2) {
      const selCnt = allMode ? machines.length : selectedDevices.length;
      right.appendChild(el(doc, 'span', 'ag-wb-dev-badge', `${selCnt}/${machines.length}`));
    }
    const chev = el(doc, 'span', 'ag-wb-dev-chev');
    chev.appendChild(svgIcon(doc, 'chevDown', 11.5));
    right.appendChild(chev);
    trig.appendChild(right);
    trig.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      openDeviceSelectPopover(doc, trig);
    });
    devWrap.appendChild(trig);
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
      setPropIfDiff(chatPaneRefs.newLbl, 'textContent', T('newChat'));
      setPropIfDiff(chatPaneRefs.searchBtn, 'title', T('searchTitle'));
      setPropIfDiff(chatPaneRefs.searchInp, 'placeholder', T('searchPh'));
    }
  }

  function buildChatRow(doc, item, activeCid, isArchived) {
    const wrap = el(doc, 'div', 'ag-wb-chat-row-wrap');
    wrap.setAttribute('data-cascade-id', item.cascadeId);
    wrap.setAttribute('data-active', item.cascadeId === activeCid ? '1' : '0');
    wrap.setAttribute('data-selected', item.cascadeId === activeCid ? 'true' : 'false');
    if (item.status === 'running') wrap.setAttribute('data-running', '1');
    if (item.isRemote) wrap.setAttribute('data-remote', '1');

    const btn = el(doc, 'button', 'ag-wb-chat-row');
    btn.type = 'button';
    if (item.machineLabel) btn.title = `${item.title} \u00b7 ${item.machineLabel}`;
    btn.appendChild(el(doc, 'span', 'ag-wb-chat-row-title', item.title));

    const right = el(doc, 'span', 'ag-wb-chat-row-right');
    if (item.isRemote && item.machineLabel && selectedDevices.length !== 1) {
      right.appendChild(el(doc, 'span', 'ag-wb-chat-row-mach', item.machineLabel));
    }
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
    const toggleAnnot = (patch) => void updateAnnotations(item.cascadeId, patch).then(() => scheduleRender());
    const mkAct = (icon, sz, title, onClick, isOn) => {
      const b = el(doc, 'button', 'ag-wb-chat-row-act');
      b.type = 'button';
      b.title = title;
      if (isOn) b.setAttribute('data-on', '1');
      b.appendChild(svgIcon(doc, icon, sz));
      b.addEventListener('click', (ev) => { ev.stopPropagation(); onClick(b); });
      acts.appendChild(b);
    };
    const pinLabel = item.pinned ? T('unpin') : T('pin');
    const archLabel = isArchived ? T('unarchive') : T('archive');
    if (!isArchived) mkAct('pin', 12.5, pinLabel, () => toggleAnnot({ pinned: !item.pinned }), item.pinned);
    mkAct('archive', 12.5, archLabel, () => toggleAnnot({ archived: !isArchived }));
    mkAct('more', 13, T('moreTitle'), (moreBtn) => {
      const menu = [{ icon: 'edit', label: T('rename'), onClick: () => openRenameModal(doc, item) }];
      if (!isArchived) menu.push({ icon: 'pin', label: pinLabel, onClick: () => toggleAnnot({ pinned: !item.pinned }) });
      menu.push(
        { icon: 'archive', label: archLabel, onClick: () => toggleAnnot({ archived: !isArchived }) },
        { icon: 'trash', label: T('del'), danger: true, onClick: () => openDeleteModal(doc, item) },
      );
      openPopover(doc, moreBtn, menu);
    });

    wrap.appendChild(btn);
    wrap.appendChild(acts);
    return wrap;
  }

  function renderChatList(doc) {
    if (!chatPaneRefs || !chatPaneRefs.list) return;
    const { active, archived } = readStandaloneSessions();
    const activeCid = getCurrentRouteCascadeId();
    const q = searchQuery.trim().toLowerCase();
    const matchItem = (it) => {
      if (!isLocMatched(it.locationId)) return false;
      if (!q) return true;
      return (
        String(it.title || '').toLowerCase().includes(q) ||
        String(it.machineLabel || '').toLowerCase().includes(q)
      );
    };
    const activeFiltered = active.filter(matchItem);
    const archivedFiltered = archived.filter(matchItem);

    const sig = JSON.stringify([
      getLang(),
      activeCid,
      q,
      selectedDevices,
      sortBy,
      onlyArchived ? 1 : 0,
      onlyPinned ? 1 : 0,
      showArchivedSection ? 1 : 0,
      pinnedOpen ? 1 : 0,
      archivedOpen ? 1 : 0,
      activeFiltered.map((x) => `${x.cascadeId}:${x.title}:${x.pinned ? 1 : 0}:${x.status}:${x.machineLabel || ''}:${formatRelTime(x.updatedAt)}`),
      archivedFiltered.map((x) => `${x.cascadeId}:${x.title}:${x.machineLabel || ''}:${formatRelTime(x.updatedAt)}`),
    ]);
    if (sig === lastListSig) return;
    lastListSig = sig;

    const list = chatPaneRefs.list;
    list.replaceChildren();

    const makeFilterBtn = () => {
      const fBtn = el(doc, 'button', 'ag-wb-chat-filter-btn');
      fBtn.type = 'button';
      fBtn.title = T('filterTitle');
      fBtn.setAttribute('aria-label', T('filterTitle'));
      fBtn.setAttribute('data-testid', 'prism-wb-chat-filter-btn');
      if (hasActiveFilter()) fBtn.setAttribute('data-filtered', '1');
      if (activePopover && activePopoverKind === 'filter') fBtn.setAttribute('data-open', '1');
      fBtn.appendChild(svgIcon(doc, 'sliders', 13));
      fBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openFilterPopover(doc, fBtn);
      });
      return fBtn;
    };

    const appendFirstHeaderRow = (leftNode) => {
      const row = el(doc, 'div', 'ag-wb-chat-sec-row');
      row.setAttribute('data-first', '1');
      row.appendChild(leftNode);
      row.appendChild(makeFilterBtn());
      list.appendChild(row);
    };

    const pinnedItems = activeFiltered.filter((x) => x.pinned);
    const regularItems = activeFiltered.filter((x) => !x.pinned);

    if (onlyArchived) {
      const aHead = el(doc, 'div', 'ag-wb-chat-sec-head');
      aHead.appendChild(el(doc, 'span', '', T('archived')));
      if (archivedFiltered.length > 0) {
        aHead.appendChild(el(doc, 'span', 'ag-wb-chat-arch-cnt', String(archivedFiltered.length)));
      }
      appendFirstHeaderRow(aHead);
      if (archivedFiltered.length === 0) {
        list.appendChild(el(doc, 'div', 'ag-wb-chat-empty', q ? T('emptySearch') : T('emptyArchived')));
      } else {
        const aBody = el(doc, 'div', 'ag-wb-chat-sec-body');
        for (let i = 0; i < archivedFiltered.length; i++) {
          aBody.appendChild(buildChatRow(doc, archivedFiltered[i], activeCid, true));
        }
        list.appendChild(aBody);
      }
      return;
    }

    if (onlyPinned) {
      const pOnlyHead = el(doc, 'div', 'ag-wb-chat-sec-head');
      pOnlyHead.appendChild(el(doc, 'span', '', T('pinnedSec')));
      if (pinnedItems.length > 0) {
        pOnlyHead.appendChild(el(doc, 'span', 'ag-wb-chat-arch-cnt', String(pinnedItems.length)));
      }
      appendFirstHeaderRow(pOnlyHead);
      if (pinnedItems.length === 0) {
        list.appendChild(el(doc, 'div', 'ag-wb-chat-empty', q ? T('emptySearch') : T('emptyPinned')));
      } else {
        const pOnlyBody = el(doc, 'div', 'ag-wb-chat-sec-body');
        for (let i = 0; i < pinnedItems.length; i++) {
          pOnlyBody.appendChild(buildChatRow(doc, pinnedItems[i], activeCid, false));
        }
        list.appendChild(pOnlyBody);
      }
      return;
    }

    if (activeFiltered.length === 0) {
      appendFirstHeaderRow(el(doc, 'div', 'ag-wb-chat-sec-head', T('chatsSec')));
      list.appendChild(el(doc, 'div', 'ag-wb-chat-empty', q ? T('emptySearch') : (!isAllDevices() ? T('emptyDevice') : T('empty'))));
    } else {
      let hasRenderedSec = false;
      if (pinnedItems.length > 0) {
        const pHead = el(doc, 'button', 'ag-wb-chat-sec-head');
        pHead.type = 'button';
        pHead.appendChild(el(doc, 'span', '', T('pinnedSec')));
        pHead.appendChild(svgIcon(doc, pinnedOpen || q ? 'chevDown' : 'chevRight', 11));
        pHead.addEventListener('click', () => {
          pinnedOpen = !pinnedOpen;
          lastListSig = '';
          renderChatList(doc);
        });
        appendFirstHeaderRow(pHead);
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
        if (!hasRenderedSec) appendFirstHeaderRow(cHead);
        else list.appendChild(cHead);
        const cBody = el(doc, 'div', 'ag-wb-chat-sec-body');
        for (let i = 0; i < regularItems.length; i++) {
          cBody.appendChild(buildChatRow(doc, regularItems[i], activeCid, false));
        }
        list.appendChild(cBody);
      }
    }

    if (showArchivedSection && archivedFiltered.length > 0) {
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

  function normalizeWorkspaceUriKey(raw) {
    if (!raw || typeof raw !== 'string') return '';
    try {
      return decodeURIComponent(raw).replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
    } catch {
      return raw.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
    }
  }

  function isVirtualSidecarUri(uriKey) {
    return /\/antigravity\/(?:pure|spark)(?:\/|$)/i.test(uriKey);
  }

  function readWorkArchivedByProject(nativeList) {
    const groups = [];
    const archivedIds = new Set();
    if (!hostStore || typeof hostStore.getState !== 'function') {
      return { groups, archivedIds, totalCount: 0 };
    }
    try {
      const st = hostStore.getState();
      const sums = st?.trajectorySummaries?.summaries || {};
      const rawProjs = Array.isArray(st?.sidebarProjects?.projects) ? st.sidebarProjects.projects : [];
      const projById = new Map();
      const projByUri = new Map();
      const storeOrder = [];

      for (let i = 0; i < rawProjs.length; i++) {
        const p = rawProjs[i];
        if (!p || !p.id || p.id === OUTSIDE_PROJECT_ID) continue;
        const name = String(p.name || p.id).trim();
        const uris = Array.isArray(p.folderUris) ? p.folderUris : [];
        if (uris.length === 0 && p.id !== 'default-cli-project' && /\/(?:daemon|swarm_board|cospan_board)$/i.test(name)) {
          continue;
        }
        const meta = { id: String(p.id), name };
        projById.set(meta.id, meta);
        storeOrder.push(meta.id);
        for (let j = 0; j < uris.length; j++) {
          const uk = normalizeWorkspaceUriKey(uris[j]);
          if (uk) projByUri.set(uk, meta);
        }
      }

      const domNameOrder = new Map();
      if (nativeList && typeof nativeList.querySelectorAll === 'function') {
        const hdrs = nativeList.querySelectorAll('button[data-testid="project-header"]');
        for (let i = 0; i < hdrs.length; i++) {
          const nm = String(hdrs[i].textContent || '').trim();
          if (nm && !domNameOrder.has(nm)) domNameOrder.set(nm, i);
        }
      }

      const bucketMap = new Map();
      const entries = Object.entries(sums);
      for (let i = 0; i < entries.length; i++) {
        const [cid, s] = entries[i];
        if (!cid || !isTopLevelSummary(s) || isStandaloneChatSummary(s)) continue;
        const isArch = Boolean(s.archived || s.annotations?.archived);
        if (!isArch) continue;
        const archLocId = resolveTrajectoryLocationId(cid, s);
        if (!isLocMatched(archLocId)) continue;
        archivedIds.add(cid);

        const tMeta = s.trajectoryMetadata || {};
        const pid = String(s.projectId || tMeta.projectId || '').trim();
        const wsArr = Array.isArray(s.workspaces) && s.workspaces.length ? s.workspaces : Array.isArray(tMeta.workspaces) ? tMeta.workspaces : [];
        let proj = pid ? projById.get(pid) : null;
        let firstUriKey = '';
        let firstRawUri = '';

        for (let w = 0; w < wsArr.length; w++) {
          const rawU = typeof wsArr[w] === 'string' ? wsArr[w] : wsArr[w]?.workspaceFolderAbsoluteUri || wsArr[w]?.folderUri || wsArr[w]?.uri || '';
          const uk = normalizeWorkspaceUriKey(rawU);
          if (!uk) continue;
          if (!firstUriKey) { firstUriKey = uk; firstRawUri = rawU; }
          if (!proj && projByUri.has(uk)) proj = projByUri.get(uk);
        }

        if (!proj && !pid && firstUriKey && isVirtualSidecarUri(firstUriKey)) continue;

        let groupKey = proj ? proj.id : pid || firstUriKey || 'unknown-project';
        let groupName = proj ? proj.name : '';
        if (!groupName) {
          if (pid === 'default-cli-project') groupName = 'CLI Project';
          else if (firstRawUri) {
            try {
              const dec = decodeURIComponent(firstRawUri).replace(/\\/g, '/').replace(/\/+$/, '');
              groupName = dec.slice(dec.lastIndexOf('/') + 1) || pid || 'Project';
            } catch {
              groupName = pid || 'Project';
            }
          } else {
            groupName = pid || 'Project';
          }
        }

        const updatedAt = parseTsMs(s.lastModifiedTime) || parseTsMs(s.updatedAt) || parseTsMs(s.createdTime) || 0;
        const item = {
          cascadeId: cid,
          title: String(s.annotations?.title || s.summary || s.title || '').trim() || T('untitled'),
          pinned: Boolean(s.annotations?.pinned),
          archived: true,
          updatedAt,
          createdAt: parseTsMs(s.createdTime) || updatedAt,
          status: 'idle',
        };
        let b = bucketMap.get(groupKey);
        if (!b) {
          b = { id: groupKey, name: groupName, items: [], latestAt: 0 };
          bucketMap.set(groupKey, b);
        }
        b.items.push(item);
        if (updatedAt > b.latestAt) b.latestAt = updatedAt;
      }

      let totalCount = 0;
      for (const b of bucketMap.values()) {
        b.items.sort((a, c) => (c.updatedAt || 0) - (a.updatedAt || 0));
        totalCount += b.items.length;
        groups.push(b);
      }

      groups.sort((a, b) => {
        const da = domNameOrder.has(a.name) ? domNameOrder.get(a.name) : 9999;
        const db = domNameOrder.has(b.name) ? domNameOrder.get(b.name) : 9999;
        if (da !== db) return da - db;
        const sa = storeOrder.indexOf(a.id);
        const sb = storeOrder.indexOf(b.id);
        if (sa !== -1 && sb !== -1 && sa !== sb) return sa - sb;
        return (b.latestAt || 0) - (a.latestAt || 0);
      });

      return { groups, archivedIds, totalCount };
    } catch {
      return { groups, archivedIds, totalCount: 0 };
    }
  }

  function syncWorkCustomizeMenu(doc) {
    if (!doc || destroyed || !isEnabled(activeCfg)) return;
    const menu = doc.querySelector('[data-testid="customize-sidebar-menu"]');
    if (!menu) return;
    const archOnlyItem = menu.querySelector('[data-testid="customize-archived-only"]');
    if (!archOnlyItem) return;
    const staleEnvRow = menu.querySelector('[data-testid="prism-wb-work-env-filter"]');
    if (staleEnvRow) { try { staleEnvRow.remove(); } catch {} }

    nativeWorkOnlyArchived = archOnlyItem.getAttribute('aria-checked') === 'true' || archOnlyItem.hasAttribute('data-checked');
    if (archOnlyItem.getAttribute('data-ag-wb-arch-bound') !== '1') {
      archOnlyItem.setAttribute('data-ag-wb-arch-bound', '1');
      archOnlyItem.addEventListener('click', () => {
        if (destroyed) return;
        nativeWorkOnlyArchived = !nativeWorkOnlyArchived;
        lastWorkArchSig = '';
        const syncFast = () => {
          if (destroyed) return;
          runGuarded(() => {
            const slots = resolveSidebarSlots(doc);
            if (slots && activeMode === 'code') {
              applyCodeModeFilter(doc, slots.nativeList);
              syncNativeSectionHeadersI18n(doc, slots.nativeList);
              renderWorkArchivedSection(doc, slots.nativeList);
            }
            syncWorkCustomizeMenu(doc);
          });
        };
        syncFast();
        if (typeof queueMicrotask === 'function') queueMicrotask(syncFast);
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(syncFast);
        setTimeout(syncFast, 16);
      });
    }

    let row = menu.querySelector('[data-testid="prism-wb-work-show-archived"]');
    if (!row) {
      row = markOwned(el(doc, 'div', 'agy-overlay-item text-compact ag-wb-work-menu-item'));
      row.setAttribute('role', 'menuitemcheckbox');
      row.setAttribute('tabindex', '-1');
      row.setAttribute('data-testid', 'prism-wb-work-show-archived');
      const lbl = el(doc, 'span', '', T('showArchivedSec'));
      const sw = el(doc, 'span', 'ag-wb-chat-switch');
      sw.setAttribute('aria-hidden', 'true');
      row.appendChild(lbl);
      row.appendChild(sw);
      row.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (row.getAttribute('data-disabled') === '1') return;
        workShowArchived = !workShowArchived;
        if (workShowArchived) workArchivedOpen = true;
        saveViewPrefs();
        syncWorkCustomizeMenu(doc);
        lastWorkArchSig = '';
        renderAll();
      });
      archOnlyItem.insertAdjacentElement('afterend', row);
    }

    const lblEl = row.firstElementChild;
    const swEl = row.lastElementChild;
    if (lblEl) setPropIfDiff(lblEl, 'textContent', T('showArchivedSec'));
    const effChecked = Boolean(workShowArchived && !nativeWorkOnlyArchived);
    setAttrIfDiff(row, 'aria-checked', effChecked ? 'true' : 'false');
    if (nativeWorkOnlyArchived) setAttrIfDiff(row, 'data-disabled', '1');
    else if (row.hasAttribute('data-disabled')) row.removeAttribute('data-disabled');
    if (swEl) setAttrIfDiff(swEl, 'data-on', effChecked ? '1' : '0');
  }

  function readRowCascadeId(row) {
    let cid = row.getAttribute('data-cascade-id') || '';
    if (!cid) {
      const a = row.querySelector?.('a[href^="/c/"]');
      const m = a ? String(a.getAttribute('href') || '').match(/^\/c\/([^/?#]+)/) : null;
      if (m) cid = decodeURIComponent(m[1]);
    }
    return cid;
  }

  function renderWorkArchivedSection(doc, nativeList) {
    if (!doc || !nativeList) return;
    const existing = doc.getElementById('ag-prism-wb-work-archived');
    const clearSec = () => {
      if (existing) { try { existing.remove(); } catch {} }
      lastWorkArchSig = '';
    };
    if (activeMode !== 'code' || !workShowArchived || nativeWorkOnlyArchived) {
      clearSec();
      return;
    }

    const { groups, archivedIds, totalCount } = readWorkArchivedByProject(nativeList);
    const nativeWrap = nativeList.firstElementChild;
    if (nativeWrap && nativeWrap.id !== 'ag-prism-wb-work-archived' && archivedIds.size > 0) {
      const visRows = nativeWrap.querySelectorAll?.('[data-testid="conversation-row-sidebar"]') || [];
      for (let i = 0; i < visRows.length; i++) {
        const cid = readRowCascadeId(visRows[i]);
        if (cid && archivedIds.has(cid)) {
          clearSec();
          return;
        }
      }
    }

    if (totalCount === 0 || groups.length === 0) {
      clearSec();
      return;
    }

    const activeCid = getCurrentRouteCascadeId();
    const sig = JSON.stringify([
      getLang(),
      activeCid,
      workArchivedOpen ? 1 : 0,
      workCollapsedProjs,
      groups.map((g) => `${g.id}:${g.name}:${g.items.map((x) => `${x.cascadeId}:${x.title}:${formatRelTime(x.updatedAt)}`).join(',')}`),
    ]);
    if (existing && existing.parentElement === nativeList && sig === lastWorkArchSig) return;
    lastWorkArchSig = sig;

    const sec = existing || markOwned(el(doc, 'div', 'ag-wb-work-arch-sec'));
    sec.id = 'ag-prism-wb-work-archived';
    sec.setAttribute('data-testid', 'prism-wb-work-archived-sec');
    sec.replaceChildren();

    const head = el(doc, 'button', 'ag-wb-chat-sec-head');
    head.type = 'button';
    head.setAttribute('data-testid', 'prism-wb-work-archived-head');
    head.appendChild(el(doc, 'span', '', T('archived')));
    head.appendChild(svgIcon(doc, workArchivedOpen ? 'chevDown' : 'chevRight', 11));
    head.appendChild(el(doc, 'span', 'ag-wb-chat-arch-cnt', String(totalCount)));
    head.addEventListener('click', () => {
      workArchivedOpen = !workArchivedOpen;
      saveViewPrefs();
      lastWorkArchSig = '';
      renderWorkArchivedSection(doc, nativeList);
    });
    sec.appendChild(head);

    const body = el(doc, 'div', 'ag-wb-work-arch-body');
    body.hidden = !workArchivedOpen;

    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      const isProjCollapsed = Boolean(workCollapsedProjs[g.id]);
      const pGroup = el(doc, 'div', 'ag-wb-work-proj-group');
      pGroup.setAttribute('data-project-id', g.id);

      const pHead = el(doc, 'button', 'ag-wb-work-proj-head');
      pHead.type = 'button';
      const pIco = el(doc, 'span', 'ag-wb-work-proj-ico');
      pIco.appendChild(svgIcon(doc, 'folder', 16));
      pHead.appendChild(pIco);
      pHead.appendChild(el(doc, 'span', 'ag-wb-work-proj-name', g.name));
      const pMeta = el(doc, 'span', 'ag-wb-work-proj-meta');
      pMeta.appendChild(el(doc, 'span', '', String(g.items.length)));
      pMeta.appendChild(svgIcon(doc, isProjCollapsed ? 'chevRight' : 'chevDown', 11));
      pHead.appendChild(pMeta);
      pHead.addEventListener('click', () => {
        workCollapsedProjs = Object.assign({}, workCollapsedProjs, { [g.id]: !isProjCollapsed });
        saveViewPrefs();
        lastWorkArchSig = '';
        renderWorkArchivedSection(doc, nativeList);
      });
      pGroup.appendChild(pHead);

      const pItems = el(doc, 'div', 'ag-wb-work-proj-items');
      pItems.hidden = isProjCollapsed;
      for (let j = 0; j < g.items.length; j++) {
        const row = buildChatRow(doc, g.items[j], activeCid, true);
        row.classList.add('ag-wb-work-arch-item');
        pItems.appendChild(row);
      }
      pGroup.appendChild(pItems);
      body.appendChild(pGroup);
    }

    sec.appendChild(body);
    if (sec.parentElement !== nativeList) nativeList.appendChild(sec);
  }

  function parseVirtY(node) {
    const tf = String(node?.style?.transform || '');
    if (!tf) return null;
    const m = /translateY\(([-\d.]+)px\)|translate3d\([^,]+,\s*([-\d.]+)px|matrix\([^,]+,[^,]+,[^,]+,[^,]+,[^,]+,\s*([-\d.]+)\)/.exec(tf);
    if (!m) return null;
    const v = Number(m[1] ?? m[2] ?? m[3]);
    return Number.isFinite(v) ? v : null;
  }

  function clearPinnedVirtualizerShift(doc) {
    if (!doc) return;
    try {
      doc.querySelectorAll('[data-ag-wb-pin-shifted]').forEach((w) => {
        w.removeAttribute('data-ag-wb-pin-shifted');
        w.style?.removeProperty?.('--ag-wb-pin-shift');
      });
      doc.querySelectorAll('[data-ag-wb-pin-hdr],[data-ag-wb-pin-empty],[data-ag-wb-pin-row],[data-ag-wb-pin-hide]').forEach((n) => {
        n.removeAttribute('data-ag-wb-pin-hdr');
        n.removeAttribute('data-ag-wb-pin-empty');
        n.removeAttribute('data-ag-wb-pin-row');
        n.removeAttribute('data-ag-wb-pin-hide');
        if (n.style && n.style.marginTop) n.style.marginTop = '';
      });
    } catch {}
  }

  function filterWorkPinnedVirtualizer(nativeList) {
    const wrap = nativeList && nativeList.firstElementChild;
    const kids = wrap && wrap.children ? Array.from(wrap.children) : [];
    const isVirtualized = kids.some((k) => parseVirtY(k) !== null);
    if (!isVirtualized) return false;
    const hdrIdx = kids.findIndex(
      (k) => k.getAttribute?.('data-sidebar-section-drop-id') === 'pinned' || Boolean(k.querySelector?.('[data-testid="pinned-section-header"]'))
    );
    if (hdrIdx < 0 || isAllDevices()) {
      clearPinnedVirtualizerShift(nativeList.ownerDocument || getDoc());
      return true;
    }
    const pinHdrWrap = kids[hdrIdx];
    setAttrIfDiff(pinHdrWrap, 'data-ag-wb-pin-hdr', '1');
    let mainHdrWrap = null;
    const pinEntries = [];
    let spacerWrap = null;
    for (let i = hdrIdx + 1; i < kids.length; i++) {
      const k = kids[i];
      const dropId = k.getAttribute?.('data-sidebar-section-drop-id') || '';
      if (dropId === 'main-section-header' || (dropId && dropId !== 'pinned')) {
        mainHdrWrap = k;
        break;
      }
      const pRow = k.querySelector?.('[data-testid="conversation-row-sidebar"]');
      if (pRow && pRow.getAttribute('data-pinned') === 'true') {
        pinEntries.push({ wrapEl: k, rowEl: pRow, nextEl: kids[i + 1] || null });
      } else if (k.classList?.contains('bg-sidebar')) {
        mainHdrWrap = k;
        break;
      } else if (!(k.textContent || '').trim()) {
        spacerWrap = k;
      }
    }

    let visiblePinned = 0;
    let cumHiddenPx = 0;
    for (let i = 0; i < pinEntries.length; i++) {
      const { wrapEl, rowEl, nextEl } = pinEntries[i];
      const cid = String(rowEl.getAttribute('data-cascade-id') || '');
      const mRc = /^rc~([^~]+)~/.exec(cid);
      const locId = mRc ? `rc~${mRc[1]}` : 'local';
      const curY = parseVirtY(wrapEl);
      const nxtY = nextEl ? parseVirtY(nextEl) : null;
      const slotH = curY !== null && nxtY !== null && nxtY >= curY ? nxtY - curY : 0;
      if (!isLocMatched(locId)) {
        setAttrIfDiff(wrapEl, 'data-ag-wb-pin-hide', '1');
        if (wrapEl.hasAttribute('data-ag-wb-pin-row')) wrapEl.removeAttribute('data-ag-wb-pin-row');
        if (wrapEl.style && wrapEl.style.marginTop) wrapEl.style.marginTop = '';
        cumHiddenPx += slotH;
      } else {
        visiblePinned++;
        if (wrapEl.hasAttribute('data-ag-wb-pin-hide')) wrapEl.removeAttribute('data-ag-wb-pin-hide');
        setAttrIfDiff(wrapEl, 'data-ag-wb-pin-row', '1');
        const wantMt = cumHiddenPx > 0 ? `-${cumHiddenPx}px` : '';
        if (wrapEl.style && wrapEl.style.marginTop !== wantMt) wrapEl.style.marginTop = wantMt;
      }
    }

    let shiftPx = cumHiddenPx;
    if (visiblePinned === 0) {
      if (spacerWrap) setAttrIfDiff(spacerWrap, 'data-ag-wb-pin-hide', '1');
      setAttrIfDiff(pinHdrWrap, 'data-ag-wb-pin-empty', '1');
      const mainY = mainHdrWrap ? parseVirtY(mainHdrWrap) : null;
      if (mainY && mainY > 0) shiftPx = mainY;
    } else {
      if (spacerWrap && spacerWrap.hasAttribute('data-ag-wb-pin-hide')) spacerWrap.removeAttribute('data-ag-wb-pin-hide');
      if (pinHdrWrap.hasAttribute('data-ag-wb-pin-empty')) pinHdrWrap.removeAttribute('data-ag-wb-pin-empty');
    }
    if (shiftPx > 0) {
      wrap.style?.setProperty?.('--ag-wb-pin-shift', `-${shiftPx}px`);
      setAttrIfDiff(wrap, 'data-ag-wb-pin-shifted', '1');
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => { if (!destroyed) filterWorkPinnedVirtualizer(nativeList); });
      }
    } else {
      wrap.style?.removeProperty?.('--ag-wb-pin-shift');
      if (wrap.hasAttribute('data-ag-wb-pin-shifted')) wrap.removeAttribute('data-ag-wb-pin-shifted');
    }
    return true;
  }

  function syncRootDeviceAttrs(doc) {
    if (!doc || !doc.documentElement) return;
    if (selectedDevices.length === 1) {
      setAttrIfDiff(doc.documentElement, 'data-ag-wb-single-device', '1');
    } else if (doc.documentElement.hasAttribute('data-ag-wb-single-device')) {
      doc.documentElement.removeAttribute('data-ag-wb-single-device');
    }
    if (activeCfg && typeof activeCfg.wbRemoteAccent === 'string') {
      const t = activeCfg.wbRemoteAccent;
      if (['cyan', 'accent', 'violet', 'amber', 'emerald', 'muted'].includes(t)) {
        setAttrIfDiff(doc.documentElement, 'data-ag-wb-remote-tone', t);
      }
    }
  }

  function applyCodeModeFilter(doc, nativeList) {
    if (!nativeList) return;
    const nativeEnvHandled = syncWithNativeWorkEnvFilter(doc);
    syncRootDeviceAttrs(doc);
    if (modeDockRefs) syncDeviceBar(doc);
    const { standaloneIds } = readStandaloneSessions();
    const virtPinnedHandled = filterWorkPinnedVirtualizer(nativeList);
    const machNames = new Set(['this computer', '此电脑', '此電腦']);
    knownMachineLabels.forEach((v) => { if (v) machNames.add(String(v).toLowerCase()); });

    const nextHiddenGroups = new Set();
    try {
      const rows = nativeList.querySelectorAll('[data-testid="conversation-row-sidebar"]');
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const cid = readRowCascadeId(row);
        const mRc = /^rc~([^~]+)~/.exec(cid);
        const rowLocId = mRc ? `rc~${mRc[1]}` : 'local';
        const isPinned = row.getAttribute('data-pinned') === 'true';
        if (isPinned) {
          const sub = String(row.getAttribute('data-subtext') || '').trim().toLowerCase();
          if (sub && machNames.has(sub)) setAttrIfDiff(row, 'data-ag-wb-mach-sub', '1');
          else if (row.hasAttribute('data-ag-wb-mach-sub')) row.removeAttribute('data-ag-wb-mach-sub');
        }
        const mismatchEnv = !isLocMatched(rowLocId);
        const hide = Boolean(
          (cid && standaloneIds.has(cid)) ||
          (isPinned ? (!virtPinnedHandled && mismatchEnv) : (!nativeEnvHandled && mismatchEnv))
        );
        toggleClsIfDiff(row, 'ag-wb-chat-row-hidden', hide);
      }
    } catch {}

    if (!nativeEnvHandled && !isAllDevices()) {
      try {
        const dropRows = nativeList.querySelectorAll('[data-sidebar-section-drop-id]');
        for (let i = 0; i < dropRows.length; i++) {
          const dr = dropRows[i];
          const did = String(dr.getAttribute('data-sidebar-section-drop-id') || '').trim();
          if (!did || did === 'pinned' || did === 'main-section-header') continue;
          const hdrBtn = dr.querySelector?.('[data-testid="project-header"]');
          const btnLoc = String(hdrBtn?.getAttribute?.('data-location-id') || '').trim();
          const mDid = /^rc~([^~]+)~/.exec(did);
          const rowLoc = btnLoc || (mDid ? `rc~${mDid[1]}` : 'local');
          if (!isLocMatched(rowLoc)) nextHiddenGroups.add(dr);
        }
      } catch {}
    }

    try {
      const oopLinks = nativeList.querySelectorAll(`a[href*="project=${OUTSIDE_PROJECT_ID}"]`);
      for (let i = 0; i < oopLinks.length; i++) {
        const header = oopLinks[i].closest('[data-testid="project-header-container"]') || oopLinks[i].parentElement;
        const groupBox = header && header.parentElement && header.parentElement !== nativeList ? header.parentElement : header;
        if (groupBox && groupBox !== nativeList) {
          nextHiddenGroups.add(groupBox);
        }
      }
    } catch {}

    try {
      const wrap = nativeList.firstElementChild;
      if (wrap && wrap.children && wrap.children.length > 1) {
        const kids = Array.from(wrap.children);
        const getRowCid = (node) => {
          const r = node.querySelector?.('[data-testid="conversation-row-sidebar"]');
          return r ? readRowCascadeId(r) : '';
        };
        for (let i = 0; i < kids.length; i++) {
          const cid = getRowCid(kids[i]);
          if (cid && standaloneIds.has(cid)) nextHiddenGroups.add(kids[i]);
        }
        for (let i = 0; i < kids.length; i++) {
          const c = kids[i];
          if (!c || !c.classList || !c.classList.contains('bg-sidebar')) continue;
          if (c.querySelector?.('[data-testid="project-header-container"], [data-testid="conversation-row-sidebar"]')) continue;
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
            nextHiddenGroups.add(c);
            if (i > 0 && !(kids[i - 1].textContent || '').trim() && !kids[i - 1].querySelector?.('[data-testid="conversation-row-sidebar"], [data-testid="project-header-container"]')) {
              nextHiddenGroups.add(kids[i - 1]);
            }
            for (let j = i + 1; j < end; j++) {
              nextHiddenGroups.add(kids[j]);
            }
          }
        }
      }
    } catch {}

    try {
      const prevGroups = nativeList.querySelectorAll('.ag-wb-chat-group-hidden');
      for (let i = 0; i < prevGroups.length; i++) {
        if (!nextHiddenGroups.has(prevGroups[i])) {
          prevGroups[i].classList.remove('ag-wb-chat-group-hidden');
        }
      }
      nextHiddenGroups.forEach((node) => toggleClsIfDiff(node, 'ag-wb-chat-group-hidden', true));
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
      doc.querySelectorAll('[data-ag-wb-mach-sub]').forEach((n) => n.removeAttribute('data-ag-wb-mach-sub'));
      clearPinnedVirtualizerShift(doc);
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
        setAttrIfDiff(doc.documentElement, 'data-ag-wb-mode', activeMode);
        if (doc.documentElement.hasAttribute('data-ag-prism-mode')) {
          doc.documentElement.removeAttribute('data-ag-prism-mode');
        }
      }

      if (activeMode === 'code') {
        if (parkedNativeNodes.length > 0) {
          for (let i = 0; i < parkedNativeNodes.length; i++) {
            const n = parkedNativeNodes[i];
            if (n && n.classList) n.classList.remove('ag-wb-chat-native-hidden');
          }
          parkedNativeNodes = [];
        }
        ensureNativeListObserver(doc, slots.nativeList);
        applyCodeModeFilter(doc, slots.nativeList);
        syncNativeSectionHeadersI18n(doc, slots.nativeList);
        syncWorkCustomizeMenu(doc);
        renderWorkArchivedSection(doc, slots.nativeList);
        if (chatPaneEl) setAttrIfDiff(chatPaneEl, 'data-active', '0');
      } else {
        syncWithNativeWorkEnvFilter(doc);
        syncRootDeviceAttrs(doc);
        if (modeDockRefs) syncDeviceBar(doc);
        const existingWorkArch = doc.getElementById('ag-prism-wb-work-archived');
        if (existingWorkArch) { try { existingWorkArch.remove(); } catch {} lastWorkArchSig = ''; }
        const nextParked = [];
        for (let i = 0; i < slots.codeBodySlots.length; i++) {
          const n = slots.codeBodySlots[i];
          if (n && n.classList) {
            toggleClsIfDiff(n, 'ag-wb-chat-native-hidden', true);
            nextParked.push(n);
          }
        }
        parkedNativeNodes = nextParked;
        if (chatPaneEl) setAttrIfDiff(chatPaneEl, 'data-active', '1');
        renderChatList(doc);
      }
    });
  }

  function scheduleRender() {
    if (destroyed || renderTimer) return;
    const doc = getDoc();
    if (doc && doc.hidden) return;
    const bus = G.__agDomBus || G.__agPrismDomBus;
    const delayMs = bus && typeof bus.isStreaming === 'function' && bus.isStreaming() ? 200 : 50;
    renderTimer = setTimeout(() => {
      renderTimer = null;
      if (!destroyed) renderAll();
    }, delayMs);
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

  function disconnectMenuMo() {
    if (menuMoTimer) { clearTimeout(menuMoTimer); menuMoTimer = null; }
    if (menuMo) { try { menuMo.disconnect(); } catch {} menuMo = null; }
  }

  function syncNativeSectionHeadersI18n(doc, nativeList) {
    if (!doc || !nativeList) return;
    if (doc.documentElement?.getAttribute?.('data-ag-prism-host-i18n') === 'off') return;
    const lang = getLang();
    if (lang === 'en') return;
    const hdrSpans = nativeList.querySelectorAll?.('h2 span, [class*="section-header"] button span, button > span.truncate') || [];
    let sawEnglish = false;
    for (let i = 0; i < hdrSpans.length; i++) {
      const sp = hdrSpans[i];
      if (sp.children && sp.children.length > 0) continue;
      const t = (sp.textContent || '').trim();
      if (t === 'Projects') {
        sp.textContent = T('workProjects');
        sawEnglish = true;
      } else if (t === 'Archived') {
        sp.textContent = T('archived');
        sawEnglish = true;
      } else if (t === 'Conversations') {
        sp.textContent = T('chatsSec');
        sawEnglish = true;
      }
    }
    if (sawEnglish) {
      try { (G.__agPrismHostI18n || (typeof window !== 'undefined' && window.__agPrismHostI18n))?.scan?.(); } catch {}
    }
  }

  function ensureNativeListObserver(doc, nativeList) {
    if (!nativeList || typeof MutationObserver !== 'function') return;
    if (listMo && listMoTarget === nativeList) return;
    if (listMoTimer) { clearTimeout(listMoTimer); listMoTimer = null; }
    if (listMo) { try { listMo.disconnect(); } catch {} listMo = null; }
    listMoTarget = nativeList;
    listMo = new MutationObserver((muts) => {
      if (isMutating || destroyed || activeMode !== 'code' || (doc && doc.hidden)) return;
      if (Array.isArray(muts) && muts.length > 0) {
        let hasExternal = false;
        for (let i = 0; i < muts.length; i++) {
          const t = muts[i].target;
          if (!t || t.nodeType !== 1 || !t.closest?.(`[${ROOT_ATTR}="1"], #ag-prism-wb-work-archived`)) {
            hasExternal = true;
            break;
          }
        }
        if (!hasExternal) return;
      }
      if (listMoTimer) return;
      listMoTimer = setTimeout(() => {
        listMoTimer = null;
        if (isMutating || destroyed || activeMode !== 'code' || (doc && doc.hidden)) return;
        runGuarded(() => {
          applyCodeModeFilter(doc, nativeList);
          syncNativeSectionHeadersI18n(doc, nativeList);
          renderWorkArchivedSection(doc, nativeList);
        });
      }, 60);
    });
    listMo.observe(nativeList, { childList: true, subtree: true });
  }

  function syncMenuSoon() {
    const doc = getDoc();
    if (doc && doc.body && typeof MutationObserver === 'function') {
      disconnectMenuMo();
      menuMo = new MutationObserver(() => {
        if (isMutating || destroyed) return;
        if (doc.querySelector('[data-testid="customize-sidebar-menu"]')) {
          runGuarded(() => syncWorkCustomizeMenu(doc));
          disconnectMenuMo();
        }
      });
      menuMo.observe(doc.body, { childList: true, subtree: true });
      menuMoTimer = setTimeout(disconnectMenuMo, 320);
    }
    for (const ms of [16, 60]) {
      setTimeout(() => {
        const d = getDoc();
        if (d && !destroyed) runGuarded(() => syncWorkCustomizeMenu(d));
      }, ms);
    }
  }

  function onGlobalPointerDown(ev) {
    if (ev && ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[data-testid="customize-sidebar-button"]')) {
      syncMenuSoon();
    }
  }

  function onGlobalClick(ev) {
    if (ev && ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[data-testid="customize-sidebar-button"]')) {
      syncMenuSoon();
    }
    if (!activePopover || !ev || !ev.target) return;
    if (activePopover.contains(ev.target)) return;
    if (activePopoverKind === 'filter' && typeof ev.target.closest === 'function' && ev.target.closest('[data-testid="prism-wb-chat-filter-btn"]')) {
      return;
    }
    if (activePopoverKind === 'device-select' && typeof ev.target.closest === 'function' && ev.target.closest('[data-testid="prism-wb-device-select"]')) {
      return;
    }
    closePopover();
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

  function isSidebarRelevantMuts(muts) {
    if (!Array.isArray(muts) || muts.length === 0) return true;
    for (let i = 0; i < muts.length; i++) {
      const m = muts[i];
      const t = m && m.target;
      if (!t || t.nodeType !== 1) continue;
      if (t.closest?.(`[${ROOT_ATTR}="1"]`)) continue;
      if (t.closest?.('[data-testid="conversation-view"], [data-markdown-root], #antigravity\\.agentSidePanelInputBox')) continue;
      if (t.closest?.('[role="navigation"], [data-testid="conversation-list-sidebar"], [data-testid="customize-sidebar-menu"]')) {
        return true;
      }
      const added = m.addedNodes;
      if (added && added.length) {
        for (let j = 0; j < added.length; j++) {
          const n = added[j];
          if (
            n &&
            n.nodeType === 1 &&
            (n.matches?.('[role="navigation"], [data-testid="conversation-list-sidebar"], [data-testid="customize-sidebar-menu"]') ||
              n.querySelector?.('[role="navigation"], [data-testid="conversation-list-sidebar"], [data-testid="customize-sidebar-menu"]'))
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }

  function startWatchers() {
    const doc = getDoc();
    if (!doc || !doc.body) return;
    doc.addEventListener('pointerdown', onGlobalPointerDown, true);
    doc.addEventListener('click', onGlobalClick, true);
    doc.addEventListener('keydown', onGlobalKeydown, true);
    doc.addEventListener('visibilitychange', onVisChange);

    const onMut = (muts) => {
      if (isMutating || destroyed || doc.hidden || !isSidebarRelevantMuts(muts)) return;
      scheduleRender();
    };
    const bus = G.__agDomBus || G.__agPrismDomBus;
    if (bus && typeof bus.subscribe === 'function') {
      busUnsub = bus.subscribe(onMut, {
        priority: 'low',
        throttleMs: 160,
        skipProse: true,
      });
    } else if (typeof MutationObserver === 'function') {
      mo = new MutationObserver(onMut);
      mo.observe(doc.body, { childList: true, subtree: true });
    }
  }

  function cleanupUi(doc) {
    disconnectMenuMo();
    if (listMoTimer) { clearTimeout(listMoTimer); listMoTimer = null; }
    if (listMo) { try { listMo.disconnect(); } catch {} listMo = null; listMoTarget = null; }
    cachedSlots = null;
    closePopover();
    closeModal();
    restoreNativeVisibility(doc);
    if (modeDockEl) { try { modeDockEl.remove(); } catch {} modeDockEl = null; modeDockRefs = null; }
    if (chatPaneEl) { try { chatPaneEl.remove(); } catch {} chatPaneEl = null; chatPaneRefs = null; }
    if (doc) {
      try {
        doc.getElementById(STYLE_ID)?.remove();
        doc.querySelectorAll(`[${ROOT_ATTR}="1"]`).forEach((n) => n.remove());
        for (const a of ['data-ag-wb-mode', 'data-ag-prism-mode', 'data-ag-wb-single-device']) {
          doc.documentElement?.removeAttribute?.(a);
        }
      } catch {}
    }
    lastListSig = lastWorkArchSig = lastDevBarSig = '';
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
    for (const fn of [unsubStore, unsubRouter, busUnsub]) if (fn) { try { fn(); } catch {} }
    unsubStore = unsubRouter = busUnsub = null;
    if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    const doc = getDoc();
    if (doc) {
      try {
        doc.removeEventListener('pointerdown', onGlobalPointerDown, true);
        doc.removeEventListener('click', onGlobalClick, true);
        doc.removeEventListener('keydown', onGlobalKeydown, true);
        doc.removeEventListener('visibilitychange', onVisChange);
      } catch {}
    }
    cleanupUi(doc);
    hostStore = hostRouter = hostLsWrapper = hostServices = null;
    standaloneIdSet = new Set();
  }

  try {
    const saved = localStorage.getItem(STORAGE_MODE_KEY);
    if (saved === 'chat' || saved === 'code') activeMode = saved;
  } catch {}
  loadViewPrefs();

  startWatchers();
  scheduleDiscovery();

  return {
    STYLE_ID,
    OUTSIDE_PROJECT_ID,
    sync,
    destroy,
    setMode,
    setWorkShowArchived: (val) => {
      workShowArchived = Boolean(val);
      if (workShowArchived) workArchivedOpen = true;
      saveViewPrefs();
      lastWorkArchSig = '';
      renderAll();
    },
    openNewStandaloneChat,
    getSessionOwnerMode,
    isStandaloneChatSummary,
    setDeviceFilter,
    setSelectedDevices,
    toggleDeviceFilter,
    getSelectedDevices: () => [...selectedDevices],
    getDeviceFilter: () => (selectedDevices.length === 0 ? 'all' : selectedDevices.length === 1 ? selectedDevices[0] : selectedDevices.join(',')),
    getKnownMachines: () => collectKnownMachines(getDoc()),
    getStatus: () => ({
      status: destroyed ? 'destroyed' : isEnabled(activeCfg) ? 'active' : 'off',
      mode: activeMode,
      selectedDevices: [...selectedDevices],
      deviceFilter: selectedDevices.length === 0 ? 'all' : selectedDevices.length === 1 ? selectedDevices[0] : selectedDevices.join(','),
      standaloneCount: standaloneIdSet.size,
      hasStore: Boolean(hostStore),
      hasRouter: Boolean(hostRouter),
    }),
  };
});
