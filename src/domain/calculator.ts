type Token =
  | { type: "number"; value: number }
  | { type: "operator"; value: string }
  | { type: "paren"; value: string };

const precedence: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };

export function calculate(expression: string): number {
  const tokens = tokenize(expression);
  const output: Token[] = [];
  const operators: Token[] = [];
  for (const token of tokens) {
    if (token.type === "number") output.push(token);
    else if (token.type === "operator") {
      while (operators.length) {
        const top = operators[operators.length - 1]!;
        if (
          top.type !== "operator" ||
          precedence[top.value]! < precedence[token.value]! ||
          (token.value === "^" && precedence[top.value] === precedence[token.value])
        )
          break;
        output.push(operators.pop()!);
      }
      operators.push(token);
    } else if (token.value === "(") operators.push(token);
    else {
      while (operators.length && operators[operators.length - 1]!.value !== "(")
        output.push(operators.pop()!);
      if (!operators.length) throw new Error("Mismatched brackets");
      operators.pop();
    }
  }
  while (operators.length) {
    const token = operators.pop()!;
    if (token.type === "paren") throw new Error("Mismatched brackets");
    output.push(token);
  }
  const stack: number[] = [];
  for (const token of output) {
    if (token.type === "number") stack.push(token.value);
    else {
      const right = stack.pop();
      const left = stack.pop();
      if (left === undefined || right === undefined) throw new Error("Incomplete expression");
      if (token.value === "/" && right === 0) throw new Error("Cannot divide by zero");
      stack.push(apply(left, right, token.value));
    }
  }
  if (stack.length !== 1 || !Number.isFinite(stack[0])) throw new Error("Invalid result");
  return stack[0]!;
}

function tokenize(input: string): Token[] {
  const normalized = input
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replace(/\s+/g, "")
    .replace(/(\d*\.?\d+)%/g, "($1/100)");
  if (!normalized || normalized.length > 200) throw new Error("Enter a shorter calculation");
  const tokens: Token[] = [];
  let index = 0;
  while (index < normalized.length) {
    const char = normalized[index]!;
    const unary = char === "-" && (index === 0 || "()+-*/^".includes(normalized[index - 1]!));
    if (/\d|\./.test(char) || unary) {
      const match = normalized.slice(index).match(unary ? /^-\d*\.?\d+/ : /^\d*\.?\d+/);
      if (!match) throw new Error("Invalid number");
      const value = Number(match[0]);
      if (!Number.isFinite(value)) throw new Error("Invalid number");
      tokens.push({ type: "number", value });
      index += match[0].length;
    } else if ("+-*/^".includes(char)) {
      tokens.push({ type: "operator", value: char });
      index += 1;
    } else if ("()".includes(char)) {
      tokens.push({ type: "paren", value: char });
      index += 1;
    } else {
      throw new Error(`Unsupported character: ${char}`);
    }
  }
  return tokens;
}

function apply(left: number, right: number, operator: string) {
  if (operator === "+") return left + right;
  if (operator === "-") return left - right;
  if (operator === "*") return left * right;
  if (operator === "/") return left / right;
  if (operator === "^") return left ** right;
  throw new Error("Unsupported operation");
}
