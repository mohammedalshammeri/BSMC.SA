import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation, DrawerActions } from '@react-navigation/native'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../../theme'
import { useAuthStore } from '../../store/authStore'
import { fetchSection } from '../../store/authStore'
import { canAccessGroup, UserRole } from '../../types/auth'
import Header from '../../components/Header'
import { StatCard, Card, SectionHeader, Badge } from '../../components/ui'

const { width } = Dimensions.get('window')

export default function DashboardScreen() {
  const { user } = useAuthStore()
  const role = user?.role || 'employee'
  const nav = useNavigation<any>()
  const [stats, setStats] = useState<any>({})
  const [refreshing, setRefreshing] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadStats = useCallback(async () => {
    try {
      const [tasks, employees, leads, apps, events, invoices] = await Promise.all([
        fetchSection('tasks'),
        fetchSection('hr_employees'),
        fetchSection('leads'),
        fetchSection('applications'),
        fetchSection('events'),
        fetchSection('finance_invoices'),
      ])
      setStats({
        tasks: tasks.length,
        employees: employees.length,
        leads: leads.length,
        applications: apps.length,
        events: events.length,
        invoices: invoices.length,
        activeTasks: tasks.filter((t: any) => t.status !== 'completed' && t.status !== 'منجزة').length,
        pendingApps: apps.filter((a: any) => a.status === 'new' || a.status === 'جديد').length,
      })
    } catch {}
    setLoading(false)
    setRefreshing(false)
  }, [])

  useEffect(() => { loadStats() }, [loadStats])

  const onRefresh = () => {
    setRefreshing(true)
    loadStats()
  }

  const quickLinks = [
    { label: 'الموارد البشرية', icon: 'people', color: Colors.moduleColors.hr, screen: 'HR', group: 'hr' },
    { label: 'إدارة العملاء', icon: 'business', color: Colors.moduleColors.crm, screen: 'CRM', group: 'crm' },
    { label: 'المالية', icon: 'wallet', color: Colors.moduleColors.finance, screen: 'Finance', group: 'finance' },
    { label: 'التسويق', icon: 'megaphone', color: Colors.moduleColors.marketing, screen: 'Marketing', group: 'content' },
    { label: 'الفعاليات', icon: 'calendar', color: Colors.moduleColors.events, screen: 'Events', group: 'content' },
    { label: 'التقارير', icon: 'bar-chart', color: Colors.info, screen: 'Reports', group: 'analytics' },
  ].filter(l => canAccessGroup(role as UserRole, l.group))

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <Header title="لوحة التحكم" subtitle={`أهلاً ${user?.name || ''}`} />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <StatCard title="المهام النشطة" value={stats.activeTasks || 0} icon="checkbox-outline" color={Colors.moduleColors.tasks} />
          <StatCard title="الموظفين" value={stats.employees || 0} icon="people-outline" color={Colors.moduleColors.hr} />
          <StatCard title="الطلبات الجديدة" value={stats.pendingApps || 0} icon="mail-outline" color={Colors.warning} />
          <StatCard title="العملاء المحتملين" value={stats.leads || 0} icon="flame-outline" color={Colors.danger} />
          <StatCard title="الفعاليات" value={stats.events || 0} icon="calendar-outline" color={Colors.moduleColors.events} />
          <StatCard title="الفواتير" value={stats.invoices || 0} icon="receipt-outline" color={Colors.moduleColors.finance} />
        </View>

        {/* Quick Links */}
        <SectionHeader title="الأقسام" />
        <View style={styles.quickGrid}>
          {quickLinks.map((link, i) => (
            <TouchableOpacity
              key={i}
              style={styles.quickCard}
              onPress={() => nav.navigate(link.screen)}
              activeOpacity={0.7}
            >
              <View style={[styles.quickIcon, { backgroundColor: link.color + '15' }]}>
                <Ionicons name={link.icon as any} size={26} color={link.color} />
              </View>
              <Text style={styles.quickLabel}>{link.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary Cards */}
        <SectionHeader title="ملخص سريع" />
        <View style={{ paddingHorizontal: Spacing.md, gap: Spacing.md }}>
          <Card>
            <View style={styles.summaryRow}>
              <View style={[styles.summaryIcon, { backgroundColor: Colors.moduleColors.tasks + '15' }]}>
                <Ionicons name="checkbox" size={20} color={Colors.moduleColors.tasks} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.summaryTitle}>المهام</Text>
                <Text style={styles.summaryValue}>{stats.activeTasks || 0} مهمة نشطة من أصل {stats.tasks || 0}</Text>
              </View>
              <Badge text={`${stats.tasks ? Math.round(((stats.tasks - (stats.activeTasks || 0)) / stats.tasks) * 100) : 0}%`} color={Colors.success} />
            </View>
          </Card>
          <Card>
            <View style={styles.summaryRow}>
              <View style={[styles.summaryIcon, { backgroundColor: Colors.warning + '15' }]}>
                <Ionicons name="mail" size={20} color={Colors.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.summaryTitle}>الطلبات</Text>
                <Text style={styles.summaryValue}>{stats.pendingApps || 0} طلب بانتظار المراجعة</Text>
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  quickCard: {
    width: (width - Spacing.md * 2 - Spacing.sm * 2) / 3,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  quickIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  quickLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'right',
  },
  summaryValue: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'right',
    marginTop: 2,
  },
})
