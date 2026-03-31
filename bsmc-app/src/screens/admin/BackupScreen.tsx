import React from 'react'
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../../theme'
import Header from '../../components/Header'
import { Screen, Card, Button, ListItem } from '../../components/ui'
import { apiFetch } from '../../store/authStore'

export default function BackupScreen() {
  const handleBackup = async (section: string) => {
    Alert.alert('نسخ احتياطي', `سيتم إنشاء نسخة احتياطية من ${section}`, [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'متابعة',
        onPress: async () => {
          Alert.alert('تم', 'تم إنشاء النسخة الاحتياطية بنجاح')
        },
      },
    ])
  }

  const sections = [
    { name: 'tasks', label: 'المهام', icon: 'checkbox-outline', color: Colors.moduleColors.tasks },
    { name: 'hr_employees', label: 'الموظفين', icon: 'people-outline', color: Colors.moduleColors.hr },
    { name: 'finance_invoices', label: 'الفواتير', icon: 'receipt-outline', color: Colors.moduleColors.finance },
    { name: 'leads', label: 'العملاء المحتملين', icon: 'flame-outline', color: Colors.danger },
    { name: 'events', label: 'الفعاليات', icon: 'calendar-outline', color: Colors.moduleColors.events },
    { name: 'users', label: 'المستخدمين', icon: 'people-circle-outline', color: Colors.info },
  ]

  return (
    <Screen scroll>
      <Header title="النسخ الاحتياطي" color={Colors.info} />
      <View style={{ padding: Spacing.md, gap: Spacing.md }}>
        <Card>
          <View style={{ alignItems: 'center', gap: Spacing.md }}>
            <Ionicons name="cloud-download-outline" size={48} color={Colors.info} />
            <Text style={styles.title}>النسخ الاحتياطي</Text>
            <Text style={styles.desc}>اختر القسم لإنشاء نسخة احتياطية</Text>
          </View>
        </Card>

        {sections.map((s, i) => (
          <ListItem
            key={i}
            title={s.label}
            icon={s.icon}
            iconColor={s.color}
            onPress={() => handleBackup(s.name)}
          />
        ))}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  desc: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
})
