import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native'
import { Colors, Spacing, FontSize, BorderRadius } from '../../theme'
import { useAuthStore, fetchSection } from '../../store/authStore'
import Header from '../../components/Header'
import { Card, StatCard, Badge, EmptyState, Loading, SectionHeader } from '../../components/ui'

export default function MyDashboardScreen() {
  const { user } = useAuthStore()
  const [tasks, setTasks] = useState<any[]>([])
  const [leaves, setLeaves] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    const [t, l] = await Promise.all([
      fetchSection('tasks'),
      fetchSection('hr_leaves'),
    ])
    // Filter tasks assigned to current user (by name match)
    const myTasks = t.filter((task: any) =>
      task.assignee === user?.name || task.assignedTo === user?.name || task.assigned === user?.name
    )
    const myLeaves = l.filter((leave: any) =>
      leave.employee === user?.name || leave.employeeName === user?.name
    )
    setTasks(myTasks)
    setLeaves(myLeaves)
    setLoading(false)
    setRefreshing(false)
  }, [user])

  useEffect(() => { load() }, [load])

  if (loading) return <Loading message="جاري التحميل..." />

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <Header title="لوحتي" subtitle={user?.name} />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load() }} />}
      >
        <View style={{ flexDirection: 'row', padding: Spacing.md, gap: Spacing.sm }}>
          <StatCard title="مهامي" value={tasks.length} icon="checkbox-outline" color={Colors.moduleColors.tasks} />
          <StatCard title="إجازاتي" value={leaves.length} icon="calendar-outline" color={Colors.moduleColors.hr} />
        </View>

        <SectionHeader title="مهامي الأخيرة" />
        {tasks.length === 0 ? (
          <EmptyState icon="checkbox-outline" title="لا توجد مهام مسندة إليك" />
        ) : (
          <View style={{ paddingHorizontal: Spacing.md, gap: Spacing.sm }}>
            {tasks.slice(0, 10).map((task, i) => (
              <Card key={i}>
                <Text style={styles.taskTitle}>{task.title || task.name || `مهمة #${i + 1}`}</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                  <Badge
                    text={task.status || task.priority || '-'}
                    color={task.status === 'completed' || task.status === 'منجزة' ? Colors.success : Colors.warning}
                  />
                  {task.priority && <Badge text={task.priority} color={Colors.info} />}
                </View>
              </Card>
            ))}
          </View>
        )}

        <SectionHeader title="إجازاتي" />
        {leaves.length === 0 ? (
          <EmptyState icon="calendar-outline" title="لا توجد إجازات" />
        ) : (
          <View style={{ paddingHorizontal: Spacing.md, gap: Spacing.sm }}>
            {leaves.slice(0, 5).map((leave, i) => (
              <Card key={i}>
                <Text style={styles.taskTitle}>{leave.type || leave.leaveType || 'إجازة'}</Text>
                <Text style={styles.sub}>{leave.startDate} - {leave.endDate}</Text>
                <Badge text={leave.status || 'معلق'} color={leave.status === 'approved' ? Colors.success : Colors.warning} />
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  taskTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'right',
  },
  sub: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
})
