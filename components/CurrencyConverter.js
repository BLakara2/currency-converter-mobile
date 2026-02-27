import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Platform,
  useWindowDimensions,
  StatusBar,
} from 'react-native'
import { Picker } from '@react-native-picker/picker'
import { useExchangeRates } from '../hooks/useExchangeRates'

/* ── Couleurs ── */
const C = {
  bg:          '#0F0F1A',
  card:        '#1A1A2E',
  cardBorder:  '#2A2A4A',
  accent:      '#7C6AF7',
  accentLight: '#A594F9',
  success:     '#4ADE80',
  text:        '#F0EFFF',
  textMuted:   '#8888AA',
  input:       '#12122A',
  inputBorder: '#2E2E50',
  error:       '#FF6B6B',
  warning:     '#F59E0B',
  white:       '#FFFFFF',
}

/* ── Drapeau emoji ── */
const FLAG = code => {
  if (!code || code.length < 2) return '🌐'
  if (code === 'MGA') return '🇲🇬'
  const base = 0x1F1E6
  return String.fromCodePoint(
    base + (code.charCodeAt(0) - 65),
    base + (code.charCodeAt(1) - 65)
  )
}

/* ── Responsive helpers ── */
const isTablet    = (width)         => width >= 768
const isLarge     = (width)         => width >= 1024
const isLandscape = (width, height) => width > height
const isShort     = (height)        => height < 600   // landscape phone

