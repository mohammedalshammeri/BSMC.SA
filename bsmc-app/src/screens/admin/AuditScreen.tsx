import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function AuditScreen() {
  return (
    <DataListScreen
      title="سجل المراجعة"
      section="audit_log"
      headerColor={Colors.warning}
      icon="shield-checkmark-outline"
      columns={[
        { key: 'action', label: 'الإجراء' },
        { key: 'user', label: 'المستخدم' },
        { key: 'timestamp', label: 'التاريخ' },
        { key: 'section', label: 'القسم' },
      ]}
      searchKeys={['action', 'user', 'section']}
    />
  )
}
