import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function SponsorsScreen() {
  return <DataListScreen title="الرعاة" section="evt_sponsors" headerColor={Colors.warning} icon="star-outline" columns={[{ key: 'name', label: 'الراعي' }, { key: 'tier', label: 'المستوى' }, { key: 'amount', label: 'المبلغ' }, { key: 'status', label: 'الحالة', badge: true, badgeColors: { confirmed: Colors.success, pending: Colors.warning, declined: Colors.danger } }]} searchKeys={['name', 'tier']} />
}
