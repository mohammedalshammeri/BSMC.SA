import React, { useCallback, useEffect, useState } from 'react'
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Alert,
  TextInput, Modal,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Colors, Spacing, FontSize, BorderRadius } from '../theme'
import Header from './Header'
import { Screen, Card, Badge, Button, Loading, EmptyState } from './ui'
import { fetchSection, saveSection } from '../store/authStore'

interface Column {
  key: string
  label: string
  badge?: boolean
  badgeColors?: Record<string, string>
}

interface Props {
  title: string
  section: string
  columns: Column[]
  searchKeys?: string[]
  headerColor?: string
  icon?: string
  showBack?: boolean
  renderItem?: (item: any, index: number) => React.ReactNode
  onAdd?: () => void
  onPress?: (item: any) => void
  filterFn?: (item: any) => boolean
}

export default function DataListScreen({
  title, section, columns, searchKeys, headerColor,
  icon, showBack = true, renderItem: customRender, onAdd, onPress, filterFn,
}: Props) {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')

  const loadData = useCallback(async () => {
    const result = await fetchSection(section)
    setData(result)
    setLoading(false)
    setRefreshing(false)
  }, [section])

  useEffect(() => {
    loadData()
  }, [loadData])

  const onRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  const filtered = data.filter(item => {
    if (filterFn && !filterFn(item)) return false
    if (!search.trim()) return true
    const keys = searchKeys || columns.map(c => c.key)
    return keys.some(k =>
      String(item[k] || '').toLowerCase().includes(search.toLowerCase())
    )
  })

  const deleteItem = (index: number) => {
    Alert.alert('حذف', 'هل أنت متأكد من الحذف؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          const newData = [...data]
          newData.splice(index, 1)
          setData(newData)
          await saveSection(section, newData)
        },
      },
    ])
  }

  const defaultRenderItem = ({ item, index }: { item: any; index: number }) => {
    const primary = columns[0]
    const secondary = columns[1]
    const badges = columns.filter(c => c.badge)

    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() => onPress?.(item)}
        activeOpacity={onPress ? 0.6 : 1}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>{item[primary?.key] || `#${index + 1}`}</Text>
          {secondary && (
            <Text style={styles.rowSub}>{item[secondary.key] || ''}</Text>
          )}
          {badges.length > 0 && (
            <View style={styles.badgeRow}>
              {badges.map(b => (
                <Badge
                  key={b.key}
                  text={String(item[b.key] || '-')}
                  color={b.badgeColors?.[item[b.key]] || Colors.primary}
                />
              ))}
            </View>
          )}
        </View>
        <TouchableOpacity onPress={() => deleteItem(index)} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={16} color={Colors.danger} />
        </TouchableOpacity>
      </TouchableOpacity>
    )
  }

  return (
    <Screen>
      <Header
        title={title}
        showBack={showBack}
        color={headerColor}
      />

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={Colors.textMuted} />
          <TextInput
            placeholder="بحث..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
            textAlign="right"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.count}>{filtered.length}</Text>
      </View>

      {loading ? (
        <Loading message="جاري التحميل..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={icon || 'file-tray-outline'}
          title="لا توجد بيانات"
          message={search ? 'غيّر كلمة البحث' : undefined}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(_, i) => String(i)}
          renderItem={customRender
            ? ({ item, index }) => <>{customRender(item, index)}</>
            : defaultRenderItem
          }
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    height: 40,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  count: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: Colors.primary,
    backgroundColor: Colors.primary + '12',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
    gap: Spacing.sm,
  },
  rowTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'right',
  },
  rowSub: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'right',
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  deleteBtn: {
    padding: 8,
  },
})
