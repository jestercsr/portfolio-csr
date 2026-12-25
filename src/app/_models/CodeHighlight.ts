export interface Token {
  text: string;
  cls: string;
}

export type Lang = 'js' | 'css' | 'html' | 'json' | 'plain';

const JS_CONTROL = new Set([
  'if', 'else', 'for', 'while', 'do', 'return', 'import', 'export', 'from', 'await', 'async', 'try', 'catch',
  'finally', 'throw', 'switch', 'case', 'break', 'continue', 'default', 'new', 'yield'
]);

const JS_KEYWORD = new Set([
  'const', 'let', 'var', 'function', 'class', 'interface', 'type', 'enum', 'extends', 'implements', 'public',
  'private', 'protected', 'readonly', 'static', 'get', 'set', 'typeof', 'instanceof', 'in', 'of', 'void', 'this',
  'super', 'as', 'is', 'keyof', 'declare', 'namespace', 'abstract', 'true', 'false', 'null', 'undefined', 'delete',
  'constructor', 'satisfies'
]);

const CSS_GROUP_AT = new Set(['media', 'supports', 'layer', 'container', 'keyframes', 'document']);

const LANGUAGE_LABELS: Record<string, string> = {
  ts: 'TypeScript', tsx: 'TypeScript React', js: 'JavaScript', jsx: 'JavaScript React', mjs: 'JavaScript',
  cjs: 'JavaScript', css: 'CSS', scss: 'SCSS', html: 'HTML', json: 'JSON', md: 'Markdown'
};

function extensionOf(nameOrLang: string): string {
  const lower = nameOrLang.toLowerCase();
  const dot = lower.lastIndexOf('.');
  return dot >= 0 ? lower.slice(dot + 1) : lower;
}

export function languageOf(nameOrLang: string): Lang {
  switch (extensionOf(nameOrLang)) {
    case 'ts': case 'tsx': case 'js': case 'jsx': case 'mjs': case 'cjs': return 'js';
    case 'css': case 'scss': return 'css';
    case 'html': return 'html';
    case 'json': return 'json';
    default: return 'plain';
  }
}

export function languageLabel(nameOrLang: string): string {
  return LANGUAGE_LABELS[extensionOf(nameOrLang)] ?? 'Texte brut';
}

function push(out: Token[], text: string, cls: string): void {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.cls === cls) {
    last.text += text;
  } else {
    out.push({ text, cls });
  }
}

function tokenizeJs(code: string): Token[] {
  const out: Token[] = [];
  const re = /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|`(?:\\[\s\S]|[^`\\])*(?:`|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|@[A-Za-z_]\w*|0[xX][\da-fA-F]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?|[A-Za-z_$][\w$]*|[\s\S]/g;
  let m: RegExpExecArray | null;

  while ((m = re.exec(code)) !== null) {
    const t = m[0];
    const c = t[0];
    let cls = '';

    if (t.startsWith('//') || t.startsWith('/*')) cls = 't-com';
    else if (c === '`' || c === '"' || c === "'") cls = 't-str';
    else if (c === '@' && t.length > 1) cls = 't-fn';
    else if (/^\d/.test(c)) cls = 't-num';
    else if (/[A-Za-z_$]/.test(c)) {
      const afterDot = code[m.index - 1] === '.';
      const isCall = code[re.lastIndex] === '(';
      if (!afterDot && JS_CONTROL.has(t)) cls = 't-ctl';
      else if (!afterDot && JS_KEYWORD.has(t)) cls = 't-kw';
      else if (isCall) cls = 't-fn';
      else if (/^[A-Z][A-Z0-9_]+$/.test(t)) cls = 't-const';
      else if (/^[A-Z]/.test(t)) cls = 't-type';
      else cls = 't-var';
    }
    push(out, t, cls);
  }
  return out;
}

