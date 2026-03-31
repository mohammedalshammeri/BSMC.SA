import React from 'react'
import DataListScreen from '../../components/DataListScreen'
import { Colors } from '../../theme'

export default function FeedbackScreen() {
  return <DataListScreen title="التغذية الراجعة" section="evt_feedback" headerColor={Colors.danger} icon="chatbubble-outline" columns={[{ key: 'name', label: 'المشارك' }, { key: 'rating', label: 'التقييم' }, { key: 'comment', label: 'التعليق' }, { key: 'date', label: 'التاريخ' }]} searchKeys={['name', 'comment']} />
}
