try {
  const theme=localStorage.getItem('sc-theme')
  const size=localStorage.getItem('sc-type')
  document.documentElement.dataset.light=theme||'day'
  document.documentElement.dataset.size=size||'1'
}catch {}