function tokenizeCss(code: string): Token[] {
  const out: Token[] = [];
  const re = /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|#[0-9a-fA-F]{3,8}\b|@[\w-]+|-?\d*\.?\d+(?:px|r?em|%|vh|vw|vmin|vmax|ch|ms|s|deg|fr)?|-{0,2}[A-Za-z_][\w-]*|[\s\S]/g;
  const stack: ('group' | 'rule')[] = [];
  let lastAt: string | null = null;
  let inAt = false;
  let expectProp = true;
  let m: RegExpExecArray | null;

  while ((m = re.exec(code)) !== null) {
    const t = m[0];
    const c = t[0];
    const inRule = stack[stack.length - 1] === 'rule';
    let cls = '';

    if (t.startsWith('/*')) cls = 't-com';
    else if (c === '"' || c === "'") cls = 't-str';
    else if (c === '@' && t.length > 1) {
      cls = 't-ctl';
      lastAt = t.slice(1);
      inAt = true;
    } else if (c === '{') {
      stack.push(lastAt && CSS_GROUP_AT.has(lastAt) ? 'group' : 'rule');
      lastAt = null;
      inAt = false;
      expectProp = true;
    } else if (c === '}') {
      stack.pop();
      expectProp = true;
    } else if (c === ';') {
      inAt = false;
      expectProp = true;
    } else if (c === ':' && inRule) {
      expectProp = false;
    } else if (inAt) {
      if (/^[A-Za-z-]/.test(t)) cls = 't-var';
      else if (/^[\d.]/.test(t)) cls = 't-num';
    } else if (!inRule) {
      if (!/^\s|^,/.test(t)) cls = 't-sel';
    } else if (/^[A-Za-z-]/.test(t)) {
      if (expectProp) {
        cls = 't-var';
        expectProp = false;
      } else if (code[re.lastIndex] === '(') cls = 't-fn';
      else cls = 't-str';
    } else if (c === '#' || /^-?[\d.]/.test(t)) cls = 't-num';

    push(out, t, cls);
  }
  return out;
}

function tokenizeHtml(code: string): Token[] {
  const out: Token[] = [];
  const n = code.length;
  const tagRe = /<\/?[A-Za-z][\w:.-]*/y;
  const spaceRe = /\s+/y;
  const endRe = /\/?>/y;
  const strRe = /"[^"]*"?|'[^']*'?/y;
  const attrRe = /[^\s=<>"'\/]+/y;
  let inTag = false;
  let i = 0;

  const sticky = (re: RegExp): string | null => {
    re.lastIndex = i;
    const m = re.exec(code);
    return m ? m[0] : null;
  };

  while (i < n) {
    if (!inTag) {
      if (code.startsWith('<!--', i)) {
        const end = code.indexOf('-->', i + 4);
        const stop = end < 0 ? n : end + 3;
        push(out, code.slice(i, stop), 't-com');
        i = stop;
        continue;
      }
      if (code[i] === '<') {
        const tag = sticky(tagRe);
        if (tag) {
          push(out, tag, 't-tag');
          i += tag.length;
          inTag = true;
          continue;
        }
        push(out, '<', '');
        i++;
        continue;
      }
      const next = code.indexOf('<', i);
      const stop = next < 0 ? n : next;
      push(out, code.slice(i, stop), '');
      i = stop;
      continue;
    }

    const found =
      sticky(spaceRe) !== null ? ['', sticky(spaceRe)!] :
      sticky(endRe) !== null ? ['end', sticky(endRe)!] :
      sticky(strRe) !== null ? ['t-str', sticky(strRe)!] :
      code[i] === '=' ? ['', '='] :
      sticky(attrRe) !== null ? ['t-attr', sticky(attrRe)!] :
      ['', code[i]];

    push(out, found[1], found[0] === 'end' ? 't-tag' : found[0]);
    if (found[0] === 'end') inTag = false;
    i += found[1].length;
  }
  return out;
}

function tokenizeJson(code: string): Token[] {
  const out: Token[] = [];
  const re = /"(?:\\.|[^"\\\n])*"?|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\b(?:true|false|null)\b|[\s\S]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code)) !== null) {
    const t = m[0];
    let cls = '';
    if (t[0] === '"') {
      const isKey = /^\s*:/.test(code.slice(re.lastIndex, re.lastIndex + 20));
      cls = isKey ? 't-attr' : 't-str';
    } else if (/^-?\d/.test(t)) cls = 't-num';
    else if (t === 'true' || t === 'false' || t === 'null') cls = 't-kw';
    push(out, t, cls);
  }
  return out;
}

function toLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const token of tokens) {
    token.text.split('\n').forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, cls: token.cls });
    });
  }
  if (lines.length > 1 && lines[lines.length - 1].length === 0) lines.pop();
  return lines;
}

/** Découpe et colore le code : une entrée par ligne, chaque ligne étant une liste de jetons. */
export function highlight(code: string, nameOrLang: string): Token[][] {
  const normalized = code.replace(/\r\n?/g, '\n');
  const lang: Lang = normalized.length > 150_000 ? 'plain' : languageOf(nameOrLang);

  let tokens: Token[];
  switch (lang) {
    case 'js': tokens = tokenizeJs(normalized); break;
    case 'css': tokens = tokenizeCss(normalized); break;
    case 'html': tokens = tokenizeHtml(normalized); break;
    case 'json': tokens = tokenizeJson(normalized); break;
    default: tokens = [{ text: normalized, cls: '' }];
  }
  return toLines(tokens);
}