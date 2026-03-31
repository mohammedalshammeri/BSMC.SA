import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function AttendeesScreen() {
  return <DataListScreen title="الحضور" section="evt_attendees" headerColor={Colors.primary} icon="person-outline" columns={[{ key: 'name', label: 'الاسم' }, { key: 'email', label: 'البريد' }, { key: 'ticketType', label: 'نوع التذكرة' }, { key: 'checkedIn', label: 'الحالة', badge: true, badgeColors: { true: Colors.success, false: Colors.warning } }]} searchKeys={['name', 'email']} />
}
