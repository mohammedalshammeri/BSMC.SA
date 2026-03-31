import React, { useState } from 'react'
import { View, Text, Alert, StyleSheet } from 'react-native'
import { Colors, Spacing, FontSize, BorderRadius } from '../../theme'
import Header from '../../components/Header'
import { Screen, Card, Button, Input } from '../../components/ui'

const SECTIONS = [
  'tasks', 'hr_employees', 'hr_attendance', 'hr_leaves', 'hr_payroll',
  'finance_invoices', 'finance_expenses', 'leads', 'applications', 'events',
]

export default function GeneratorScreen() {
  const [selectedSection, setSelectedSection] = useState('')

  return (
    <Screen scroll>
      <Header title="منشئ التقارير" color={Colors.primary} />
      <View style={{ padding: Spacing.md, gap: Spacing.md }}>
        <Card>
          <Text style={styles.title}>إنشاء تقرير جديد</Text>
          <Text style={styles.desc}>اختر القسم وحدد المعايير لإنشاء تقرير مخصص</Text>
        </Card>

        <Card>
          <Text style={styles.label}>اختر القسم</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {SECTIONS.map(s => (
              <Button
                key={s}
                title={s.replace(/_/g, ' ')}
                variant={selectedSection === s ? 'primary' : 'outline'}
                onPress={() => setSelectedSection(s)}
                style={{ paddingHorizontal: 12, height: 36 }}
              />
            ))}
          </View>
        </Card>

        <Button
          title="إنشاء التقرير"
          onPress={() => Alert.alert('تم', `سيتم إنشاء تقرير ${selectedSection}`)}
          disabled={!selectedSection}
          icon="document-text-outline"
        />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text, textAlign: 'center' },
  desc: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center', marginTop: 4 },
  label: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, textAlign: 'right' },
})
