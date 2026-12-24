/** 面板是独立文档，宿主通过外观通道下发主题样式表及覆盖变量。 */
const CACHE_KEY = "cc.fee.pi-terminal.appearance.v1";
let themeStyle: HTMLStyleElement | undefined;
const ownedTokens = new Set<string>();

export type BaseTheme = "light" | "dark";

export interface Appearance {
  /** 宿主给的原始偏好（可能是 `system` 或 `plugin:<id>`）。 */
  theme?: string;
  base?: string;
  tokens?: Record<string, string>;
  pluginTheme?: { css: string } | null;
  pluginThemeCss?: string;
  /**
   * 应用当前语言（BCP-47）。宿主把它和外观放在同一个载荷里下发，
   * 所以插件不需要为语言另开一条通道。
   */
  locale?: string;
}

/** 解析宿主给出的 base；`system`/未知值一律按系统配色偏好决定。 */
export function resolveBase(appearance: Appearance | null | undefined): BaseTheme {
  const base = appearance?.base;
  if (base === "light" || base === "dark") return base;
  const theme = appearance?.theme;
  if (theme === "light" || theme === "dark") return theme;
  return prefersLight() ? "light" : "dark";
}

function prefersLight(): boolean {
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches;
  } catch {
    return false;
  }
}

/** 首屏不等异步桥接；只回放上次实际生效的配色。 */
export function restoreAppearance(): void {
  let cached: Appearance | null = null;
  try {
    cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
  } catch {
    // 沙箱可能禁用存储，仍可使用实时外观。
  }
  paint(resolveBase(cached), cached);
}

export function applyBase(base: BaseTheme, appearance?: Appearance | null): void {
  paint(base, appearance);
  if (!appearance) return;
  try {
    const { theme, tokens } = appearance;
    const pluginThemeCss = appearance.pluginTheme?.css ?? appearance.pluginThemeCss;
    localStorage.setItem(CACHE_KEY, JSON.stringify({ base, theme, tokens, pluginThemeCss }));
  } catch {
    // 缓存失败不影响本次渲染。
  }
}

function paint(base: BaseTheme, appearance?: Appearance | null): void {
  const root = document.documentElement;
  root.dataset.base = base;
  root.dataset.theme = base;
  root.dataset.themePreference = appearance?.theme ?? appearance?.base ?? "system";
  root.style.colorScheme = base;

  const css = appearance?.pluginTheme?.css ?? appearance?.pluginThemeCss;
  if (css) {
    themeStyle ??= document.head.appendChild(document.createElement("style"));
    themeStyle.textContent = css;
  } else {
    themeStyle?.remove();
    themeStyle = undefined;
  }
  for (const name of ownedTokens) root.style.removeProperty(name);
  ownedTokens.clear();
  for (const [name, value] of Object.entries(appearance?.tokens ?? {})) {
    if (!name.startsWith("--") || typeof value !== "string") continue;
    root.style.setProperty(name, value);
    ownedTokens.add(name);
  }
}

/** 当前生效的 base（读 DOM，保证与样式表看到的是同一个值）。 */
export function currentBase(): BaseTheme {
  return document.documentElement.dataset.base === "light" ? "light" : "dark";
}

interface Palette {
  /** xterm 的 ITheme 允许额外键；保留索引签名让它可直接赋值。 */
  [key: string]: string | undefined;
  background: string;
  foreground: string;
  cursor: string;
  cursorAccent: string;
  selectionBackground: string;
  selectionForeground?: string;
  black: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  white: string;
  brightBlack: string;
  brightRed: string;
  brightGreen: string;
  brightYellow: string;
  brightBlue: string;
  brightMagenta: string;
  brightCyan: string;
  brightWhite: string;
}

/**
 * xterm 调色板。
 *
 * 与 CSS 里的 `--term-*` 是同一套色：深色版按宿主暗色面板调，浅色版单独
 * 选过（直接把深色版反相会让黄/青在浅底上不可读）。ANSI 16 色用常见的
 * Solarized/One 折中值，红绿对比在两种底色下都够。
 */
const DARK: Palette = {
  background: "#181818",
  foreground: "#e6e6e6",
  cursor: "#ffffff",
  cursorAccent: "#181818",
  selectionBackground: "rgba(255,255,255,0.20)",
  black: "#3b3b3b",
  red: "#ff6764",
  green: "#8fd694",
  yellow: "#e5c07b",
  blue: "#61afef",
  magenta: "#c678dd",
  cyan: "#56b6c2",
  white: "#dcdfe4",
  brightBlack: "#7a8290",
  brightRed: "#ff8f8a",
  brightGreen: "#a8e6a3",
  brightYellow: "#f0d197",
  brightBlue: "#7fc4ff",
  brightMagenta: "#d99bea",
  brightCyan: "#7fd0d9",
  brightWhite: "#ffffff",
};

const LIGHT: Palette = {
  background: "#fafafa",
  foreground: "#1a1c1f",
  cursor: "#1a1c1f",
  cursorAccent: "#fafafa",
  selectionBackground: "rgba(26,28,31,0.16)",
  black: "#1a1c1f",
  red: "#c1272d",
  green: "#2f7d32",
  yellow: "#8a6d1f",
  blue: "#1f5fa8",
  magenta: "#8b3f9e",
  cyan: "#0f6f77",
  white: "#5d5d5d",
  brightBlack: "#767676",
  brightRed: "#e02e2a",
  brightGreen: "#3f9a44",
  brightYellow: "#a8842a",
  brightBlue: "#2f77c9",
  brightMagenta: "#a552b9",
  brightCyan: "#16828b",
  brightWhite: "#1a1c1f",
};

export function paletteFor(base: BaseTheme): Palette {
  return base === "light" ? { ...LIGHT } : { ...DARK };
}

/** CSS 可能是嵌套变量、color-mix 或广色域颜色；转成 xterm 能读的 sRGB。 */
export function currentTheme(base = currentBase()): Palette {
  const palette = paletteFor(base);
  const style = getComputedStyle(document.documentElement);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return palette;
  const color = (name: string, fallback: string): string => {
    const value = style.getPropertyValue(name).trim();
    if (!value) return fallback;
    if (/^#[\da-f]{6}$/i.test(value)) return value;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = fallback;
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const pixel = ctx.getImageData(0, 0, 1, 1).data;
    return "#" + Array.from(pixel.subarray(0, pixel[3] === 255 ? 3 : 4), c => c.toString(16).padStart(2, "0")).join("");
  };
  const background = color("--term-inset", palette.background);
  return {
    ...palette,
    background,
    foreground: color("--term-fg", palette.foreground),
    cursor: color("--term-accent", palette.cursor),
    cursorAccent: color("--term-on-accent", background),
    selectionBackground: color("--term-selection", palette.selectionBackground),
  };
}
