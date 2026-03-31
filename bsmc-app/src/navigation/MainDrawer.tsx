import React from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Image, Alert,
} from 'react-native'
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerContentComponentProps,
} from '@react-navigation/drawer'
import { Ionicons } from '@expo/vector-icons'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../theme'
import { useAuthStore } from '../store/authStore'
import { canAccess, canAccessGroup, UserRole } from '../types/auth'
import MainTabs from './MainTabs'

// All module stacks
import HRStack from './stacks/HRStack'
import CRMStack from './stacks/CRMStack'
import FinanceStack from './stacks/FinanceStack'
import MarketingStack from './stacks/MarketingStack'
import EventsStack from './stacks/EventsStack'
import ReportsStack from './stacks/ReportsStack'
import ReposStack from './stacks/ReposStack'

// Standalone screens
import UsersScreen from '../screens/admin/UsersScreen'
import AuditScreen from '../screens/admin/AuditScreen'
import BackupScreen from '../screens/admin/BackupScreen'
import CalendarScreen from '../screens/admin/CalendarScreen'
import OKRsScreen from '../screens/admin/OKRsScreen'
import WorkflowsScreen from '../screens/admin/WorkflowsScreen'
import RewardsScreen from '../screens/admin/RewardsScreen'
import SignaturesScreen from '../screens/admin/SignaturesScreen'
import WhatsAppScreen from '../screens/admin/WhatsAppScreen'
import TicketsScreen from '../screens/admin/TicketsScreen'
import SocialScreen from '../screens/admin/SocialScreen'
import AnalyticsScreen from '../screens/admin/AnalyticsScreen'
import NotificationsScreen from '../screens/admin/NotificationsScreen'
import ChatScreen from '../screens/chat/ChatScreen'

const Drawer = createDrawerNavigator()

/* ── Drawer menu groups and items ────────────────────────── */
interface MenuItem {
  name: string
  label: string
  icon: string
  section?: string        // section key for SECTION_ACCESS
  group?: string          // group key for GROUP_ACCESS
  color?: string
}

interface MenuGroup {
  title: string
  group: string
  items: MenuItem[]
}

const MENU_GROUPS: MenuGroup[] = [
  {
    title: 'الرئيسية',
    group: 'main',
    items: [
      { name: 'HomeTab', label: 'لوحة التحكم', icon: 'grid-outline', color: Colors.primary },
      { name: 'Notifications', label: 'الإشعارات', icon: 'notifications-outline', section: 'notifications', color: Colors.moduleColors.tasks },
      { name: 'Calendar', label: 'التقويم', icon: 'calendar-outline', color: Colors.accent },
    ],
  },
  {
    title: 'المحتوى',
    group: 'content',
    items: [
      { name: 'HomeTab', label: 'المشاريع', icon: 'code-slash-outline', section: 'tech', color: Colors.moduleColors.tech },
      { name: 'HomeTab', label: 'المدونة', icon: 'newspaper-outline', section: 'blog', color: Colors.info },
      { name: 'HomeTab', label: 'الوظائف', icon: 'briefcase-outline', section: 'careers', color: Colors.moduleColors.hr },
    ],
  },
  {
    title: 'الموارد البشرية',
    group: 'hr',
    items: [
      { name: 'HR', label: 'الموارد البشرية', icon: 'people-outline', color: Colors.moduleColors.hr },
    ],
  },
  {
    title: 'إدارة العملاء',
    group: 'crm',
    items: [
      { name: 'CRM', label: 'إدارة العملاء', icon: 'business-outline', color: Colors.moduleColors.crm },
    ],
  },
  {
    title: 'المالية',
    group: 'finance',
    items: [
      { name: 'Finance', label: 'المالية', icon: 'wallet-outline', color: Colors.moduleColors.finance },
    ],
  },
  {
    title: 'التسويق',
    group: 'content',
    items: [
      { name: 'Marketing', label: 'التسويق', icon: 'megaphone-outline', color: Colors.moduleColors.marketing },
      { name: 'Events', label: 'الفعاليات', icon: 'calendar-outline', color: Colors.moduleColors.events },
      { name: 'Social', label: 'السوشيال ميديا', icon: 'share-social-outline', section: 'social_posts', color: Colors.info },
    ],
  },
  {
    title: 'المهام والعمليات',
    group: 'tasks',
    items: [
      { name: 'HomeTab', label: 'المهام', icon: 'checkbox-outline', section: 'tasks', color: Colors.moduleColors.tasks },
      { name: 'Tickets', label: 'تذاكر الدعم', icon: 'ticket-outline', color: Colors.warning },
      { name: 'Workflows', label: 'سير العمل', icon: 'git-branch-outline', color: Colors.moduleColors.tech },
      { name: 'OKRs', label: 'الأهداف OKRs', icon: 'flag-outline', color: Colors.success },
    ],
  },
  {
    title: 'التحليلات والتقارير',
    group: 'analytics',
    items: [
      { name: 'Analytics', label: 'التحليلات', icon: 'analytics-outline', color: Colors.primary },
      { name: 'Reports', label: 'التقارير', icon: 'document-text-outline', color: Colors.info },
      { name: 'Repos', label: 'المستودعات', icon: 'git-branch-outline', section: 'repos', color: Colors.moduleColors.tech },
    ],
  },
  {
    title: 'النظام',
    group: 'users',
    items: [
      { name: 'Users', label: 'المستخدمين', icon: 'people-circle-outline', section: 'users', color: Colors.danger },
      { name: 'Audit', label: 'سجل المراجعة', icon: 'shield-checkmark-outline', section: 'audit_log', color: Colors.warning },
      { name: 'Backup', label: 'النسخ الاحتياطي', icon: 'cloud-download-outline', color: Colors.info },
      { name: 'Rewards', label: 'المكافآت', icon: 'trophy-outline', color: Colors.warning },
      { name: 'Signatures', label: 'التوقيعات', icon: 'create-outline', color: Colors.success },
      { name: 'WhatsApp', label: 'واتساب', icon: 'logo-whatsapp', color: '#25D366' },
    ],
  },
]

