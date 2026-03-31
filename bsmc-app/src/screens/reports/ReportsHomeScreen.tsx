import React from 'react'
import { View, TouchableOpacity, Text, Dimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../../theme'
import Header from '../../components/Header'
import { Screen, Card } from '../../components/ui'

const { width } = Dimensions.get('window')

export default function ReportsHomeScreen() {
  const nav = useNavigation<any>()
  return (
    <Screen scroll>
      <Header title="التقارير" color={Colors.info} />
      <View style={{ padding: Spacing.md, gap: Spacing.md }}>
        <TouchableOpacity onPress={() => nav.navigate('ReportsGenerator')} activeOpacity={0.7}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
              <View style={{ width: 56, height: 56, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary + '15', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="construct-outline" size={28} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, textAlign: 'right' }}>منشئ التقارير</Text>
                <Text style={{ fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', marginTop: 2 }}>إنشاء تقارير مخصصة</Text>
              </View>
              <Ionicons name="chevron-back" size={20} color={Colors.textMuted} />
            </View>
          </Card>
        </TouchableOpacity>
      </View>
    </Screen>
  )
}
