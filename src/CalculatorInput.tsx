import { useState } from "react";
import "./App.css";

interface CalculatorModalProps {
  aValue: string;
  bValue: string;
  setAValue: (val: string) => void;
  setBValue: (val: string) => void;
  onClose: () => void;
}

export default function CalculatorModal({
  aValue,
  bValue,
  setAValue,
  setBValue,
  onClose,
}: CalculatorModalProps) {
  const [target, setTarget] = useState<"a" | "b">("a");

  const insertChar = (char: string) => {
    // Automatically add bracket when √ is pressed
    let valueToInsert = char === "√" ? "√(" : char;

    if (target === "a") setAValue(aValue + valueToInsert);
    else setBValue(bValue + valueToInsert);
  };

  const clear = () => {
    if (target === "a") setAValue("");
    else setBValue("");
  };

  const handleButton = (char: string) => {
    if (char === "C") clear();
    else if (char === "⌫") {
      if (target === "a") setAValue(aValue.slice(0, -1));
      else setBValue(bValue.slice(0, -1));
    } else {
      insertChar(char);
    }
  };

  const buttons = [
    "7", "8", "9", "/", "√",
    "4", "5", "6", "*", "^",
    "1", "2", "3", "+", "-",
    "0", "i", ".", "(", ")", "-", "C", "⌫",
  ];

  return (
    <div className="modal-overlay">
      <div className="modal calculator-modal">
        <h3>Quantum State Calculator</h3>

        {/* Quantum state display */}
        <div className="quantum-display">
          |ψ⟩ = (<span className="amp">{aValue || "0"}</span>)&nbsp;|1⟩ 
      &nbsp;+&nbsp; 
      (<span className="amp">{bValue || "0"}</span>)&nbsp;|2⟩

        </div>

        {/* Target selector */}
        <div className="target-select">
          <button
            onClick={() => setTarget("a")}
            className={target === "a" ? "active" : ""}
          >
            |1⟩
          </button>
          <button
            onClick={() => setTarget("b")}
            className={target === "b" ? "active" : ""}
          >
            |2⟩
          </button>
        </div>

        {/* Current input display */}
        <div className="display-box">
          {target === "a" ? aValue || " " : bValue || " "}
        </div>

        {/* Button grid */}
        <div className="button-grid">
          {buttons.map((b) => (
            <button key={b} onClick={() => handleButton(b)}>
              {b}
            </button>
          ))}
        </div>

        {/* Close button */}
        <button className="close-btn" onClick={onClose}>
          Apply State
        </button>
      </div>
    </div>
  );
}
