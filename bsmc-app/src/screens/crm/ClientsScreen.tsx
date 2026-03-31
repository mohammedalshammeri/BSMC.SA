import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function ClientsScreen() {
  return (
    <DataListScreen
      title="العملاء"
      section="crm_clients"
      headerColor={Colors.moduleColors.crm}
      icon="business-outline"
      columns={[
        { key: 'name', label: 'الاسم' },
        { key: 'company', label: 'الشركة' },
        { key: 'email', label: 'البريد' },
        { key: 'phone', label: 'الهاتف' },
        { key: 'status', label: 'الحالة', badge: true, badgeColors: { active: Colors.success, inactive: Colors.danger, prospect: Colors.info } },
      ]}
      searchKeys={['name', 'company', 'email']}
    />
  )
}
