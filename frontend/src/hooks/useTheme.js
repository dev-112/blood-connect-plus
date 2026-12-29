import { useEffect,useState } from 'react'
const options = ['dark','light','system']
export function useTheme() {
  const [theme,setTheme] = useState(() => {
    try { const value=localStorage.getItem('theme'); return options.includes(value) ? value : 'dark' }
    catch { return 'dark' }
  })
  useEffect(()=>{
    const query=matchMedia('(prefers-color-scheme: dark)')
    const apply=()=>{document.documentElement.dataset.theme=theme==='system'?(query.matches?'dark':'light'):theme}
    apply()
    try { localStorage.setItem('theme',theme) } catch { /* Theme remains usable. */ }
    query.addEventListener('change',apply)
    return ()=>query.removeEventListener('change',apply)
  },[theme])
  return {theme,setTheme}
}
