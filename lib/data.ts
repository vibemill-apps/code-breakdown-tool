export interface LineAnalysis {
  line: number;
  code: string;
  explanation: string;
  complexity?: string;
  simplifySuggestion?: string;
}

export interface AnalysisResult {
  lines: LineAnalysis[];
  overallComplexity: string;
  refactoringSuggestions: string[];
  variables: { name: string; type: string }[];
  language: string;
}

// Very basic mock analysis – in a real app this would call Cerebras API
function mockLineExplanation(line: string, index: number): LineAnalysis {
  const trimmed = line.trim();
  const lineNum = index + 1;
  let explanation = "Statement executed.";
  let complexity: string | undefined;
  let simplifySuggestion: string | undefined;

  // detect patterns
  if (/^for |^while /.test(trimmed)) {
    complexity = "O(n)";
    explanation = "Loop start — iterates over a sequence or condition.";
    simplifySuggestion = "Consider using a list comprehension if iterating to build a list.";
  } else if (/^if |^elif |^else/.test(trimmed)) {
    explanation = "Conditional branch — controls flow based on condition.";
  } else if (/^def /.test(trimmed)) {
    explanation = "Function definition — defines a reusable block.";
  } else if (/^import |^from /.test(trimmed)) {
    explanation = "Import statement — loads external module.";
  } else if (/return /.test(trimmed)) {
    explanation = "Return statement — exits function and optionally returns value.";
  } else if (/^\w+\s*=/.test(trimmed)) {
    explanation = "Assignment — assigns value to variable.";
  } else if (/print|console\.log/.test(trimmed)) {
    explanation = "Output statement — prints to console.";
  } else if (trimmed.length === 0) {
    explanation = "(blank line)";
  } else if (/^#|^\/\//.test(trimmed)) {
    explanation = "Comment — ignored by interpreter.";
  } else if (/^SELECT|^FROM|^WHERE|^JOIN/i.test(trimmed)) {
    explanation = "SQL clause — query operation.";
  }

  // detect nested loops for extra complexity
  if (trimmed.startsWith("        ") || trimmed.startsWith("    ")) {
    // heuristics for nested
  }

  return {
    line: lineNum,
    code: line,
    explanation,
    complexity,
    simplifySuggestion: simplifySuggestion || undefined,
  };
}

function detectLanguageFromCode(code: string): string {
  if (/def |import |print|\bclass\b/.test(code)) return "python";
  if (/function |const |let |console\.log/.test(code)) return "javascript";
  if (/SELECT|FROM|WHERE|JOIN|INSERT|UPDATE|DELETE/i.test(code)) return "sql";
  return "plaintext";
}

function extractVariables(code: string): { name: string; type: string }[] {
  // naive regex – for demo only
  const vars: { name: string; type: string }[] = [];
  const pythonAssign = /(\w+)\s*=/g;
  let match;
  while ((match = pythonAssign.exec(code)) !== null) {
    const name = match[1];
    if (!/^(if|else|for|while|def|class|return|import|from|print|const|let|var)$/.test(name)) {
      if (!vars.find(v => v.name === name)) {
        vars.push({ name, type: "Any" });
      }
    }
  }
  // also handle JavaScript var/let/const
  const jsDeclare = /(?:let|const|var)\s+(\w+)/g;
  while ((match = jsDeclare.exec(code)) !== null) {
    const name = match[1];
    if (!vars.find(v => v.name === name)) {
      vars.push({ name, type: "Any" });
    }
  }
  return vars;
}

function computeOverallComplexity(code: string): string {
  const loops = (code.match(/for |while /g) || []).length;
  const nested = (code.match(/for /g) || []).length + (code.match(/while /g) || []).length;
  if (loops === 0) return "O(1) – constant";
  if (loops === 1) return "O(n) – linear";
  // simple nesting heuristic – could be improved
  const lines = code.split('\n');
  let maxNesting = 0;
  let current = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^for |^while /.test(trimmed)) {
      current++;
      maxNesting = Math.max(maxNesting, current);
    }
    // de-indent detection is tricky; just approximate
    if (/^if |^def |^class /.test(trimmed)) {
      // not nesting
    }
  }
  if (maxNesting >= 2) return `O(n^${maxNesting}) – polynomial`;
  return "O(n) – linear";
}

function generateRefactoringSuggestions(code: string): string[] {
  const suggestions: string[] = [];
  if (/for\s+\w+\s+in\s+range\(|for\s+\(/.test(code)) {
    suggestions.push("Consider using `enumerate()` or list comprehensions for cleaner iteration.");
  }
  if (/if\s+\w+\s*==\s*True/.test(code) || /if\s+\(\w+\s*==\s*true/.test(code)) {
    suggestions.push("Simplify `if x == True` to `if x`.");
  }
  if (/\bprint\b.*\bprint\b/.test(code)) {
    suggestions.push("Multiple print statements can be combined with f-strings or template literals.");
  }
  if (code.split('\n').length > 30) {
    suggestions.push("Consider breaking this long function into smaller helper functions.");
  }
  if (/SELECT.*FROM.*WHERE/.test(code)) {
    suggestions.push("Ensure JOINs are properly indexed to avoid slow queries.");
  }
  if (suggestions.length === 0) {
    suggestions.push("Code looks clean – no obvious refactoring needed.");
  }
  return suggestions;
}

export function explainCode(code: string): AnalysisResult {
  const lines = code.split('\n');
  const language = detectLanguageFromCode(code);
  const lineAnalyses = lines.map((line, idx) => mockLineExplanation(line, idx));
  const overallComplexity = computeOverallComplexity(code);
  const refactoringSuggestions = generateRefactoringSuggestions(code);
  const variables = extractVariables(code);

  return {
    lines: lineAnalyses,
    overallComplexity,
    refactoringSuggestions,
    variables,
    language,
  };
}
// hmm
// not sure why
