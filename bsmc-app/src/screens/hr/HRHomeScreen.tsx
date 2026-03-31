import React from 'react'
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../../theme'
import Header from '../../components/Header'
import { Screen } from '../../components/ui'

const { width } = Dimensions.get('window')
const CARD_W = (width - Spacing.md * 2 - Spacing.sm * 2) / 3

const sections = [
  { screen: 'HREmployees', label: 'الموظفين', icon: 'people-outline', color: Colors.moduleColors.hr },
  { screen: 'HRAttendance', label: 'الحضور', icon: 'time-outline', color: Colors.info },
  { screen: 'HRLeaves', label: 'الإجازات', icon: 'calendar-outline', color: Colors.success },
  { screen: 'HRPayroll', label: 'الرواتب', icon: 'cash-outline', color: Colors.moduleColors.finance },
  { screen: 'HRPerformance', label: 'الأداء', icon: 'trending-up-outline', color: Colors.warning },
  { screen: 'HRLoans', label: 'القروض', icon: 'card-outline', color: Colors.danger },
  { screen: 'HRWarnings', label: 'الإنذارات', icon: 'warning-outline', color: Colors.danger },
  { screen: 'HRDocuments', label: 'المستندات', icon: 'document-text-outline', color: Colors.primary },
  { screen: 'HROnboarding', label: 'التوظيف', icon: 'person-add-outline', color: Colors.accent },
  { screen: 'HRRequests', label: 'الطلبات', icon: 'mail-open-outline', color: Colors.moduleColors.tasks },
]

export default function HRHomeScreen() {
  const nav = useNavigation<any>()

  return (
    <Screen scroll>
      <Header title="الموارد البشرية" color={Colors.moduleColors.hr} />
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
  card: {
    width: CARD_W, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg,
    padding: Spacing.md, alignItems: 'center', ...Shadow.sm, borderWidth: 1, borderColor: Colors.borderLight,
  },
  icon: { width: 48, height: 48, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  label: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.text, textAlign: 'center' },
})
