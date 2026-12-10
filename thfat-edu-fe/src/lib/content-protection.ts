export const DEVTOOLS_SIZE_THRESHOLD = 160;

type KeyInfo = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
};

type WindowSize = {
  outerWidth: number;
  innerWidth: number;
  outerHeight: number;
  innerHeight: number;
};

const BLOCKED_CTRL_KEYS = new Set(["c", "x", "a", "u", "s", "p"]);
const BLOCKED_CTRL_SHIFT_KEYS = new Set(["i", "j", "c"]);

export function isBlockedShortcut({ key, ctrlKey, metaKey, shiftKey }: KeyInfo): boolean {
  const lower = key.toLowerCase();

  if (key === "F12") return true;

  if (!ctrlKey && !metaKey) return false;

  if (shiftKey) return BLOCKED_CTRL_SHIFT_KEYS.has(lower);

  return BLOCKED_CTRL_KEYS.has(lower);
}

export function isDevToolsOpen(size: WindowSize): boolean {
  const widthGap = size.outerWidth - size.innerWidth;
  const heightGap = size.outerHeight - size.innerHeight;

  return widthGap > DEVTOOLS_SIZE_THRESHOLD || heightGap > DEVTOOLS_SIZE_THRESHOLD;
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  return target.isContentEditable || target.closest("input, textarea") !== null;
}
