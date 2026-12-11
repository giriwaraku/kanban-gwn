(() => {
  'use strict';

  const WORKSPACE_STORAGE_KEY = 'kanban_workspace_v2';
  const LEGACY_PRODUCTS_KEY = 'kanban_rnd_products_v1';
  const LEGACY_BRANDS_KEY = 'kanban_rnd_brands_v1';
  const THEME_STORAGE_KEY = 'kanban_theme_v1';

  const STATUS_META = {
    on_track: { label: 'On Track', className: 'status-on_track' },
    perlu_perhatian: { label: 'Revisi', className: 'status-perlu_perhatian' },
    blocker: { label: 'Blocker', className: 'status-blocker' },
    done: { label: 'Done', className: 'status-done' },
    cancel: { label: 'Cancel', className: 'status-cancel' }
  };

  // Cloud / Auth State
  let isCloudMode = false;
  let fbAuth = null;
  let fbDb = null;
  let cloudUnsubscribers = [];
  let currentUser = {
    email: 'local@device',
    name: 'Mode Lokal',
    role: 'super_user',
    allowedBoards: []
  };

  // Workspace State
  let workspace = null;
  let activeView = 'kanban'; // 'kanban' | 'dashboard'
  let activeBrand = 'ALL';
  let activeStatus = 'all';
  let searchQuery = '';
  let draggedProductId = null;
  let modalNotesList = [];
  let selectedNewBrandColor = 'purple';
  let selectedNewColumnColor = '#6366F1';
  let quickBrandCallback = null;

  // DOM Elements: Auth & Shell
  const elAuthGateScreen = document.getElementById('authGateScreen');
  const elAppShell = document.getElementById('appShell');
  const elAuthScreenTitle = document.getElementById('authScreenTitle');
  const elAuthScreenSubtitle = document.getElementById('authScreenSubtitle');
  const elAuthAlertBox = document.getElementById('authAlertBox');
  const elEmailLoginForm = document.getElementById('emailLoginForm');
  const elLoginEmailInput = document.getElementById('loginEmailInput');
  const elLoginPasswordInput = document.getElementById('loginPasswordInput');
  const elBtnEmailSignIn = document.getElementById('btnEmailSignIn');
  const elAuthDivider = document.getElementById('authDivider');
  const elBtnGoogleSignIn = document.getElementById('btnGoogleSignIn');
  const elBtnAuthSignOut = document.getElementById('btnAuthSignOut');

  const elUserAvatarInitial = document.getElementById('userAvatarInitial');
  const elUserDisplayName = document.getElementById('userDisplayName');
  const elUserRoleTag = document.getElementById('userRoleTag');
  const elBtnSignOutTop = document.getElementById('btnSignOutTop');

  // DOM Elements: Header & Views
  const elWorkspaceTitle = document.getElementById('workspaceTitle');
  const elBtnRenameWorkspace = document.getElementById('btnRenameWorkspace');

  const elBoardContainer = document.getElementById('boardContainer');
  const elDashboardContainer = document.getElementById('dashboardContainer');
  const elDashboardContent = document.getElementById('dashboardContent');
  const elTabKanban = document.getElementById('tabKanban');
  const elTabDashboard = document.getElementById('tabDashboard');

  // Multi-board Switcher
  const elBoardTabsList = document.getElementById('boardTabsList');
  const elBtnNewBoardModal = document.getElementById('btnNewBoardModal');

  const elBoard = document.getElementById('kanbanBoard');
  const elBrandFilters = document.getElementById('brandFilterGroup');
  const elSearchInput = document.getElementById('searchInput');
  const elSearchClear = document.getElementById('searchClearBtn');
  const elStatusFilter = document.getElementById('statusFilter');
  const elSummaryPills = document.getElementById('summaryPills');
  const elSaveIndicatorText = document.getElementById('saveIndicatorText');

  // Backup Dropdown & Topbar
  const elBtnOpenTeamModal = document.getElementById('btnOpenTeamModal');
  const elBtnOpenColumnModal = document.getElementById('btnOpenColumnModal');
  const elBackupDropdown = document.getElementById('backupDropdown');
  const elBackupMenuBtn = document.getElementById('backupMenuBtn');
  const elBtnExportJson = document.getElementById('btnExportJson');
  const elBtnExportCsv = document.getElementById('btnExportCsv');
  const elBtnImportTrigger = document.getElementById('btnImportTrigger');
  const elBtnResetData = document.getElementById('btnResetData');
  const elImportFileInput = document.getElementById('importFileInput');
  const elBtnNewProduct = document.getElementById('btnNewProduct');
  const elBtnToggleTheme = document.getElementById('btnToggleTheme');

  // Product Modal Elements
  const elModalBackdrop = document.getElementById('productModalBackdrop');
  const elModalTitle = document.getElementById('modalTitle');
  const elModalStageBadge = document.getElementById('modalStageBadge');
  const elBtnCloseModal = document.getElementById('btnCloseModal');
  const elBtnCancelModal = document.getElementById('btnCancelModal');
  const elBtnDeleteProduct = document.getElementById('btnDeleteProduct');
  const elBtnDuplicateProduct = document.getElementById('btnDuplicateProduct');
  const elProductForm = document.getElementById('productForm');

  // Form Fields
  const fId = document.getElementById('fieldId');
  const fName = document.getElementById('fieldName');
  const fBrand = document.getElementById('fieldBrand');
  const fColumn = document.getElementById('fieldColumn');
  const fStatus = document.getElementById('fieldStatus');
  const fTargetLaunch = document.getElementById('fieldTargetLaunch');

  // Stage Notes (Catatan Manual per Kolom)
  const elStageNotesList = document.getElementById('stageNotesList');
  const elStageNotesCountBadge = document.getElementById('stageNotesCountBadge');
  const elNewNoteColumnSelect = document.getElementById('newNoteColumnSelect');
  const elBtnAddStageNote = document.getElementById('btnAddStageNote');

  // Brand Manager Modal Elements
  const elBtnOpenBrandModal = document.getElementById('btnOpenBrandModal');
  const elBrandModalBackdrop = document.getElementById('brandModalBackdrop');
  const elBrandModalBoardBadge = document.getElementById('brandModalBoardBadge');
  const elBtnCloseBrandModal = document.getElementById('btnCloseBrandModal');
  const elBtnDoneBrandModal = document.getElementById('btnDoneBrandModal');
  const elBrandForm = document.getElementById('brandForm');
  const elNewBrandName = document.getElementById('newBrandName');
  const elBrandColorSwatches = document.getElementById('brandColorSwatches');
  const elBrandManageList = document.getElementById('brandManageList');
  const elBrandTotalCount = document.getElementById('brandTotalCount');

  // Column Manager Modal Elements
  const elColumnModalBackdrop = document.getElementById('columnModalBackdrop');
  const elColumnModalBoardBadge = document.getElementById('columnModalBoardBadge');
  const elBtnCloseColumnModal = document.getElementById('btnCloseColumnModal');
  const elBtnDoneColumnModal = document.getElementById('btnDoneColumnModal');
  const elColumnForm = document.getElementById('columnForm');
  const elNewColumnTitle = document.getElementById('newColumnTitle');
  const elColumnColorSwatches = document.getElementById('columnColorSwatches');
  const elColumnManageList = document.getElementById('columnManageList');
  const elColumnTotalCount = document.getElementById('columnTotalCount');

  // Board Modal Elements
  const elBoardModalBackdrop = document.getElementById('boardModalBackdrop');
  const elBoardModalTitle = document.getElementById('boardModalTitle');
  const elBtnCloseBoardModal = document.getElementById('btnCloseBoardModal');
  const elBtnCancelBoardModal = document.getElementById('btnCancelBoardModal');
  const elBoardForm = document.getElementById('boardForm');
  const elBoardFormMode = document.getElementById('boardFormMode');
  const elBoardEditId = document.getElementById('boardEditId');
  const elBoardNameInput = document.getElementById('boardNameInput');
  const elBoardDescInput = document.getElementById('boardDescInput');
  const elBoardTemplateWrapper = document.getElementById('boardTemplateWrapper');
  const elBoardTemplateSelect = document.getElementById('boardTemplateSelect');
  const elBtnDeleteBoard = document.getElementById('btnDeleteBoard');
  const elBtnSaveBoard = document.getElementById('btnSaveBoard');

  // Team Modal Elements
  const elTeamModalBackdrop = document.getElementById('teamModalBackdrop');
  const elTeamModalRoleBadge = document.getElementById('teamModalRoleBadge');
  const elBtnCloseTeamModal = document.getElementById('btnCloseTeamModal');
  const elBtnDoneTeamModal = document.getElementById('btnDoneTeamModal');
  const elTeamLocalNotice = document.getElementById('teamLocalNotice');
  const elTeamForm = document.getElementById('teamForm');
  const elTeamEditOriginalEmail = document.getElementById('teamEditOriginalEmail');
  const elTeamFormHeading = document.getElementById('teamFormHeading');
  const elTeamNameInput = document.getElementById('teamNameInput');
  const elTeamEmailInput = document.getElementById('teamEmailInput');
  const elTeamPasswordInput = document.getElementById('teamPasswordInput');
  const elTeamPasswordLabel = document.getElementById('teamPasswordLabel');
  const elTeamPasswordHint = document.getElementById('teamPasswordHint');
  const elTeamRoleFieldWrap = document.getElementById('teamRoleFieldWrap');
  const elTeamRoleSelect = document.getElementById('teamRoleSelect');
  const elTeamStandardScopeInfo = document.getElementById('teamStandardScopeInfo');
  const elTeamStandardScopeText = document.getElementById('teamStandardScopeText');
  const elTeamAllowedBoardsWrap = document.getElementById('teamAllowedBoardsWrap');
  const elTeamBoardCheckboxes = document.getElementById('teamBoardCheckboxes');
  const elBtnTeamSubmit = document.getElementById('btnTeamSubmit');
  const elBtnTeamCancelEdit = document.getElementById('btnTeamCancelEdit');
  const elTeamMembersList = document.getElementById('teamMembersList');
  const elTeamTotalCount = document.getElementById('teamTotalCount');

  const elToastContainer = document.getElementById('toastContainer');

  // ================= HELPERS =================
  function isSuperUser() {
    return currentUser && currentUser.role === 'super_user';
  }

  function isStandardUser() {
    return currentUser && currentUser.role === 'standard_user';
  }

  function canManageCategoriesAndTeam() {
    return isSuperUser() || isStandardUser();
  }

  function normalizeRole(rawRole) {
    if (rawRole === 'super_user') return 'super_user';
    if (rawRole === 'standard_user') return 'standard_user';
    return 'user';
  }

  function getRoleLabel(role) {
    if (role === 'super_user') return 'Super User';
    if (role === 'standard_user') return 'Standard User';
    return 'User Terbatas';
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId(prefix = 'id') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getVisibleBoards() {
    if (!workspace || !Array.isArray(workspace.boards)) return [];
    if (isSuperUser()) return workspace.boards;
    const allowed = new Set(currentUser.allowedBoards || []);
    return workspace.boards.filter((b) => allowed.has(b.id));
  }

  function getActiveBoard() {
    const visible = getVisibleBoards();
    if (visible.length === 0) return null;
    let found = visible.find((b) => b.id === workspace.activeBoardId);
    if (!found) {
      found = visible[0];
      workspace.activeBoardId = found.id;
    }
    return found;
  }

  function getActiveColumns() {
    const b = getActiveBoard();
    return b ? b.columns : [];
  }

  function getActiveProducts() {
    const b = getActiveBoard();
    return b ? b.products : [];
  }

  function getActiveBrands() {
    const board = getActiveBoard();
    if (!board) return [];
    if (!Array.isArray(board.brands) || board.brands.length === 0) {
      board.brands = getDefaultBrandsForBoard(board.id);
    }
    return board.brands;
  }

  function getDefaultBrandsForBoard(boardIdOrTemplate) {
    if (boardIdOrTemplate === 'board-rnd' || boardIdOrTemplate === 'rnd') {
      return deepClone(window.DEFAULT_BRANDS || [{ name: 'NOVAMOS', color: 'blue' }]);
    }
    return deepClone(
      window.DEFAULT_TASK_CATEGORIES || [
        { name: 'MARKETING', color: 'blue' },
        { name: 'TIM & KOORDINASI', color: 'purple' },
        { name: 'ADMINISTRASI', color: 'cyan' },
        { name: 'PRIORITAS', color: 'rose' }
      ]
    );
  }

  function getColumnById(colId, cols = getActiveColumns()) {
    return cols.find((c) => c.id === colId) || cols[0];
  }

  function getColumnProgress(colId, cols = getActiveColumns()) {
    if (colId === 'cancel') return 0;
    if (colId === 'done') return 100;
    const workflowCols = cols.filter((c) => c.id !== 'done' && c.id !== 'cancel');
    const idx = workflowCols.findIndex((c) => c.id === colId);
    if (idx === -1) return 0;
    const total = workflowCols.length;
    if (total === 1) return 50;
    return Math.round(14 + (idx / (total - 1)) * 78);
  }

  function getProductProgress(product, cols = getActiveColumns()) {
    if (product.status === 'cancel' || product.columnId === 'cancel') return 0;
    if (product.status === 'done' || product.columnId === 'done') return 100;
    return getColumnProgress(product.columnId, cols);
  }

  function formatRupiah(num) {
    if (num === null || num === undefined || num === '' || Number.isNaN(Number(num))) return '—';
    const n = Number(num);
    const sign = n < 0 ? '-' : '';
    return `${sign}Rp ${Math.abs(Math.round(n)).toLocaleString('id-ID')}`;
  }

  function calculateMargin(hpp, sellingPrice) {
    const h = Number(hpp);
    const p = Number(sellingPrice);
    if (!hpp && !sellingPrice) return null;
    if (Number.isNaN(h) || Number.isNaN(p) || p <= 0) return null;
    const nominal = p - h;
    const percent = (nominal / p) * 100;
    return { nominal, percent };
  }

  function formatDateId(dateStr) {
    if (!dateStr) return '';
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function getLaunchCountdown(dateStr, status) {
    if (!dateStr) return null;
    if (status === 'done' || status === 'cancel') return { text: formatDateId(dateStr), cls: '' };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
    const formatted = formatDateId(dateStr);
    if (diffDays < 0) return { text: `${formatted} (lewat ${Math.abs(diffDays)}h)`, cls: 'date-overdue' };
    if (diffDays === 0) return { text: `${formatted} (Hari ini)`, cls: 'date-soon' };
    if (diffDays <= 14) return { text: `${formatted} (${diffDays}h lagi)`, cls: 'date-soon' };
    return { text: `${formatted} (${diffDays}h)`, cls: '' };
  }

  function getBrandColorStyle(brandName, boardBrands = getActiveBrands()) {
    const key = String(brandName || '').trim().toUpperCase();
    const found = boardBrands.find((b) => b.name === key);
    const presets = window.BRAND_COLOR_PRESETS || [];
    const preset =
      presets.find((p) => p.id === (found ? found.color : '')) ||
      presets[0] || { bg: '#EDE9FE', text: '#6D28D9' };
    return `background:${preset.bg};color:${preset.text};`;
  }

  function normalizeUrl(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast ${type !== 'default' ? type : ''}`;
    toast.textContent = message;
    elToastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'all 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  function getTemplateColumns(templateKey) {
    if (templateKey === 'rnd') return deepClone(window.KANBAN_COLUMNS || []);
    if (templateKey === 'minimal') {
      return [
        { id: 'plan', title: 'Rencana', shortTitle: 'Rencana', color: '#6366F1', bgTint: '#EEF2FF', description: '' },
        { id: 'doing', title: 'Dikerjakan', shortTitle: 'Dikerjakan', color: '#0EA5E9', bgTint: '#F0F9FF', description: '' },
        { id: 'done', title: 'Done (Selesai)', shortTitle: 'Done', color: '#059669', bgTint: '#D1FAE5', isTerminal: true, description: '' },
        { id: 'cancel', title: 'Cancel (Dibatalkan)', shortTitle: 'Cancel', color: '#DC2626', bgTint: '#FEE2E2', isTerminal: true, description: '' }
      ];
    }
    return deepClone(window.TASK_BOARD_COLUMNS || []);
  }

  function sanitizeColumn(col) {
    const colorPresets = window.COLUMN_COLOR_PRESETS || [];
    const matched = colorPresets.find((c) => c.id === col.color);
    return {
      id: String(col.id || generateId('col')),
      title: String(col.title || 'Kolom Baru').trim(),
      shortTitle: String(col.shortTitle || col.title || 'Kolom').trim(),
      color: col.color || '#6366F1',
      bgTint: col.bgTint || (matched ? matched.bgTint : '#EEF2FF'),
      isTerminal: Boolean(col.isTerminal || col.id === 'done' || col.id === 'cancel'),
      description: String(col.description || '').trim()
    };
  }

  function getStageColumnsDescending(currentColId, cols = getActiveColumns(), existingNotes = {}) {
    if (!Array.isArray(cols) || cols.length === 0) return [];
    const currentIdx = cols.findIndex((c) => c.id === currentColId);
    const ordered = [];
    const seen = new Set();

    const addCol = (c) => {
      if (c && !seen.has(c.id)) {
        seen.add(c.id);
        ordered.push(c);
      }
    };

    if (currentIdx !== -1) {
      const currentCol = cols[currentIdx];
      addCol(currentCol);

      if (currentCol.id === 'cancel' || currentCol.id === 'done') {
        // Tambahkan seluruh kolom workflow (non-terminal) dari yang paling tinggi sampai kolom no 1
        for (let i = cols.length - 1; i >= 0; i--) {
          const c = cols[i];
          if (c.id !== 'done' && c.id !== 'cancel') addCol(c);
        }
      } else {
        // Mundur dari kolom sebelum tahap saat ini sampai kolom no 1
        for (let i = currentIdx - 1; i >= 0; i--) {
          const c = cols[i];
          if (c.id !== 'done' && c.id !== 'cancel') addCol(c);
        }
      }
    } else {
      addCol(cols[0]);
    }

    // Jika masih ada kolom lain yang pernah terisi catatan, tetap tampilkan agar tidak hilang
    Object.keys(existingNotes || {}).forEach((colId) => {
      if (!seen.has(colId) && String(existingNotes[colId] || '').trim()) {
        const found = cols.find((c) => c.id === colId);
        if (found) addCol(found);
      }
    });

    return ordered;
  }

  function getLatestStageNote(product, cols = getActiveColumns()) {
    if (Array.isArray(product.notesList) && product.notesList.length > 0) {
      for (const n of product.notesList) {
        const txt = String(n && n.text ? n.text : '').trim();
        if (txt) return txt;
      }
    }
    const notes = product.stageNotes || {};
    const ordered = getStageColumnsDescending(product.columnId, cols, notes);
    for (const c of ordered) {
      const txt = String(notes[c.id] || '').trim();
      if (txt) return txt;
    }
    return String(product.shortNote || product.description || '').trim();
  }

  function sanitizeProduct(item, cols) {
    const validColIds = new Set(cols.map((c) => c.id));
    const fallbackCol = cols[0] ? cols[0].id : 'ideation';
    const colId = validColIds.has(item.columnId) ? item.columnId : fallbackCol;

    let rawStatus = item.status === 'selesai' ? 'done' : item.status;
    let statusKey = STATUS_META[rawStatus] ? rawStatus : 'on_track';
    if (colId === 'done') statusKey = 'done';
    if (colId === 'cancel') statusKey = 'cancel';

    const links = Array.isArray(item.driveLinks)
      ? item.driveLinks
          .filter((l) => l && l.url)
          .map((l) => ({
            id: l.id || generateId('lnk'),
            label: String(l.label || 'Dokumen Drive').trim(),
            url: normalizeUrl(l.url)
          }))
      : [];

    const stageNotes = {};
    if (item.stageNotes && typeof item.stageNotes === 'object') {
      Object.entries(item.stageNotes).forEach(([k, v]) => {
        const val = String(v ?? '').trim();
        if (val) stageNotes[k] = val;
      });
    }

    let notesList = [];
    if (Array.isArray(item.notesList)) {
      notesList = item.notesList
        .filter((n) => n && typeof n === 'object')
        .map((n) => ({
          id: String(n.id || generateId('note')),
          columnId: validColIds.has(n.columnId) ? n.columnId : colId,
          text: String(n.text ?? '').trim(),
          createdAt: n.createdAt || new Date().toISOString()
        }))
        .filter((n) => n.text.length > 0);
    } else {
      // Migrasi otomatis dari stageNotes / shortNote lama ke notesList
      const orderedCols = getStageColumnsDescending(colId, cols, stageNotes);
      orderedCols.forEach((c) => {
        if (stageNotes[c.id]) {
          notesList.push({
            id: generateId('note'),
            columnId: c.id,
            text: stageNotes[c.id],
            createdAt: item.updatedAt || new Date().toISOString()
          });
        }
      });
      if (notesList.length === 0) {
        const legacyNote = String(item.shortNote || item.progressNotes || item.description || '').trim();
        if (legacyNote) {
          notesList.push({
            id: generateId('note'),
            columnId: colId,
            text: legacyNote,
            createdAt: item.updatedAt || new Date().toISOString()
          });
        }
      }
    }

    return {
      id: item.id || generateId('prod'),
      brand: String(item.brand || 'UMUM').trim().toUpperCase(),
      name: String(item.name || 'Item Tanpa Nama').trim(),
      columnId: colId,
      pic: String(item.pic || '').trim(),
      shortNote: String(item.shortNote || '').trim(),
      targetLaunch: String(item.targetLaunch || '').trim(),
      status: statusKey,
      blockerNote: String(item.blockerNote || '').trim(),
      description: String(item.description || '').trim(),
      progressNotes: String(item.progressNotes || '').trim(),
      stageNotes,
      notesList,
      hpp: item.hpp === '' || item.hpp === null || item.hpp === undefined ? null : Number(item.hpp),
      sellingPrice:
        item.sellingPrice === '' || item.sellingPrice === null || item.sellingPrice === undefined
          ? null
          : Number(item.sellingPrice),
      driveLinks: links,
      evaluationNotes: String(item.evaluationNotes || '').trim(),
      updatedBy: String(item.updatedBy || '').trim(),
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString()
    };
  }

  function sanitizeBoard(b, idx = 0) {
    const cols =
      Array.isArray(b.columns) && b.columns.length > 0
        ? b.columns.map(sanitizeColumn)
        : getTemplateColumns('task').map(sanitizeColumn);
    const prods = Array.isArray(b.products) ? b.products.map((p) => sanitizeProduct(p, cols)) : [];
    const boardBrands =
      Array.isArray(b.brands) && b.brands.length > 0
        ? b.brands.map((br) => ({
            name: String(br.name).trim().toUpperCase(),
            color: br.color || 'purple'
          }))
        : getDefaultBrandsForBoard(b.id);

    const boardObj = {
      id: String(b.id || generateId('board')),
      name: String(b.name || 'Papan Kanban').trim(),
      description: String(b.description || '').trim(),
      order: typeof b.order === 'number' ? b.order : idx,
      brands: boardBrands,
      columns: cols,
      products: prods,
      updatedAt: b.updatedAt || new Date().toISOString()
    };
    boardObj.products.forEach((p) => ensureBrandExists(p.brand, boardObj));
    return boardObj;
  }

  function buildDefaultWorkspace(initialRndProducts = null, initialBrands = null) {
    const rndCols = deepClone(window.KANBAN_COLUMNS || []).map(sanitizeColumn);
    const taskCols = deepClone(window.TASK_BOARD_COLUMNS || []).map(sanitizeColumn);
    const rawProds = initialRndProducts || deepClone(window.INITIAL_PRODUCTS || []);
    const sanitizedProds = rawProds.map((p) => sanitizeProduct(p, rndCols));
    const rndBrands =
      initialBrands && initialBrands.length > 0 ? initialBrands : getDefaultBrandsForBoard('board-rnd');
    const taskBrands = getDefaultBrandsForBoard('board-tasks');

    const cfg = window.FIREBASE_APP_CONFIG || {};
    const defaultUsers = [];
    if (cfg.initialSuperUserEmail) {
      defaultUsers.push({
        email: cfg.initialSuperUserEmail.trim().toLowerCase(),
        name: cfg.initialSuperUserName || 'Super User',
        role: 'super_user',
        allowedBoards: [],
        addedAt: new Date().toISOString()
      });
    }

    return {
      workspaceName: 'GIRI WARA',
      workspaceSubtitle: '',
      activeBoardId: 'board-rnd',
      users: defaultUsers,
      boards: [
        {
          id: 'board-rnd',
          name: 'R&D Produk',
          description: 'Pipeline Riset & Pengembangan Produk',
          order: 0,
          brands: rndBrands,
          columns: rndCols,
          products: sanitizedProds,
          updatedAt: new Date().toISOString()
        },
        {
          id: 'board-tasks',
          name: 'Tugas Lainnya',
          description: 'Daftar tugas operasional, koordinasi tim, & pekerjaan lainnya',
          order: 1,
          brands: taskBrands,
          columns: taskCols,
          products: [],
          updatedAt: new Date().toISOString()
        }
      ]
    };
  }

  function ensureBrandExists(brandName, targetBoard = getActiveBoard()) {
    if (!targetBoard) return;
    const normalized = String(brandName || '').trim().toUpperCase();
    if (!normalized) return;
    if (!Array.isArray(targetBoard.brands)) {
      targetBoard.brands = getDefaultBrandsForBoard(targetBoard.id);
    }
    if (!targetBoard.brands.some((b) => b.name === normalized)) {
      const presets = window.BRAND_COLOR_PRESETS || [{ id: 'purple' }];
      const nextColor = presets[targetBoard.brands.length % presets.length].id;
      targetBoard.brands.push({ name: normalized, color: nextColor });
    }
  }

  // ================= LOCAL STORAGE & MIGRATION =================
  function loadLocalWorkspace() {
    try {
      const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.boards) && parsed.boards.length > 0) {
          const legacyGlobalBrands =
            Array.isArray(parsed.brands) && parsed.brands.length > 0
              ? parsed.brands.map((br) => ({
                  name: String(br.name).trim().toUpperCase(),
                  color: br.color || 'purple'
                }))
              : null;

          parsed.boards = parsed.boards.map((b, idx) => {
            if (!Array.isArray(b.brands) || b.brands.length === 0) {
              if (b.id === 'board-rnd' && legacyGlobalBrands) b.brands = deepClone(legacyGlobalBrands);
              else if (b.id === 'board-tasks' || !b.products || b.products.length === 0)
                b.brands = getDefaultBrandsForBoard('board-tasks');
              else b.brands = legacyGlobalBrands ? deepClone(legacyGlobalBrands) : getDefaultBrandsForBoard('task');
            }
            return sanitizeBoard(b, idx);
          });

          delete parsed.brands;
          parsed.users = Array.isArray(parsed.users) ? parsed.users : [];
          const loadedName = String(parsed.workspaceName || 'GIRI WARA').trim();
          parsed.workspaceName = loadedName === 'Kanban R&D Produk' ? 'GIRI WARA' : loadedName;
          parsed.workspaceSubtitle = '';
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Gagal membaca workspace lokal:', err);
    }

    let legacyProds = null;
    let legacyBrands = null;
    try {
      const rawLegacyProds = localStorage.getItem(LEGACY_PRODUCTS_KEY);
      if (rawLegacyProds) {
        const parsed = JSON.parse(rawLegacyProds);
        if (Array.isArray(parsed)) legacyProds = parsed;
      }
      const rawLegacyBrands = localStorage.getItem(LEGACY_BRANDS_KEY);
      if (rawLegacyBrands) {
        const parsed = JSON.parse(rawLegacyBrands);
        if (Array.isArray(parsed) && parsed.length > 0) legacyBrands = parsed;
      }
    } catch (err) {
      console.warn('Gagal migrasi data lama:', err);
    }

    return buildDefaultWorkspace(legacyProds, legacyBrands);
  }

  function updateSaveStatus(label) {
    if (!elSaveIndicatorText) return;
    if (label) {
      elSaveIndicatorText.textContent = label;
      return;
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    elSaveIndicatorText.textContent = isCloudMode ? `Tersinkron Cloud ${hh}:${mm}` : `Tersimpan ${hh}:${mm}`;
  }

  function saveLocalCache() {
    try {
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
    } catch (err) {
      console.warn('Gagal menyimpan cache lokal:', err);
    }
  }

  // Unified save helpers (works seamlessly for both Local Mode and Firebase Cloud Mode)
  async function persistBoard(board) {
    if (!board) return;
    board.updatedAt = new Date().toISOString();
    saveLocalCache();
    if (!isCloudMode || !fbDb) {
      updateSaveStatus();
      return;
    }
    try {
      updateSaveStatus('Menyimpan ke Cloud...');
      await fbDb.collection('boards').doc(board.id).set(deepClone(board));
      updateSaveStatus();
    } catch (err) {
      console.error('Gagal menyimpan papan ke Firestore:', err);
      showToast('Gagal sinkron ke Cloud. Cek koneksi internet Anda.', 'error');
    }
  }

  async function persistWorkspaceMeta() {
    saveLocalCache();
    if (!isCloudMode || !fbDb) {
      updateSaveStatus();
      return;
    }
    try {
      await fbDb.collection('app_meta').doc('workspace').set(
        {
          workspaceName: workspace.workspaceName,
          workspaceSubtitle: workspace.workspaceSubtitle,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
      updateSaveStatus();
    } catch (err) {
      console.error('Gagal menyimpan metadata workspace:', err);
      showToast('Gagal menyimpan nama Kanban ke Cloud.', 'error');
    }
  }

  async function deleteBoardFromCloud(boardId) {
    saveLocalCache();
    if (!isCloudMode || !fbDb) {
      updateSaveStatus();
      return;
    }
    try {
      await fbDb.collection('boards').doc(boardId).delete();
      updateSaveStatus();
    } catch (err) {
      console.error('Gagal menghapus papan di Firestore:', err);
      showToast('Gagal menghapus papan di Cloud.', 'error');
    }
  }

  async function persistUserRecord(userObj) {
    saveLocalCache();
    if (!isCloudMode || !fbDb) {
      updateSaveStatus();
      return;
    }
    try {
      await fbDb.collection('users').doc(userObj.email.toLowerCase()).set(deepClone(userObj));
      updateSaveStatus();
    } catch (err) {
      console.error('Gagal menyimpan akun tim:', err);
      showToast('Gagal menyimpan akun ke Cloud.', 'error');
    }
  }

  async function deleteUserRecord(email) {
    saveLocalCache();
    if (!isCloudMode || !fbDb) {
      updateSaveStatus();
      return;
    }
    try {
      await fbDb.collection('users').doc(email.toLowerCase()).delete();
      updateSaveStatus();
    } catch (err) {
      console.error('Gagal menghapus akun tim:', err);
      showToast('Gagal menghapus akun di Cloud.', 'error');
    }
  }

  // ================= FIREBASE CLOUD & AUTH =================
  function hasValidFirebaseConfig() {
    const cfg = window.FIREBASE_APP_CONFIG && window.FIREBASE_APP_CONFIG.firebaseConfig;
    return Boolean(cfg && cfg.apiKey && cfg.projectId && cfg.authDomain && typeof firebase !== 'undefined');
  }

  function clearCloudListeners() {
    cloudUnsubscribers.forEach((unsub) => {
      try {
        unsub();
      } catch (_) {}
    });
    cloudUnsubscribers = [];
  }

  function showAuthScreen(alertMsg = '', showSignOut = false) {
    elAppShell.hidden = true;
    elAuthGateScreen.hidden = false;
    if (alertMsg) {
      elAuthAlertBox.textContent = alertMsg;
      elAuthAlertBox.hidden = false;
    } else {
      elAuthAlertBox.hidden = true;
    }
    elBtnAuthSignOut.hidden = !showSignOut;
    elEmailLoginForm.hidden = showSignOut;
    elAuthDivider.hidden = showSignOut;
    elBtnGoogleSignIn.hidden = showSignOut;
  }

  function showMainApp() {
    elAuthGateScreen.hidden = true;
    elAppShell.hidden = false;
    document.body.classList.toggle('role-limited', currentUser.role === 'user');
    document.body.classList.toggle('role-standard', currentUser.role === 'standard_user');
    renderUserProfile();
    renderAll();
  }

  function renderUserProfile() {
    const name = currentUser.name || currentUser.email || 'Pengguna';
    elUserDisplayName.textContent = name;
    elUserAvatarInitial.textContent = name.charAt(0).toUpperCase();
    elUserRoleTag.textContent = getRoleLabel(currentUser.role);
    elUserRoleTag.classList.toggle('role-user', !isSuperUser());
    elBtnSignOutTop.hidden = !isCloudMode;
  }

  async function bootstrapCloudWorkspaceIfNeeded(fbUser) {
    const metaRef = fbDb.collection('app_meta').doc('workspace');
    const metaSnap = await metaRef.get();
    if (metaSnap.exists) return false;

    const email = (fbUser.email || '').toLowerCase();
    const cfg = window.FIREBASE_APP_CONFIG || {};
    const expectedOwner = (cfg.initialSuperUserEmail || '').trim().toLowerCase();
    if (expectedOwner && email !== expectedOwner) {
      throw new Error(
        `Workspace belum diinisialisasi. Login pertama harus menggunakan email Super User (${expectedOwner}).`
      );
    }

    // Ambil data lokal saat ini (jika ada) agar migrasi ke cloud 100% mulus
    const seed = loadLocalWorkspace();
    const ownerName = cfg.initialSuperUserName || fbUser.displayName || email.split('@')[0];
    const ownerUser = {
      email,
      name: ownerName,
      role: 'super_user',
      allowedBoards: [],
      addedAt: new Date().toISOString()
    };

    const batch = fbDb.batch();
    batch.set(metaRef, {
      workspaceName: seed.workspaceName,
      workspaceSubtitle: seed.workspaceSubtitle,
      ownerEmail: email,
      createdAt: new Date().toISOString()
    });
    batch.set(fbDb.collection('users').doc(email), ownerUser);

      (seed.users || []).forEach((u) => {
      if (u && u.email && u.email.toLowerCase() !== email) {
        batch.set(fbDb.collection('users').doc(u.email.toLowerCase()), {
          email: u.email.toLowerCase(),
          name: u.name || u.email,
          role: normalizeRole(u.role),
          allowedBoards: Array.isArray(u.allowedBoards) ? u.allowedBoards : [],
          password: u.password || '',
          createdBy: u.createdBy || email,
          addedAt: u.addedAt || new Date().toISOString()
        });
      }
    });

    seed.boards.forEach((b, idx) => {
      const cleanBoard = sanitizeBoard(b, idx);
      batch.set(fbDb.collection('boards').doc(cleanBoard.id), cleanBoard);
    });

    await batch.commit();
    return true;
  }

  function startCloudListeners() {
    clearCloudListeners();

    // 1. Metadata Workspace
    const unsubMeta = fbDb
      .collection('app_meta')
      .doc('workspace')
      .onSnapshot(
        (doc) => {
          if (doc.exists) {
            const d = doc.data();
            const cloudName = String(d.workspaceName || 'GIRI WARA').trim();
            workspace.workspaceName = cloudName === 'Kanban R&D Produk' ? 'GIRI WARA' : cloudName;
            workspace.workspaceSubtitle = '';
            renderWorkspaceHeader();
          }
        },
        (err) => console.warn('Meta snapshot error:', err)
      );
    cloudUnsubscribers.push(unsubMeta);

    // 2. Super User: listen semua users & semua boards
    if (isSuperUser()) {
      const unsubUsers = fbDb.collection('users').onSnapshot(
        (snap) => {
          workspace.users = snap.docs.map((d) => d.data());
          const me = workspace.users.find((u) => u.email === currentUser.email);
          if (me) {
            currentUser = { ...currentUser, ...me };
            renderUserProfile();
          }
          if (!elTeamModalBackdrop.hidden) renderTeamMembersList();
        },
        (err) => console.warn('Users snapshot error:', err)
      );
      cloudUnsubscribers.push(unsubUsers);

      const unsubBoards = fbDb.collection('boards').onSnapshot(
        (snap) => {
          const list = snap.docs.map((d, idx) => sanitizeBoard({ ...d.data(), id: d.id }, idx));
          list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          workspace.boards = list;
          saveLocalCache();
          renderAll();
          updateSaveStatus();
        },
        (err) => console.warn('Boards snapshot error:', err)
      );
      cloudUnsubscribers.push(unsubBoards);
      return;
    }

    // 3. User Terbatas: listen profil sendiri & hanya boards yang ada di allowedBoards
    const boardUnsubs = new Map();
    const syncBoardSubscriptions = (allowedIds) => {
      const allowedSet = new Set(allowedIds || []);
      // Remove listeners for revoked boards
      for (const [bId, unsub] of boardUnsubs.entries()) {
        if (!allowedSet.has(bId)) {
          unsub();
          boardUnsubs.delete(bId);
          workspace.boards = workspace.boards.filter((b) => b.id !== bId);
        }
      }
      // Add listeners for newly allowed boards
      allowedSet.forEach((bId) => {
        if (boardUnsubs.has(bId)) return;
        const u = fbDb
          .collection('boards')
          .doc(bId)
          .onSnapshot(
            (doc) => {
              if (!doc.exists) {
                workspace.boards = workspace.boards.filter((b) => b.id !== bId);
              } else {
                const clean = sanitizeBoard({ ...doc.data(), id: doc.id });
                const idx = workspace.boards.findIndex((b) => b.id === bId);
                if (idx >= 0) workspace.boards[idx] = clean;
                else workspace.boards.push(clean);
                workspace.boards.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
              }
              renderAll();
              updateSaveStatus();
            },
            (err) => console.warn(`Board ${bId} snapshot error:`, err)
          );
        boardUnsubs.set(bId, u);
      });
      if (allowedSet.size === 0) renderAll();
    };

    const unsubSelf = fbDb
      .collection('users')
      .doc(currentUser.email)
      .onSnapshot(
        (doc) => {
          if (!doc.exists) {
            clearCloudListeners();
            showAuthScreen('Akses akun Anda telah dicabut oleh Super User.', true);
            return;
          }
          const data = doc.data();
          const normalized = normalizeRole(data.role);
          const roleChanged = normalized !== currentUser.role;
          currentUser = { ...currentUser, ...data, role: normalized };
          renderUserProfile();
          if (roleChanged) {
            document.body.classList.toggle('role-limited', currentUser.role === 'user');
            document.body.classList.toggle('role-standard', currentUser.role === 'standard_user');
            startCloudListeners();
            return;
          }
          syncBoardSubscriptions(currentUser.allowedBoards || []);
        },
        (err) => console.warn('Self profile snapshot error:', err)
      );

    cloudUnsubscribers.push(unsubSelf);

    // Jika Standard User, subscribe juga ke daftar User Terbatas yang dibuat olehnya
    if (isStandardUser()) {
      const unsubMyTeam = fbDb
        .collection('users')
        .where('createdBy', '==', currentUser.email)
        .onSnapshot(
          (snap) => {
            workspace.users = snap.docs.map((d) => d.data());
            if (!elTeamModalBackdrop.hidden) renderTeamMembersList();
          },
          (err) => console.warn('Standard user team snapshot error:', err)
        );
      cloudUnsubscribers.push(unsubMyTeam);
    }

    cloudUnsubscribers.push(() => {
      for (const unsub of boardUnsubs.values()) unsub();
      boardUnsubs.clear();
    });
  }

  function initFirebaseMode() {
    isCloudMode = true;
    const cfg = window.FIREBASE_APP_CONFIG.firebaseConfig;
    if (!firebase.apps.length) {
      firebase.initializeApp(cfg);
    }
    fbAuth = firebase.auth();
    fbDb = firebase.firestore();

    // Aktifkan offline persistence agar tetap cepat & tahan sinyal lemah di HP
    fbDb.enablePersistence({ synchronizeTabs: true }).catch(() => {});

    workspace = buildDefaultWorkspace();
    workspace.boards = [];
    workspace.users = [];

    showAuthScreen('', false);

    fbAuth.onAuthStateChanged(async (fbUser) => {
      clearCloudListeners();
      if (!fbUser) {
        showAuthScreen('', false);
        return;
      }

      const email = (fbUser.email || '').toLowerCase();
      try {
        let userSnap = await fbDb.collection('users').doc(email).get();
        if (!userSnap.exists) {
          // Cek apakah workspace belum pernah diinisialisasi sama sekali (login pertama Super User)
          let bootstrapped = false;
          try {
            bootstrapped = await bootstrapCloudWorkspaceIfNeeded(fbUser);
          } catch (_) {
            bootstrapped = false;
          }
          if (bootstrapped) {
            userSnap = await fbDb.collection('users').doc(email).get();
          }
        }
        if (!userSnap.exists) {
          showAuthScreen(
            `Akun "${email}" belum terdaftar di tim. Silakan hubungi Super User agar email Anda ditambahkan ke daftar akses.`,
            true
          );
          return;
        }
        const profile = userSnap.data();
        currentUser = {
          email,
          name: profile.name || fbUser.displayName || email.split('@')[0],
          role: normalizeRole(profile.role),
          allowedBoards: Array.isArray(profile.allowedBoards) ? profile.allowedBoards : []
        };
        showMainApp();
        startCloudListeners();
      } catch (err) {
        console.error('Auth error:', err);
        showAuthScreen(`Gagal memuat data akun: ${err.message}`, true);
      }
    });
  }

  function getSecondaryAuth() {
    if (!isCloudMode || typeof firebase === 'undefined') return null;
    const cfg = window.FIREBASE_APP_CONFIG.firebaseConfig;
    let secondaryApp = firebase.apps.find((a) => a.name === 'UserManagerApp');
    if (!secondaryApp) {
      secondaryApp = firebase.initializeApp(cfg, 'UserManagerApp');
    }
    return secondaryApp.auth();
  }

  async function syncTeamUserAuthCredential(email, newPassword, oldPassword = '') {
    if (!isCloudMode || !newPassword) return { ok: true };
    const secAuth = getSecondaryAuth();
    if (!secAuth) return { ok: true };

    try {
      // Jika user sedang mengganti password akunnya sendiri yang sedang login
      if (fbAuth && fbAuth.currentUser && (fbAuth.currentUser.email || '').toLowerCase() === email) {
        try {
          await fbAuth.currentUser.updatePassword(newPassword);
          return { ok: true };
        } catch (selfErr) {
          // Jika login pakai Google tanpa password, link dengan EmailAuthProvider
          if (selfErr && selfErr.code === 'auth/requires-recent-login') {
            return {
              ok: false,
              message: 'Silakan keluar dan login ulang terlebih dahulu untuk mengganti password akun Anda sendiri.'
            };
          }
          try {
            const cred = firebase.auth.EmailAuthProvider.credential(email, newPassword);
            await fbAuth.currentUser.linkWithCredential(cred);
            return { ok: true };
          } catch (linkErr) {
            return { ok: false, message: linkErr.message };
          }
        }
      }

      // Untuk akun anggota tim lain:
      if (oldPassword && oldPassword !== newPassword) {
        try {
          const res = await secAuth.signInWithEmailAndPassword(email, oldPassword);
          await res.user.updatePassword(newPassword);
          await secAuth.signOut();
          return { ok: true };
        } catch (updErr) {
          if (updErr && (updErr.code === 'auth/user-not-found' || updErr.code === 'auth/invalid-credential')) {
            // Belum pernah dibuat di Firebase Auth -> buat baru
            try {
              await secAuth.createUserWithEmailAndPassword(email, newPassword);
              await secAuth.signOut();
              return { ok: true };
            } catch (createErr) {
              await secAuth.signOut().catch(() => {});
              if (createErr && createErr.code === 'auth/email-already-in-use') {
                return {
                  ok: false,
                  message:
                    'Email sudah terdaftar di Firebase Auth dengan password berbeda. Hapus user di Firebase Authentication Console lalu simpan ulang di sini.'
                };
              }
              return { ok: false, message: createErr.message };
            }
          }
          await secAuth.signOut().catch(() => {});
          return { ok: false, message: updErr.message };
        }
      }

      // Pembuatan akun baru (atau belum ada oldPassword)
      try {
        await secAuth.createUserWithEmailAndPassword(email, newPassword);
        await secAuth.signOut();
        return { ok: true };
      } catch (createErr) {
        await secAuth.signOut().catch(() => {});
        if (createErr && createErr.code === 'auth/email-already-in-use') {
          return { ok: true, note: 'already-exists' };
        }
        return { ok: false, message: createErr.message };
      }
    } catch (err) {
      await secAuth.signOut().catch(() => {});
      return { ok: false, message: err.message };
    }
  }

  async function handleEmailSignIn(e) {
    e.preventDefault();
    if (!fbAuth) return;
    const email = elLoginEmailInput.value.trim().toLowerCase();
    const password = elLoginPasswordInput.value;

    if (!email || !password) {
      showAuthScreen('Masukkan email dan password Anda.', false);
      return;
    }

    elBtnEmailSignIn.disabled = true;
    elBtnEmailSignIn.textContent = 'Memeriksa...';
    elAuthAlertBox.hidden = true;

    try {
      await fbAuth.signInWithEmailAndPassword(email, password);
      elLoginPasswordInput.value = '';
    } catch (err) {
      let msg = 'Gagal masuk. Periksa kembali email dan password Anda.';
      if (err && (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found')) {
        msg = 'Email atau password salah. Hubungi Super User jika lupa password.';
      } else if (err && err.code === 'auth/too-many-requests') {
        msg = 'Terlalu banyak percobaan gagal. Coba lagi beberapa menit lagi.';
      } else if (err && err.message) {
        msg = err.message;
      }
      showAuthScreen(msg, false);
    } finally {
      elBtnEmailSignIn.disabled = false;
      elBtnEmailSignIn.textContent = 'Masuk';
    }
  }

  async function handleGoogleSignIn() {
    if (!fbAuth) return;
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await fbAuth.signInWithPopup(provider);
    } catch (err) {
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        await fbAuth.signInWithRedirect(provider);
      } else if (err && err.code !== 'auth/popup-closed-by-user') {
        showAuthScreen(`Gagal login Google: ${err.message}`, false);
      }
    }
  }

  async function handleSignOut() {
    if (!fbAuth) return;
    clearCloudListeners();
    await fbAuth.signOut();
  }

  // ================= FILTERING =================
  function getFilteredProducts() {
    const prods = getActiveProducts();
    const q = searchQuery.trim().toLowerCase();
    return prods.filter((p) => {
      if (activeBrand !== 'ALL' && p.brand !== activeBrand) return false;
      if (activeStatus !== 'all' && p.status !== activeStatus) return false;
      if (q) {
        const stageNoteTexts = (p.notesList || []).map((n) => n.text).join(' ');
        const haystack = [
          p.name,
          p.brand,
          p.pic,
          p.shortNote,
          p.description,
          p.progressNotes,
          p.blockerNote,
          p.evaluationNotes,
          stageNoteTexts
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  // ================= VIEW SWITCHING =================
  function setActiveView(viewName) {
    activeView = viewName === 'dashboard' ? 'dashboard' : 'kanban';
    elTabKanban.classList.toggle('active', activeView === 'kanban');
    elTabKanban.setAttribute('aria-selected', String(activeView === 'kanban'));
    elTabDashboard.classList.toggle('active', activeView === 'dashboard');
    elTabDashboard.setAttribute('aria-selected', String(activeView === 'dashboard'));

    elBoardContainer.hidden = activeView !== 'kanban';
    elDashboardContainer.hidden = activeView !== 'dashboard';

    if (activeView === 'dashboard') renderDashboard();
    else renderBoard();
  }

  // ================= RENDERING =================
  function renderWorkspaceHeader() {
    const board = getActiveBoard();
    elWorkspaceTitle.textContent = workspace.workspaceName || 'GIRI WARA';
    document.title = board ? `${workspace.workspaceName || 'GIRI WARA'} — ${board.name}` : workspace.workspaceName || 'GIRI WARA';
  }

  function renderBoardTabs() {
    const visible = getVisibleBoards();
    elBoardTabsList.innerHTML = visible
      .map((b) => {
        const isActive = b.id === workspace.activeBoardId;
        const renameBtn =
          isActive && isSuperUser()
            ? `<span class="board-tab-rename-btn" role="button" tabindex="0" data-rename-board-id="${escapeHtml(b.id)}" title="Ganti Nama Papan" aria-label="Ganti Nama Papan">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </span>`
            : '';
        return `
          <button type="button" class="board-tab-pill ${isActive ? 'active' : ''}" data-board-id="${escapeHtml(b.id)}" role="tab" aria-selected="${isActive}">
            <span>${escapeHtml(b.name)}</span>
            <span class="board-tab-count">${b.products.length}</span>
            ${renameBtn}
          </button>
        `;
      })
      .join('');
  }

  function renderAll() {
    renderWorkspaceHeader();
    renderBoardTabs();
    renderBrandFilters();
    renderSummaryPills();
    populateColumnSelect();
    populateBrandSelect();
    if (activeView === 'dashboard') renderDashboard();
    else renderBoard();
  }

  function renderBrandFilters() {
    const prods = getActiveProducts();
    const boardBrands = getActiveBrands();
    if (activeBrand !== 'ALL' && !boardBrands.some((b) => b.name === activeBrand)) {
      activeBrand = 'ALL';
    }

    let html = `
      <button type="button" class="filter-pill ${activeBrand === 'ALL' ? 'active' : ''}" data-brand="ALL" role="tab" aria-selected="${activeBrand === 'ALL'}">
        <span>Semua</span>
        <span class="pill-count">${prods.length}</span>
      </button>
    `;

    boardBrands.forEach((b) => {
      const count = prods.filter((p) => p.brand === b.name).length;
      const isActive = activeBrand === b.name;
      html += `
        <button type="button" class="filter-pill ${isActive ? 'active' : ''}" data-brand="${escapeHtml(b.name)}" role="tab" aria-selected="${isActive}">
          <span>${escapeHtml(b.name)}</span>
          <span class="pill-count">${count}</span>
        </button>
      `;
    });

    elBrandFilters.innerHTML = html;
  }

  function renderSummaryPills() {
    const prods = getActiveProducts();
    const filtered = getFilteredProducts();
    const blockerCount = filtered.filter((p) => p.status === 'blocker').length;
    const warnCount = filtered.filter((p) => p.status === 'perlu_perhatian').length;

    let html = `<span class="summary-chip">Menampilkan ${filtered.length} dari ${prods.length} kartu</span>`;
    if (blockerCount > 0) html += `<span class="summary-chip danger">🔴 ${blockerCount} Blocker</span>`;
    if (warnCount > 0) html += `<span class="summary-chip warn">🟡 ${warnCount} Revisi</span>`;
    elSummaryPills.innerHTML = html;
  }

  function renderBoard() {
    const board = getActiveBoard();
    elBoard.innerHTML = '';

    if (!board) {
      elBoard.innerHTML = `
        <div class="dash-panel" style="max-width:480px;margin:40px auto;text-align:center;">
          <h3 style="margin:0 0 8px;">Belum Ada Papan yang Dibagikan</h3>
          <p style="margin:0;color:var(--text-secondary);font-size:13.5px;">
            Hubungi Super User untuk memberikan akses ke papan Kanban yang Anda perlukan.
          </p>
        </div>
      `;
      return;
    }

    const cols = board.columns;
    const filtered = getFilteredProducts();

    let stepNum = 0;
    cols.forEach((col) => {
      const colProducts = filtered.filter((p) => p.columnId === col.id);

      const colEl = document.createElement('section');
      let extraClass = '';
      if (col.id === 'done') extraClass = ' column-done';
      if (col.id === 'cancel') extraClass = ' column-cancel';
      colEl.className = `kanban-column${extraClass}`;
      colEl.dataset.columnId = col.id;
      colEl.setAttribute('aria-label', col.title);

      let stepBadgeContent;
      if (col.id === 'done') stepBadgeContent = '✓';
      else if (col.id === 'cancel') stepBadgeContent = '✕';
      else {
        stepNum += 1;
        stepBadgeContent = String(stepNum);
      }

      colEl.innerHTML = `
        <div class="column-header">
          <div class="column-title-wrap">
            <span class="column-step-num" style="background:${col.color}">${stepBadgeContent}</span>
            <div class="column-title-text">
              <h2 title="${escapeHtml(col.description || col.title)}">${escapeHtml(col.title)}</h2>
            </div>
          </div>
          <div class="column-header-right">
            <span class="column-count">${colProducts.length}</span>
            <button type="button" class="col-add-btn" data-add-column="${escapeHtml(col.id)}" title="Tambah kartu ke kolom ini" aria-label="Tambah kartu ke ${escapeHtml(col.title)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </div>
        <div class="column-cards" data-column-cards="${escapeHtml(col.id)}"></div>
      `;

      const cardsContainer = colEl.querySelector('.column-cards');

      if (colProducts.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'column-empty';
        empty.textContent =
          col.id === 'done'
            ? 'Geser kartu yang sudah selesai ke sini.'
            : col.id === 'cancel'
              ? 'Geser kartu yang dibatalkan ke sini.'
              : 'Belum ada kartu di kolom ini. Geser kartu ke sini atau klik +.';
        cardsContainer.appendChild(empty);
      } else {
        colProducts.forEach((product) => {
          cardsContainer.appendChild(createCardElement(product));
        });
      }

      attachColumnDragEvents(colEl, cardsContainer, col.id);
      elBoard.appendChild(colEl);
    });
  }

  function createCardElement(product) {
    const card = document.createElement('article');
    card.className = `product-card${product.status === 'cancel' || product.columnId === 'cancel' ? ' card-cancelled' : ''}`;
    card.draggable = true;
    card.dataset.productId = product.id;
    card.tabIndex = 0;

    const statusInfo = STATUS_META[product.status] || STATUS_META.on_track;
    const launchInfo = getLaunchCountdown(product.targetLaunch, product.status);
    const margin = calculateMargin(product.hpp, product.sellingPrice);
    const linkCount = product.driveLinks ? product.driveLinks.length : 0;

    const notePreview = getLatestStageNote(product);
    const showBlockerStrip =
      product.blockerNote &&
      (product.status === 'blocker' || product.status === 'perlu_perhatian' || product.status === 'cancel');

    const blockerClass =
      product.status === 'perlu_perhatian'
        ? 'warn'
        : product.status === 'cancel'
          ? 'cancel-note'
          : '';
    const blockerIcon = product.status === 'blocker' ? '⛔' : product.status === 'cancel' ? '✕' : '⚠️';

    card.innerHTML = `
      <div class="card-top">
        <span class="brand-badge" style="${getBrandColorStyle(product.brand)}">${escapeHtml(product.brand)}</span>
        <span class="status-pill ${statusInfo.className}">
          <span class="dot"></span>
          <span>${escapeHtml(statusInfo.label)}</span>
        </span>
      </div>
      <h3 class="card-title">${escapeHtml(product.name)}</h3>
      ${notePreview ? `<p class="card-note">${escapeHtml(notePreview)}</p>` : ''}
      ${
        showBlockerStrip
          ? `<div class="card-blocker-box ${blockerClass}">
              <span>${blockerIcon}</span>
              <span>${escapeHtml(product.blockerNote)}</span>
            </div>`
          : ''
      }
      ${
        launchInfo
          ? `<div class="card-meta">
              <div class="meta-badges">
                <span class="mini-tag ${launchInfo.cls}" title="Target Launching / Deadline">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  ${escapeHtml(launchInfo.text)}
                </span>
              </div>
            </div>`
          : ''
      }
    `;

    card.addEventListener('click', () => openProductModal(product.id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProductModal(product.id);
      }
    });

    card.addEventListener('dragstart', (e) => {
      draggedProductId = product.id;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', product.id);
    });

    card.addEventListener('dragend', () => {
      draggedProductId = null;
      card.classList.remove('dragging');
      document.querySelectorAll('.kanban-column.drag-over').forEach((el) => el.classList.remove('drag-over'));
    });

    return card;
  }

  // ================= DASHBOARD RENDERING =================
  function renderDashboard() {
    const board = getActiveBoard();
    if (!board) {
      elDashboardContent.innerHTML =
        '<div class="dash-panel" style="text-align:center;">Belum ada papan yang dibagikan untuk akun Anda.</div>';
      return;
    }

    const cols = board.columns;
    const filtered = getFilteredProducts();
    const total = filtered.length;

    const cancelled = filtered.filter((p) => p.status === 'cancel' || p.columnId === 'cancel');
    const done = filtered.filter((p) => p.status === 'done' || p.columnId === 'done');
    const activeProjects = filtered.filter(
      (p) => p.status !== 'cancel' && p.columnId !== 'cancel' && p.status !== 'done' && p.columnId !== 'done'
    );
    const issues = filtered.filter(
      (p) =>
        p.status === 'blocker' ||
        p.status === 'perlu_perhatian' ||
        (p.blockerNote && p.status !== 'done' && p.status !== 'cancel')
    );

    const nonCancelled = filtered.filter((p) => p.status !== 'cancel' && p.columnId !== 'cancel');
    const avgProgress =
      nonCancelled.length > 0
        ? Math.round(nonCancelled.reduce((sum, p) => sum + getProductProgress(p, cols), 0) / nonCancelled.length)
        : 0;

    const kpiHtml = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">Total Projek (${escapeHtml(board.name)})</span>
          <strong class="kpi-value">${total}</strong>
          <span class="kpi-sub">${activeBrand === 'ALL' ? 'Semua Kategori/Brand' : activeBrand}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Sedang Berjalan</span>
          <strong class="kpi-value">${activeProjects.length}</strong>
          <span class="kpi-sub">Aktif (tanpa Done &amp; Cancel)</span>
        </div>
        <div class="kpi-card kpi-progress">
          <span class="kpi-label">Rata-rata Progres</span>
          <strong class="kpi-value">${avgProgress}%</strong>
          <span class="kpi-sub">Dari ${nonCancelled.length} projek aktif &amp; done</span>
        </div>
        <div class="kpi-card kpi-done">
          <span class="kpi-label">Done (Selesai)</span>
          <strong class="kpi-value">${done.length}</strong>
          <span class="kpi-sub">Sudah tuntas</span>
        </div>
        <div class="kpi-card kpi-issue">
          <span class="kpi-label">Kendala / Revisi</span>
          <strong class="kpi-value">${issues.length}</strong>
          <span class="kpi-sub">Butuh tindak lanjut</span>
        </div>
        <div class="kpi-card kpi-cancel">
          <span class="kpi-label">Cancel (Dibatalkan)</span>
          <strong class="kpi-value">${cancelled.length}</strong>
          <span class="kpi-sub">Dihentikan / arsip</span>
        </div>
      </div>
    `;

    const issuesHtml = `
      <section class="dash-panel">
        <div class="dash-panel-header">
          <div>
            <h3>Kendala &amp; Blocker Projek</h3>
            <span class="dash-panel-sub">Klik kartu untuk membuka detail dan memperbarui penanganan kendala</span>
          </div>
          <span class="summary-chip ${issues.length > 0 ? 'danger' : ''}">${issues.length} projek</span>
        </div>
        ${
          issues.length === 0
            ? '<div class="empty-state-ok">✅ Tidak ada kendala atau blocker pada papan ini. Semua projek berjalan lancar!</div>'
            : `<div class="issues-list">
                ${issues
                  .map((p) => {
                    const col = getColumnById(p.columnId, cols);
                    const isWarn = p.status !== 'blocker';
                    const statusInfo = STATUS_META[p.status] || STATUS_META.perlu_perhatian;
                    const noteText =
                      getLatestStageNote(p, cols) || p.blockerNote || 'Belum ada catatan. Klik untuk melengkapi.';
                    return `
                      <div class="issue-card ${isWarn ? 'issue-warn' : ''}" data-open-product="${escapeHtml(p.id)}">
                        <div class="issue-card-top">
                          <span class="brand-badge" style="${getBrandColorStyle(p.brand)}">${escapeHtml(p.brand)}</span>
                          <span class="status-pill ${statusInfo.className}"><span class="dot"></span>${escapeHtml(statusInfo.label)}</span>
                        </div>
                        <h4>${escapeHtml(p.name)}</h4>
                        <p>${isWarn ? '⚠️' : '⛔'} ${escapeHtml(noteText)}</p>
                        <div class="issue-card-foot">
                          <span>Tahap: <strong>${escapeHtml(col.shortTitle)}</strong> (${getProductProgress(p, cols)}%)</span>
                          <span>${p.updatedBy ? `Update: ${escapeHtml(p.updatedBy)}` : ''}</span>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </section>
    `;

    const boardBrands = getActiveBrands();
    const brandStatsHtml = boardBrands
      .map((b) => {
        if (activeBrand !== 'ALL' && b.name !== activeBrand) return '';
        const bProds = filtered.filter((p) => p.brand === b.name);
        const bNonCancel = bProds.filter((p) => p.status !== 'cancel' && p.columnId !== 'cancel');
        const bAvg =
          bNonCancel.length > 0
            ? Math.round(bNonCancel.reduce((s, p) => s + getProductProgress(p, cols), 0) / bNonCancel.length)
            : 0;
        const bDone = bProds.filter((p) => p.status === 'done' || p.columnId === 'done').length;
        const bIssues = bProds.filter((p) => p.status === 'blocker' || p.status === 'perlu_perhatian').length;
        return `
          <div class="brand-stat-item">
            <div class="brand-stat-top">
              <span class="brand-badge" style="${getBrandColorStyle(b.name, boardBrands)}">${escapeHtml(b.name)}</span>
              <span class="brand-stat-meta">${bProds.length} projek · ${bDone} done${bIssues > 0 ? ` · ${bIssues} kendala` : ''}</span>
            </div>
            <div class="progress-row">
              <div class="progress-bar-bg">
                <div class="progress-bar-val" style="width:${bAvg}%;background:#2563EB"></div>
              </div>
              <span class="progress-pct-text">${bAvg}%</span>
            </div>
          </div>
        `;
      })
      .join('');

    const brandPanelHtml = `
      <section class="dash-panel">
        <div class="dash-panel-header">
          <div>
            <h3>Progres per Brand / Kategori</h3>
            <span class="dash-panel-sub">Rata-rata persentase penyelesaian di papan "${escapeHtml(board.name)}"</span>
          </div>
          ${
            canManageCategoriesAndTeam()
              ? '<button type="button" class="btn btn-secondary btn-sm" id="dashManageBrandBtn" title="Kelola &amp; Tambah Kategori">⚙ Kategori</button>'
              : ''
          }
        </div>
        <div class="brand-stats-grid">${brandStatsHtml || '<div class="column-empty">Belum ada kategori.</div>'}</div>
      </section>
    `;

    const sortedActiveProjects = [...activeProjects].sort(
      (a, b) => getProductProgress(b, cols) - getProductProgress(a, cols)
    );

    const tableRowsHtml =
      sortedActiveProjects.length === 0
        ? `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:24px;">Tidak ada projek aktif yang sedang berjalan pada filter ini.</td></tr>`
        : sortedActiveProjects
            .map((p) => {
              const col = getColumnById(p.columnId, cols);
              const pct = getProductProgress(p, cols);
              const statusInfo = STATUS_META[p.status] || STATUS_META.on_track;
              const issueText = p.blockerNote || getLatestStageNote(p, cols) || '—';
              const hasBlocker = p.status === 'blocker' || p.status === 'perlu_perhatian';

              return `
                <tr data-open-product="${escapeHtml(p.id)}">
                  <td>
                    <span class="table-prod-name">${escapeHtml(p.name)}</span>
                    ${p.updatedBy ? `<span class="table-prod-pic">Update: ${escapeHtml(p.updatedBy)}</span>` : ''}
                  </td>
                  <td><span class="brand-badge" style="${getBrandColorStyle(p.brand)}">${escapeHtml(p.brand)}</span></td>
                  <td><span style="font-weight:600;color:var(--text-secondary)">${escapeHtml(col.title)}</span></td>
                  <td class="progress-cell">
                    <div class="progress-row">
                      <div class="progress-bar-bg">
                        <div class="progress-bar-val" style="width:${pct}%;background:${col.color}"></div>
                      </div>
                      <span class="progress-pct-text">${pct}%</span>
                    </div>
                  </td>
                  <td>
                    <span class="status-pill ${statusInfo.className}">
                      <span class="dot"></span>${escapeHtml(statusInfo.label)}
                    </span>
                  </td>
                  <td>
                    <div class="table-issue-text ${hasBlocker ? 'has-blocker' : ''}">${escapeHtml(issueText)}</div>
                  </td>
                  <td style="white-space:nowrap;color:var(--text-secondary);font-size:12px;">
                    ${p.targetLaunch ? escapeHtml(formatDateId(p.targetLaunch)) : '—'}
                  </td>
                </tr>
              `;
            })
            .join('');

    const tableHtml = `
      <section class="dash-panel">
        <div class="dash-panel-header">
          <div>
            <h3>Daftar Projek Aktif &amp; Persentase Progres</h3>
            <span class="dash-panel-sub">Menampilkan projek yang sedang berjalan (projek Done &amp; Cancel disembunyikan)</span>
          </div>
          <span class="summary-chip">${sortedActiveProjects.length} projek aktif</span>
        </div>
        <div class="table-wrap">
          <table class="projects-table">
            <thead>
              <tr>
                <th>Nama Produk / Tugas</th>
                <th>Brand / Kategori</th>
                <th>Tahap Saat Ini</th>
                <th>Progres</th>
                <th>Status</th>
                <th>Kendala / Catatan Terbaru</th>
                <th>Target Launching</th>
              </tr>
            </thead>
            <tbody>${tableRowsHtml}</tbody>
          </table>
        </div>
      </section>
    `;

    elDashboardContent.innerHTML = kpiHtml + issuesHtml + brandPanelHtml + tableHtml;
  }

  // ================= DRAG & DROP =================
  function attachColumnDragEvents(colEl, cardsContainer, targetColId) {
    colEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      colEl.classList.add('drag-over');
    });

    colEl.addEventListener('dragleave', (e) => {
      if (!colEl.contains(e.relatedTarget)) {
        colEl.classList.remove('drag-over');
      }
    });

    colEl.addEventListener('drop', (e) => {
      e.preventDefault();
      colEl.classList.remove('drag-over');

      const productId = draggedProductId || e.dataTransfer.getData('text/plain');
      if (!productId) return;

      const board = getActiveBoard();
      if (!board) return;
      const prods = board.products;
      const productIndex = prods.findIndex((p) => p.id === productId);
      if (productIndex === -1) return;

      const [movedProduct] = prods.splice(productIndex, 1);
      const oldColId = movedProduct.columnId;
      movedProduct.columnId = targetColId;
      movedProduct.updatedAt = new Date().toISOString();
      if (isCloudMode && currentUser.name) movedProduct.updatedBy = currentUser.name;

      if (targetColId === 'done') movedProduct.status = 'done';
      else if (targetColId === 'cancel') movedProduct.status = 'cancel';
      else if (oldColId === 'done' || oldColId === 'cancel') {
        if (movedProduct.status === 'done' || movedProduct.status === 'cancel') {
          movedProduct.status = 'on_track';
        }
      }

      const afterEl = getDragAfterElement(cardsContainer, e.clientY);
      if (!afterEl) prods.push(movedProduct);
      else {
        const afterId = afterEl.dataset.productId;
        const insertIdx = prods.findIndex((p) => p.id === afterId);
        if (insertIdx === -1) prods.push(movedProduct);
        else prods.splice(insertIdx, 0, movedProduct);
      }

      persistBoard(board);
      renderAll();

      if (oldColId !== targetColId) {
        const colObj = getColumnById(targetColId);
        showToast(`"${movedProduct.name}" dipindahkan ke ${colObj.title}`);
      }
    });
  }

  function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.product-card:not(.dragging)')];
    return draggableElements.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset, element: child };
        return closest;
      },
      { offset: Number.NEGATIVE_INFINITY, element: null }
    ).element;
  }

  // ================= PRODUCT MODAL LOGIC =================
  function populateColumnSelect() {
    const cols = getActiveColumns();
    let idx = 0;
    const optionsHtml = cols
      .map((c) => {
        const prefix = c.id === 'done' ? '✓' : c.id === 'cancel' ? '✕' : `${++idx}.`;
        return `<option value="${escapeHtml(c.id)}">${prefix} ${escapeHtml(c.title)}</option>`;
      })
      .join('');
    fColumn.innerHTML = optionsHtml;
    if (elNewNoteColumnSelect) elNewNoteColumnSelect.innerHTML = optionsHtml;
  }

  function populateBrandSelect(selectedName = null) {
    const boardBrands = getActiveBrands();
    const currentVal = selectedName || fBrand.value;
    fBrand.innerHTML = boardBrands
      .map((b) => `<option value="${escapeHtml(b.name)}">${escapeHtml(b.name)}</option>`)
      .join('');
    if (currentVal && boardBrands.some((b) => b.name === currentVal)) {
      fBrand.value = currentVal;
    } else if (boardBrands.length > 0) {
      fBrand.value = boardBrands[0].name;
    }
  }

  function updateModalStageBadge(colId) {
    const col = getColumnById(colId);
    if (!col) return;
    const pct = getColumnProgress(col.id);
    elModalStageBadge.textContent = `${col.title} (${pct}%)`;
    elModalStageBadge.style.background = col.bgTint;
    elModalStageBadge.style.color = col.color;
  }

  function renderModalStageNotes(selectedColId) {
    const cols = getActiveColumns();
    elStageNotesCountBadge.textContent = `${modalNotesList.length} catatan`;

    if (elNewNoteColumnSelect && selectedColId && cols.some((c) => c.id === selectedColId)) {
      elNewNoteColumnSelect.value = selectedColId;
    }

    if (modalNotesList.length === 0) {
      elStageNotesList.innerHTML =
        '<div class="drive-link-empty">Belum ada catatan. Pilih kolom di atas lalu klik <strong>+ Tambah Catatan</strong>.</div>';
      return;
    }

    const colNumbers = {};
    let num = 0;
    cols.forEach((c) => {
      if (c.id === 'done') colNumbers[c.id] = '✓';
      else if (c.id === 'cancel') colNumbers[c.id] = '✕';
      else {
        num += 1;
        colNumbers[c.id] = String(num);
      }
    });

    elStageNotesList.innerHTML = modalNotesList
      .map((note, idx) => {
        const col = cols.find((c) => c.id === note.columnId) || cols[0] || {
          id: note.columnId,
          title: 'Catatan',
          color: '#6366F1'
        };
        const isCurrent = col.id === selectedColId && idx === 0;
        const stepBadge = colNumbers[col.id] || '•';
        return `
          <div class="stage-note-card ${isCurrent ? 'is-current' : ''}" data-note-card-id="${escapeHtml(note.id)}">
            <div class="stage-note-header">
              <div class="stage-note-title-wrap">
                <span class="stage-note-num" style="background:${col.color}">${escapeHtml(stepBadge)}</span>
                <label class="stage-note-title" for="stageNote-${escapeHtml(note.id)}">${escapeHtml(col.title)}</label>
              </div>
              <div class="stage-note-header-actions">
                ${isCurrent ? '<span class="stage-note-current-badge">Terbaru</span>' : ''}
                <button type="button" class="btn-remove-link" data-delete-note-id="${escapeHtml(note.id)}" title="Hapus catatan ini" aria-label="Hapus catatan">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                </button>
              </div>
            </div>
            <textarea
              id="stageNote-${escapeHtml(note.id)}"
              class="stage-note-textarea"
              data-stage-note-id="${escapeHtml(note.id)}"
              rows="2"
              placeholder="Tulis catatan untuk ${escapeHtml(col.title)}..."
            >${escapeHtml(note.text || '')}</textarea>
          </div>
        `;
      })
      .join('');
  }

  function handleAddManualStageNote() {
    const targetColId = (elNewNoteColumnSelect && elNewNoteColumnSelect.value) || fColumn.value;
    const newNote = {
      id: generateId('note'),
      columnId: targetColId,
      text: '',
      createdAt: new Date().toISOString()
    };
    modalNotesList.unshift(newNote);
    renderModalStageNotes(fColumn.value);
    const ta = elStageNotesList.querySelector(`[data-stage-note-id="${newNote.id}"]`);
    if (ta) ta.focus();
  }

  function openProductModal(productId = null, defaultColumnId = null) {
    const board = getActiveBoard();
    if (!board) return;
    const cols = board.columns;
    const prods = board.products;
    const isEdit = Boolean(productId);
    const product = isEdit ? prods.find((p) => p.id === productId) : null;
    const targetCol = defaultColumnId || (cols[0] ? cols[0].id : 'ideation');

    populateColumnSelect();
    elModalTitle.textContent = isEdit ? 'Detail Project' : 'Tambah Project Baru';
    elBtnDeleteProduct.hidden = !isEdit;
    elBtnDuplicateProduct.hidden = !isEdit;

    if (product) {
      ensureBrandExists(product.brand, board);
      populateBrandSelect(product.brand);
      fId.value = product.id;
      fName.value = product.name;
      fBrand.value = product.brand;
      fColumn.value = product.columnId;
      fStatus.value = product.status;
      fTargetLaunch.value = product.targetLaunch || '';
      modalNotesList = (product.notesList || []).map((n) => ({ ...n }));
    } else {
      const boardBrands = getActiveBrands();
      const defaultBrand = activeBrand !== 'ALL' ? activeBrand : boardBrands[0] ? boardBrands[0].name : 'UMUM';
      populateBrandSelect(defaultBrand);
      fId.value = '';
      fName.value = '';
      fColumn.value = targetCol;
      fStatus.value = targetCol === 'done' ? 'done' : targetCol === 'cancel' ? 'cancel' : 'on_track';
      fTargetLaunch.value = '';
      modalNotesList = [];
    }

    updateModalStageBadge(fColumn.value);
    renderModalStageNotes(fColumn.value);

    elModalBackdrop.hidden = false;
    setTimeout(() => fName.focus(), 50);
  }

  function closeProductModal() {
    elModalBackdrop.hidden = true;
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const board = getActiveBoard();
    if (!board) return;

    const name = fName.value.trim();
    const brand = fBrand.value.trim().toUpperCase();

    if (!name) {
      fName.focus();
      showToast('Nama produk / tugas wajib diisi.', 'error');
      return;
    }
    if (!brand) {
      fBrand.focus();
      showToast('Brand / Kategori wajib dipilih.', 'error');
      return;
    }

    const existingId = fId.value;
    const existingObj = existingId ? board.products.find((p) => p.id === existingId) : null;
    const now = new Date().toISOString();

    // Sinkronkan isi textarea terbaru ke modalNotesList dan buang yang kosong
    elStageNotesList.querySelectorAll('[data-stage-note-id]').forEach((ta) => {
      const found = modalNotesList.find((n) => n.id === ta.dataset.stageNoteId);
      if (found) found.text = ta.value.trim();
    });
    const cleanedNotes = modalNotesList.filter((n) => String(n.text || '').trim().length > 0);
    const latestNote = cleanedNotes.length > 0 ? cleanedNotes[0].text : '';

    const payload = sanitizeProduct(
      {
        ...(existingObj ? deepClone(existingObj) : {}),
        id: existingId || generateId('prod'),
        name,
        brand,
        columnId: fColumn.value,
        status: fStatus.value,
        targetLaunch: fTargetLaunch.value,
        shortNote: latestNote,
        notesList: cleanedNotes,
        updatedBy: isCloudMode ? currentUser.name : '',
        updatedAt: now
      },
      board.columns
    );

    ensureBrandExists(payload.brand, board);

    if (existingId) {
      const idx = board.products.findIndex((p) => p.id === existingId);
      if (idx !== -1) {
        payload.createdAt = board.products[idx].createdAt || now;
        board.products[idx] = payload;
      }
      showToast(`"${payload.name}" berhasil diperbarui.`, 'success');
    } else {
      payload.createdAt = now;
      board.products.unshift(payload);
      showToast(`"${payload.name}" ditambahkan.`, 'success');
    }

    persistBoard(board);
    renderAll();
    closeProductModal();
  }

  function handleDeleteProduct() {
    const id = fId.value;
    if (!id) return;
    const board = getActiveBoard();
    if (!board) return;
    const target = board.products.find((p) => p.id === id);
    if (!target) return;
    if (!confirm(`Hapus "${target.name}" (${target.brand}) secara permanen?`)) return;

    board.products = board.products.filter((p) => p.id !== id);
    persistBoard(board);
    renderAll();
    closeProductModal();
    showToast(`"${target.name}" telah dihapus.`);
  }

  function handleDuplicateProduct() {
    const id = fId.value;
    if (!id) return;
    const board = getActiveBoard();
    if (!board) return;
    const target = board.products.find((p) => p.id === id);
    if (!target) return;

    const copy = sanitizeProduct(
      {
        ...deepClone(target),
        id: generateId('prod'),
        name: `${target.name} (Salinan)`,
        updatedBy: isCloudMode ? currentUser.name : '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      board.columns
    );

    const idx = board.products.findIndex((p) => p.id === id);
    board.products.splice(idx + 1, 0, copy);
    persistBoard(board);
    renderAll();
    closeProductModal();
    showToast(`"${copy.name}" berhasil diduplikasi.`, 'success');
  }

  // ================= BRAND MANAGER MODAL =================
  function renderBrandColorSwatches() {
    const presets = window.BRAND_COLOR_PRESETS || [];
    elBrandColorSwatches.innerHTML = presets
      .map(
        (p) => `
        <button type="button" class="color-swatch ${selectedNewBrandColor === p.id ? 'selected' : ''}" data-color="${p.id}" style="background:${p.bg};color:${p.text};">
          ${escapeHtml(p.label)}
        </button>
      `
      )
      .join('');
  }

  function countBrandInActiveBoard(brandName) {
    return getActiveProducts().filter((p) => p.brand === brandName).length;
  }

  function renderBrandManageList() {
    const board = getActiveBoard();
    if (!board) return;
    const boardBrands = getActiveBrands();
    if (elBrandModalBoardBadge) elBrandModalBoardBadge.textContent = `Papan: ${board.name}`;
    elBrandTotalCount.textContent = `${boardBrands.length} kategori`;
    elBrandManageList.innerHTML = boardBrands
      .map((b) => {
        const count = countBrandInActiveBoard(b.name);
        return `
          <div class="brand-manage-item">
            <div class="brand-manage-left">
              <span class="brand-badge" style="${getBrandColorStyle(b.name, boardBrands)}">${escapeHtml(b.name)}</span>
              <span class="brand-manage-count">${count} kartu</span>
            </div>
            <div class="column-manage-actions">
              <button type="button" class="mini-icon-btn" data-rename-brand="${escapeHtml(b.name)}" title="Ubah nama kategori" aria-label="Ubah nama kategori">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button type="button" class="btn-remove-link" data-delete-brand="${escapeHtml(b.name)}" title="${count > 0 ? 'Tidak bisa dihapus karena masih dipakai di kartu' : 'Hapus kategori'}" ${count > 0 ? 'disabled style="opacity:0.35;cursor:not-allowed;"' : ''}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function openBrandModal(onAddedCallback = null) {
    if (!canManageCategoriesAndTeam()) return;
    quickBrandCallback = onAddedCallback;
    elNewBrandName.value = '';
    const boardBrands = getActiveBrands();
    const presets = window.BRAND_COLOR_PRESETS || [{ id: 'purple' }];
    selectedNewBrandColor = presets[boardBrands.length % presets.length].id;
    renderBrandColorSwatches();
    renderBrandManageList();
    elBrandModalBackdrop.hidden = false;
    setTimeout(() => elNewBrandName.focus(), 50);
  }

  function closeBrandModal() {
    elBrandModalBackdrop.hidden = true;
    quickBrandCallback = null;
  }

  function handleAddBrand(e) {
    e.preventDefault();
    const board = getActiveBoard();
    if (!board) return;
    const raw = elNewBrandName.value.trim().toUpperCase();
    if (!raw) {
      elNewBrandName.focus();
      showToast('Masukkan nama brand / kategori terlebih dahulu.', 'error');
      return;
    }
    const boardBrands = getActiveBrands();
    if (boardBrands.some((b) => b.name === raw)) {
      showToast(`"${raw}" sudah terdaftar di papan ini.`, 'error');
      return;
    }

    boardBrands.push({ name: raw, color: selectedNewBrandColor });
    persistBoard(board);
    elNewBrandName.value = '';
    renderBrandManageList();
    renderAll();
    showToast(`"${raw}" ditambahkan ke papan "${board.name}"!`, 'success');

    if (typeof quickBrandCallback === 'function') {
      const cb = quickBrandCallback;
      closeBrandModal();
      cb(raw);
    }
  }

  // ================= COLUMN MANAGER MODAL =================
  function renderColumnColorSwatches() {
    const presets = window.COLUMN_COLOR_PRESETS || [];
    elColumnColorSwatches.innerHTML = presets
      .map(
        (c) => `
        <button type="button" class="color-swatch ${selectedNewColumnColor === c.id ? 'selected' : ''}" data-col-color="${c.id}" style="background:${c.bgTint};color:${c.id};">
          ${escapeHtml(c.label)}
        </button>
      `
      )
      .join('');
  }

  function renderColumnManageList() {
    const board = getActiveBoard();
    if (!board) return;
    const cols = board.columns;
    elColumnModalBoardBadge.textContent = `Papan: ${board.name}`;
    elColumnTotalCount.textContent = `${cols.length} kolom`;

    elColumnManageList.innerHTML = cols
      .map((col, idx) => {
        const count = board.products.filter((p) => p.columnId === col.id).length;
        const pct = getColumnProgress(col.id, cols);
        return `
          <div class="column-manage-item" data-col-idx="${idx}">
            <div class="column-manage-left">
              <span class="column-color-dot" style="background:${col.color}"></span>
              <input type="text" class="column-rename-input" data-rename-col="${escapeHtml(col.id)}" value="${escapeHtml(col.title)}" aria-label="Nama kolom" />
              <span class="brand-manage-count">${count} kartu · ${pct}%</span>
            </div>
            <div class="column-manage-actions">
              <button type="button" class="mini-icon-btn" data-move-col-up="${idx}" title="Geser ke kiri / atas" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="mini-icon-btn" data-move-col-down="${idx}" title="Geser ke kanan / bawah" ${idx === cols.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="btn-remove-link" data-delete-col="${escapeHtml(col.id)}" title="Hapus kolom" ${cols.length <= 1 ? 'disabled style="opacity:0.35;cursor:not-allowed;"' : ''}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function openColumnModal() {
    if (!canManageCategoriesAndTeam()) return;
    elNewColumnTitle.value = '';
    const presets = window.COLUMN_COLOR_PRESETS || [{ id: '#6366F1' }];
    selectedNewColumnColor = presets[getActiveColumns().length % presets.length].id;
    renderColumnColorSwatches();
    renderColumnManageList();
    elColumnModalBackdrop.hidden = false;
    setTimeout(() => elNewColumnTitle.focus(), 50);
  }

  function closeColumnModal() {
    elColumnModalBackdrop.hidden = true;
  }

  function handleAddColumn(e) {
    e.preventDefault();
    const board = getActiveBoard();
    if (!board) return;
    const title = elNewColumnTitle.value.trim();
    if (!title) {
      elNewColumnTitle.focus();
      showToast('Masukkan nama kolom terlebih dahulu.', 'error');
      return;
    }

    const presets = window.COLUMN_COLOR_PRESETS || [];
    const matched = presets.find((c) => c.id === selectedNewColumnColor) || { id: '#6366F1', bgTint: '#EEF2FF' };

    const newCol = sanitizeColumn({
      id: generateId('col'),
      title,
      shortTitle: title.length > 18 ? `${title.slice(0, 16)}…` : title,
      color: matched.id,
      bgTint: matched.bgTint
    });

    const firstTerminalIdx = board.columns.findIndex((c) => c.id === 'done' || c.id === 'cancel');
    if (firstTerminalIdx !== -1) board.columns.splice(firstTerminalIdx, 0, newCol);
    else board.columns.push(newCol);

    persistBoard(board);
    elNewColumnTitle.value = '';
    renderColumnManageList();
    renderAll();
    showToast(`Kolom "${title}" ditambahkan.`, 'success');
  }

  function handleDeleteColumn(colId) {
    const board = getActiveBoard();
    if (!board || board.columns.length <= 1) {
      showToast('Minimal harus ada 1 kolom di papan Kanban.', 'error');
      return;
    }
    const targetCol = board.columns.find((c) => c.id === colId);
    if (!targetCol) return;

    const affected = board.products.filter((p) => p.columnId === colId);
    const remaining = board.columns.filter((c) => c.id !== colId);
    const fallbackCol = remaining[0];

    const msg =
      affected.length > 0
        ? `Hapus kolom "${targetCol.title}"?\n\n${affected.length} kartu di dalamnya akan otomatis dipindahkan ke kolom "${fallbackCol.title}".`
        : `Hapus kolom "${targetCol.title}"?`;

    if (!confirm(msg)) return;

    affected.forEach((p) => {
      p.columnId = fallbackCol.id;
    });
    board.columns = remaining;

    persistBoard(board);
    renderColumnManageList();
    renderAll();
    showToast(`Kolom "${targetCol.title}" dihapus.`);
  }

  // ================= BOARD CREATE / RENAME MODAL =================
  function openBoardModal(mode = 'create') {
    if (!isSuperUser()) return;
    const board = getActiveBoard();
    elBoardFormMode.value = mode;

    if (mode === 'edit' && board) {
      elBoardModalTitle.textContent = 'Ganti Nama & Pengaturan Papan';
      elBoardEditId.value = board.id;
      elBoardNameInput.value = board.name;
      elBoardDescInput.value = board.description || '';
      elBoardTemplateWrapper.hidden = true;
      elBtnDeleteBoard.hidden = workspace.boards.length <= 1;
      elBtnSaveBoard.textContent = 'Simpan Perubahan';
    } else {
      elBoardModalTitle.textContent = 'Buat Papan Kanban Baru';
      elBoardEditId.value = '';
      elBoardNameInput.value = '';
      elBoardDescInput.value = '';
      elBoardTemplateWrapper.hidden = false;
      elBoardTemplateSelect.value = 'task';
      elBtnDeleteBoard.hidden = true;
      elBtnSaveBoard.textContent = 'Buat Papan';
    }

    elBoardModalBackdrop.hidden = false;
    setTimeout(() => elBoardNameInput.focus(), 50);
  }

  function closeBoardModal() {
    elBoardModalBackdrop.hidden = true;
  }

  function handleBoardFormSubmit(e) {
    e.preventDefault();
    const mode = elBoardFormMode.value;
    const name = elBoardNameInput.value.trim();
    const description = elBoardDescInput.value.trim();

    if (!name) {
      elBoardNameInput.focus();
      showToast('Nama papan Kanban wajib diisi.', 'error');
      return;
    }

    if (mode === 'edit') {
      const target = workspace.boards.find((b) => b.id === elBoardEditId.value);
      if (target) {
        target.name = name;
        target.description = description;
        persistBoard(target);
        renderAll();
        closeBoardModal();
        showToast(`Nama papan diubah menjadi "${name}".`, 'success');
      }
      return;
    }

    const templateKey = elBoardTemplateSelect.value;
    const newBoard = sanitizeBoard(
      {
        id: generateId('board'),
        name,
        description: description || `Papan Kanban untuk ${name}`,
        order: workspace.boards.length,
        brands: getDefaultBrandsForBoard(templateKey),
        columns: getTemplateColumns(templateKey),
        products: []
      },
      workspace.boards.length
    );

    workspace.boards.push(newBoard);
    workspace.activeBoardId = newBoard.id;
    activeBrand = 'ALL';
    activeStatus = 'all';
    searchQuery = '';
    elSearchInput.value = '';
    elSearchClear.hidden = true;
    elStatusFilter.value = 'all';

    persistBoard(newBoard);
    renderAll();
    closeBoardModal();
    showToast(`Papan "${name}" berhasil dibuat!`, 'success');
  }

  function handleDeleteActiveBoard() {
    if (workspace.boards.length <= 1) {
      showToast('Minimal harus ada 1 papan Kanban.', 'error');
      return;
    }
    const target = workspace.boards.find((b) => b.id === elBoardEditId.value);
    if (!target) return;
    if (
      !confirm(
        `Hapus papan "${target.name}" beserta ${target.products.length} kartu di dalamnya secara permanen?`
      )
    ) {
      return;
    }

    workspace.boards = workspace.boards.filter((b) => b.id !== target.id);
    workspace.activeBoardId = workspace.boards[0].id;
    deleteBoardFromCloud(target.id);
    renderAll();
    closeBoardModal();
    showToast(`Papan "${target.name}" telah dihapus.`);
  }

  function handleRenameWorkspace() {
    if (!isSuperUser()) return;
    const nextName = prompt('Masukkan nama baru untuk Kanban / Workspace utama:', workspace.workspaceName);
    if (nextName === null) return;
    const trimmed = nextName.trim();
    if (!trimmed) {
      showToast('Nama Kanban tidak boleh kosong.', 'error');
      return;
    }
    workspace.workspaceName = trimmed;
    persistWorkspaceMeta();
    renderWorkspaceHeader();
    showToast(`Nama Kanban diubah menjadi "${trimmed}".`, 'success');
  }

  // ================= TEAM & ACCESS CONTROL MODAL =================
  function renderTeamBoardCheckboxes(selectedIds = []) {
    const selectedSet = new Set(selectedIds);
    elTeamBoardCheckboxes.innerHTML = workspace.boards
      .map(
        (b) => `
        <label class="board-checkbox-item">
          <input type="checkbox" name="allowedBoard" value="${escapeHtml(b.id)}" ${selectedSet.has(b.id) ? 'checked' : ''} />
          <span>${escapeHtml(b.name)}</span>
        </label>
      `
      )
      .join('');
  }

  function updateTeamRoleVisibility() {
    const board = getActiveBoard();
    if (isStandardUser()) {
      elTeamRoleFieldWrap.hidden = true;
      elTeamAllowedBoardsWrap.hidden = true;
      elTeamStandardScopeInfo.hidden = false;
      elTeamStandardScopeText.innerHTML = `<strong>Akses Standard User:</strong> Tim yang Anda tambahkan otomatis menjadi <strong>User Terbatas</strong> dan hanya dapat mengakses papan <strong>${escapeHtml(board ? board.name : '-')}</strong>.`;
    } else {
      elTeamRoleFieldWrap.hidden = false;
      elTeamStandardScopeInfo.hidden = true;
      elTeamAllowedBoardsWrap.hidden = elTeamRoleSelect.value === 'super_user';
    }
  }

  function resetTeamForm() {
    elTeamEditOriginalEmail.value = '';
    elTeamFormHeading.textContent = 'Tambah Anggota Tim Baru';
    elTeamNameInput.value = '';
    elTeamEmailInput.value = '';
    elTeamEmailInput.disabled = false;
    elTeamPasswordInput.value = '';
    elTeamPasswordInput.placeholder = 'Minimal 6 karakter';
    elTeamPasswordLabel.innerHTML = 'Password Akun <span class="req">*</span>';
    elTeamPasswordHint.textContent = isStandardUser()
      ? 'Tetapkan password login untuk User Terbatas di papan ini.'
      : 'Hanya Super User yang dapat menetapkan atau mengganti password akun ini.';
    elTeamRoleSelect.value = 'user';
    elBtnTeamSubmit.textContent = 'Simpan Akun';
    elBtnTeamCancelEdit.hidden = true;
    renderTeamBoardCheckboxes([]);
    updateTeamRoleVisibility();
  }

  function getManageableTeamUsers() {
    const allUsers = workspace.users || [];
    if (isSuperUser()) return allUsers;
    const board = getActiveBoard();
    if (!board) return [];
    return allUsers.filter(
      (u) =>
        u.role === 'user' &&
        u.createdBy === currentUser.email &&
        Array.isArray(u.allowedBoards) &&
        u.allowedBoards.includes(board.id)
    );
  }

  function renderTeamMembersList() {
    const users = getManageableTeamUsers();
    elTeamTotalCount.textContent = `${users.length} akun`;

    if (users.length === 0) {
      elTeamMembersList.innerHTML = isStandardUser()
        ? '<div class="drive-link-empty">Belum ada User Terbatas yang Anda tambahkan untuk papan ini.</div>'
        : '<div class="drive-link-empty">Belum ada akun tim terdaftar. Tambahkan email dan password anggota tim di form atas.</div>';
      return;
    }

    const boardMap = Object.fromEntries(workspace.boards.map((b) => [b.id, b.name]));

    elTeamMembersList.innerHTML = users
      .map((u) => {
        const role = normalizeRole(u.role);
        const isSuper = role === 'super_user';
        const isStandard = role === 'standard_user';
        const isSelf = isCloudMode && u.email === currentUser.email;
        const badgeCls = isSuper ? 'super' : isStandard ? 'standard' : 'limited';
        const boardNames = isSuper
          ? 'Akses penuh ke semua papan Kanban'
          : (u.allowedBoards || []).map((id) => boardMap[id]).filter(Boolean).join(', ') || 'Belum ada papan dipilih';

        return `
          <div class="team-item">
            <div class="team-item-info">
              <div class="team-item-top">
                <span class="team-item-name">${escapeHtml(u.name || u.email)}</span>
                <span class="role-badge ${badgeCls}">${getRoleLabel(role)}</span>
                ${isSelf ? '<span class="role-badge limited">Anda</span>' : ''}
              </div>
              <span class="team-item-email">${escapeHtml(u.email)}</span>
              <span class="team-item-boards">Papan: ${escapeHtml(boardNames)}</span>
            </div>
            <div class="column-manage-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-edit-user="${escapeHtml(u.email)}">Edit</button>
              <button type="button" class="btn-remove-link" data-delete-user="${escapeHtml(u.email)}" title="${isSelf ? 'Tidak bisa menghapus akun sendiri' : 'Hapus akses'}" ${isSelf ? 'disabled style="opacity:0.35;cursor:not-allowed;"' : ''}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function openTeamModal() {
    if (!canManageCategoriesAndTeam()) return;
    const board = getActiveBoard();
    elTeamLocalNotice.hidden = isCloudMode;
    if (elTeamModalRoleBadge) {
      elTeamModalRoleBadge.textContent = isStandardUser()
        ? `Standard User — Papan: ${board ? board.name : '-'}`
        : 'Khusus Super User';
    }
    resetTeamForm();
    renderTeamMembersList();
    elTeamModalBackdrop.hidden = false;
    setTimeout(() => elTeamNameInput.focus(), 50);
  }

  function closeTeamModal() {
    elTeamModalBackdrop.hidden = true;
  }

  async function handleTeamFormSubmit(e) {
    e.preventDefault();
    const board = getActiveBoard();
    const isEdit = Boolean(elTeamEditOriginalEmail.value);
    const name = elTeamNameInput.value.trim();
    const email = elTeamEmailInput.value.trim().toLowerCase();
    const passwordInput = elTeamPasswordInput.value.trim();

    // Standard User HANYA boleh membuat User Terbatas pada papan yang sedang aktif
    const role = isStandardUser() ? 'user' : normalizeRole(elTeamRoleSelect.value);

    if (!name) {
      elTeamNameInput.focus();
      showToast('Nama akun wajib diisi.', 'error');
      return;
    }
    if (!email || !email.includes('@')) {
      elTeamEmailInput.focus();
      showToast('Masukkan alamat email yang valid.', 'error');
      return;
    }

    if (!isEdit && passwordInput.length < 6) {
      elTeamPasswordInput.focus();
      showToast('Password wajib diisi minimal 6 karakter untuk akun baru.', 'error');
      return;
    }
    if (isEdit && passwordInput.length > 0 && passwordInput.length < 6) {
      elTeamPasswordInput.focus();
      showToast('Password baru minimal 6 karakter.', 'error');
      return;
    }

    let allowedBoards = [];
    if (isStandardUser()) {
      if (!board) {
        showToast('Tidak ada papan aktif.', 'error');
        return;
      }
      allowedBoards = [board.id];
    } else if (role !== 'super_user') {
      allowedBoards = Array.from(elTeamBoardCheckboxes.querySelectorAll('input[name="allowedBoard"]:checked')).map(
        (el) => el.value
      );
      if (allowedBoards.length === 0) {
        showToast('Pilih minimal 1 papan Kanban yang boleh diakses.', 'error');
        return;
      }
    }

    if (!Array.isArray(workspace.users)) workspace.users = [];
    const idx = workspace.users.findIndex((u) => u.email === email);
    const existingUser = idx >= 0 ? workspace.users[idx] : null;
    const oldPassword = existingUser ? existingUser.password || '' : '';
    const finalPassword = passwordInput || oldPassword;

    elBtnTeamSubmit.disabled = true;
    elBtnTeamSubmit.textContent = 'Menyimpan...';

    try {
      if (isCloudMode && passwordInput) {
        const authRes = await syncTeamUserAuthCredential(email, passwordInput, oldPassword);
        if (!authRes.ok) {
          showToast(`Gagal mengatur password di Firebase: ${authRes.message}`, 'error');
          return;
        }
      }

      const record = {
        email,
        name,
        role,
        allowedBoards,
        password: finalPassword,
        createdBy: existingUser ? existingUser.createdBy || currentUser.email : currentUser.email,
        addedAt: existingUser ? existingUser.addedAt || new Date().toISOString() : new Date().toISOString()
      };

      if (idx >= 0) workspace.users[idx] = record;
      else workspace.users.push(record);

      await persistUserRecord(record);
      resetTeamForm();
      renderTeamMembersList();
      showToast(
        passwordInput && isEdit
          ? `Akun & password baru untuk "${name}" berhasil diperbarui.`
          : `Akun "${name}" (${email}) berhasil disimpan.`,
        'success'
      );
    } finally {
      elBtnTeamSubmit.disabled = false;
      elBtnTeamSubmit.textContent = isEdit ? 'Perbarui Akun' : 'Simpan Akun';
    }
  }

  // ================= EXPORT / IMPORT / RESET =================
  function getTodayStamp() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const data = {
      exportedAt: new Date().toISOString(),
      app: workspace.workspaceName,
      version: 4,
      workspace
    };
    downloadFile(JSON.stringify(data, null, 2), `kanban-workspace-backup-${getTodayStamp()}.json`, 'application/json');
    showToast('Backup JSON seluruh papan berhasil diunduh.', 'success');
  }

  function csvEscape(val) {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  }

  function exportCsv() {
    const board = getActiveBoard();
    if (!board) return;
    const cols = board.columns;
    const headers = [
      'ID',
      'Brand',
      'Nama Produk',
      'Tahap ID',
      'Tahap Kanban',
      'Progres (%)',
      'Status',
      'PIC',
      'Catatan Ringkas',
      'Target Launching',
      'Catatan Blocker',
      'Deskripsi',
      'Catatan Progres & Uji Sampel',
      'Target HPP',
      'Target Harga Jual',
      'Estimasi Margin (%)',
      'Link Google Drive',
      'Evaluasi Pasar (3-4 Bulan)'
    ];
    const colMap = Object.fromEntries(cols.map((c) => [c.id, c.title]));
    const rows = board.products.map((p) => {
      const m = calculateMargin(p.hpp, p.sellingPrice);
      const linksEncoded = (p.driveLinks || []).map((l) => `${l.label}|${l.url}`).join(' ; ');
      return [
        p.id,
        p.brand,
        p.name,
        p.columnId,
        colMap[p.columnId] || p.columnId,
        getProductProgress(p, cols),
        p.status,
        p.pic,
        getLatestStageNote(p, cols),
        p.targetLaunch,
        p.blockerNote,
        p.description,
        p.progressNotes,
        p.hpp ?? '',
        p.sellingPrice ?? '',
        m ? m.percent.toFixed(1) : '',
        linksEncoded,
        p.evaluationNotes
      ].map(csvEscape);
    });

    const csvContent = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const safeBoardSlug = board.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadFile(csvContent, `kanban-${safeBoardSlug}-${getTodayStamp()}.csv`, 'text/csv;charset=utf-8;');
    showToast(`File CSV papan "${board.name}" berhasil diunduh.`, 'success');
  }

  function parseCsv(text) {
    const rows = [];
    let row = [];
    let current = '';
    let inQuotes = false;
    const clean = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const next = clean[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          current += '"';
          i++;
        } else if (ch === '"') inQuotes = false;
        else current += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ',') {
          row.push(current);
          current = '';
        } else if (ch === '\r' && next === '\n') {
          row.push(current);
          rows.push(row);
          row = [];
          current = '';
          i++;
        } else if (ch === '\n') {
          row.push(current);
          rows.push(row);
          row = [];
          current = '';
        } else current += ch;
      }
    }
    if (current.length > 0 || row.length > 0) {
      row.push(current);
      rows.push(row);
    }
    return rows;
  }

  function handleImportFile(file) {
    if (!file || !isSuperUser()) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const text = String(reader.result || '');

        if (file.name.toLowerCase().endsWith('.json')) {
          const parsed = JSON.parse(text);

          if (parsed && parsed.workspace && Array.isArray(parsed.workspace.boards)) {
            const count = parsed.workspace.boards.length;
            if (!confirm(`Pulihkan backup workspace berisi ${count} papan Kanban dari "${file.name}"?`)) return;
            const restoredBoards = parsed.workspace.boards.map((b, idx) => sanitizeBoard(b, idx));
            workspace.workspaceName = parsed.workspace.workspaceName || workspace.workspaceName;
            workspace.boards = restoredBoards;
            workspace.activeBoardId = restoredBoards[0].id;
            await persistWorkspaceMeta();
            for (const b of restoredBoards) await persistBoard(b);
            renderAll();
            showToast(`Berhasil memulihkan ${count} papan Kanban.`, 'success');
            return;
          }

          const list = Array.isArray(parsed) ? parsed : parsed.products;
          if (!Array.isArray(list) || list.length === 0) throw new Error('Format JSON tidak dikenali atau kosong.');
          const board = getActiveBoard();
          if (!board) return;
          if (!confirm(`Impor ${list.length} kartu ke papan "${board.name}" (mengganti isi papan aktif)?`)) return;
          board.products = list.map((p) => sanitizeProduct(p, board.columns));
          board.products.forEach((p) => ensureBrandExists(p.brand, board));
          await persistBoard(board);
          renderAll();
          showToast(`Berhasil mengimpor ${list.length} kartu ke "${board.name}".`, 'success');
          return;
        }

        if (file.name.toLowerCase().endsWith('.csv')) {
          const rows = parseCsv(text).filter((r) => r.some((cell) => cell.trim() !== ''));
          if (rows.length < 2) throw new Error('File CSV kosong atau tidak memiliki data.');
          const headers = rows[0].map((h) => h.trim().toLowerCase());
          const colIdx = (name) => headers.findIndex((h) => h === name || h.includes(name));

          const iId = colIdx('id');
          const iBrand = colIdx('brand');
          const iName = colIdx('nama produk');
          const iCol = colIdx('tahap id');
          const iStatus = colIdx('status');
          const iPic = colIdx('pic');
          const iShort = colIdx('catatan ringkas');
          const iLaunch = colIdx('target launching');
          const iBlocker = colIdx('blocker');
          const iDesc = colIdx('deskripsi');
          const iProg = colIdx('progres & uji');
          const iHpp = colIdx('hpp');
          const iPrice = colIdx('harga jual');
          const iLinks = colIdx('google drive');
          const iEval = colIdx('evaluasi');

          const board = getActiveBoard();
          if (!board) return;
          const imported = [];
          for (let r = 1; r < rows.length; r++) {
            const cols = rows[r];
            const nameVal = iName >= 0 ? cols[iName] : cols[2];
            if (!nameVal || !nameVal.trim()) continue;
            const rawLinks = iLinks >= 0 ? cols[iLinks] || '' : '';
            const driveLinks = rawLinks
              .split(' ; ')
              .map((part) => part.trim())
              .filter(Boolean)
              .map((part) => {
                const [lbl, ...rest] = part.split('|');
                return rest.length > 0
                  ? { id: generateId('lnk'), label: lbl.trim(), url: normalizeUrl(rest.join('|')) }
                  : { id: generateId('lnk'), label: 'Dokumen Drive', url: normalizeUrl(part) };
              });

            imported.push(
              sanitizeProduct(
                {
                  id: iId >= 0 && cols[iId] ? cols[iId] : generateId('prod'),
                  brand: iBrand >= 0 ? cols[iBrand] : 'UMUM',
                  name: nameVal,
                  columnId: iCol >= 0 ? cols[iCol] : board.columns[0].id,
                  status: iStatus >= 0 ? cols[iStatus] : 'on_track',
                  pic: iPic >= 0 ? cols[iPic] : '',
                  shortNote: iShort >= 0 ? cols[iShort] : '',
                  targetLaunch: iLaunch >= 0 ? cols[iLaunch] : '',
                  blockerNote: iBlocker >= 0 ? cols[iBlocker] : '',
                  description: iDesc >= 0 ? cols[iDesc] : '',
                  progressNotes: iProg >= 0 ? cols[iProg] : '',
                  hpp: iHpp >= 0 && cols[iHpp] ? Number(cols[iHpp]) : null,
                  sellingPrice: iPrice >= 0 && cols[iPrice] ? Number(cols[iPrice]) : null,
                  driveLinks,
                  evaluationNotes: iEval >= 0 ? cols[iEval] : ''
                },
                board.columns
              )
            );
          }

          if (imported.length === 0) throw new Error('Tidak ada baris data yang valid di file CSV.');
          if (!confirm(`Impor ${imported.length} kartu ke papan "${board.name}" (mengganti isi papan aktif)?`)) return;

          board.products = imported;
          board.products.forEach((p) => ensureBrandExists(p.brand, board));
          await persistBoard(board);
          renderAll();
          showToast(`Berhasil mengimpor ${imported.length} kartu.`, 'success');
          return;
        }

        throw new Error('Pilih file berformat .json atau .csv');
      } catch (err) {
        showToast(`Import gagal: ${err.message}`, 'error');
      } finally {
        elImportFileInput.value = '';
      }
    };
    reader.readAsText(file);
  }

  async function handleResetInitialData() {
    if (!isSuperUser()) return;
    if (
      !confirm(
        'Kembalikan papan R&D Produk ke 18 produk awal dari "Workflow Pembuatan Produk.xlsx"?\n\nPerubahan yang belum di-export akan tertimpa.'
      )
    ) {
      return;
    }
    const fresh = buildDefaultWorkspace();
    const keepUsers = workspace.users || [];
    workspace.boards = fresh.boards;
    workspace.activeBoardId = fresh.activeBoardId;
    workspace.users = keepUsers;
    activeBrand = 'ALL';
    activeStatus = 'all';
    searchQuery = '';
    elSearchInput.value = '';
    elSearchClear.hidden = true;
    elStatusFilter.value = 'all';

    for (const b of workspace.boards) await persistBoard(b);
    renderAll();
    showToast('Data dikembalikan ke data awal Excel.', 'success');
  }

  // ================= EVENT LISTENERS =================
  function bindEvents() {
    // Auth buttons
    elEmailLoginForm.addEventListener('submit', handleEmailSignIn);
    elBtnGoogleSignIn.addEventListener('click', handleGoogleSignIn);
    elBtnAuthSignOut.addEventListener('click', handleSignOut);
    elBtnSignOutTop.addEventListener('click', () => {
      if (confirm('Keluar dari akun Google Anda?')) handleSignOut();
    });

    // Workspace Rename
    elBtnRenameWorkspace.addEventListener('click', handleRenameWorkspace);

    // View Switcher
    elTabKanban.addEventListener('click', () => setActiveView('kanban'));
    elTabDashboard.addEventListener('click', () => setActiveView('dashboard'));

    // Multi-Board Switcher (termasuk klik ikon pensil di samping nama papan aktif)
    elBoardTabsList.addEventListener('click', (e) => {
      const renameBtn = e.target.closest('[data-rename-board-id]');
      if (renameBtn) {
        e.stopPropagation();
        openBoardModal('edit');
        return;
      }
      const tab = e.target.closest('[data-board-id]');
      if (!tab) return;
      const nextId = tab.dataset.boardId;
      if (nextId === workspace.activeBoardId) return;
      workspace.activeBoardId = nextId;
      activeBrand = 'ALL';
      activeStatus = 'all';
      searchQuery = '';
      elSearchInput.value = '';
      elSearchClear.hidden = true;
      elStatusFilter.value = 'all';
      saveLocalCache();
      renderAll();
    });

    elBtnNewBoardModal.addEventListener('click', () => openBoardModal('create'));
    elBtnCloseBoardModal.addEventListener('click', closeBoardModal);
    elBtnCancelBoardModal.addEventListener('click', closeBoardModal);
    elBoardModalBackdrop.addEventListener('click', (e) => {
      if (e.target === elBoardModalBackdrop) closeBoardModal();
    });
    elBoardForm.addEventListener('submit', handleBoardFormSubmit);
    elBtnDeleteBoard.addEventListener('click', handleDeleteActiveBoard);

    // Team Manager
    elBtnOpenTeamModal.addEventListener('click', openTeamModal);
    elBtnCloseTeamModal.addEventListener('click', closeTeamModal);
    elBtnDoneTeamModal.addEventListener('click', closeTeamModal);
    elTeamModalBackdrop.addEventListener('click', (e) => {
      if (e.target === elTeamModalBackdrop) closeTeamModal();
    });
    elTeamRoleSelect.addEventListener('change', updateTeamRoleVisibility);
    elTeamForm.addEventListener('submit', handleTeamFormSubmit);
    elBtnTeamCancelEdit.addEventListener('click', resetTeamForm);

    elTeamMembersList.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-user]');
      if (editBtn) {
        const email = editBtn.dataset.editUser;
        const u = (workspace.users || []).find((x) => x.email === email);
        if (!u) return;
        elTeamEditOriginalEmail.value = u.email;
        elTeamFormHeading.textContent = `Edit Akun: ${u.name}`;
        elTeamNameInput.value = u.name || '';
        elTeamEmailInput.value = u.email;
        elTeamEmailInput.disabled = true;
        elTeamPasswordInput.value = '';
        elTeamPasswordInput.placeholder = 'Kosongkan jika tidak ingin mengganti password';
        elTeamPasswordLabel.innerHTML = 'Ganti Password (Khusus Super User — Opsional)';
        elTeamPasswordHint.textContent = u.password
          ? 'Password saat ini tersimpan. Isi kolom di atas (min. 6 karakter) untuk mengganti password akun ini.'
          : 'Isi kolom di atas (min. 6 karakter) untuk menetapkan password login Email/Password bagi akun ini.';
        elTeamRoleSelect.value = normalizeRole(u.role);
        elBtnTeamSubmit.textContent = 'Perbarui Akun';
        elBtnTeamCancelEdit.hidden = false;
        renderTeamBoardCheckboxes(u.allowedBoards || []);
        updateTeamRoleVisibility();
        elTeamNameInput.focus();
        return;
      }

      const delBtn = e.target.closest('[data-delete-user]');
      if (delBtn && !delBtn.disabled) {
        const email = delBtn.dataset.deleteUser;
        if (!confirm(`Hapus akses untuk "${email}"?`)) return;
        workspace.users = (workspace.users || []).filter((x) => x.email !== email);
        deleteUserRecord(email);
        renderTeamMembersList();
        showToast(`Akses "${email}" telah dihapus.`);
      }
    });

    // Column Manager
    elBtnOpenColumnModal.addEventListener('click', openColumnModal);
    elBtnCloseColumnModal.addEventListener('click', closeColumnModal);
    elBtnDoneColumnModal.addEventListener('click', closeColumnModal);
    elColumnModalBackdrop.addEventListener('click', (e) => {
      if (e.target === elColumnModalBackdrop) closeColumnModal();
    });
    elColumnColorSwatches.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-col-color]');
      if (!btn) return;
      selectedNewColumnColor = btn.dataset.colColor;
      renderColumnColorSwatches();
    });
    elColumnForm.addEventListener('submit', handleAddColumn);

    elColumnManageList.addEventListener('click', (e) => {
      const board = getActiveBoard();
      if (!board) return;
      const upBtn = e.target.closest('[data-move-col-up]');
      if (upBtn && !upBtn.disabled) {
        const i = Number(upBtn.dataset.moveColUp);
        if (i > 0) {
          [board.columns[i - 1], board.columns[i]] = [board.columns[i], board.columns[i - 1]];
          persistBoard(board);
          renderColumnManageList();
          renderAll();
        }
        return;
      }
      const downBtn = e.target.closest('[data-move-col-down]');
      if (downBtn && !downBtn.disabled) {
        const i = Number(downBtn.dataset.moveColDown);
        if (i < board.columns.length - 1) {
          [board.columns[i + 1], board.columns[i]] = [board.columns[i], board.columns[i + 1]];
          persistBoard(board);
          renderColumnManageList();
          renderAll();
        }
        return;
      }
      const delBtn = e.target.closest('[data-delete-col]');
      if (delBtn && !delBtn.disabled) handleDeleteColumn(delBtn.dataset.deleteCol);
    });

    elColumnManageList.addEventListener('change', (e) => {
      const input = e.target.closest('[data-rename-col]');
      if (!input) return;
      const board = getActiveBoard();
      if (!board) return;
      const col = board.columns.find((c) => c.id === input.dataset.renameCol);
      if (!col) return;
      const newTitle = input.value.trim();
      if (!newTitle) {
        input.value = col.title;
        return;
      }
      col.title = newTitle;
      col.shortTitle = newTitle.length > 18 ? `${newTitle.slice(0, 16)}…` : newTitle;
      persistBoard(board);
      renderAll();
      showToast(`Nama kolom diubah menjadi "${newTitle}".`);
    });

    // Brand filters
    elBrandFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-pill');
      if (!btn) return;
      activeBrand = btn.dataset.brand;
      renderAll();
    });

    // Theme Toggle (Light / Dark)
    if (elBtnToggleTheme) {
      elBtnToggleTheme.addEventListener('click', toggleTheme);
    }

    // Brand Manager
    elBtnOpenBrandModal.addEventListener('click', () => openBrandModal());
    elBtnCloseBrandModal.addEventListener('click', closeBrandModal);
    elBtnDoneBrandModal.addEventListener('click', closeBrandModal);
    elBrandModalBackdrop.addEventListener('click', (e) => {
      if (e.target === elBrandModalBackdrop) closeBrandModal();
    });
    elBrandColorSwatches.addEventListener('click', (e) => {
      const btn = e.target.closest('.color-swatch');
      if (!btn) return;
      selectedNewBrandColor = btn.dataset.color;
      renderBrandColorSwatches();
    });
    elBrandForm.addEventListener('submit', handleAddBrand);

    elBrandManageList.addEventListener('click', (e) => {
      const renameBtn = e.target.closest('[data-rename-brand]');
      if (renameBtn) {
        const oldName = renameBtn.dataset.renameBrand;
        const board = getActiveBoard();
        if (!board) return;
        const nextRaw = prompt(`Ubah nama kategori "${oldName}":`, oldName);
        if (nextRaw === null) return;
        const newName = nextRaw.trim().toUpperCase();
        if (!newName || newName === oldName) return;
        if (board.brands.some((b) => b.name === newName)) {
          showToast(`Kategori "${newName}" sudah ada di papan ini.`, 'error');
          return;
        }
        const targetBrand = board.brands.find((b) => b.name === oldName);
        if (targetBrand) targetBrand.name = newName;
        board.products.forEach((p) => {
          if (p.brand === oldName) p.brand = newName;
        });
        if (activeBrand === oldName) activeBrand = newName;
        persistBoard(board);
        renderBrandManageList();
        renderAll();
        showToast(`Kategori "${oldName}" diubah menjadi "${newName}".`, 'success');
        return;
      }

      const delBtn = e.target.closest('[data-delete-brand]');
      if (!delBtn || delBtn.disabled) return;
      const bName = delBtn.dataset.deleteBrand;
      const board = getActiveBoard();
      if (!board) return;
      if (board.brands.length <= 1) {
        showToast('Minimal harus ada 1 kategori di papan ini.', 'error');
        return;
      }
      if (!confirm(`Hapus kategori "${bName}" dari papan "${board.name}"?`)) return;
      board.brands = board.brands.filter((b) => b.name !== bName);
      persistBoard(board);
      renderBrandManageList();
      renderAll();
      showToast(`Kategori "${bName}" dihapus dari papan "${board.name}".`);
    });

    // Dashboard delegation
    elDashboardContent.addEventListener('click', (e) => {
      if (e.target.closest('#dashManageBrandBtn')) {
        openBrandModal();
        return;
      }
      const targetEl = e.target.closest('[data-open-product]');
      if (targetEl) openProductModal(targetEl.dataset.openProduct);
    });

    // Search & Status Filter
    elSearchInput.addEventListener('input', () => {
      searchQuery = elSearchInput.value;
      elSearchClear.hidden = searchQuery.length === 0;
      renderSummaryPills();
      if (activeView === 'dashboard') renderDashboard();
      else renderBoard();
    });

    elSearchClear.addEventListener('click', () => {
      searchQuery = '';
      elSearchInput.value = '';
      elSearchClear.hidden = true;
      renderSummaryPills();
      if (activeView === 'dashboard') renderDashboard();
      else renderBoard();
      elSearchInput.focus();
    });

    elStatusFilter.addEventListener('change', () => {
      activeStatus = elStatusFilter.value;
      renderSummaryPills();
      if (activeView === 'dashboard') renderDashboard();
      else renderBoard();
    });

    // Quick add inside column headers
    elBoard.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add-column]');
      if (addBtn) openProductModal(null, addBtn.dataset.addColumn);
    });

    elBtnNewProduct.addEventListener('click', () => openProductModal(null));

    // Backup Dropdown
    elBackupMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = elBackupDropdown.classList.toggle('open');
      elBackupMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', (e) => {
      if (!elBackupDropdown.contains(e.target)) {
        elBackupDropdown.classList.remove('open');
        elBackupMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    elBtnExportJson.addEventListener('click', () => {
      elBackupDropdown.classList.remove('open');
      exportJson();
    });
    elBtnExportCsv.addEventListener('click', () => {
      elBackupDropdown.classList.remove('open');
      exportCsv();
    });
    elBtnImportTrigger.addEventListener('click', () => {
      elBackupDropdown.classList.remove('open');
      elImportFileInput.click();
    });
    elImportFileInput.addEventListener('change', () => {
      if (elImportFileInput.files && elImportFileInput.files[0]) handleImportFile(elImportFileInput.files[0]);
    });
    elBtnResetData.addEventListener('click', () => {
      elBackupDropdown.classList.remove('open');
      handleResetInitialData();
    });

    // Product Modal Controls
    elBtnCloseModal.addEventListener('click', closeProductModal);
    elBtnCancelModal.addEventListener('click', closeProductModal);
    elModalBackdrop.addEventListener('click', (e) => {
      if (e.target === elModalBackdrop) closeProductModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!elTeamModalBackdrop.hidden) closeTeamModal();
        else if (!elBrandModalBackdrop.hidden) closeBrandModal();
        else if (!elColumnModalBackdrop.hidden) closeColumnModal();
        else if (!elBoardModalBackdrop.hidden) closeBoardModal();
        else if (!elModalBackdrop.hidden) closeProductModal();
        else if (elBackupDropdown.classList.contains('open')) {
          elBackupDropdown.classList.remove('open');
          elBackupMenuBtn.setAttribute('aria-expanded', 'false');
        }
      }
      if (
        e.key === '/' &&
        elModalBackdrop.hidden &&
        elBrandModalBackdrop.hidden &&
        elColumnModalBackdrop.hidden &&
        elBoardModalBackdrop.hidden &&
        elTeamModalBackdrop.hidden &&
        document.activeElement.tagName !== 'INPUT' &&
        document.activeElement.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        elSearchInput.focus();
      }
    });

    fColumn.addEventListener('change', () => {
      updateModalStageBadge(fColumn.value);
      if (fColumn.value === 'done') fStatus.value = 'done';
      else if (fColumn.value === 'cancel') fStatus.value = 'cancel';
      else if (fStatus.value === 'done' || fStatus.value === 'cancel') fStatus.value = 'on_track';
      renderModalStageNotes(fColumn.value);
    });

    fStatus.addEventListener('change', () => {
      const cols = getActiveColumns();
      if (fStatus.value === 'done' && cols.some((c) => c.id === 'done')) {
        fColumn.value = 'done';
        updateModalStageBadge('done');
        renderModalStageNotes('done');
      } else if (fStatus.value === 'cancel' && cols.some((c) => c.id === 'cancel')) {
        fColumn.value = 'cancel';
        updateModalStageBadge('cancel');
        renderModalStageNotes('cancel');
      }
    });

    elBtnAddStageNote.addEventListener('click', handleAddManualStageNote);

    elStageNotesList.addEventListener('input', (e) => {
      const ta = e.target.closest('[data-stage-note-id]');
      if (!ta) return;
      const found = modalNotesList.find((n) => n.id === ta.dataset.stageNoteId);
      if (found) found.text = ta.value;
    });

    elStageNotesList.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-delete-note-id]');
      if (!delBtn) return;
      const noteId = delBtn.dataset.deleteNoteId;
      modalNotesList = modalNotesList.filter((n) => n.id !== noteId);
      renderModalStageNotes(fColumn.value);
    });

    elProductForm.addEventListener('submit', handleFormSubmit);
    elBtnDeleteProduct.addEventListener('click', handleDeleteProduct);
    elBtnDuplicateProduct.addEventListener('click', handleDuplicateProduct);
  }

  // ================= THEME (LIGHT / DARK) =================
  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    if (elBtnToggleTheme) {
      const moon = elBtnToggleTheme.querySelector('.icon-moon');
      const sun = elBtnToggleTheme.querySelector('.icon-sun');
      if (moon) moon.hidden = isDark;
      if (sun) sun.hidden = !isDark;
      elBtnToggleTheme.title = isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap';
    }
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        applyTheme(saved);
        return;
      }
    } catch (_) {}
    applyTheme('light');
  }

  function toggleTheme() {
    const next = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (_) {}
  }

  // ================= INIT =================
  function init() {
    initTheme();
    bindEvents();
    if (hasValidFirebaseConfig()) {
      initFirebaseMode();
    } else {
      isCloudMode = false;
      workspace = loadLocalWorkspace();
      saveLocalCache();
      showMainApp();
      updateSaveStatus('Mode Lokal');
    }
  }

  init();
})();
