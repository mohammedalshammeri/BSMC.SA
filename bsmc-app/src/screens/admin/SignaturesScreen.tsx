import React from 'react'
import { View, Text } from 'react-native'
import { Colors, Spacing, FontSize } from '../../theme'
import Header from '../../components/Header'
import { Screen, Card, EmptyState } from '../../components/ui'
import { Ionicons } from '@expo/vector-icons'

export default function SignaturesScreen() {
  return (
    <Screen scroll>
      <Header title="التوقيعات الإلكترونية" color={Colors.success} />
      <View style={{ padding: Spacing.md }}>
        <Card>
          <View style={{ alignItems: 'center', gap: Spacing.md }}>
            <Ionicons name="create-outline" size={48} color={Colors.success} />
            <Text style={{ fontSize: FontSize.xl, fontWeight: '800', color: Colors.text }}>التوقيعات</Text>
            <Text style={{ fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' }}>إدارة التوقيعات الإلكترونية والمستندات</Text>
          </View>
        </Card>
        <EmptyState icon="create-outline" title="لا توجد توقيعات" message="أنشئ توقيعات جديدة من لوحة التحكم" />
      </View>
    </Screen>
  )
}
