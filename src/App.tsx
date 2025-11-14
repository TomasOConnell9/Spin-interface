import { useState, useEffect } from "react";
import "./App.css";
import CalculatorModal from "./CalculatorInput";

type Axis = "x" | "y" | "z" | "θ";
type StateType = "R" | "ψ";

interface Analyzer {
  axis: Axis;
  upSelected: boolean;
  downSelected: boolean;
  theta?: number; // Optional θ angle
  phi?: number;   // ✅ Optional φ angle
}

interface ResultCount {
  up: number;
  down: number;
}

function App() {
  const [numAnalyzers, setNumAnalyzers] = useState(3);
  const [analyzers, setAnalyzers] = useState<Analyzer[]>([]);
  const [atoms, setAtoms] = useState(1000);
  const [stateType, setStateType] = useState<StateType>("R");
  const [aCoeff, setACoeff] = useState("");
  const [bCoeff, setBCoeff] = useState("");
  const [forget, setForget] = useState(false);
  const [result, setResult] = useState<ResultCount[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);

  useEffect(() => {
    setAnalyzers(
      Array.from({ length: numAnalyzers }, () => ({
        axis: "z" as Axis,
        upSelected: true,
        downSelected: true,
        theta: 0,
        phi: 0, // ✅ Initialize φ
      }))
    );
  }, [numAnalyzers]);

  const cycleAxis = (index: number) => {
    setAnalyzers((prev) =>
      prev.map((an, i) => {
        if (i !== index) return an;
        switch (an.axis) {
          case "x":
            return { ...an, axis: "y" };
          case "y":
            return { ...an, axis: "z" };
          case "z":
            return { ...an, axis: "θ" };
          case "θ":
            return { ...an, axis: "x" };
        }
      })
    );
  };

  const toggleUpDown = (index: number, isUp: boolean) => {
    setAnalyzers((prev) =>
      prev.map((an, i) =>
        i === index
          ? isUp
            ? { ...an, upSelected: !an.upSelected }
            : { ...an, downSelected: !an.downSelected }
          : an
      )
    );
  };

  const updateTheta = (index: number, value: number) => {
    setAnalyzers((prev) =>
      prev.map((an, i) => (i === index ? { ...an, theta: value } : an))
    );
  };

  // ✅ New function: update φ
  const updatePhi = (index: number, value: number) => {
    setAnalyzers((prev) =>
      prev.map((an, i) => (i === index ? { ...an, phi: value } : an))
    );
  };

  const runMeasurement = async () => {
    setLoading(true);
    setResult(null);

    const payload = {
      analyzers: analyzers.map((an) => {
        let filter: string;
        if (an.upSelected && an.downSelected) filter = "both";
        else if (an.upSelected) filter = "up";
        else if (an.downSelected) filter = "down";
        else filter = "none";

        // ✅ Include φ in payload
        return { axis: an.axis, filter, theta: an.theta, phi: an.phi };
      }),
      atoms,
      forget,
      a: stateType === "ψ" ? aCoeff : undefined,
      b: stateType === "ψ" ? bCoeff : undefined,
    };

    try {
      const response = await fetch("http://127.0.0.1:8000/measurements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (data.error) {
        setResult([{ up: 0, down: 0 }]);
        console.error(data.error);
      } else {
        setResult(data.results);
      }
    } catch (err) {
      console.error(err);
      setResult([{ up: 0, down: 0 }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="beamline">
      <div className="analyzer-count box">
        <p>How many analyzers:</p>
        <div className="button-group">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              className={numAnalyzers === n ? "active" : ""}
              onClick={() => setNumAnalyzers(n)}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <div className="box source">
        ⚛️
        <p>Source</p>
        <input
          type="number"
          value={atoms}
          onChange={(e) => setAtoms(parseInt(e.target.value))}
        />
        <div className="state-type-toggle">
          <button
            className={stateType === "R" ? "active" : ""}
            onClick={() => setStateType("R")}
          >
            R
          </button>
          <button
            className={stateType === "ψ" ? "active" : ""}
            onClick={() => {
              setStateType("ψ");
              setShowCalculator(true);
            }}
          >
            ψ
          </button>
        </div>
      </div>

      {analyzers.map((an, idx) => (
        <div className="box analyzer" key={idx}>
          <p>Analyzer {idx + 1}</p>
          <div
            className="axis-box"
            onClick={() => cycleAxis(idx)}
            title="Click to cycle axis"
          >
            {an.axis.toUpperCase()}
          </div>

          {/* ✅ Theta input */}
          {an.axis === "θ" && (
            <>
              <label>θ:</label>
              <input
                type="number"
                value={an.theta}
                onChange={(e) => updateTheta(idx, parseFloat(e.target.value))}
                min={0}
                max={180}
              />
              {/* ✅ New φ input */}
              <label>φ:</label>
              <input
                type="number"
                value={an.phi}
                onChange={(e) => updatePhi(idx, parseFloat(e.target.value))}
                min={0}
                max={360}
              />
            </>
          )}

          <div className="spin-choice">
            <div
              className={`block ${an.upSelected ? "active" : "inactive"}`}
              onClick={() => toggleUpDown(idx, true)}
            >
              ↑
            </div>
            <div
              className={`block ${an.downSelected ? "active" : "inactive"}`}
              onClick={() => toggleUpDown(idx, false)}
            >
              ↓
            </div>
          </div>
        </div>
      ))}

      <div className="box detector">
        <p>Detector</p>
        <button onClick={runMeasurement} disabled={loading}>
          {loading ? "Running..." : "Run"}
        </button>
        {result &&
          result.map((res, i) => (
            <div key={i} className="result">
              <strong>Analyzer {i + 1}:</strong> ↑ {res.up} | ↓ {res.down}
            </div>
          ))}
      </div>

      {showCalculator && (
        <CalculatorModal
          aValue={aCoeff}
          bValue={bCoeff}
          setAValue={setACoeff}
          setBValue={setBCoeff}
          onClose={() => setShowCalculator(false)}
        />
      )}
    </div>
  );
}

export default App;
