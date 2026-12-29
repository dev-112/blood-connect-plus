import { useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { scrollToSection, updateFilters } from '../services/drilldown'

export function useDirectoryFilters(section, ready) {
  const [params, setParams] = useSearchParams()
  const { hash } = useLocation()

  useEffect(() => {
    if (ready && hash === '#' + section) scrollToSection(section)
  }, [ready, hash, section])

  return {
    params,
    value: key => params.get(key) || '',
    change: (key, value) => setParams(updateFilters(params, { [key]: value }), { replace: true }),
    clear: () => setParams({}),
    drill: (filters = {}) => {
      setParams(updateFilters({}, filters))
      scrollToSection(section)
    }
  }
}
