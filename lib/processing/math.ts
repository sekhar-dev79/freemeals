import { ToolError } from './errors';

type Evaluate = (x: number) => number;

const FUNCTIONS: Record<string, (value: number) => number> = {
  sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10, log2: Math.log2,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign,
};
const TRIG: Record<string, (value: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
const INVERSE: Record<string, (value: number) => number> = { asin: Math.asin, acos: Math.acos, atan: Math.atan };
const CONSTANTS: Record<string, number> = { pi: Math.PI, 'π': Math.PI, e: Math.E };
const NAMES = [...Object.keys(FUNCTIONS), ...Object.keys(TRIG), ...Object.keys(INVERSE), ...Object.keys(CONSTANTS), 'x'].sort((a, b) => b.length - a.length);

export function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  let result = 1;
  for (let i = 2; i <= n && result !== Infinity; i++) result *= i;
  return result;
}

function tokenise(source: string): string[] {
  const tokens: string[] = [];
  let rest = source.replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/³/g, '^3').toLowerCase();
  while ((rest = rest.trimStart())) {
    const token = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(rest)?.[0] ?? NAMES.find((name) => rest.startsWith(name)) ?? (/^[-+*/^()!%]/.test(rest) ? rest[0] : undefined);
    if (!token) throw new ToolError(`“${/^\p{L}+/u.exec(rest)?.[0] ?? rest[0]}” isn’t something this can work out.`);
    tokens.push(token);
    rest = rest.slice(token.length);
  }
  return tokens;
}

/**
 * Turns an expression such as "2x^2 - sin(x)" into a function of x. The text is parsed here and
 * never run as code. Powers go right to left, and a leading minus applies after them: -2^2 is -4.
 */
export function compile(source: string, { degrees = false, allowX = false } = {}): Evaluate {
  const tokens = tokenise(source);
  if (!tokens.length) throw new ToolError('Type a calculation.');
  let at = 0;
  const peek = () => tokens[at];
  const isValue = (token?: string) => token !== undefined && (/^[\d.(]/.test(token) || NAMES.includes(token));

  function sum(): Evaluate {
    let left = product();
    while (peek() === '+' || peek() === '-') {
      const a = left;
      const add = tokens[at++] === '+';
      const b = product();
      left = (x) => (add ? a(x) + b(x) : a(x) - b(x));
    }
    return left;
  }
  function product(): Evaluate {
    let left = signed();
    for (;;) {
      const a = left;
      const operator = peek();
      if (operator === '*' || operator === '/') {
        at++;
        const b = signed();
        left = (x) => (operator === '*' ? a(x) * b(x) : a(x) / b(x));
      } else if (isValue(operator)) {
        const b = power(); // "2x" and "3(4)" multiply.
        left = (x) => a(x) * b(x);
      } else return left;
    }
  }
  function signed(): Evaluate {
    if (peek() === '-') { at++; const value = signed(); return (x) => -value(x); }
    if (peek() === '+') { at++; return signed(); }
    return power();
  }
  function power(): Evaluate {
    const base = postfix();
    if (peek() !== '^') return base;
    at++;
    const exponent = signed();
    return (x) => base(x) ** exponent(x);
  }
  function postfix(): Evaluate {
    let value = atom();
    for (;;) {
      const inner = value;
      if (peek() === '!') { at++; value = (x) => factorial(inner(x)); }
      else if (peek() === '%') { at++; value = (x) => inner(x) / 100; }
      else return value;
    }
  }
  function atom(): Evaluate {
    const token = tokens[at++];
    if (token === undefined) throw new ToolError('The calculation stops too early.');
    if (/^[\d.]/.test(token)) { const number = Number(token); return () => number; }
    if (token === '(') {
      const inner = sum();
      if (tokens[at++] !== ')') throw new ToolError('A closing bracket is missing.');
      return inner;
    }
    if (token === 'x') {
      if (!allowX) throw new ToolError('Letters like x can’t be used here. Use × or * to multiply.');
      return (x) => x;
    }
    if (token in CONSTANTS) { const constant = CONSTANTS[token]!; return () => constant; }
    const fn = FUNCTIONS[token] ?? TRIG[token] ?? INVERSE[token];
    if (!fn) throw new ToolError(token === ')' ? 'There is a closing bracket too many.' : `There is nothing before “${token}”.`);
    // "sin 30" works without brackets.
    const argument = peek() === '(' ? atom() : signed();
    if (token in TRIG && degrees)
      return (x) => {
        const angle = argument(x);
        if (token === 'tan' && Math.abs(angle % 180) === 90) return NaN;
        return clean(fn((angle * Math.PI) / 180));
      };
    if (token in INVERSE && degrees) return (x) => clean((fn(argument(x)) * 180) / Math.PI);
    return (x) => fn(argument(x));
  }

  const result = sum();
  if (at < tokens.length) throw new ToolError(tokens[at] === ')' ? 'There is a closing bracket too many.' : `“${tokens[at]}” is in an unexpected place.`);
  return result;
}

/** Hides the tiny errors binary numbers make, so 0.1 + 0.2 is 0.3 and sin 180° is 0. */
const clean = (value: number) => (Math.abs(value) < 1e-15 ? 0 : Number(value.toPrecision(14)));

export function formatNumber(value: number): string {
  if (Number.isNaN(value)) return 'Not defined';
  if (!Number.isFinite(value)) return value > 0 ? 'Too large' : 'Too small';
  const rounded = Number(value.toPrecision(12));
  if (rounded !== 0 && (Math.abs(rounded) >= 1e15 || Math.abs(rounded) < 1e-9)) return rounded.toExponential().replace('e+', ' × 10^').replace('e-', ' × 10^-');
  return rounded.toLocaleString('en-IN', { maximumFractionDigits: 12 });
}
export const calculate = (source: string, degrees: boolean) => compile(source, { degrees })(0);
