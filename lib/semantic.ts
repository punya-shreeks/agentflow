// Semantic linking and outdated content detection (lightweight heuristics)
export interface DocMeta {
  id: string
  name: string
  uploadedAt?: string
}

export interface SemanticLink {
  a: string
  b: string
  score: number // 0-1
}

export function suggestSemanticLinks(docs: DocMeta[]): SemanticLink[] {
  const toks = (s: string) => (s || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  const links: SemanticLink[] = []
  for (let i = 0; i < docs.length; i++) {
    for (let j = i + 1; j < docs.length; j++) {
      const ta = new Set(toks(docs[i].name))
      const tb = new Set(toks(docs[j].name))
      const inter = [...ta].filter((t) => tb.has(t))
      const uni = new Set([...ta, ...tb])
      const jacc = uni.size ? inter.length / uni.size : 0
      if (jacc >= 0.2) links.push({ a: docs[i].id, b: docs[j].id, score: Number(jacc.toFixed(2)) })
    }
  }
  return links.sort((x, y) => y.score - x.score).slice(0, 20)
}

export function detectOutdated(docs: DocMeta[], days = 180): string[] {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
  return docs
    .filter((d) => {
      const t = d.uploadedAt ? new Date(d.uploadedAt).getTime() : Date.now()
      return t < cutoff || /(^|[^a-z])v(\d+)(?:\.|-|$)/i.test(d.name)
    })
    .map((d) => d.id)
}