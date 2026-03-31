import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function NotificationsScreen() {
  return (
    <DataListScreen
      title="الإشعارات"
      section="notifications"
      headerColor={Colors.moduleColors.tasks}
      icon="notifications-outline"
      columns={[
        { key: 'title', label: 'العنوان' },
        { key: 'message', label: 'الرسالة' },
        { key: 'date', label: 'التاريخ' },
        {
          key: 'type', label: 'النوع', badge: true,
          badgeColors: { info: Colors.info, warning: Colors.warning, success: Colors.success, error: Colors.danger },
        },
      ]}
      searchKeys={['title', 'message']}
    />
  )
}
