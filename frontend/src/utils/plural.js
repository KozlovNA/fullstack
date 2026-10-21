const rules = new Intl.PluralRules('ru')

export function plural(n, forms) {
  const rule = rules.select(n)
  let form = forms[2]

  if (rule === 'one') {
    form = forms[0]
  } else if (rule === 'few') {
    form = forms[1]
  }

  return `${n} ${form}`
}
