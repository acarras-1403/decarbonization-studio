// jsPDF and the report writer are loaded on demand, so neither sits in the
// first paint bundle (build lesson 15).

export async function downloadReport(model) {
  const { buildReport, reportFileName } = await import('./report.js')
  const blob = await buildReport(model)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = reportFileName()
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
