import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { Colors, FontSize } from '../theme'
import { useAuthStore } from '../store/authStore'
import { canAccess, UserRole } from '../types/auth'

import DashboardScreen from '../screens/dashboard/DashboardScreen'
import MyDashboardScreen from '../screens/dashboard/MyDashboardScreen'
import TasksScreen from '../screens/admin/TasksScreen'
import ApplicationsScreen from '../screens/admin/ApplicationsScreen'
import LeadsScreen from '../screens/admin/LeadsScreen'

const Tab = createBottomTabNavigator()

export default function MainTabs() {
  const role = useAuthStore(s => s.user?.role) || 'employee'

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.borderLight,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: {
          fontSize: FontSize.xs,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'الرئيسية',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MyDashboard"
        component={MyDashboardScreen}
        options={{
          tabBarLabel: 'لوحتي',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Tasks"
        component={TasksScreen}
        options={{
          tabBarLabel: 'المهام',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkbox" size={size} color={color} />
          ),
        }}
      />
      {canAccess(role as UserRole, 'applications') && (
        <Tab.Screen
          name="Applications"
          component={ApplicationsScreen}
          options={{
            tabBarLabel: 'الطلبات',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="mail" size={size} color={color} />
            ),
          }}
        />
      )}
      {canAccess(role as UserRole, 'leads') && (
        <Tab.Screen
          name="Leads"
          component={LeadsScreen}
          options={{
            tabBarLabel: 'العملاء المحتملين',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="flame" size={size} color={color} />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  )
}
