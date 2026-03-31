import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function VendorsScreen() {
  return <DataListScreen title="الموردين" section="evt_vendors" headerColor={Colors.info} icon="business-outline" columns={[{ key: 'name', label: 'المورد' }, { key: 'service', label: 'الخدمة' }, { key: 'contact', label: 'التواصل' }, { key: 'status', label: 'الحالة', badge: true, badgeColors: { confirmed: Colors.success, pending: Colors.warning } }]} searchKeys={['name', 'service']} />
}
