import React, { useState } from "react";
import "./App.css";

interface AnalyzerBoxProps {
  label: string;
  axis: string;
  setAxis: (newAxis: string) => void;
  spinUp: boolean;
  setSpinUp: (val: boolean) => void;
  spinDown: boolean;
  setSpinDown: (val: boolean) => void;
}

export default function AnalyzerBox({
  label,
  axis,
  setAxis,
  spinUp,
  setSpinUp,
  spinDown,
  setSpinDown,
}: AnalyzerBoxProps) {
  // Cycle between Z, X, Y when axis button is clicked
  const cycleAxis = () => {
    const next = axis === "Z" ? "X" : axis === "X" ? "Y" : "Z";
    setAxis(next);
  };

  // Toggle spin states
  const toggleUp = () => setSpinUp(!spinUp);
  const toggleDown = () => setSpinDown(!spinDown);

  return (
    <div className="analyzer-box">
      <p>{label}</p>

      {/* Axis selector */}
      <button
        className={`axis-btn axis-${axis}`}
        onClick={cycleAxis}
        title="Click to change axis"
      >
        {axis}
      </button>

      {/* Spin selectors */}
      <div className="spin-select">
        <button
          className={`spin-btn ${spinUp ? "active" : "inactive"}`}
          onClick={toggleUp}
        >
          ↑
        </button>
        <button
          className={`spin-btn ${spinDown ? "active" : "inactive"}`}
          onClick={toggleDown}
        >
          ↓
        </button>
      </div>
    </div>
  );
}
