import katex from 'katex'
import { memo, useMemo } from 'react'

/**
 * KaTeX 渲染。trust: false 禁止 \href、\url 等可能注入的指令；
 * KaTeX 會對文字做 HTML escape，輸出不含使用者可控的原始 HTML。
 */
export const Tex = memo(function Tex({ math, display = false, className = '' }: { math: string; display?: boolean; className?: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, { displayMode: display, throwOnError: false, trust: false, strict: 'ignore', maxSize: 50, maxExpand: 500 })
    } catch {
      return null
    }
  }, [math, display])
  if (html === null) return <code>{math}</code>
  return <span className={`${display ? 'block math-scroll' : ''} ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
})

/**
 * 混合文字與 $...$ 行內數學。文字部分以 React 文字節點輸出（自動 escape），
 * 支援 **粗體**。不解析任何 HTML。
 */
export function MathText({ text, className = '' }: { text: string; className?: string }) {
  const parts = useMemo(() => splitMath(text), [text])
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.math ? <Tex key={i} math={p.value} /> : <Bold key={i} text={p.value} />,
      )}
    </span>
  )
}

function Bold({ text }: { text: string }) {
  const segs = text.split(/\*\*(.+?)\*\*/g)
  return <>{segs.map((s, i) => (i % 2 === 1 ? <strong key={i}>{s}</strong> : s))}</>
}

export function splitMath(text: string): { math: boolean; value: string }[] {
  const out: { math: boolean; value: string }[] = []
  let buf = ''
  let i = 0
  while (i < text.length) {
    if (text[i] === '\\' && text[i + 1] === '$') {
      buf += '$'
      i += 2
      continue
    }
    if (text[i] === '$') {
      const end = text.indexOf('$', i + 1)
      if (end === -1) { buf += text.slice(i); break }
      if (buf) out.push({ math: false, value: buf })
      buf = ''
      out.push({ math: true, value: text.slice(i + 1, end) })
      i = end + 1
      continue
    }
    buf += text[i]
    i++
  }
  if (buf) out.push({ math: false, value: buf })
  return out
}
