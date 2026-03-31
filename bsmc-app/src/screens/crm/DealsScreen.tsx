import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function DealsScreen() {
  return (
    <DataListScreen
      title="الصفقات"
      section="crm_deals"
      headerColor={Colors.success}
      icon="trending-up-outline"
      columns={[
        { key: 'title', label: 'الصفقة' },
        { key: 'client', label: 'العميل' },
        { key: 'value', label: 'القيمة' },
        { key: 'stage', label: 'المرحلة', badge: true, badgeColors: { won: Colors.success, lost: Colors.danger, negotiation: Colors.warning, proposal: Colors.info } },
      ]}
      searchKeys={['title', 'client']}
    />
  )
}
