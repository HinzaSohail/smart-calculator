import { AngleUnit } from '../types/calculator';

type TokenType =
  | 'number'
  | 'operator'
  | 'function'
  | 'constant'
  | 'lparen'
  | 'rparen'
  | 'postfix';

interface Token {
  type: TokenType;
  value: string;
}

const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'log', 'ln', 'sqrt']);
const CONSTANTS = new Set(['π', 'e']);

export class MathEvaluationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MathEvaluationError';
  }
}

function normalizeExpression(expr: string): string {
  return expr
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/√/g, 'sqrt')
    .replace(/pi/gi, 'π');
}

function tokenize(raw: string): Token[] {
  const expr = normalizeExpression(raw);
  if (!expr) {
    throw new MathEvaluationError('Enter an expression to calculate.');
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    // Numbers (including decimal and scientific notation like 1.5e-4 when preceded by digit)
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;

      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') {
          dotCount++;
          if (dotCount > 1) {
            throw new MathEvaluationError('Invalid number format (multiple decimal points).');
          }
        }
        numStr += expr[i];
        i++;
      }

      if (numStr === '.') {
        throw new MathEvaluationError('Invalid decimal point without digits.');
      }

      // Check for scientific notation exponent e.g. 1e+10 or 2.5E-3
      if (
        i < expr.length &&
        (expr[i] === 'e' || expr[i] === 'E') &&
        i + 1 < expr.length &&
        (/[0-9]/.test(expr[i + 1]) ||
          ((expr[i + 1] === '+' || expr[i + 1] === '-') &&
            i + 2 < expr.length &&
            /[0-9]/.test(expr[i + 2])))
      ) {
        numStr += expr[i];
        i++;
        if (expr[i] === '+' || expr[i] === '-') {
          numStr += expr[i];
          i++;
        }
        while (i < expr.length && /[0-9]/.test(expr[i])) {
          numStr += expr[i];
          i++;
        }
      }

      tokens.push({ type: 'number', value: numStr });
      continue;
    }

    if (ch === 'π') {
      tokens.push({ type: 'constant', value: 'π' });
      i++;
      continue;
    }

    // Letters: functions or constant 'e'
    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) {
        ident += expr[i];
        i++;
      }

      const lower = ident.toLowerCase();
      if (FUNCTIONS.has(lower)) {
        tokens.push({ type: 'function', value: lower });
      } else if (CONSTANTS.has(lower)) {
        tokens.push({ type: 'constant', value: lower });
      } else {
        throw new MathEvaluationError(`Unknown function or symbol "${ident}".`);
      }
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i++;
      continue;
    }

    if (ch === '!' || ch === '%') {
      tokens.push({ type: 'postfix', value: ch });
      i++;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'operator', value: ch });
      i++;
      continue;
    }

    throw new MathEvaluationError(`Unexpected character "${ch}" in expression.`);
  }

  // Insert implicit multiplication tokens where mathematically standard:
  // e.g., 2π, 2(3+4), (2)(3), 2sin(30), π(2), 5!(2), 50%(2)
  const expanded: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    if (idx > 0) {
      const prev = tokens[idx - 1];
      const prevEndsValue =
        prev.type === 'number' ||
        prev.type === 'constant' ||
        prev.type === 'rparen' ||
        prev.type === 'postfix';
      const currStartsValue =
        curr.type === 'constant' ||
        curr.type === 'function' ||
        curr.type === 'lparen' ||
        (curr.type === 'number' && (prev.type === 'constant' || prev.type === 'rparen' || prev.type === 'postfix'));

      if (prevEndsValue && currStartsValue) {
        expanded.push({ type: 'operator', value: '*' });
      }
    }
    expanded.push(curr);
  }

  return expanded;
}

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    throw new MathEvaluationError('Factorial requires a non-negative integer.');
  }
  if (n > 170) {
    throw new MathEvaluationError('Factorial input is too large (maximum is 170).');
  }
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

function cleanFloatingPoint(val: number): number {
  if (!Number.isFinite(val)) {
    return val;
  }
  if (Math.abs(val) < 1e-13) {
    return 0;
  }
  // Fix classic binary float artifacts like 0.1 + 0.2 = 0.30000000000000004
  return Number(val.toPrecision(14));
}

