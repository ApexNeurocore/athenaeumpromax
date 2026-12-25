import React from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Lightweight math typography renderer for Test Series questions, options, and explanations.
 * Converts inline caret superscripts (e.g., x^2, (a+b)^3, r^(n−1)) and underscore subscripts
 * (e.g., t_n, a_1, x_{1}) into semantic <sup>/<sub> elements with crisp tabular readability.
 * Zero external dependencies and XSS-safe (renders pure React elements, never dangerouslySetInnerHTML).
 */
export const MathText: React.FC<MathTextProps> = ({ text, className }) => {
  if (!text) return null;

  // Fast path when no caret or underscore formatting is present
  if (!text.includes('^') && !text.includes('_')) {
    return <span className={className}>{text}</span>;
  }

  const parts: React.ReactNode[] = [];
  // Matches:
  // 1) ^(expr) or ^{expr} or ^-?\d+ or ^[a-zA-Z] (only when not preceded by whitespace)
  // 2) _(expr) or _{expr} or _\d+ or _[a-zA-Z] (only for short math subscripts like t_n, x_1)
  const tokenRegex = /(\^(?:\([^)]+\)|\{[^}]+\}|[−-]?\d+|[a-zA-Z])|_(?:\([^)]+\)|\{[^}]+\}|\d+|[a-zA-Z]\b))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    const marker = raw[0];
    let inner = raw.slice(1);
    if ((inner.startsWith('(') && inner.endsWith(')')) || (inner.startsWith('{') && inner.endsWith('}'))) {
      inner = inner.slice(1, -1);
    }

    if (marker === '^') {
      parts.push(
        <sup key={`sup-${keyIdx++}`} className="text-[0.72em] leading-none font-medium align-super">
          {inner}
        </sup>
      );
    } else {
      parts.push(
        <sub key={`sub-${keyIdx++}`} className="text-[0.72em] leading-none font-medium align-sub">
          {inner}
        </sub>
      );
    }

    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <span className={className}>{parts}</span>;
};
