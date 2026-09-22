import { Fragment, type ReactNode } from 'react'

type StudyResponseContentProps = {
  content: string
  className?: string
}

function latexToPlain(value: string) {
  let output = value
    .replace(/\\,(?![a-zA-Z])/g, ' ')
    .replace(/\\!/g, '')
    .replace(/\\;/g, ' ')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\rightarrow|\\to/g, '→')

  for (let pass = 0; pass < 3; pass += 1) {
    output = output
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1 / $2')
      .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
      .replace(/\\(?:mathbf|mathrm|mathit|text|operatorname)\{([^{}]*)\}/g, '$1')
      .replace(/_\{([^{}]*)\}/g, '_$1')
      .replace(/\^\{([^{}]*)\}/g, '^$1')
  }

  return output
    .replace(/[{}]/g, '')
    .replace(/\\([A-Za-z]+)/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function normaliseStudyMarkdown(content: string) {
  const equationBlock = (_whole: string, formula: string) => {
    const readable = latexToPlain(formula)
    return /[=≈≠≤≥]|\//.test(readable) ? `\n\`\`\`formula\n${readable}\n\`\`\`\n` : readable
  }

  return String(content || '')
    .replace(/\\\[([\s\S]*?)\\\]/g, equationBlock)
    .replace(/\\\(([\s\S]*?)\\\)/g, equationBlock)
    .replace(/\\\*/g, '*')
    .replace(/\\---/g, '---')
}

function inline(value: string): ReactNode[] {
  const parts = value.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)

  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-bold text-[var(--library-base)]">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index} className="library-study-inline-code">{part.slice(1, -1)}</code>
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={index} className="font-medium">{part.slice(1, -1)}</em>
    }
    return <Fragment key={index}>{part}</Fragment>
  })
}

function tableCells(line: string) {
  return line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim())
}

function isTableDivider(line: string) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line)
}

/**
 * Small, dependency-free Markdown renderer for AI study answers. It never
 * injects HTML, while still giving formulas, tables and revision steps the
 * visual hierarchy students need on a phone.
 */
export function StudyResponseContent({ content, className = '' }: StudyResponseContentProps) {
  const lines = normaliseStudyMarkdown(content).replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0

  while (index < lines.length) {
    const line = lines[index].trim()
    if (!line) {
      index += 1
      continue
    }

    if (/^```(?:math|formula|text)?\s*$/i.test(line)) {
      const formula: string[] = []
      index += 1
      while (index < lines.length && !/^```\s*$/.test(lines[index].trim())) {
        formula.push(lines[index])
        index += 1
      }
      if (index < lines.length) index += 1
      blocks.push(<pre className="library-study-formula" key={`formula-${index}`}><code>{formula.join('\n')}</code></pre>)
      continue
    }

    if (/^#{1,3}\s+/.test(line)) {
      const heading = line.replace(/^#{1,3}\s+/, '')
      blocks.push(<h3 className="library-study-heading" key={`heading-${index}`}>{inline(heading)}</h3>)
      index += 1
      continue
    }

    if (/^-{3,}$/.test(line)) {
      blocks.push(<hr className="library-study-divider" key={`divider-${index}`} />)
      index += 1
      continue
    }

    if (line.includes('|') && index + 1 < lines.length && isTableDivider(lines[index + 1])) {
      const headings = tableCells(line)
      const rows: string[][] = []
      index += 2
      while (index < lines.length && lines[index].includes('|') && lines[index].trim()) {
        rows.push(tableCells(lines[index]))
        index += 1
      }
      blocks.push(
        <div className="library-study-table-wrap" key={`table-${index}`}>
          <table className="library-study-table">
            <thead><tr>{headings.map((heading, cellIndex) => <th key={cellIndex}>{inline(heading)}</th>)}</tr></thead>
            <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{headings.map((_, cellIndex) => <td key={cellIndex}>{inline(row[cellIndex] || '—')}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )
      continue
    }

    if (/^\d+[.)]\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\d+[.)]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+[.)]\s+/, ''))
        index += 1
      }
      blocks.push(<ol className="library-study-list library-study-ordered" key={`ordered-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{inline(item)}</li>)}</ol>)
      continue
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, ''))
        index += 1
      }
      blocks.push(<ul className="library-study-list" key={`unordered-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}>{inline(item)}</li>)}</ul>)
      continue
    }

    if (/^[A-Za-zΔ][A-Za-z0-9_()\s²³⁴⁵]*\s*(?:=|≈|≠|≤|≥)\s*.+$/.test(line) && line.length <= 110) {
      blocks.push(<pre className="library-study-formula" key={`formula-line-${index}`}><code>{line}</code></pre>)
      index += 1
      continue
    }

    const paragraph: string[] = [line]
    index += 1
    while (index < lines.length && lines[index].trim() && !/^#{1,3}\s+|^```|^\d+[.)]\s+|^[-*]\s+/.test(lines[index].trim())) {
      if (lines[index].includes('|') && index + 1 < lines.length && isTableDivider(lines[index + 1])) break
      paragraph.push(lines[index].trim())
      index += 1
    }
    blocks.push(<p className="library-study-paragraph" key={`paragraph-${index}`}>{inline(paragraph.join(' '))}</p>)
  }

  return <div className={`library-study-response ${className}`}>{blocks}</div>
}
