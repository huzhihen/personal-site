type DockSide = 'left' | 'right' | 'top' | 'bottom';

interface PetPrefs {
  character?: string;
  projection?: boolean;
  layout?: string;
  dock?: DockSide | null;
  dockAxis?: number;
  x?: number;
  y?: number;
}

interface DragState {
  pointerId: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  moved: boolean;
  fromFab: boolean;
}

interface FabDragState {
  pointerId: number;
  startX: number;
  startY: number;
}

const STORAGE_KEY = 'shiguang-pet';
const FAB_SIZE = 54;
// 贴边收起时小熊圆钮露在视口内的宽度（其余藏到屏幕外）。
const FAB_VISIBLE = 42;
const DOCK_THRESHOLD = 28;
const EDGE_PADDING = 8;
const DRAG_START_DISTANCE = 5;
const FAB_DRAG_DISTANCE = 6;

const widget = document.getElementById('pet-widget');
const canvas = document.getElementById('bear-scene') as HTMLCanvasElement | null;
const characters = document.getElementById('characters');
const projectionControl = document.getElementById('pet-key-projection') as HTMLInputElement | null;
const layoutControl = document.getElementById('pet-keyboard-layout') as HTMLSelectElement | null;
const fab = widget?.querySelector<HTMLButtonElement>('.pet-fab') ?? null;
const menu = widget?.querySelector<HTMLDivElement>('#pet-menu') ?? null;
const menuInteractionGroup = menu?.querySelector<HTMLElement>('[data-menu-interactions]') ?? null;

const ready = Boolean(widget && canvas && characters && projectionControl && layoutControl && fab && menu);

let prefs: PetPrefs = loadPrefs();
let drag: DragState | null = null;
let fabDrag: FabDragState | null = null;
let landingTimer: number | undefined;
let suppressFabClickUntil = 0;
let menuOpen = false;
let menuOpener: HTMLElement | null = null;

function emitWidgetEvent(name: string, detail?: unknown): void {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

function playLanding(): void {
  if (!widget) return;
  window.clearTimeout(landingTimer);
  widget.classList.remove('is-landing');
  void widget.offsetWidth;
  widget.classList.add('is-landing');
  landingTimer = window.setTimeout(() => {
    widget?.classList.remove('is-landing');
    landingTimer = undefined;
  }, 380);
}

function loadPrefs(): PetPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object') return {};
    const stored = { ...(parsed as PetPrefs) };
    // 旧版挂件用 collapsed 表示收起到右下角按钮，现在统一用 dock 表示贴边收起。
    delete (stored as { collapsed?: boolean }).collapsed;
    return stored;
  } catch {
    return {};
  }
}

