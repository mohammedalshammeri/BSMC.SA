import React from 'react'
import { View, Text } from 'react-native'
import { Colors, Spacing, FontSize } from '../../theme'
import Header from '../../components/Header'
import { Screen, Card, EmptyState } from '../../components/ui'
import { Ionicons } from '@expo/vector-icons'

export default function WhatsAppScreen() {
  return (
    <Screen scroll>
      <Header title="واتساب" color="#25D366" />
      <View style={{ padding: Spacing.md }}>
        <Card>
          <View style={{ alignItems: 'center', gap: Spacing.md }}>
            <Ionicons name="logo-whatsapp" size={48} color="#25D366" />
            <Text style={{ fontSize: FontSize.xl, fontWeight: '800', color: Colors.text }}>واتساب بزنس</Text>
            <Text style={{ fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' }}>إدارة رسائل واتساب والحملات</Text>
          </View>
        </Card>
        <EmptyState icon="chatbubbles-outline" title="لا توجد رسائل" message="ربط واتساب بزنس من لوحة التحكم" />
      </View>
    </Screen>
  )
}
