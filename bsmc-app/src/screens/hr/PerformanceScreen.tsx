import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function PerformanceScreen() {
  return (
    <DataListScreen
      title="تقييم الأداء"
      section="hr_performance"
      headerColor={Colors.warning}
      icon="trending-up-outline"
      columns={[
        { key: 'employeeName', label: 'الموظف' },
        { key: 'period', label: 'الفترة' },
        { key: 'rating', label: 'التقييم' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { completed: Colors.success, pending: Colors.warning, draft: Colors.info } },
      ]}
      searchKeys={['employeeName', 'period']}
    />
  )
}
