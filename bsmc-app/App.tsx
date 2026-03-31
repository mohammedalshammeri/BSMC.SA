import React from 'react'
import { StatusBar, I18nManager } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import AppNavigator from './src/navigation/AppNavigator'

// Force RTL for Arabic
I18nManager.allowRTL(true)
I18nManager.forceRTL(true)

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" />
      <AppNavigator />
    </GestureHandlerRootView>
  )
}
