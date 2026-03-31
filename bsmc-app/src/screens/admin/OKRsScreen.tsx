import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function OKRsScreen() {
  return (
    <DataListScreen
      title="الأهداف OKRs"
      section="tasks"
      headerColor={Colors.success}
      icon="flag-outline"
      columns={[
        { key: 'title', label: 'الهدف' },
        { key: 'assignee', label: 'المسؤول' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { completed: Colors.success, active: Colors.primary, 'قيد التنفيذ': Colors.warning } },
      ]}
      searchKeys={['title', 'assignee']}
    />
  )
}
