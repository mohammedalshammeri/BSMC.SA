import React from 'react'
import { View, TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../../theme'
import Header from '../../components/Header'
import { Screen } from '../../components/ui'

const { width } = Dimensions.get('window')
const CARD_W = (width - Spacing.md * 2 - Spacing.sm) / 2

const sections = [
  { screen: 'CRMClients', label: 'العملاء', icon: 'business-outline', color: Colors.moduleColors.crm },
  { screen: 'CRMDeals', label: 'الصفقات', icon: 'trending-up-outline', color: Colors.success },
  { screen: 'CRMEmailTemplates', label: 'قوالب البريد', icon: 'mail-outline', color: Colors.info },
]

export default function CRMHomeScreen() {
  const nav = useNavigation<any>()
  return (
    <Screen scroll>
      <Header title="إدارة العملاء" color={Colors.moduleColors.crm} />
      <View style={styles.grid}>
        {sections.map((s, i) => (
          <TouchableOpacity key={i} style={styles.card} onPress={() => nav.navigate(s.screen)} activeOpacity={0.7}>
            <View style={[styles.icon, { backgroundColor: s.color + '15' }]}>
              <Ionicons name={s.icon as any} size={28} color={s.color} />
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
  card: { width: CARD_W, backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, alignItems: 'center', ...Shadow.sm, borderWidth: 1, borderColor: Colors.borderLight },
  icon: { width: 56, height: 56, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  label: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
})