function savePrefs(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* storage unavailable */
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function viewport(): { w: number; h: number } {
  return { w: window.innerWidth, h: window.innerHeight };
}

function setPosition(left: number, top: number): void {
  if (!widget) return;
  widget.style.left = `${Math.round(left)}px`;
  widget.style.top = `${Math.round(top)}px`;
  widget.style.right = 'auto';
  widget.style.bottom = 'auto';
}

function currentDockSide(): DockSide {
  const side = widget?.dataset.dock;
  return side === 'left' || side === 'right' || side === 'top' || side === 'bottom' ? side : 'right';
}

function isDockSide(value: unknown): value is DockSide {
  return value === 'left' || value === 'right' || value === 'top' || value === 'bottom';
}

function clearDockVisual(): void {
  if (!widget) return;
  widget.classList.remove('is-collapsed', 'is-docked', 'is-dragging');
  delete widget.dataset.dock;
}

function defaultAxis(side: DockSide): number {
  const { w, h } = viewport();
  return side === 'left' || side === 'right' ? h / 2 : w / 2;
}

function restoreControls(): void {
  if (!characters || !projectionControl || !layoutControl) return;
  if (typeof prefs.character === 'string') {
    for (const radio of characters.querySelectorAll<HTMLInputElement>('input[name="character"]')) {
      if (radio.value === prefs.character) radio.checked = true;
    }
  }
  if (typeof prefs.projection === 'boolean') projectionControl.checked = prefs.projection;
  if (typeof prefs.layout === 'string') {
    for (const option of layoutControl.options) {
      if (option.value === prefs.layout) layoutControl.value = prefs.layout;
    }
  }
}

function dockTo(side: DockSide, centerAlong: number, persist = true): void {
  if (!widget) return;
  widget.classList.add('is-collapsed', 'is-docked');
  widget.classList.remove('is-dragging');
  widget.dataset.dock = side;
  const { w: vw, h: vh } = viewport();
  let left = 0;
  let top = 0;
  let axis = centerAlong;
  if (side === 'left' || side === 'right') {
    const fabTop = clamp(centerAlong - FAB_SIZE / 2, EDGE_PADDING, Math.max(EDGE_PADDING, vh - FAB_SIZE - EDGE_PADDING));
    top = fabTop;
    left = side === 'left' ? FAB_VISIBLE - FAB_SIZE : vw - FAB_VISIBLE;
    axis = fabTop + FAB_SIZE / 2;
  } else {
    const fabLeft = clamp(centerAlong - FAB_SIZE / 2, EDGE_PADDING, Math.max(EDGE_PADDING, vw - FAB_SIZE - EDGE_PADDING));
    left = fabLeft;
    top = side === 'top' ? FAB_VISIBLE - FAB_SIZE : vh - FAB_VISIBLE;
    axis = fabLeft + FAB_SIZE / 2;
  }
  setPosition(left, top);
  prefs.dock = side;
  prefs.dockAxis = Math.round(axis);
  if (persist) savePrefs();
  renderMenu();
}

function expandFromDock(): void {
  if (!widget) return;
  const side = currentDockSide();
  const axis = typeof prefs.dockAxis === 'number' ? prefs.dockAxis : defaultAxis(side);
  clearDockVisual();
  const rect = widget.getBoundingClientRect();
  const { w: vw, h: vh } = viewport();
  const width = rect.width;
  const height = rect.height;
  const margin = 12;
  let left = 0;
  let top = 0;
  if (side === 'left') {
    left = margin;
    top = axis - height / 2;
  } else if (side === 'right') {
    left = vw - width - margin;
    top = axis - height / 2;
  } else if (side === 'top') {
    top = margin;
    left = axis - width / 2;
  } else {
    top = vh - height - margin;
    left = axis - width / 2;
  }
  left = clamp(left, 0, Math.max(0, vw - width));
  top = clamp(top, 0, Math.max(0, vh - height));
  setPosition(left, top);
  prefs.dock = null;
  delete prefs.dockAxis;
  prefs.x = Math.round(left);
  prefs.y = Math.round(top);
  savePrefs();
  renderMenu();
  canvas?.focus({ preventScroll: true });
  emitWidgetEvent('pet-widget-expand');
}

function dockToNearestEdge(): void {
  if (!widget) return;
  const rect = widget.getBoundingClientRect();
  const { w: vw, h: vh } = viewport();
  const distances: Array<[DockSide, number]> = [
    ['left', rect.left],
    ['right', vw - rect.right],
    ['top', rect.top],
    ['bottom', vh - rect.bottom],
  ];
  distances.sort((a, b) => a[1] - b[1]);
  const side = distances[0][0];
  const centerAlong = side === 'left' || side === 'right'
    ? rect.top + rect.height / 2
    : rect.left + rect.width / 2;
  dockTo(side, centerAlong);
}

function detachWindowDragListeners(): void {
  window.removeEventListener('pointermove', onWindowPointerMove);
  window.removeEventListener('pointerup', onWindowPointerUp);
  window.removeEventListener('pointercancel', onWindowPointerCancel);
}

function finishDrag(cancelled = false): void {
  if (!drag || !widget || !canvas) return;
  const state = drag;
  drag = null;
  widget.classList.remove('is-dragging');
  widget.style.removeProperty('--pet-tilt');
  try {
    if (canvas.hasPointerCapture(state.pointerId)) canvas.releasePointerCapture(state.pointerId);
  } catch {
    /* pointer capture may already be released */
  }
  detachWindowDragListeners();
  const rect = widget.getBoundingClientRect();
  const { w: vw, h: vh } = viewport();
  let docked = false;
  if (!cancelled && state.moved && !state.fromFab) {
    const distances: Array<[DockSide, number]> = [
      ['left', rect.left],
      ['right', vw - rect.right],
      ['top', rect.top],
      ['bottom', vh - rect.bottom],
    ];
    distances.sort((a, b) => a[1] - b[1]);
    const [side, distance] = distances[0];
    if (distance <= DOCK_THRESHOLD) {
      const centerAlong = side === 'left' || side === 'right'
        ? rect.top + rect.height / 2
        : rect.left + rect.width / 2;
      dockTo(side, centerAlong);
      docked = true;
    }
  }
  if (!docked) {
    prefs.dock = null;
    delete prefs.dockAxis;
    prefs.x = Math.round(rect.left);
    prefs.y = Math.round(rect.top);
    savePrefs();
  }
  if (!cancelled) {
    if (!state.moved && !state.fromFab) {
      emitWidgetEvent('pet-widget-tap');
    } else if (state.moved) {
      if (!docked) playLanding();
      emitWidgetEvent('pet-widget-dragend', { docked });
    }
  }
}

function startDragFromFab(event: PointerEvent): void {
  if (!widget || !canvas) return;
  closeMenu();
  clearDockVisual();
  prefs.dock = null;
  delete prefs.dockAxis;
  const rect = widget.getBoundingClientRect();
  const { w: vw, h: vh } = viewport();
  const width = rect.width;
  const height = rect.height;
  const left = clamp(event.clientX - width / 2, 0, Math.max(0, vw - width));
  const top = clamp(event.clientY - height / 2, 0, Math.max(0, vh - height));
  setPosition(left, top);
  prefs.x = Math.round(left);
  prefs.y = Math.round(top);
  savePrefs();
  renderMenu();
  drag = {
    pointerId: event.pointerId,
    offsetX: event.clientX - left,
    offsetY: event.clientY - top,
    width,
    height,
    startX: event.clientX,
    startY: event.clientY,
    lastX: event.clientX,
    lastY: event.clientY,
    moved: true,
    fromFab: true,
  };
  widget.classList.add('is-dragging');
  emitWidgetEvent('pet-widget-dragstart');
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {
    /* pointer capture is best-effort */
  }
}

function onWindowPointerMove(event: PointerEvent): void {
  if (drag && event.pointerId === drag.pointerId) {
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_START_DISTANCE) return;
      drag.moved = true;
      widget?.classList.add('is-dragging');
      emitWidgetEvent('pet-widget-dragstart');
    }
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    if (widget && (dx !== 0 || dy !== 0)) {
      const tilt = clamp(-dx * 1.3 - dy * 0.5, -9, 9);
      widget.style.setProperty('--pet-tilt', `${tilt.toFixed(1)}deg`);
    }
    const { w: vw, h: vh } = viewport();
    const left = clamp(event.clientX - drag.offsetX, 0, Math.max(0, vw - drag.width));
    const top = clamp(event.clientY - drag.offsetY, 0, Math.max(0, vh - drag.height));
    setPosition(left, top);
    return;
  }
  if (fabDrag && event.pointerId === fabDrag.pointerId) {
    if (Math.hypot(event.clientX - fabDrag.startX, event.clientY - fabDrag.startY) < FAB_DRAG_DISTANCE) return;
    fabDrag = null;
    try {
      if (fab?.hasPointerCapture(event.pointerId)) fab.releasePointerCapture(event.pointerId);
    } catch {
      /* pointer capture may already be released */
    }
    startDragFromFab(event);
  }
}

