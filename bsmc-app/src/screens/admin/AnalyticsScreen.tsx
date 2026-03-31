import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, ScrollView, RefreshControl, Dimensions, StyleSheet } from 'react-native'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../../theme'
import Header from '../../components/Header'
import { StatCard, Card, SectionHeader, Loading } from '../../components/ui'
import { fetchSection } from '../../store/authStore'

const { width } = Dimensions.get('window')

export default function AnalyticsScreen() {
  const [stats, setStats] = useState<any>({})
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const [tasks, emps, leads, apps, events, invoices, expenses] = await Promise.all([
      fetchSection('tasks'),
      fetchSection('hr_employees'),
      fetchSection('leads'),
      fetchSection('applications'),
      fetchSection('events'),
      fetchSection('finance_invoices'),
      fetchSection('finance_expenses'),
    ])
    setStats({
      tasks: tasks.length,
      completedTasks: tasks.filter((t: any) => t.status === 'completed' || t.status === 'منجزة').length,
      employees: emps.length,
      leads: leads.length,
      applications: apps.length,
      events: events.length,
      invoices: invoices.length,
      expenses: expenses.length,
      totalRevenue: invoices.reduce((s: number, inv: any) => s + (Number(inv.amount) || Number(inv.total) || 0), 0),
      totalExpenses: expenses.reduce((s: number, exp: any) => s + (Number(exp.amount) || 0), 0),
    })
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return <Loading message="جاري تحميل التحليلات..." />

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <Header title="التحليلات" color={Colors.primary} />
      <ScrollView
        contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100, gap: Spacing.md }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}
      >
        {/* KPI Row */}
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <StatCard title="المهام" value={stats.tasks} icon="checkbox-outline" color={Colors.moduleColors.tasks} />
          <StatCard title="المنجزة" value={stats.completedTasks} icon="checkmark-circle-outline" color={Colors.success} />
          <StatCard title="الموظفين" value={stats.employees} icon="people-outline" color={Colors.moduleColors.hr} />
        </View>

        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <StatCard title="العملاء المحتملين" value={stats.leads} icon="flame-outline" color={Colors.danger} />
          <StatCard title="الطلبات" value={stats.applications} icon="mail-outline" color={Colors.warning} />
          <StatCard title="الفعاليات" value={stats.events} icon="calendar-outline" color={Colors.moduleColors.events} />
        </View>

        {/* Financial Summary */}
        <SectionHeader title="الملخص المالي" />
        <Card>
          <View style={{ gap: Spacing.md }}>
            <View style={styles.finRow}>
              <Text style={styles.finLabel}>إجمالي الإيرادات</Text>
              <Text style={[styles.finValue, { color: Colors.success }]}>
                {stats.totalRevenue?.toLocaleString()} ريال
              </Text>
            </View>
            <View style={styles.finRow}>
              <Text style={styles.finLabel}>إجمالي المصروفات</Text>
              <Text style={[styles.finValue, { color: Colors.danger }]}>
                {stats.totalExpenses?.toLocaleString()} ريال
              </Text>
            </View>
            <View style={[styles.finRow, { borderTopWidth: 1, borderTopColor: Colors.borderLight, paddingTop: Spacing.md }]}>
              <Text style={[styles.finLabel, { fontWeight: '800' }]}>صافي الربح</Text>
              <Text style={[styles.finValue, { fontWeight: '900', color: (stats.totalRevenue - stats.totalExpenses) >= 0 ? Colors.success : Colors.danger }]}>
                {(stats.totalRevenue - stats.totalExpenses)?.toLocaleString()} ريال
              </Text>
            </View>
          </View>
        </Card>

        {/* Task Completion */}
        <SectionHeader title="إنجاز المهام" />
        <Card>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>نسبة الإنجاز</Text>
            <Text style={styles.progressValue}>
              {stats.tasks ? Math.round((stats.completedTasks / stats.tasks) * 100) : 0}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, {
              width: `${stats.tasks ? Math.round((stats.completedTasks / stats.tasks) * 100) : 0}%`
            }]} />
          </View>
        </Card>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  finRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  finLabel: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: '600' },
  finValue: { fontSize: FontSize.lg, fontWeight: '800' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
  progressLabel: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: '600' },
  progressValue: { fontSize: FontSize.xl, fontWeight: '900', color: Colors.primary },
  progressBar: { height: 10, borderRadius: 5, backgroundColor: Colors.borderLight, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5, backgroundColor: Colors.primary },
})
