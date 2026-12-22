export const CURRENCIES = [
  { code: 'INR', country: 'India', symbol: '₹', prefix: 'Rs. ', flag: 'IN', rate: 1 },
  { code: 'USD', country: 'United States', symbol: '$', prefix: '$', flag: 'US', rate: 0.0119 },
  { code: 'GBP', country: 'United Kingdom', symbol: '£', prefix: '£', flag: 'GB', rate: 0.0094 },
  { code: 'EUR', country: 'Europe', symbol: '€', prefix: '€', flag: 'EU', rate: 0.011 },
  { code: 'CAD', country: 'Canada', symbol: 'CA$', prefix: 'CA$', flag: 'CA', rate: 0.0165 },
  { code: 'AUD', country: 'Australia', symbol: 'A$', prefix: 'A$', flag: 'AU', rate: 0.0182 },
]

export function getCurrencyMeta(code = 'INR') {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0]
}

export function formatPrice(amountInr, currencyCode = 'INR') {
  const meta = getCurrencyMeta(currencyCode)
  const converted = Number(amountInr || 0) * meta.rate
  const formatted = converted.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${meta.prefix}${formatted}`
}