function onWindowPointerUp(event: PointerEvent): void {
  if (drag && event.pointerId === drag.pointerId) {
    finishDrag();
    return;
  }
  if (fabDrag && event.pointerId === fabDrag.pointerId) {
    fabDrag = null;
    suppressFabClickUntil = performance.now() + 400;
    try {
      if (fab?.hasPointerCapture(event.pointerId)) fab.releasePointerCapture(event.pointerId);
    } catch {
      /* pointer capture may already be released */
    }
    detachWindowDragListeners();
    expandFromDock();
  }
}

function onWindowPointerCancel(event: PointerEvent): void {
  if (drag && event.pointerId === drag.pointerId) {
    finishDrag(true);
    return;
  }
  if (fabDrag && event.pointerId === fabDrag.pointerId) {
    fabDrag = null;
    suppressFabClickUntil = performance.now() + 400;
    detachWindowDragListeners();
  }
}

// 画布上按住身体或键盘拖动时由 main.ts 调用。
export function beginPetDrag(event?: PointerEvent): void {
  if (!ready || !widget || !canvas) return;
  if (!event || event.button !== 0) return;
  if (widget.classList.contains('is-collapsed')) return;
  closeMenu();
  const rect = widget.getBoundingClientRect();
  setPosition(rect.left, rect.top);
  drag = {
    pointerId: event.pointerId,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
    width: rect.width,
    height: rect.height,
    startX: event.clientX,
    startY: event.clientY,
    lastX: event.clientX,
    lastY: event.clientY,
    moved: false,
    fromFab: false,
  };
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {
    /* pointer capture is best-effort */
  }
  window.addEventListener('pointermove', onWindowPointerMove);
  window.addEventListener('pointerup', onWindowPointerUp);
  window.addEventListener('pointercancel', onWindowPointerCancel);
}

