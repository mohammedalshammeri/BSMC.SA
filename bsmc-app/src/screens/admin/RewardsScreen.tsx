import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Colors, Spacing, FontSize } from '../../theme'
import Header from '../../components/Header'
import { Screen, Card, EmptyState } from '../../components/ui'
import { Ionicons } from '@expo/vector-icons'

export default function RewardsScreen() {
  return (
    <Screen scroll>
      <Header title="المكافآت" color={Colors.warning} />
      <View style={{ padding: Spacing.md }}>
        <Card>
          <View style={{ alignItems: 'center', gap: Spacing.md }}>
            <Ionicons name="trophy-outline" size={48} color={Colors.warning} />
            <Text style={styles.title}>نظام المكافآت</Text>
            <Text style={styles.desc}>إدارة مكافآت وتحفيز الموظفين</Text>
          </View>
        </Card>
        <EmptyState icon="trophy-outline" title="لا توجد مكافآت حالياً" message="أضف مكافآت جديدة من لوحة التحكم" />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  desc: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
})
