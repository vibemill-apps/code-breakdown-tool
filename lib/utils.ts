export function copyToClipboard(text: string): void {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => {
      // fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    });
  } else {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

export function detectLanguage(code: string): string {
  if (code.length === 0) return 'plaintext';
  if (/^(def |import |from |print|class |#)/m.test(code)) return 'python';
  if (/^(function |const |let |var |console\.log|\/\/)/m.test(code)) return 'javascript';
  if (/^(SELECT|FROM|WHERE|JOIN|INSERT|UPDATE|DELETE)/im.test(code)) return 'sql';
  return 'plaintext';
}
