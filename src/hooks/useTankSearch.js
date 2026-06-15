import { useMemo, useState } from 'react'
import Fuse from 'fuse.js'

export function useTankSearch(tanks, searchKeys = ['Tank Name']) {
  const [query, setQuery] = useState('')

  const fuse = useMemo(
    () => new Fuse(tanks, { keys: searchKeys, threshold: 0.4, ignoreLocation: true }),
    [tanks, searchKeys],
  )

  const results = useMemo(() => {
    if (!query.trim()) return tanks
    return fuse.search(query).map((result) => result.item)
  }, [fuse, query, tanks])

  return { query, setQuery, results }
}
