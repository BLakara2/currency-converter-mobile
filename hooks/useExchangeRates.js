import { useState, useEffect } from 'react'

const PRIORITY_CURRENCIES = ['MGA', 'EUR', 'USD', 'GBP', 'JPY', 'CHF']

const FRANKFURTER_SUPPORTED = [
  'AUD','BGN','BRL','CAD','CHF','CNY','CZK','DKK','EUR','GBP',
  'HKD','HUF','IDR','ILS','INR','ISK','JPY','KRW','MXN','MYR',
  'NOK','NZD','PHP','PLN','RON','SEK','SGD','THB','TRY','USD','ZAR'
]

export function useExchangeRates(baseCurrency = 'MGA') {
  const [rates,       setRates]       = useState({})
  const [currencies,  setCurrencies]  = useState([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [mgaWarning,  setMgaWarning]  = useState(false)

  useEffect(() => {
    if (!baseCurrency) return

    let cancelled = false
    setLoading(true)
    setError(null)
    setMgaWarning(false)

    const API_KEY = process.env.EXPO_PUBLIC_API_KEY

    // Sans clé API, MGA (et autres devises hors BCE) ne sont pas supportés
    if (!API_KEY && !FRANKFURTER_SUPPORTED.includes(baseCurrency)) {
      setMgaWarning(true)
      setLoading(false)
      setRates({})
      setCurrencies(FRANKFURTER_SUPPORTED)
      return
    }

    const url = API_KEY
      ? `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/${baseCurrency}`
      : `https://api.frankfurter.app/latest?from=${baseCurrency}`

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then(data => {
        if (cancelled) return

        let allRates = {}
        let date = null

        if (API_KEY) {
          if (data.result !== 'success') throw new Error(data['error-type'])
          allRates = data.conversion_rates
          date     = data.time_last_update_utc?.slice(0, 16) ?? null
        } else {
          allRates = { [data.base]: 1, ...data.rates }
          date     = data.date
        }

        const allKeys = Object.keys(allRates)
        const sorted = [
          ...PRIORITY_CURRENCIES.filter(c => allKeys.includes(c)),
          ...allKeys.filter(c => !PRIORITY_CURRENCIES.includes(c)).sort(),
        ]

        setRates(allRates)
        setCurrencies(sorted)
        setLastUpdated(date)
        setLoading(false)
      })
      .catch(err => {
        if (cancelled) return
        setError(err.message)
        setLoading(false)
      })

    return () => { cancelled = true }
  }, [baseCurrency])

  return { rates, currencies, loading, error, lastUpdated, mgaWarning }
}