export function evaluateExpression(rawExpr: string, angleUnit: AngleUnit = 'deg'): number {
  const tokens = tokenize(rawExpr);
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    return tokens[pos++];
  }

  // Grammar with standard operator precedence:
  // expression := additive
  // additive   := multiplicative ( ('+' | '-') multiplicative )*
  // multiplicative := unary ( ('*' | '/') unary )*
  // unary      := ('+' | '-') unary | power
  // power      := postfix ( '^' unary )?   (right-associative, so -3^2 = -(3^2) and 2^3^2 = 2^(3^2))
  // postfix    := primary ( '!' | '%' )*
  // primary    := NUMBER | CONSTANT | FUNCTION '(' expression ')' | FUNCTION unary | '(' expression ')'

  function parseExpression(): number {
    return parseAdditive();
  }

  function parseAdditive(): number {
    let left = parseMultiplicative();
    while (peek()?.type === 'operator' && (peek()?.value === '+' || peek()?.value === '-')) {
      const op = consume().value;
      const right = parseMultiplicative();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseMultiplicative(): number {
    let left = parseUnary();
    while (peek()?.type === 'operator' && (peek()?.value === '*' || peek()?.value === '/')) {
      const op = consume().value;
      const right = parseUnary();
      if (op === '/') {
        if (right === 0) {
          throw new MathEvaluationError('Cannot divide by zero.');
        }
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parseUnary(): number {
    if (peek()?.type === 'operator' && (peek()?.value === '+' || peek()?.value === '-')) {
      const op = consume().value;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePostfix();
    if (peek()?.type === 'operator' && peek()?.value === '^') {
      consume();
      const exponent = parseUnary();
      const result = Math.pow(base, exponent);
      if (Number.isNaN(result)) {
        throw new MathEvaluationError('Invalid power operation (complex or undefined result).');
      }
      if (!Number.isFinite(result)) {
        throw new MathEvaluationError('Result exceeds maximum calculable range.');
      }
      return result;
    }
    return base;
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'postfix') {
      const op = consume().value;
      if (op === '!') {
        val = factorial(val);
      } else if (op === '%') {
        val = val / 100;
      }
    }
    return val;
  }

  function parsePrimary(): number {
    const token = peek();
    if (!token) {
      throw new MathEvaluationError('Incomplete expression. Check operators or parentheses.');
    }

    if (token.type === 'number') {
      consume();
      const num = Number(token.value);
      if (!Number.isFinite(num)) {
        throw new MathEvaluationError('Number is out of valid range.');
      }
      return num;
    }

    if (token.type === 'constant') {
      consume();
      return token.value === 'π' ? Math.PI : Math.E;
    }

    if (token.type === 'lparen') {
      consume();
      if (peek()?.type === 'rparen') {
        throw new MathEvaluationError('Empty parentheses "()" are not valid.');
      }
      const val = parseExpression();
      if (peek()?.type !== 'rparen') {
        throw new MathEvaluationError('Missing closing parenthesis ")".');
      }
      consume();
      return val;
    }

    if (token.type === 'function') {
      const fnName = consume().value;
      let arg: number;

      if (peek()?.type === 'lparen') {
        consume();
        if (peek()?.type === 'rparen') {
          throw new MathEvaluationError(`Function "${fnName}()" requires an argument.`);
        }
        arg = parseExpression();
        if (peek()?.type !== 'rparen') {
          throw new MathEvaluationError(`Missing closing parenthesis ")" after ${fnName}.`);
        }
        consume();
      } else {
        arg = parseUnary();
      }

      return applyFunction(fnName, arg, angleUnit);
    }

    throw new MathEvaluationError(`Unexpected token "${token.value}" in expression.`);
  }

  function applyFunction(fn: string, arg: number, unit: AngleUnit): number {
    const rad = unit === 'deg' ? (arg * Math.PI) / 180 : arg;

    switch (fn) {
      case 'sin': {
        const res = Math.sin(rad);
        return Math.abs(res) < 1e-12 ? 0 : res;
      }
      case 'cos': {
        const res = Math.cos(rad);
        return Math.abs(res) < 1e-12 ? 0 : res;
      }
      case 'tan': {
        const c = Math.cos(rad);
        if (Math.abs(c) < 1e-12) {
          throw new MathEvaluationError('Tangent is undefined at this angle (90°, 270°, etc.).');
        }
        const res = Math.tan(rad);
        return Math.abs(res) < 1e-12 ? 0 : res;
      }
      case 'sqrt': {
        if (arg < 0) {
          throw new MathEvaluationError('Square root of a negative number is not a real number.');
        }
        return Math.sqrt(arg);
      }
      case 'log': {
        if (arg <= 0) {
          throw new MathEvaluationError('Logarithm (log) requires a positive number greater than 0.');
        }
        return Math.log10(arg);
      }
      case 'ln': {
        if (arg <= 0) {
          throw new MathEvaluationError('Natural logarithm (ln) requires a positive number greater than 0.');
        }
        return Math.log(arg);
      }
      default:
        throw new MathEvaluationError(`Unsupported function "${fn}".`);
    }
  }

  const rawResult = parseExpression();
  if (pos < tokens.length) {
    throw new MathEvaluationError(`Unexpected "${tokens[pos].value}" in expression.`);
  }
  if (!Number.isFinite(rawResult)) {
    throw new MathEvaluationError('Result exceeds calculable range.');
  }

  return cleanFloatingPoint(rawResult);
}

export function formatRawNumber(num: number): string {
  if (!Number.isFinite(num)) return 'Error';
  if (Object.is(num, -0)) return '0';
  if (Math.abs(num) >= 1e13 || (Math.abs(num) > 0 && Math.abs(num) < 1e-9)) {
    return num.toExponential(8).replace(/\.?0+e/, 'e');
  }
  return String(num);
}

export function formatDisplayNumber(num: number): string {
  if (!Number.isFinite(num)) return 'Error';
  if (Object.is(num, -0)) return '0';

  if (Math.abs(num) >= 1e13 || (Math.abs(num) > 0 && Math.abs(num) < 1e-9)) {
    return num.toExponential(8).replace(/\.?0+e/, 'e');
  }

  const str = String(num);
  const [intPart, decPart] = str.split('.');
  const formattedInt = Number(intPart).toLocaleString('en-US');
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}
