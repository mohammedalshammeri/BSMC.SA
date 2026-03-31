import React from 'react'
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle, TextInput,
  TextInputProps, RefreshControl, FlatList, ScrollView,
  I18nManager,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../theme'

I18nManager.allowRTL(true)
I18nManager.forceRTL(true)

/* ── Screen Wrapper ─────────────────────────────────────── */
export function Screen({ children, style, scroll = false, refreshing, onRefresh }: {
  children: React.ReactNode
  style?: ViewStyle
  scroll?: boolean
  refreshing?: boolean
  onRefresh?: () => void
}) {
  if (scroll) {
    return (
      <ScrollView
        style={[styles.screen, style]}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={Colors.primary} /> : undefined}
      >
        {children}
      </ScrollView>
    )
  }
  return <View style={[styles.screen, style]}>{children}</View>
}

/* ── Card ───────────────────────────────────────────────── */
export function Card({ children, style, onPress }: {
  children: React.ReactNode
  style?: ViewStyle
  onPress?: () => void
}) {
  const content = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  )
  if (onPress) {
    return <TouchableOpacity onPress={onPress} activeOpacity={0.7}>{content}</TouchableOpacity>
  }
  return content
}

/* ── Button ─────────────────────────────────────────────── */
export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style }: {
  title: string
  onPress: () => void
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost'
  loading?: boolean
  disabled?: boolean
  icon?: string
  style?: ViewStyle
}) {
  const bg = variant === 'primary' ? Colors.primary
    : variant === 'secondary' ? Colors.textSecondary
    : variant === 'danger' ? Colors.danger
    : 'transparent'

  const textColor = variant === 'outline' || variant === 'ghost' ? Colors.primary : Colors.textWhite
  const borderColor = variant === 'outline' ? Colors.primary : 'transparent'

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading || disabled}
      activeOpacity={0.7}
      style={[styles.button, {
        backgroundColor: bg,
        borderColor,
        borderWidth: variant === 'outline' ? 1.5 : 0,
        opacity: disabled ? 0.4 : 1,
      }, style]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {icon && <Ionicons name={icon as any} size={18} color={textColor} />}
          <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

/* ── Input ──────────────────────────────────────────────── */
export function Input({ label, error, icon, containerStyle, ...props }: TextInputProps & {
  label?: string
  error?: string
  icon?: string
  containerStyle?: ViewStyle
}) {
  return (
    <View style={[{ marginBottom: Spacing.md }, containerStyle]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={[styles.inputContainer, error ? { borderColor: Colors.danger } : {}]}>
        {icon && <Ionicons name={icon as any} size={18} color={Colors.textMuted} style={{ marginLeft: 8 }} />}
        <TextInput
          placeholderTextColor={Colors.textMuted}
          style={styles.input}
          textAlign="right"
          {...props}
        />
      </View>
      {error && <Text style={styles.inputError}>{error}</Text>}
    </View>
  )
}

/* ── Badge ──────────────────────────────────────────────── */
export function Badge({ text, color = Colors.primary, textColor = '#fff' }: {
  text: string
  color?: string
  textColor?: string
}) {
  return (
    <View style={[styles.badge, { backgroundColor: color + '15' }]}>
      <Text style={[styles.badgeText, { color }]}>{text}</Text>
    </View>
  )
}

/* ── Stat Card ──────────────────────────────────────────── */
export function StatCard({ title, value, icon, color = Colors.primary, onPress }: {
  title: string
  value: string | number
  icon: string
  color?: string
  onPress?: () => void
}) {
  return (
    <Card style={styles.statCard} onPress={onPress}>
      <View style={[styles.statIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </Card>
  )
}

/* ── Section Header ─────────────────────────────────────── */
export function SectionHeader({ title, action, onAction }: {
  title: string
  action?: string
  onAction?: () => void
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

/* ── Empty State ────────────────────────────────────────── */
export function EmptyState({ icon = 'file-tray-outline', title, message }: {
  icon?: string
  title: string
  message?: string
}) {
  return (
    <View style={styles.emptyState}>
      <Ionicons name={icon as any} size={56} color={Colors.textMuted} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {message && <Text style={styles.emptyMessage}>{message}</Text>}
    </View>
  )
}

/* ── Loading ────────────────────────────────────────────── */
export function Loading({ message }: { message?: string }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color={Colors.primary} />
      {message && <Text style={styles.loadingText}>{message}</Text>}
    </View>
  )
}

/* ── List Item ──────────────────────────────────────────── */
export function ListItem({ title, subtitle, icon, iconColor, right, onPress, badge }: {
  title: string
  subtitle?: string
  icon?: string
  iconColor?: string
  right?: React.ReactNode
  onPress?: () => void
  badge?: string
}) {
  return (
    <TouchableOpacity style={styles.listItem} onPress={onPress} activeOpacity={0.6} disabled={!onPress}>
      {icon && (
        <View style={[styles.listItemIcon, { backgroundColor: (iconColor || Colors.primary) + '15' }]}>
          <Ionicons name={icon as any} size={20} color={iconColor || Colors.primary} />
        </View>
      )}
      <View style={styles.listItemContent}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={styles.listItemTitle}>{title}</Text>
          {badge && <Badge text={badge} />}
        </View>
        {subtitle && <Text style={styles.listItemSubtitle}>{subtitle}</Text>}
      </View>
      {right || (onPress && <Ionicons name="chevron-back" size={18} color={Colors.textMuted} />)}
    </TouchableOpacity>
  )
}

/* ── Styles ─────────────────────────────────────────────── */
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  button: {
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  buttonText: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  inputLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 6,
    textAlign: 'right',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
    textAlign: 'right',
  },
  inputError: {
    fontSize: FontSize.xs,
    color: Colors.danger,
    marginTop: 4,
    textAlign: 'right',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
    minWidth: 100,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    color: Colors.text,
  },
  statTitle: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.text,
  },
  sectionAction: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl * 2,
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  emptyMessage: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    maxWidth: 260,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.surface,
  },
  listItemIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'right',
  },
  listItemSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
    textAlign: 'right',
  },
})
