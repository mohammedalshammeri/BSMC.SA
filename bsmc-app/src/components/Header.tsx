import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity, StatusBar, Platform } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation, DrawerActions } from '@react-navigation/native'
import { Colors, Spacing, FontSize, Shadow } from '../theme'

interface Props {
  title: string
  subtitle?: string
  showDrawer?: boolean
  showBack?: boolean
  right?: React.ReactNode
  color?: string
}

export default function Header({ title, subtitle, showDrawer = true, showBack, right, color }: Props) {
  const nav = useNavigation<any>()
  const bg = color || Colors.primaryDark

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle="light-content" backgroundColor={bg} />
      <View style={styles.inner}>
        <View style={styles.left}>
          {showBack && (
            <TouchableOpacity onPress={() => nav.goBack()} style={styles.btn}>
              <Ionicons name="arrow-forward" size={22} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.center}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        <View style={styles.right}>
          {right}
          {showDrawer && (
            <TouchableOpacity
              onPress={() => nav.dispatch(DrawerActions.toggleDrawer())}
              style={styles.btn}
            >
              <Ionicons name="menu" size={24} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  )
}

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 48 : StatusBar.currentHeight || 24

const styles = StyleSheet.create({
  container: {
    paddingTop: STATUSBAR_HEIGHT,
    ...Shadow.sm,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
    paddingHorizontal: Spacing.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 40,
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 40,
    justifyContent: 'flex-end',
    gap: 4,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: '#fff',
  },
  subtitle: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 1,
  },
  btn: {
    padding: 6,
  },
})
