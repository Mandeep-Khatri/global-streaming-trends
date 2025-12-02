import html2canvas from 'html2canvas'

export async function downloadElementAsJpg(element: HTMLElement, filename = 'global-streaming-trends.jpg') {
  const canvas = await html2canvas(element, {
    backgroundColor: '#141414',
    scale: Math.min(2, window.devicePixelRatio || 1.5),
    useCORS: true,
    logging: false
  })
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}


