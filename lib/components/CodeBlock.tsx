"use client";

// Quick syntax highlighter (regex based) – supports python, javascript, sql
// For production, consider Prism or highlight.js

import React from "react";

interface Props {
  code: string;
  language: string;
}

const tokenizers: Record<string, (code: string) => React.ReactNode[]> = {
  python: tokenizePython,
  javascript: tokenizeJavaScript,
  sql: tokenizeSQL,
  plaintext: (code) => [<span key="0">{code}</span>],
};

export default function CodeBlock({ code, language }: Props) {
  const tokenize = tokenizers[language] || tokenizers.plaintext;
  const tokens = tokenize(code);

  return (
    <pre className="p-4 overflow-x-auto text-sm leading-6">
      <code className="font-mono">
        {tokens.map((node, i) => (
          <React.Fragment key={i}>{node}</React.Fragment>
        ))}
      </code>
    </pre>
  );
}

function tokenizePython(code: string): React.ReactNode[] {
  const lines = code.split('\n');
  return lines.map((line, idx) => {
    // simple line-by-line highlighting using spans
    // replace keywords, strings, comments with colored spans
    let processed = line;
    // comments
    processed = processed.replace(/(#.*)$/g, '<span class="text-green-500">$1</span>');
    // strings (double quoted)
    processed = processed.replace(/("[^"]*")/g, '<span class="text-yellow-300">$1</span>');
    // strings (single quoted)
    processed = processed.replace(/('[^']*')/g, '<span class="text-yellow-300">$1</span>');
    // keywords
    const keywords = /\b(def|class|if|else|elif|for|while|return|import|from|as|in|not|and|or|True|False|None|print|range|len|try|except|finally|with|yield|lambda)\b/g;
    processed = processed.replace(keywords, '<span class="text-blue-400">$1</span>');
    // built-in functions
    processed = processed.replace(/\b(print|range|len|int|str|float|list|dict|set|tuple|type|isinstance|enumerate|zip|map|filter|sorted|sum|min|max|abs)\b/g, '<span class="text-purple-400">$1</span>');
    // numbers
    processed = processed.replace(/\b(\d+(\.\d+)?)\b/g, '<span class="text-orange-400">$1</span>');
    // operators
    processed = processed.replace(/([=+\-*/<>!&|%^~])/g, '<span class="text-red-400">$1</span>');

    // Wrap line in a div to preserve line numbers later (we'll just render as is)
    return (
      <div key={idx} className="line">
        {idx + 1} {processed}
      </div>
    );
  });
}

function tokenizeJavaScript(code: string): React.ReactNode[] {
  const lines = code.split('\n');
  return lines.map((line, idx) => {
    let processed = line;
    // single line comments
    processed = processed.replace(/(\/\/.*)$/g, '<span class="text-green-500">$1</span>');
    // strings
    processed = processed.replace(/("[^"]*")/g, '<span class="text-yellow-300">$1</span>');
    processed = processed.replace(/('[^']*')/g, '<span class="text-yellow-300">$1</span>');
    // keywords
    const keywords = /\b(function|const|let|var|if|else|for|while|return|import|export|default|class|extends|new|this|typeof|instanceof|try|catch|finally|throw|async|await|yield|true|false|null|undefined|NaN|console|log|window|document)\b/g;
    processed = processed.replace(keywords, '<span class="text-blue-400">$1</span>');
    // numbers
    processed = processed.replace(/\b(\d+(\.\d+)?)\b/g, '<span class="text-orange-400">$1</span>');
    // operators
    processed = processed.replace(/([=+\-*/<>!&|%^~?:])/g, '<span class="text-red-400">$1</span>');
    return (
      <div key={idx}>
        {idx + 1} {processed}
      </div>
    );
  });
}

function tokenizeSQL(code: string): React.ReactNode[] {
  const lines = code.split('\n');
  return lines.map((line, idx) => {
    let processed = line;
    // strings
    processed = processed.replace(/('[^']*')/g, '<span class="text-yellow-300">$1</span>');
    // keywords
    const keywords = /\b(SELECT|FROM|WHERE|JOIN|INNER|LEFT|RIGHT|OUTER|ON|AND|OR|NOT|IN|LIKE|BETWEEN|ORDER|BY|GROUP|HAVING|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|DROP|INDEX|VIEW|AS|DISTINCT|COUNT|SUM|AVG|MIN|MAX|EXISTS|UNION|ALL|SOME|ANY|CASE|WHEN|THEN|ELSE|END)\b/gi;
    processed = processed.replace(keywords, '<span class="text-blue-400">$1</span>');
    // numbers
    processed = processed.replace(/\b(\d+)\b/g, '<span class="text-orange-400">$1</span>');
    return (
      <div key={idx}>
        {idx + 1} {processed}
      </div>
    );
  });
}
