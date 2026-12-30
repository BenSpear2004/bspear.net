/* A browser version of the table search I wrote for AQUA. Keyword ranking (BM25) reads table and
   column names, a second ranking comes from embeddings, and rank fusion combines the two. */

export type Schema = Record<string, string[]>

const RRF_K = 60
const MAX_HOPS = 5
const STOP = new Set(
  'a an and are as at be by can each for from give has have how i id in into is list many me of on or please select show sql table tables tell that the these this those to what which with'.split(' '),
)

export function tokens(text: string): string[] {
  const out: string[] = []
  for (const word of text.toLowerCase().match(/[a-z][a-z0-9]*/g) ?? []) {
    if (STOP.has(word)) continue
    out.push(word)
    if (word.length > 4 && word.endsWith('s') && !/(ss|us)$/.test(word)) out.push(word.slice(0, -1))
  }
  return out
}

/** Ranks tables by how well their names match the words in the question. */
export function keywordRank(schema: Schema, question: string, limit = 4): string[] {
  const query = new Set(tokens(question))
  const docs = Object.entries(schema).map(([name, columns]) => {
    const words = [...tokens(name), ...tokens(name), ...tokens(name), ...columns.flatMap(tokens)]
    return { name, words }
  })
  const average = docs.reduce((n, d) => n + d.words.length, 0) / docs.length || 1
  return docs
    .map(({ name, words }) => {
      let score = 0
      for (const term of query) {
        const tf = words.filter((w) => w === term).length
        if (!tf) continue
        const df = docs.filter((d) => d.words.includes(term)).length
        const idf = Math.log1p((docs.length - df + 0.5) / (df + 0.5))
        score += (idf * tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * words.length) / average))
      }
      return { name, score }
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map((d) => d.name)
}

/** Reciprocal rank fusion: a table near the top of either list does well, and in both does best. */
export function fuse(meaning: string[], keyword: string[], limit = 4): string[] {
  const scores = new Map<string, number>()
  for (const ranking of [meaning.slice(0, limit), keyword.slice(0, limit)])
    ranking.forEach((name, i) => scores.set(name, (scores.get(name) ?? 0) + 1 / (RRF_K + i + 1)))
  const place = (name: string) => (meaning.includes(name) ? meaning.indexOf(name) : meaning.length)
  return [...scores.keys()]
    .sort((a, b) => scores.get(b)! - scores.get(a)! || place(a) - place(b) || a.localeCompare(b))
    .slice(0, limit)
}

/** Tables link through columns such as customer_id. */
export function joinGraph(schema: Schema): Map<string, Set<string>> {
  const graph = new Map(Object.keys(schema).map((name) => [name, new Set<string>()]))
  for (const [name, columns] of Object.entries(schema))
    for (const column of columns) {
      const link = column.endsWith('_id') ? column.slice(0, -3) : ''
      if (link !== name && graph.has(link)) {
        graph.get(name)!.add(link)
        graph.get(link)!.add(name)
      }
    }
  return graph
}

/** The extra tables needed so that every picked table can be joined to the first one. */
export function bridges(schema: Schema, picked: string[]): string[] {
  const graph = joinGraph(schema)
  const connected = new Set(picked.slice(0, 1))
  for (const target of picked.slice(1)) {
    const parents = new Map<string, string | null>([[target, null]])
    const queue: [string, number][] = [[target, 0]]
    while (queue.length) {
      const [name, hops] = queue.shift()!
      if (connected.has(name)) {
        for (let at: string | null = name; at; at = parents.get(at) ?? null) connected.add(at)
        break
      }
      if (hops === MAX_HOPS) continue
      for (const link of [...graph.get(name)!].sort())
        if (!parents.has(link)) {
          parents.set(link, name)
          queue.push([link, hops + 1])
        }
    }
  }
  return [...connected].filter((name) => !picked.includes(name))
}
