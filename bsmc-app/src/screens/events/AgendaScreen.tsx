import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function AgendaScreen() {
  return <DataListScreen title="جدول الأعمال" section="evt_agenda" headerColor={Colors.accent} icon="list-outline" columns={[{ key: 'title', label: 'البند' }, { key: 'time', label: 'الوقت' }, { key: 'speaker', label: 'المتحدث' }, { key: 'duration', label: 'المدة' }]} searchKeys={['title', 'speaker']} />
}
