"use client";

import { useState, useCallback } from "react";
import { explainCode, type AnalysisResult } from "@/lib/data";
import CodeBlock from "@/lib/components/CodeBlock";
import ExplanationPanel from "@/lib/components/ExplanationPanel";
import { copyToClipboard, detectLanguage } from "@/lib/utils";

export default function Home() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleExplain = useCallback(() => {
    if (!code.trim()) return;
    setLoading(true);
    // Simulate Cerebras inference delay
    setTimeout(() => {
      const analysis = explainCode(code);
      setResult(analysis);
      setLoading(false);
    }, 300);
  }, [code]);

  const handleExample = useCallback(() => {
    const example = `def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)\n\nfor i in range(10):\n    print(fibonacci(i))`;
    setCode(example);
    setResult(null);
  }, []);

  const handleReset = useCallback(() => {
    setCode("");
    setResult(null);
  }, []);

  const handleCopy = useCallback(() => {
    if (!result) return;
    const text = result.lines.map(l => `${l.line}: ${l.explanation}`).join("\n");
    copyToClipboard(text);
  }, [result]);

  const language = detectLanguage(code);

  return (
    <main className="min-h-screen bg-gray-800 text-gray-100 font-mono p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-green-400">CodePaste ✦</h1>
        <p className="text-sm text-gray-400 mt-1">
          Paste any Python / JavaScript / SQL snippet for a line-by-line breakdown,
          complexity analysis, and refactoring suggestions — powered by Cerebras.
        </p>
      </header>

      <div className="flex flex-col md:flex-row gap-4">
        {/* Input panel */}
        <div className="flex-1 bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500 uppercase">Input</span>
            <div className="flex gap-2">
              <button
                onClick={handleExample}
                className="text-xs text-green-400 hover:underline"
              >
                Example
              </button>
              <button
                onClick={handleReset}
                className="text-xs text-red-400 hover:underline"
              >
                Reset
              </button>
            </div>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your Python, JavaScript, or SQL code here..."
            rows={15}
            className="w-full bg-gray-900 text-gray-100 p-3 rounded border border-gray-600 focus:outline-none focus:border-green-400 resize-none text-sm"
          />
          <button
            onClick={handleExplain}
            disabled={loading || !code.trim()}
            className="mt-3 px-6 py-2 bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:text-gray-500 rounded text-sm font-semibold transition-colors"
          >
            {loading ? "Analyzing..." : "Explain with Cerebras"}
          </button>
        </div>

        {/* Output panel */}
        <div className="flex-1 bg-gray-800 rounded-lg p-4 border border-gray-700 min-h-[400px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-500 uppercase">
              {result ? "Explanation" : "Output"}
            </span>
            {result && (
              <button
                onClick={handleCopy}
                className="text-xs text-green-400 hover:underline"
              >
                Copy explanation
              </button>
            )}
          </div>
          {result ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 h-full">
              <div className="overflow-auto border border-gray-700 rounded">
                <CodeBlock code={code} language={language} />
              </div>
              <div className="overflow-auto">
                <ExplanationPanel analysis={result} />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
              Paste code and click &quot;Explain&quot; to see analysis.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
// recheck this
