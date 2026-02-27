import CurrencyConverter from '../../components/CurrencyConverter'
import { StatusBar } from 'expo-status-bar'

export default function Index() {
  return (
    <>
      <StatusBar style="light" />
      <CurrencyConverter />
    </>
  )
}