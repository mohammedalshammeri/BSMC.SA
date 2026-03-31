import React, { useEffect, useState, useCallback } from 'react'
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native'
import { Colors, Spacing, FontSize, BorderRadius } from '../../theme'
import Header from '../../components/Header'
import { Card, Loading, EmptyState, Badge } from '../../components/ui'
import { fetchSection } from '../../store/authStore'

export default function CalendarScreen() {
  const [events, setEvents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const data = await fetchSection('events')
    setEvents(data)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) return <Loading message="جاري التحميل..." />

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <Header title="التقويم" color={Colors.accent} />
      <ScrollView
        contentContainerStyle={{ padding: Spacing.md, paddingBottom: 100, gap: Spacing.sm }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} />}
      >
        {events.length === 0 ? (
          <EmptyState icon="calendar-outline" title="لا توجد أحداث" />
        ) : (
          events.map((event, i) => (
            <Card key={i}>
              <Text style={styles.eventTitle}>{event.title || event.name || `حدث #${i + 1}`}</Text>
              {event.date && <Text style={styles.eventDate}>📅 {event.date}</Text>}
              {event.location && <Text style={styles.eventDate}>📍 {event.location}</Text>}
              {event.status && <Badge text={event.status} color={Colors.primary} />}
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  eventTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, textAlign: 'right' },
  eventDate: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'right', marginTop: 4 },
})
