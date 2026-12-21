import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyText } from '../../utils/clipboard';

// Custom lightweight and safe Markdown renderer without complex insecure dependencies
export const MarkdownRenderer = ({ content, className = '' }) => {
  if (!content) {
    return <div className="text-slate-500 italic text-sm">No content provided.</div>;
  }

  // Preprocess text into blocks
  const parseMarkdownBlocks = (text) => {
    const lines = text.split('\n');
    const blocks = [];
    let inCodeBlock = false;
    let codeLanguage = '';
    let codeBuffer = [];
    let listBuffer = [];
    let listType = null; // 'ul' | 'ol'
    let tableBuffer = [];

    const flushCode = () => {
      if (inCodeBlock) {
        blocks.push({
          type: 'code',
          language: codeLanguage,
          content: codeBuffer.join('\n'),
        });
        inCodeBlock = false;
        codeLanguage = '';
        codeBuffer = [];
      }
    };

    const flushList = () => {
      if (listBuffer.length > 0) {
        blocks.push({
          type: listType,
          items: [...listBuffer],
        });
        listBuffer = [];
        listType = null;
      }
    };

    const flushTable = () => {
      if (tableBuffer.length > 0) {
        blocks.push({
          type: 'table',
          rows: [...tableBuffer],
        });
        tableBuffer = [];
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Code fences
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          flushCode();
        } else {
          flushList();
          flushTable();
          inCodeBlock = true;
          codeLanguage = line.trim().slice(3).trim();
          codeBuffer = [];
        }
        continue;
      }

      if (inCodeBlock) {
        codeBuffer.push(line);
        continue;
      }

      // Tables
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        flushList();
        // Skip separator row (|---|---|)
        if (/^\|(\s*[-:]+\s*\|)+$/.test(line.trim())) {
          continue;
        }
        const cells = line
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        tableBuffer.push(cells);
        continue;
      } else if (tableBuffer.length > 0) {
        flushTable();
      }

      // Unordered list
      const ulMatch = line.match(/^(\s*)[-*+]\s+(.*)$/);
      if (ulMatch) {
        flushTable();
        if (listType && listType !== 'ul') flushList();
        listType = 'ul';
        listBuffer.push(ulMatch[2]);
        continue;
      }

      // Ordered list
      const olMatch = line.match(/^(\s*)\d+\.\s+(.*)$/);
      if (olMatch) {
        flushTable();
        if (listType && listType !== 'ol') flushList();
        listType = 'ol';
        listBuffer.push(olMatch[2]);
        continue;
      }

      // If we are exiting a list
      if (listBuffer.length > 0) {
        flushList();
      }

      // Headers
      if (line.startsWith('# ')) {
        blocks.push({ type: 'h1', text: line.slice(2).trim() });
        continue;
      }
      if (line.startsWith('## ')) {
        blocks.push({ type: 'h2', text: line.slice(3).trim() });
        continue;
      }
      if (line.startsWith('### ')) {
        blocks.push({ type: 'h3', text: line.slice(4).trim() });
        continue;
      }
      if (line.startsWith('#### ')) {
        blocks.push({ type: 'h4', text: line.slice(5).trim() });
        continue;
      }

      // Blockquotes
      if (line.startsWith('> ')) {
        blocks.push({ type: 'quote', text: line.slice(2).trim() });
        continue;
      }

      // Horizontal rule
      if (line.trim() === '---' || line.trim() === '***' || line.trim() === '___') {
        blocks.push({ type: 'hr' });
        continue;
      }

      // Empty line
      if (line.trim() === '') {
        continue;
      }

      // Regular paragraph
      blocks.push({ type: 'p', text: line });
    }

    flushCode();
    flushList();
    flushTable();

    return blocks;
  };

  // Inline formatting parser (bold, italic, inline code, links)
  const renderInlineFormatted = (text) => {
    if (!text) return null;

    // Tokens regex: `code`, **bold**, *italic*, [link](url)
    const parts = [];
    let remaining = text;
    let keyIdx = 0;

    while (remaining.length > 0) {
      // Inline code: `...`
      const codeMatch = remaining.match(/^(.*?)`([^`]+)`(.*)$/s);
      // Link: [...](...) — only safe http(s) URLs are linkified
      const linkMatch = remaining.match(/^(.*?)\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)(.*)$/s);
      // Bold: **...**
      const boldMatch = remaining.match(/^(.*?)\*\*([^*]+)\*\*(.*)$/s);
      // Italic: *...*
      const italicMatch = remaining.match(/^(.*?)\*([^*]+)\*(.*)$/s);

      // Find which comes first
      const matches = [
        { type: 'code', m: codeMatch, index: codeMatch ? codeMatch[1].length : Infinity },
        { type: 'link', m: linkMatch, index: linkMatch ? linkMatch[1].length : Infinity },
        { type: 'bold', m: boldMatch, index: boldMatch ? boldMatch[1].length : Infinity },
        { type: 'italic', m: italicMatch, index: italicMatch ? italicMatch[1].length : Infinity },
      ].filter((item) => item.index !== Infinity);

      if (matches.length === 0) {
        parts.push(<React.Fragment key={keyIdx++}>{remaining}</React.Fragment>);
        break;
      }

      matches.sort((a, b) => a.index - b.index);
      const first = matches[0];

      if (first.type === 'code') {
        const [, prefix, codeText, rest] = first.m;
        if (prefix) parts.push(<React.Fragment key={keyIdx++}>{prefix}</React.Fragment>);
        parts.push(
          <code key={keyIdx++} className="rounded-md border border-indigo-400/20 bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[0.85em] text-indigo-200">
            {codeText}
          </code>
        );
        remaining = rest;
      } else if (first.type === 'link') {
        const [, prefix, label, url, rest] = first.m;
        if (prefix) parts.push(<React.Fragment key={keyIdx++}>{prefix}</React.Fragment>);
        parts.push(
          <a
            key={keyIdx++}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-300 hover:text-indigo-200 underline decoration-indigo-400/40 underline-offset-2"
          >
            {label}
          </a>
        );
        remaining = rest;
      } else if (first.type === 'bold') {
        const [, prefix, boldText, rest] = first.m;
        if (prefix) parts.push(<React.Fragment key={keyIdx++}>{prefix}</React.Fragment>);
        parts.push(<strong key={keyIdx++} className="font-semibold text-slate-50">{boldText}</strong>);
        remaining = rest;
      } else if (first.type === 'italic') {
        const [, prefix, italicText, rest] = first.m;
        if (prefix) parts.push(<React.Fragment key={keyIdx++}>{prefix}</React.Fragment>);
        parts.push(<em key={keyIdx++} className="italic text-slate-200">{italicText}</em>);
        remaining = rest;
      }
    }

    return parts;
  };

  const blocks = parseMarkdownBlocks(content);

  return (
    <div className={`markdown-body font-sans ${className}`}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'h1':
            return (
              <h1 key={idx}>
                {renderInlineFormatted(block.text)}
              </h1>
            );
          case 'h2':
            return (
              <h2 key={idx}>
                {renderInlineFormatted(block.text)}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={idx}>
                {renderInlineFormatted(block.text)}
              </h3>
            );
          case 'h4':
            return (
              <h4 key={idx}>
                {renderInlineFormatted(block.text)}
              </h4>
            );
          case 'p':
            return (
              <p key={idx}>
                {renderInlineFormatted(block.text)}
              </p>
            );
          case 'quote':
            return (
              <blockquote key={idx}>
                {renderInlineFormatted(block.text)}
              </blockquote>
            );
          case 'hr':
            return <hr key={idx} />;
          case 'ul':
            return (
              <ul key={idx}>
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderInlineFormatted(item)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={idx}>
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderInlineFormatted(item)}</li>
                ))}
              </ol>
            );
          case 'code':
            return (
              <CodeBlockComponent key={idx} language={block.language} code={block.content} />
            );
          case 'table':
            return (
              <div key={idx} className="my-4 overflow-x-auto rounded-xl border border-line">
                <table>
                  <thead>
                    <tr>
                      {block.rows[0]?.map((cell, cIdx) => (
                        <th key={cIdx}>{renderInlineFormatted(cell)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.slice(1).map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{renderInlineFormatted(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
};

const CodeBlockComponent = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    const didCopy = await copyText(code);
    if (didCopy) {
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="group my-4 overflow-hidden rounded-xl border border-line bg-[#090d15] shadow-inner-top">
      <div className="flex items-center justify-between border-b border-line/80 bg-ink-800/70 px-3.5 py-2 text-[11px] font-mono text-slate-400">
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-rose-400/60" />
            <span className="h-2 w-2 rounded-full bg-amber-400/60" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/60" />
          </span>
          <span className="lowercase tracking-wide text-slate-400">{language || 'text'}</span>
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100"
          title="Copy code"
          aria-label="Copy code to clipboard"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="!m-0 !rounded-none !border-0">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export default MarkdownRenderer;