/* ── Custom Drawer Content ──────────────────────────────── */
function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { user, logout } = useAuthStore()
  const role = user?.role || 'employee'

  const handleLogout = () => {
    Alert.alert('تسجيل الخروج', 'هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'خروج', style: 'destructive', onPress: () => logout() },
    ])
  }

  const roleLabels: Record<UserRole, string> = {
    superadmin: 'مدير النظام',
    admin: 'مشرف',
    manager: 'مدير',
    employee: 'موظف',
  }

  return (
    <View style={styles.drawerContainer}>
      {/* User Header */}
      <View style={styles.drawerHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.name?.[0] || 'B').toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1, marginRight: Spacing.md }}>
          <Text style={styles.userName} numberOfLines={1}>{user?.name || 'مستخدم'}</Text>
          <Text style={styles.userRole}>{roleLabels[role as UserRole] || role}</Text>
        </View>
      </View>

      {/* Menu */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Chat with عواطف */}
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={() => props.navigation.navigate('Chat')}
        >
          <View style={[styles.chatIcon]}>
            <Text style={{ fontSize: 20 }}>🤖</Text>
          </View>
          <Text style={styles.chatLabel}>عواطف الشمري</Text>
        </TouchableOpacity>

        {MENU_GROUPS.map((group, gi) => {
          if (!canAccessGroup(role as UserRole, group.group)) return null

          const visibleItems = group.items.filter(item =>
            !item.section || canAccess(role as UserRole, item.section)
          )
          if (visibleItems.length === 0) return null

          return (
            <View key={gi}>
              <Text style={styles.groupTitle}>{group.title}</Text>
              {visibleItems.map((item, ii) => {
                const active = props.state.routes[props.state.index]?.name === item.name
                return (
                  <TouchableOpacity
                    key={ii}
                    style={[styles.menuItem, active && styles.menuItemActive]}
                    onPress={() => props.navigation.navigate(item.name)}
                  >
                    <View style={[styles.menuIcon, { backgroundColor: (item.color || Colors.primary) + '15' }]}>
                      <Ionicons name={item.icon as any} size={18} color={item.color || Colors.primary} />
                    </View>
                    <Text style={[styles.menuLabel, active && styles.menuLabelActive]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          )
        })}
      </ScrollView>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
        <Text style={styles.logoutText}>تسجيل الخروج</Text>
      </TouchableOpacity>
    </View>
  )
}

/* ── Main Drawer Navigator ──────────────────────────────── */
export default function MainDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerPosition: 'right',
        drawerType: 'front',
        drawerStyle: { width: 280 },
      }}
    >
      <Drawer.Screen name="HomeTab" component={MainTabs} />
      <Drawer.Screen name="HR" component={HRStack} />
      <Drawer.Screen name="CRM" component={CRMStack} />
      <Drawer.Screen name="Finance" component={FinanceStack} />
      <Drawer.Screen name="Marketing" component={MarketingStack} />
      <Drawer.Screen name="Events" component={EventsStack} />
      <Drawer.Screen name="Reports" component={ReportsStack} />
      <Drawer.Screen name="Repos" component={ReposStack} />
      <Drawer.Screen name="Users" component={UsersScreen} />
      <Drawer.Screen name="Audit" component={AuditScreen} />
      <Drawer.Screen name="Backup" component={BackupScreen} />
      <Drawer.Screen name="Calendar" component={CalendarScreen} />
      <Drawer.Screen name="OKRs" component={OKRsScreen} />
      <Drawer.Screen name="Workflows" component={WorkflowsScreen} />
      <Drawer.Screen name="Rewards" component={RewardsScreen} />
      <Drawer.Screen name="Signatures" component={SignaturesScreen} />
      <Drawer.Screen name="WhatsApp" component={WhatsAppScreen} />
      <Drawer.Screen name="Tickets" component={TicketsScreen} />
      <Drawer.Screen name="Social" component={SocialScreen} />
      <Drawer.Screen name="Analytics" component={AnalyticsScreen} />
      <Drawer.Screen name="Notifications" component={NotificationsScreen} />
      <Drawer.Screen name="Chat" component={ChatScreen} />
    </Drawer.Navigator>
  )
}

/* ── Styles ─────────────────────────────────────────────── */
const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    paddingTop: 56,
    backgroundColor: Colors.primaryDark,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
  },
  userName: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'right',
  },
  userRole: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'right',
    marginTop: 2,
  },
  chatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.primary + '12',
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  chatIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatLabel: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.primary,
  },
  groupTitle: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    color: Colors.textMuted,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xs,
    textAlign: 'right',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  menuItemActive: {
    backgroundColor: Colors.primary + '10',
  },
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    fontSize: FontSize.sm,
    fontWeight: '500',
    color: Colors.text,
    flex: 1,
    textAlign: 'right',
  },
  menuLabelActive: {
    fontWeight: '700',
    color: Colors.primary,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    marginBottom: 20,
  },
  logoutText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.danger,
  },
})
