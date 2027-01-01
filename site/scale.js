// Work in eighths so mixed numbers stay exact.
const fractions = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞']
const quantity = /^(?:(\d+)([⅛¼⅜½⅝¾⅞]?)|([⅛¼⅜½⅝¾⅞]))$/
function multiply(value, factor) {
  const [, whole, part, fraction] = quantity.exec(value)
  const units = (Number(whole || 0) * 8 + fractions.indexOf(part || fraction || '')) * factor
  return (Math.floor(units / 8) || '') + fractions[units % 8]
}

function scaleAmount(text, factor) {
  if (factor === 1) return text
  // Ratios and individual package sizes stay fixed.
  if (text === '¾ of the milk listed for both boxes') return '¾ of the total milk listed for all boxes'
  if (/^One .+ pan$/.test(text)) return text.replace(/^One/, factor === 2 ? 'Two' : 'Three') + 's'
  return text.replace(/^(About )?([\d⅛¼⅜½⅝¾⅞]+(?:[–-][\d⅛¼⅜½⅝¾⅞]+)?)(?=\s|$)/,
    (_, prefix = '', amount) => {
      const parts = amount.split(/[–-]/)
      if (!parts.every(p => quantity.test(p))) return _
      return prefix + parts.map(p => multiply(p, factor)).join('–')
    })
    .replace(/^(\d+|\d*[⅛¼⅜½⅝¾⅞]) (cup|can|onion|egg|box)\b/,
      (_, n, unit) => n === '1' || !/^\d/.test(n) ? _ : n + ' ' + unit + (unit === 'box' ? 'es' : 's'))
    .replace(/\((\d+) cups\)/, (_, n) => '(' + n * factor + ' cups)')
    .replace(/^(\d+ \([^)]+\)) bag /, '$1 bags ')
    .replace(/ or (\d+)–(\d+) large marshmallows/, (_, low, high) =>
      ' or ' + low * factor + '–' + high * factor + ' large marshmallows')
    .replace('(whole box)', '(' + factor + ' whole boxes)')
}

function scaledStep(step, factor) {
  return step.replace('1 tbsp masa harina', scaleAmount('1 tbsp masa harina', factor))
}
