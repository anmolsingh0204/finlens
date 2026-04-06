import useStore from '../store/useStore'
import { fmt } from './helpers'

export function useFmt() {
  const currency = useStore(s => s.currency)
  const exchangeRates = useStore(s => s.exchangeRates)
  return (n) => fmt(n, currency, exchangeRates)
}