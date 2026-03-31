import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function TicketsScreen() {
  return (
    <DataListScreen
      title="تذاكر الدعم"
      section="tasks"
      headerColor={Colors.warning}
      icon="ticket-outline"
      columns={[
        { key: 'title', label: 'التذكرة' },
        { key: 'assignee', label: 'المُسند إليه' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { open: Colors.warning, resolved: Colors.success, closed: Colors.textMuted } },
        { key: 'priority', label: 'الأولوية', badge: true, badgeColors: { high: Colors.danger, medium: Colors.warning, low: Colors.success } },
      ]}
      searchKeys={['title', 'assignee']}
    />
  )
}
