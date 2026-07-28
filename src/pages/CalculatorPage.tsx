import { Delete, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Card, PageHeader } from "../components/UI";
import { calculate } from "../domain/calculator";
import { useApp } from "../store/AppContext";

const keys = [
  "(",
  ")",
  "^",
  "%",
  "7",
  "8",
  "9",
  "÷",
  "4",
  "5",
  "6",
  "×",
  "1",
  "2",
  "3",
  "-",
  "0",
  ".",
  "=",
  "+"
];

export function CalculatorPage() {
  const { data, update } = useApp();
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("0");
  const [error, setError] = useState("");

  const solve = () => {
    try {
      const value = calculate(expression);
      const text = String(value);
      setResult(text);
      setError("");
      update((draft) => {
        draft.calculatorHistory.unshift({
          expression,
          result: text,
          createdAt: new Date().toISOString()
        });
        draft.calculatorHistory = draft.calculatorHistory.slice(0, 50);
        return draft;
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Invalid calculation");
    }
  };
  const press = (key: string) =>
    key === "="
      ? solve()
      : setExpression((value) => value + key.replace("×", "*").replace("÷", "/"));

  return (
    <div className="page">
      <PageHeader
        eyebrow="Offline tool"
        title="Calculator"
        description="Safe arithmetic with keyboard input and private local history. It never uses JavaScript eval."
      />
      <div className="calculator-layout">
        <Card className="calculator">
          <label>
            Expression
            <input
              autoFocus
              value={expression}
              onChange={(event) => setExpression(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") solve();
              }}
              placeholder="For example, (25 + 5) * 2"
            />
          </label>
          <div className="calculator-display">
            <small>Result</small>
            <strong>{error || result}</strong>
          </div>
          <div className="calculator-tools">
            <button onClick={() => setExpression((value) => value.slice(0, -1))}>
              <Delete /> Delete
            </button>
            <button
              onClick={() => {
                setExpression("");
                setResult("0");
                setError("");
              }}
            >
              <RotateCcw /> Clear
            </button>
          </div>
          <div className="calculator-keys">
            {keys.map((key) => (
              <button className={key === "=" ? "equals" : ""} key={key} onClick={() => press(key)}>
                {key}
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <div className="card-title-row">
            <div>
              <p className="eyebrow">Local only</p>
              <h2>History</h2>
            </div>
            <button
              className="button ghost small"
              onClick={() =>
                update((draft) => {
                  draft.calculatorHistory = [];
                  return draft;
                })
              }
            >
              Clear history
            </button>
          </div>
          <div className="calculator-history">
            {data.calculatorHistory.length ? (
              data.calculatorHistory.map((item) => (
                <button key={item.createdAt} onClick={() => setExpression(item.expression)}>
                  <span>{item.expression}</span>
                  <strong>= {item.result}</strong>
                </button>
              ))
            ) : (
              <p>No calculations yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
