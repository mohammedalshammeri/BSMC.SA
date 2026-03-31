import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, ScrollView, RefreshControl, StyleSheet } from 'react-native'
import { Colors, Spacing, FontSize } from '../../theme'
import Header from '../../components/Header'
import { Card, StatCard, SectionHeader, Loading } from '../../components/ui'
import { fetchSection } from '../../store/authStore'

export default function FinanceReportsScreen() {
  const [data, setData] = useState<any>({})
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const [invoices, expenses, quotes, contracts] = await Promise.all([
      fetchSection('finance_invoices'),
      fetchSection('finance_expenses'),
      fetchSection('finance_quotes'),
      fetchSection('finance_contracts'),
    ])
    const totalRevenue = invoices.reduce((s: number, i: any) => s + (Number(i.amount) || Number(i.total) || 0), 0)
    const totalExpenses = expenses.reduce((s: number, e: any) => s + (Number(e.amount) || 0), 0)

    setData({ invoices: invoices.length, expenses: expenses.length, quotes: quotes.length, contracts: contracts.length, totalRevenue, totalExpenses })
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return <Loading message="جاري التحميل..." />

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <Header title="التقارير المالية" color={Colors.primary} />
      <ScrollView contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100, gap: Spacing.md }} refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}>
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <StatCard title="الفواتير" value={data.invoices} icon="receipt-outline" color={Colors.success} />
          <StatCard title="المصروفات" value={data.expenses} icon="cash-outline" color={Colors.danger} />
        </View>
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <StatCard title="العروض" value={data.quotes} icon="document-text-outline" color={Colors.info} />
          <StatCard title="العقود" value={data.contracts} icon="reader-outline" color={Colors.moduleColors.finance} />
        </View>

        <SectionHeader title="الملخص" />
        <Card>
          <View style={{ gap: Spacing.md }}>
            <View style={styles.row}>
              <Text style={styles.label}>إجمالي الإيرادات</Text>
              <Text style={[styles.value, { color: Colors.success }]}>{data.totalRevenue?.toLocaleString()} ريال</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>إجمالي المصروفات</Text>
              <Text style={[styles.value, { color: Colors.danger }]}>{data.totalExpenses?.toLocaleString()} ريال</Text>
            </View>
            <View style={[styles.row, { borderTopWidth: 1, borderTopColor: Colors.borderLight, paddingTop: Spacing.md }]}>
              <Text style={[styles.label, { fontWeight: '800' }]}>الصافي</Text>
              <Text style={[styles.value, { fontWeight: '900', color: (data.totalRevenue - data.totalExpenses) >= 0 ? Colors.success : Colors.danger }]}>
                {((data.totalRevenue || 0) - (data.totalExpenses || 0)).toLocaleString()} ريال
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: '600' },
  value: { fontSize: FontSize.lg, fontWeight: '800' },
})
