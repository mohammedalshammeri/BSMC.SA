import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function TimelineScreen() {
  return <DataListScreen title="الجدول الزمني" section="evt_timeline" headerColor={Colors.moduleColors.events} icon="time-outline" columns={[{ key: 'title', label: 'النشاط' }, { key: 'date', label: 'التاريخ' }, { key: 'time', label: 'الوقت' }]} searchKeys={['title', 'date']} />
}
