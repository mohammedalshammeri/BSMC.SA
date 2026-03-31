import React from 'react'
import { View, TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../../theme'
import Header from '../../components/Header'
import { Screen } from '../../components/ui'

const { width } = Dimensions.get('window')
const CARD_W = (width - Spacing.md * 2 - Spacing.sm * 2) / 3

const sections = [
  { screen: 'MktCampaigns', label: 'الحملات', icon: 'megaphone-outline', color: Colors.moduleColors.marketing },
  { screen: 'MktCalendar', label: 'التقويم', icon: 'calendar-outline', color: Colors.info },
  { screen: 'MktBrandKit', label: 'ملف العلامة', icon: 'color-palette-outline', color: Colors.accent },
  { screen: 'MktCompetitors', label: 'المنافسين', icon: 'analytics-outline', color: Colors.danger },
  { screen: 'MktReports', label: 'التقارير', icon: 'bar-chart-outline', color: Colors.primary },
]

export default function MarketingHomeScreen() {
  const nav = useNavigation<any>()
  return (
    <Screen scroll>
      <Header title="التسويق" color={Colors.moduleColors.marketing} />
      <View style={styles.grid}>
        {sections.map((s, i) => (
          <TouchableOpacity key={i} style={styles.card} onPress={() => nav.navigate(s.screen)} activeOpacity={0.7}>
            <View style={[styles.icon, { backgroundColor: s.color + '15' }]}>
              <Ionicons name={s.icon as any} size={26} color={s.color} />
            </View>
            <Text style={styles.label}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: Spacing.md, gap: Spacing.sm },
  card: { width: CARD_W, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, alignItems: 'center', ...Shadow.sm, borderWidth: 1, borderColor: Colors.borderLight },
  icon: { width: 48, height: 48, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  label: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.text, textAlign: 'center' },
})
