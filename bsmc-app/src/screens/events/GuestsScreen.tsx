import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function GuestsScreen() {
  return <DataListScreen title="الضيوف" section="evt_guests" headerColor={Colors.success} icon="people-outline" columns={[{ key: 'name', label: 'الاسم' }, { key: 'email', label: 'البريد' }, { key: 'phone', label: 'الهاتف' }, { key: 'status', label: 'الحالة', badge: true, badgeColors: { confirmed: Colors.success, invited: Colors.info, declined: Colors.danger } }]} searchKeys={['name', 'email']} />
}