function menuItems(): HTMLButtonElement[] {
  if (!menu) return [];
  return [...menu.querySelectorAll<HTMLButtonElement>('button')].filter(
    (button) => button.offsetParent !== null && !button.disabled,
  );
}

function renderMenu(): void {
  if (!menu || !characters || !projectionControl || !layoutControl) return;
  const character = characters.querySelector<HTMLInputElement>('input[name="character"]:checked')?.value === '布布'
    ? '布布'
    : '一二';
  if (fab) {
    fab.dataset.character = character;
    fab.setAttribute('aria-label', `展开${character}桌宠`);
  }
  for (const button of menu.querySelectorAll<HTMLButtonElement>('button[data-action="character"]')) {
    button.setAttribute('aria-checked', String(button.dataset.value === character));
  }
  menu.querySelector<HTMLButtonElement>('button[data-action="projection"]')
    ?.setAttribute('aria-checked', String(projectionControl.checked));
  for (const button of menu.querySelectorAll<HTMLButtonElement>('button[data-action="layout"]')) {
    button.setAttribute('aria-checked', String(button.dataset.value === layoutControl.value));
  }
  const exclusiveButton = menu.querySelector<HTMLButtonElement>('button[data-exclusive-interact]');
  if (exclusiveButton) {
    exclusiveButton.textContent = character === '一二' ? '补妆' : '抠鼻屎';
    exclusiveButton.dataset.value = character === '一二' ? 'makeup' : 'nosePick';
  }
  const missButton = menu.querySelector<HTMLButtonElement>('button[data-miss-interact]');
  if (missButton) {
    missButton.textContent = character === '一二' ? '想念布布' : '想一二';
  }
  const collapsed = widget?.classList.contains('is-collapsed') ?? false;
  if (menuInteractionGroup) menuInteractionGroup.hidden = collapsed;
  const dockButton = menu.querySelector<HTMLButtonElement>('button[data-action="dock"]');
  if (dockButton) dockButton.textContent = collapsed ? '展开桌宠' : '收起到边缘';
}

function openMenu(x: number, y: number, opener?: HTMLElement | null): void {
  if (!menu) return;
  menuOpener = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : canvas);
  renderMenu();
  menu.hidden = false;
  menu.style.left = '0px';
  menu.style.top = '0px';
  const rect = menu.getBoundingClientRect();
  const { w: vw, h: vh } = viewport();
  const left = clamp(x, EDGE_PADDING, Math.max(EDGE_PADDING, vw - rect.width - EDGE_PADDING));
  const top = clamp(y, EDGE_PADDING, Math.max(EDGE_PADDING, vh - rect.height - EDGE_PADDING));
  menu.style.left = `${Math.round(left)}px`;
  menu.style.top = `${Math.round(top)}px`;
  menuOpen = true;
  menuItems()[0]?.focus({ preventScroll: true });
}

function closeMenu(restoreFocus = false): void {
  if (!menu || !menuOpen) return;
  menuOpen = false;
  menu.hidden = true;
  if (restoreFocus) {
    const fallback = widget?.classList.contains('is-collapsed') ? fab : canvas;
    const target = menuOpener && menuOpener !== menu && menuOpener.offsetParent !== null ? menuOpener : fallback;
    target?.focus({ preventScroll: true });
  }
  menuOpener = null;
}

function setCharacter(value: string): void {
  if (!characters) return;
  for (const radio of characters.querySelectorAll<HTMLInputElement>('input[name="character"]')) {
    if (radio.value !== value) continue;
    if (!radio.checked) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return;
  }
}

function toggleProjection(): void {
  if (!projectionControl) return;
  projectionControl.checked = !projectionControl.checked;
  projectionControl.dispatchEvent(new Event('change', { bubbles: true }));
}

