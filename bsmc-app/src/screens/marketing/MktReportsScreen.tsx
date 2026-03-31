import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function MktReportsScreen() {
  return (
    <DataListScreen
      title="تقارير التسويق"
      section="mkt_reports"
      headerColor={Colors.primary}
      icon="bar-chart-outline"
      columns={[
        { key: 'title', label: 'التقرير' },
        { key: 'period', label: 'الفترة' },
        { key: 'type', label: 'النوع' },
      ]}
      searchKeys={['title', 'period']}
    />
  )
}
