import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Colors, Spacing, FontSize } from '../../theme'
import Header from '../../components/Header'
import { Screen, Card, ListItem, EmptyState } from '../../components/ui'
import { Ionicons } from '@expo/vector-icons'

export default function WorkflowsScreen() {
  const workflows = [
    { title: 'طلب إجازة', icon: 'calendar-outline', color: Colors.moduleColors.hr, steps: 'الموظف → المدير → HR' },
    { title: 'طلب شراء', icon: 'cart-outline', color: Colors.moduleColors.finance, steps: 'الموظف → المدير → المالية' },
    { title: 'طلب توظيف', icon: 'person-add-outline', color: Colors.info, steps: 'HR → المدير → الإدارة' },
    { title: 'طلب صيانة', icon: 'build-outline', color: Colors.warning, steps: 'الموظف → IT → المدير' },
    { title: 'اعتماد فاتورة', icon: 'receipt-outline', color: Colors.moduleColors.finance, steps: 'المحاسب → المدير → المالية' },
  ]

  return (
    <Screen scroll>
      <Header title="سير العمل" color={Colors.moduleColors.tech} />
      <View style={{ padding: Spacing.md, gap: Spacing.sm }}>
        {workflows.map((w, i) => (
          <Card key={i}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
              <View style={[styles.wfIcon, { backgroundColor: w.color + '15' }]}>
                <Ionicons name={w.icon as any} size={22} color={w.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.wfTitle}>{w.title}</Text>
                <Text style={styles.wfSteps}>{w.steps}</Text>
              </View>
            </View>
          </Card>
        ))}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  wfIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  wfTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, textAlign: 'right' },
  wfSteps: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', marginTop: 2 },
})
