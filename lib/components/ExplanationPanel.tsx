"use client";

import React, { useState } from "react";
import type { AnalysisResult, LineAnalysis } from "@/lib/data";

interface Props {
  analysis: AnalysisResult;
}

export default function ExplanationPanel({ analysis }: Props) {
  const [expandedSimplify, setExpandedSimplify] = useState<number | null>(null);

  const toggleSimplify = (lineNum: number) => {
    setExpandedSimplify(prev => (prev === lineNum ? null : lineNum));
  };

  return (
    <div className="space-y-4">
      {/* Complexity badge */}
      <div className="flex items-center gap-2">
        <span className="text-xs uppercase tracking-wide text-gray-500">Complexity</span>
        <span className="px-2 py-1 bg-gray-700 rounded text-xs text-yellow-300 font-semibold">
          {analysis.overallComplexity}
        </span>
      </div>

      {/* Variables */}
      {analysis.variables.length > 0 && (
        <div>
          <span className="text-xs uppercase tracking-wide text-gray-500">Variables</span>
          <div className="flex flex-wrap gap-2 mt-1">
            {analysis.variables.map((v, i) => (
              <span key={i} className="px-2 py-0.5 bg-blue-900/50 rounded text-xs text-blue-300">
                {v.name}: {v.type}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Line-by-line breakdown */}
      <div>
        <span className="text-xs uppercase tracking-wide text-gray-500">Line-by-line</span>
        <div className="mt-1 space-y-1">
          {analysis.lines.map((line) => (
            <LineItem
              key={line.line}
              line={line}
              isSimplifyOpen={expandedSimplify === line.line}
              onToggleSimplify={() => toggleSimplify(line.line)}
            />
          ))}
        </div>
      </div>

      {/* Refactoring suggestions */}
      <div>
        <span className="text-xs uppercase tracking-wide text-gray-500">Refactoring Suggestions</span>
        <ul className="mt-1 space-y-1">
          {analysis.refactoringSuggestions.map((s, i) => (
            <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
              <span className="text-green-400 mt-0.5">→</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function LineItem({
  line,
  isSimplifyOpen,
  onToggleSimplify,
}: {
  line: LineAnalysis;
  isSimplifyOpen: boolean;
  onToggleSimplify: () => void;
}) {
  return (
    <div className="border-b border-gray-700 pb-1 last:border-0">
      <div className="flex items-start gap-2 text-sm">
        <span className="text-gray-500 w-6 flex-shrink-0">{line.line}</span>
        <span className="text-green-300 flex-1">{line.explanation}</span>
        {line.simplifySuggestion && (
          <button
            onClick={onToggleSimplify}
            className="text-xs text-cyan-400 hover:underline whitespace-nowrap flex-shrink-0"
          >
            {isSimplifyOpen ? "Hide" : "Simplify"}
          </button>
        )}
      </div>
      {isSimplifyOpen && line.simplifySuggestion && (
        <div className="mt-1 ml-8 text-xs text-cyan-300 bg-cyan-900/20 px-2 py-1 rounded">
          {line.simplifySuggestion}
        </div>
      )}
      {line.complexity && (
        <div className="mt-0.5 ml-8 text-xs text-yellow-500">
          Complexity: {line.complexity}
        </div>
      )}
    </div>
  );
}
