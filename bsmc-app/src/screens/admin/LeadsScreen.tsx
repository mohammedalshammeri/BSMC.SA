import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function LeadsScreen() {
  return (
    <DataListScreen
      title="العملاء المحتملين"
      section="leads"
      headerColor={Colors.danger}
      icon="flame-outline"
      showBack={false}
      columns={[
        { key: 'name', label: 'الاسم' },
        { key: 'company', label: 'الشركة' },
        { key: 'email', label: 'البريد' },
        {
          key: 'status', label: 'الحالة', badge: true,
          badgeColors: { new: Colors.info, contacted: Colors.warning, qualified: Colors.success, lost: Colors.danger },
        },
      ]}
      searchKeys={['name', 'company', 'email']}
    />
  )
}
