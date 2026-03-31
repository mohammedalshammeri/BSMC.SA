import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function TasksScreen() {
  return (
    <DataListScreen
      title="المهام"
      section="tasks"
      headerColor={Colors.moduleColors.tasks}
      icon="checkbox-outline"
      showBack={false}
      columns={[
        { key: 'title', label: 'المهمة' },
        { key: 'assignee', label: 'المسند إليه' },
        {
          key: 'status', label: 'الحالة', badge: true,
          badgeColors: { completed: Colors.success, 'منجزة': Colors.success, 'قيد التنفيذ': Colors.warning, 'in-progress': Colors.warning, pending: Colors.info },
        },
        {
          key: 'priority', label: 'الأولوية', badge: true,
          badgeColors: { high: Colors.danger, عالية: Colors.danger, medium: Colors.warning, متوسطة: Colors.warning, low: Colors.success },
        },
      ]}
      searchKeys={['title', 'assignee', 'status']}
    />
  )
}
