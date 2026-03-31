import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function CompetitorsScreen() {
  return (
    <DataListScreen
      title="تحليل المنافسين"
      section="mkt_competitors"
      headerColor={Colors.danger}
      icon="analytics-outline"
      columns={[
        { key: 'name', label: 'المنافس' },
        { key: 'website', label: 'الموقع' },
        { key: 'strength', label: 'نقاط القوة' },
      ]}
      searchKeys={['name', 'website']}
    />
  )
}
