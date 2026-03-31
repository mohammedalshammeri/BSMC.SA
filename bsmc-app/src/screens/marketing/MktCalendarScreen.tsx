import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function MktCalendarScreen() {
  return (
    <DataListScreen
      title="تقويم التسويق"
      section="mkt_calendar"
      headerColor={Colors.info}
      icon="calendar-outline"
      columns={[
        { key: 'title', label: 'النشاط' },
        { key: 'date', label: 'التاريخ' },
        { key: 'type', label: 'النوع' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { planned: Colors.info, published: Colors.success, cancelled: Colors.danger } },
      ]}
      searchKeys={['title', 'type']}
    />
  )
}
