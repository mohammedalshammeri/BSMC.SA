import React, { useCallback, useRef, useState } from 'react'
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Colors, Spacing, FontSize, BorderRadius, Shadow } from '../../theme'
import Header from '../../components/Header'
import { useAuthStore } from '../../store/authStore'
import { API_BASE, ENDPOINTS } from '../../config/api'

type AgentId = 'awatif' | 'noura' | 'fahd' | 'haifa' | 'mona'

interface Agent {
  id: AgentId
  name: string
  title: string
  emoji: string
  color: string
}

const AGENTS: Agent[] = [
  { id: 'awatif', name: 'عواطف الشمري', title: 'سكرتيرة الاستقبال', emoji: '✨', color: Colors.primary },
  { id: 'noura', name: 'نورة', title: 'التسويق', emoji: '📱', color: Colors.moduleColors.marketing },
  { id: 'fahd', name: 'فهد', title: 'التقنية', emoji: '💻', color: Colors.moduleColors.tech },
  { id: 'mona', name: 'منى', title: 'الفعاليات', emoji: '🎉', color: Colors.moduleColors.events },
  { id: 'haifa', name: 'هيفاء', title: 'الموارد البشرية', emoji: '👩‍💼', color: Colors.moduleColors.hr },
]

// الزوار: عواطف + نورة + فهد + منى (بدون هيفاء)
const VISITOR_AGENTS = AGENTS.filter(a => a.id !== 'haifa')

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  agent?: AgentId
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: 'السلام عليكم ورحمة الله وبركاته 🌟\nيابعد حيي معك عواطف الشمري\nكيف أقدر أساعدك؟',
      agent: 'awatif',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<AgentId>('awatif')
  const flatList = useRef<FlatList>(null)
  const { user } = useAuthStore()
  const isEmployee = !!user
  const displayAgents = isEmployee ? AGENTS : VISITOR_AGENTS

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || loading) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const token = await useAuthStore.getState().getToken()
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers['Cookie'] = `bsmc_auth=${token}`

      const res = await fetch(`${API_BASE}${ENDPOINTS.chat}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            role: m.role,
            content: m.content,
          })),
          agentId: selectedAgent,
          agent: selectedAgent,
          mode: isEmployee ? 'employee' : 'visitor',
        }),
      })

      const data = await res.text()
      // SSE parse: look for data: lines
      let fullText = ''
      const lines = data.split('\n')
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const payload = line.slice(6)
          if (payload === '[DONE]') break
          try {
            const parsed = JSON.parse(payload)
            if (parsed.token) fullText += parsed.token
            else if (parsed.text) fullText += parsed.text
            else if (parsed.content) fullText += parsed.content
          } catch {
            fullText += payload
          }
        }
      }

      if (!fullText) fullText = data // fallback: plain text response

      // نظام التحويل: إذا الوكيل قال [TRANSFER:xxx]
      const transferMatch = fullText.match(/\[TRANSFER:(\w+)\]/)
      const cleanText = fullText.replace(/\[TRANSFER:\w+\]/g, '').trim()

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: cleanText,
        agent: selectedAgent,
      }
      setMessages(prev => [...prev, assistantMsg])

      if (transferMatch) {
        const target = transferMatch[1] as AgentId
        const valid: AgentId[] = ['noura', 'fahd', 'mona', 'haifa', 'awatif']
        if (valid.includes(target)) {
          setTimeout(() => setSelectedAgent(target), 2000)
        }
      }
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'عذراً، حدث خطأ في الاتصال. حاول مرة أخرى.',
          agent: selectedAgent,
        },
      ])
    }
    setLoading(false)
  }, [input, messages, selectedAgent, loading, isEmployee])

  const currentAgent = AGENTS.find(a => a.id === selectedAgent)!

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user'
    const agent = AGENTS.find(a => a.id === item.agent)
    return (
      <View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowAssistant]}>
        {!isUser && agent && (
          <View style={[styles.msgAvatar, { backgroundColor: agent.color + '20' }]}>
            <Text style={{ fontSize: 16 }}>{agent.emoji}</Text>
          </View>
        )}
        <View style={[styles.msgBubble, isUser ? styles.userBubble : styles.assistantBubble]}>
          {!isUser && agent && (
            <Text style={[styles.agentLabel, { color: agent.color }]}>{agent.name}</Text>
          )}
          <Text style={[styles.msgText, isUser && { color: '#fff' }]}>{item.content}</Text>
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <Header title="فريق BSMC الذكي" subtitle={currentAgent.name} color={currentAgent.color} />

      {/* Agent selector */}
      <View style={styles.agentBar}>
        {displayAgents.map(agent => (
          <TouchableOpacity
            key={agent.id}
            style={[
                styles.agentChip,
                selectedAgent === agent.id && { backgroundColor: agent.color + '20', borderColor: agent.color },
              ]}
              onPress={() => setSelectedAgent(agent.id)}
            >
              <Text style={{ fontSize: 14 }}>{agent.emoji}</Text>
              <Text style={[
                styles.agentChipText,
                selectedAgent === agent.id && { color: agent.color, fontWeight: '700' },
              ]}>
                {agent.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

      <FlatList
        ref={flatList}
        data={messages}
        keyExtractor={i => i.id}
        renderItem={renderMessage}
        contentContainerStyle={{ padding: Spacing.md, paddingBottom: 16 }}
        onContentSizeChange={() => flatList.current?.scrollToEnd()}
      />

      {/* Input */}
      <View style={styles.inputBar}>
        <TouchableOpacity
          style={[styles.sendBtn, { backgroundColor: currentAgent.color }]}
          onPress={sendMessage}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Ionicons name="send" size={18} color="#fff" />
          )}
        </TouchableOpacity>
        <TextInput
          style={styles.textInput}
          placeholder="اكتب رسالتك..."
          placeholderTextColor={Colors.textMuted}
          value={input}
          onChangeText={setInput}
          textAlign="right"
          multiline
          maxLength={2000}
          onSubmitEditing={sendMessage}
        />
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  agentBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    gap: 6,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  agentChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  agentChipText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  msgRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
    gap: 8,
  },
  msgRowUser: {
    justifyContent: 'flex-start',
  },
  msgRowAssistant: {
    justifyContent: 'flex-end',
  },
  msgAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  msgBubble: {
    maxWidth: '78%',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 4,
  },
  assistantBubble: {
    backgroundColor: Colors.surface,
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  agentLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'right',
  },
  msgText: {
    fontSize: FontSize.md,
    color: Colors.text,
    lineHeight: 22,
    textAlign: 'right',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.md,
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.surface,
    paddingBottom: Platform.OS === 'ios' ? 28 : Spacing.md,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: FontSize.md,
    color: Colors.text,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
})