function setLayout(value: string): void {
  if (!layoutControl) return;
  for (const option of layoutControl.options) {
    if (option.value !== value) continue;
    layoutControl.value = value;
    layoutControl.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }
}

function onResize(): void {
  if (!widget) return;
  const { w: vw, h: vh } = viewport();
  if (widget.classList.contains('is-collapsed')) {
    if (isDockSide(prefs.dock)) {
      const axis = typeof prefs.dockAxis === 'number' ? prefs.dockAxis : defaultAxis(prefs.dock);
      dockTo(prefs.dock, axis, false);
    }
    return;
  }
  const rect = widget.getBoundingClientRect();
  setPosition(
    clamp(rect.left, 0, Math.max(0, vw - rect.width)),
    clamp(rect.top, 0, Math.max(0, vh - rect.height)),
  );
}

function initWidget(): void {
  if (!ready || !widget || !canvas || !characters || !projectionControl || !layoutControl || !fab || !menu) return;
  restoreControls();
  canvas.tabIndex = -1;
  canvas.setAttribute('aria-haspopup', 'menu');
  canvas.setAttribute('aria-controls', 'pet-menu');

  if (isDockSide(prefs.dock)) {
    const axis = typeof prefs.dockAxis === 'number' ? prefs.dockAxis : defaultAxis(prefs.dock);
    dockTo(prefs.dock, axis, false);
  } else {
    const rect = widget.getBoundingClientRect();
    const { w: vw, h: vh } = viewport();
    const x = typeof prefs.x === 'number' ? prefs.x : rect.left;
    const y = typeof prefs.y === 'number' ? prefs.y : rect.top;
    setPosition(
      clamp(x, 0, Math.max(0, vw - rect.width)),
      clamp(y, 0, Math.max(0, vh - rect.height)),
    );
  }
  renderMenu();

  widget.addEventListener('change', (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.name === 'character') {
      prefs.character = target.value;
    } else if (target === projectionControl) {
      prefs.projection = projectionControl.checked;
    } else if (target === layoutControl) {
      prefs.layout = layoutControl.value;
    } else {
      return;
    }
    savePrefs();
    renderMenu();
  });

  fab.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    fabDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY };
    try {
      fab.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerCancel);
  });
  fab.addEventListener('click', (event) => {
    if (performance.now() < suppressFabClickUntil) return;
    // 指针操作在 pointerup 里展开；这里只响应键盘或辅助技术触发的 click。
    if (event.detail !== 0) return;
    expandFromDock();
  });

  widget.addEventListener('contextmenu', (event) => {
    if (event.target instanceof Node && menu.contains(event.target)) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    const opener = event.target instanceof Node && fab.contains(event.target) ? fab : canvas;
    const rect = opener.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    openMenu(x, y, opener);
  });

  menu.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>('button[data-action]')
      : null;
    if (!button) return;
    const action = button.dataset.action;
    const viaKeyboard = event.detail === 0;
    if (action === 'character') {
      setCharacter(button.dataset.value ?? '一二');
    } else if (action === 'projection') {
      toggleProjection();
    } else if (action === 'layout') {
      setLayout(button.dataset.value ?? '87');
    } else if (action === 'interact') {
      window.dispatchEvent(new CustomEvent('pet-widget-interact', { detail: button.dataset.value }));
    } else if (action === 'dock') {
      if (widget.classList.contains('is-collapsed')) expandFromDock();
      else dockToNearestEdge();
    }
    closeMenu(viaKeyboard);
  });

  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }
    if (event.key === 'Tab') {
      closeMenu(false);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return;
    const items = menuItems();
    if (!items.length) return;
    event.preventDefault();
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = index;
    if (event.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % items.length;
    else if (event.key === 'ArrowUp') next = index < 0 ? items.length - 1 : (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else next = items.length - 1;
    items[next].focus({ preventScroll: true });
  });

  window.addEventListener('pointerdown', (event) => {
    if (!menuOpen || !menu) return;
    if (event.target instanceof Node && menu.contains(event.target)) return;
    closeMenu(false);
  }, true);
  window.addEventListener('wheel', (event) => {
    if (!menuOpen || !menu) return;
    if (event.target instanceof Node && menu.contains(event.target)) return;
    closeMenu(false);
  }, { passive: true });
  window.addEventListener('blur', () => closeMenu(false));
  window.addEventListener('resize', onResize);
}

initWidget();
