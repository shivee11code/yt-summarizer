import { useState } from "react";
import Home from "./pages/Home";
import Results from "./pages/Results";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("home");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleResult = (data) => {
    setResult(data);
    setPage("results");
  };

  const handleBack = () => {
    setPage("home");
    setResult(null);
  };

  return (
    <div className="app">
      {page === "home" && (
        <Home onResult={handleResult} loading={loading} setLoading={setLoading} />
      )}
      {page === "results" && result && (
        <Results data={result} onBack={handleBack} />
      )}
    </div>
  );
}