export default function CurrencyConverter() {
  const { width, height } = useWindowDimensions()
  const tablet    = isTablet(width)
  const large     = isLarge(width)
  const landscape = isLandscape(width, height)
  const short     = isShort(height)

  const [amount, setAmount] = useState('1')
  const [from,   setFrom]   = useState('MGA')
  const [to,     setTo]     = useState('EUR')

  const { rates, currencies, loading, error, lastUpdated, mgaWarning } = useExchangeRates(from)

  const numAmount = parseFloat(amount) || 0
  const converted = rates[to] != null
    ? (numAmount * rates[to]).toLocaleString('fr-FR', { maximumFractionDigits: 4 })
    : null
  const rate = rates[to] != null ? rates[to].toFixed(6) : null

  const handleSwap = () => { setFrom(to); setTo(from) }

  const handleAmountChange = val => {
    if (val === '' || /^\d*[.,]?\d*$/.test(val)) setAmount(val)
  }

  /* ── Tailles dynamiques selon l'écran ── */
  // En landscape phone : on réduit tout pour tenir dans la hauteur
  const s = {
    titleSize:    large ? 48 : tablet ? 40 : short ? 22 : 32,
    titleLine:    large ? 58 : tablet ? 50 : short ? 28 : 40,
    inputSize:    large ? 32 : tablet ? 28 : short ? 18 : 22,
    resultBig:    large ? 64 : tablet ? 52 : short ? 32 : 42,
    resultCurr:   large ? 32 : tablet ? 26 : short ? 18 : 22,
    resultFrom:   large ? 22 : tablet ? 18 : short ? 14 : 16,
    padding:      large ? 40 : tablet ? 32 : short ? 12 : 20,
    cardPad:      large ? 32 : tablet ? 24 : short ? 12 : 20,
    cardRadius:   large ? 28 : tablet ? 24 : short ? 14 : 20,
    swapSize:     large ? 56 : tablet ? 50 : short ? 36 : 42,
    swapFont:     large ? 24 : tablet ? 22 : short ? 15 : 18,
    pickerHeight: large ? 56 : tablet ? 50 : short ? 36 : 44,
    eyebrow:      large ? 14 : tablet ? 13 : short ? 10 : 12,
    label:        large ? 13 : tablet ? 12 : short ? 10 : 12,
    footerSize:   large ? 13 : tablet ? 12 : short ? 10 : 11,
    maxWidth:     large ? 800 : tablet ? 640 : landscape ? 560 : '100%',
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { padding: s.padding, paddingBottom: s.padding * 2 }
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Centrage tablette/desktop ── */}
        <View style={[styles.inner, { maxWidth: s.maxWidth }]}>

          {/* ── En-tête ── (masqué en landscape phone pour gagner de la place) ── */}
          <View style={[styles.header, short && { marginBottom: 10, marginTop: 0 }]}>
            {!short && (
              <Text style={[styles.eyebrow, { fontSize: s.eyebrow }]}>
                Taux officiels en temps réel
              </Text>
            )}
            <Text style={[styles.title, { fontSize: s.titleSize, lineHeight: s.titleLine }]}>
              {short ? '💱 ' : 'Convertisseur\n'}
              <Text style={styles.titleAccent}>{short ? 'Convertisseur' : 'de monnaies'}</Text>
            </Text>
            {lastUpdated && (
              <Text style={styles.date}>Mis à jour le {lastUpdated}</Text>
            )}
          </View>

          {/* ── Erreur ── */}
          {error && (
            <View style={styles.errorBanner} accessibilityRole="alert">
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          )}

          {/* ── Warning MGA ── */}
          {mgaWarning && (
            <View style={styles.warningBanner}>
              <Text style={styles.warningText}>
                🇲🇬 MGA non disponible sans clé API.{'\n'}
                Ajoute ta clé dans .env pour activer toutes les devises.
              </Text>
            </View>
          )}

          {/* ── Card formulaire ── */}
          <View style={[styles.card, { padding: s.cardPad, borderRadius: s.cardRadius, marginBottom: tablet ? 20 : 16 }]}>

            {/* Montant */}
            <Text style={[styles.label, { fontSize: s.label }]}>Montant</Text>
            <TextInput
              style={[styles.input, { fontSize: s.inputSize, padding: tablet ? 18 : 14 }]}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={handleAmountChange}
              placeholder="0.00"
              placeholderTextColor={C.textMuted}
              accessibilityLabel="Montant à convertir"
              selectionColor={C.accent}
            />

            {/* Devises */}
            <View style={styles.currencyRow}>

              {/* De */}
              <View style={[styles.pickerCard, { borderRadius: tablet ? 16 : 12 }]}>
                <Text style={[styles.label, { fontSize: s.label }]}>De</Text>
                <View style={styles.flagRow}>
                  <Text style={[styles.flagEmoji, { fontSize: tablet ? 26 : 20 }]}>{FLAG(from)}</Text>
                  <Text style={[styles.currencyCode, { fontSize: tablet ? 20 : 16 }]}>{from}</Text>
                </View>
                <View style={styles.pickerWrap}>
                  <Picker
                    selectedValue={from}
                    onValueChange={val => setFrom(val)}
                    style={[styles.picker, { height: s.pickerHeight }]}
                    dropdownIconColor={C.accent}
                    accessibilityLabel="Devise source"
                    enabled={!loading && currencies.length > 0}
                  >
                    {currencies.map(c => (
                      <Picker.Item
                        key={c}
                        label={`${FLAG(c)}  ${c}`}
                        value={c}
                        color={Platform.OS === 'android' ? C.text : undefined}
                        style={tablet ? { fontSize: 16 } : undefined}
                      />
                    ))}
                  </Picker>
                </View>
              </View>

              {/* Swap */}
              <TouchableOpacity
                style={[
                  styles.swapBtn,
                  {
                    width: s.swapSize,
                    height: s.swapSize,
                    borderRadius: s.swapSize / 2,
                  },
                  loading && styles.swapBtnDisabled
                ]}
                onPress={handleSwap}
                disabled={loading}
                accessibilityLabel="Inverser les deux devises"
                accessibilityRole="button"
              >
                <Text style={[styles.swapIcon, { fontSize: s.swapFont }]}>⇄</Text>
              </TouchableOpacity>

              {/* Vers */}
              <View style={[styles.pickerCard, { borderRadius: tablet ? 16 : 12 }]}>
                <Text style={[styles.label, { fontSize: s.label }]}>Vers</Text>
                <View style={styles.flagRow}>
                  <Text style={[styles.flagEmoji, { fontSize: tablet ? 26 : 20 }]}>{FLAG(to)}</Text>
                  <Text style={[styles.currencyCode, { fontSize: tablet ? 20 : 16 }]}>{to}</Text>
                </View>
                <View style={styles.pickerWrap}>
                  <Picker
                    selectedValue={to}
                    onValueChange={val => setTo(val)}
                    style={[styles.picker, { height: s.pickerHeight }]}
                    dropdownIconColor={C.accent}
                    accessibilityLabel="Devise cible"
                    enabled={!loading && currencies.length > 0}
                  >
                    {currencies.map(c => (
                      <Picker.Item
                        key={c}
                        label={`${FLAG(c)}  ${c}`}
                        value={c}
                        color={Platform.OS === 'android' ? C.text : undefined}
                        style={tablet ? { fontSize: 16 } : undefined}
                      />
                    ))}
                  </Picker>
                </View>
              </View>

            </View>
          </View>

          {/* ── Résultat ── */}
          <View
            style={[
              styles.resultCard,
              {
                padding:       tablet ? 36 : 28,
                borderRadius:  s.cardRadius,
                marginBottom:  tablet ? 24 : 20,
              }
            ]}
            accessible
            accessibilityLiveRegion="polite"
            accessibilityLabel={
              converted
                ? `${amount} ${from} équivaut à ${converted} ${to}`
                : 'Saisissez un montant'
            }
          >
            {loading ? (
              <View style={styles.loaderWrap}>
                <ActivityIndicator size={tablet ? 'large' : 'large'} color={C.accent} />
                <Text style={[styles.loadingText, { fontSize: tablet ? 16 : 14 }]}>
                  Chargement des taux…
                </Text>
              </View>
            ) : converted !== null && numAmount > 0 ? (
              <>
                <Text style={[styles.resultFrom, { fontSize: s.resultFrom }]}>
                  {numAmount.toLocaleString('fr-FR')} {from}
                </Text>
                <Text style={[styles.resultEquals, { fontSize: tablet ? 36 : 28 }]}>
                  =
                </Text>
                <Text style={[styles.resultTo, { fontSize: s.resultBig, lineHeight: s.resultBig * 1.2 }]}>
                  {converted}{'\n'}
                  <Text style={[styles.resultToCurrency, { fontSize: s.resultCurr }]}>
                    {to}
                  </Text>
                </Text>
                {rate && (
                  <Text style={[styles.resultRate, { fontSize: tablet ? 15 : 13 }]}>
                    1 {from} = <Text style={styles.resultRateValue}>{rate}</Text> {to}
                  </Text>
                )}
              </>
            ) : (
              <Text style={[styles.placeholder, { fontSize: tablet ? 18 : 16 }]}>
                Saisissez un montant 👆
              </Text>
            )}
          </View>

          {/* ── Footer ── */}
          <Text style={[styles.footer, { fontSize: s.footerSize }]}>
            Source : exchangerate-api.com · 170+ devises dont 🇲🇬 MGA
          </Text>

        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
  },

  /* Header */
  header: {
    marginBottom: 24,
    marginTop: 8,
  },
  eyebrow: {
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: C.accent,
    marginBottom: 6,
  },
  title: {
    fontWeight: '700',
    color: C.text,
  },
  titleAccent: {
    color: C.accentLight,
    fontStyle: 'italic',
  },
  date: {
    marginTop: 8,
    fontSize: 12,
    color: C.textMuted,
  },

  /* Banners */
  errorBanner: {
    backgroundColor: '#FF6B6B22',
    borderWidth: 1,
    borderColor: C.error,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: C.error,
    fontSize: 14,
  },
  warningBanner: {
    backgroundColor: '#F59E0B22',
    borderWidth: 1,
    borderColor: C.warning,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  warningText: {
    color: C.warning,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },

  /* Card formulaire */
  card: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  label: {
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: C.textMuted,
    marginBottom: 8,
  },
  input: {
    backgroundColor: C.input,
    borderWidth: 1,
    borderColor: C.inputBorder,
    borderRadius: 12,
    fontWeight: '600',
    color: C.text,
    marginBottom: 20,
  },

  /* Currency row */
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pickerCard: {
    flex: 1,
    backgroundColor: C.input,
    borderWidth: 1,
    borderColor: C.inputBorder,
    padding: 10,
  },
  flagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  flagEmoji: {},
  currencyCode: {
    fontWeight: '700',
    color: C.text,
  },
  pickerWrap: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    color: C.text,
    marginTop: -8,
    marginBottom: -8,
  },

  /* Swap */
  swapBtn: {
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  swapBtnDisabled: {
    opacity: 0.4,
  },
  swapIcon: {
    color: C.white,
    fontWeight: '700',
  },

  /* Résultat */
  resultCard: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.accent + '44',
    alignItems: 'center',
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  loaderWrap: {
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: C.textMuted,
  },
  resultFrom: {
    color: C.textMuted,
    marginBottom: 4,
  },
  resultEquals: {
    color: C.accent,
    fontWeight: '300',
    marginVertical: 4,
  },
  resultTo: {
    fontWeight: '800',
    color: C.success,
    textAlign: 'center',
  },
  resultToCurrency: {
    fontWeight: '600',
    color: C.accentLight,
  },
  resultRate: {
    marginTop: 16,
    color: C.textMuted,
  },
  resultRateValue: {
    color: C.text,
    fontWeight: '600',
  },
  placeholder: {
    color: C.textMuted,
    fontStyle: 'italic',
  },

  /* Footer */
  footer: {
    textAlign: 'center',
    color: C.textMuted,
  },
})