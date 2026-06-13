import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  TextInput,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  withSpring,
  FadeIn,
  FadeInUp,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { UIText } from '@/components/ui/Text';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { Config } from '@/constants/config';

const ACCENT = '#00FF87';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
  hasImage?: boolean;
  imageUri?: string;
  action?: {
    type: string;
    food_name?: string;
    calories?: number;
    ml?: number;
  } | null;
}

// ── Typing Dots ───────────────────────────────────────────────────────────────

function TypingDots() {
  const d1 = useSharedValue(0);
  const d2 = useSharedValue(0);
  const d3 = useSharedValue(0);

  useEffect(() => {
    const animate = (sv: typeof d1, delay: number) => {
      sv.value = withDelay(
        delay,
        withRepeat(
          withTiming(1, { duration: 400 }, (finished) => {
            if (finished) sv.value = withTiming(0, { duration: 400 });
          }),
          -1,
          false,
        ),
      );
    };
    animate(d1, 0);
    animate(d2, 160);
    animate(d3, 320);
  }, []);

  return (
    <View className="flex-row items-center gap-1 px-4 py-3">
      {[d1, d2, d3].map((d, i) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const style = useAnimatedStyle(() => ({
          transform: [{ translateY: -d.value * 5 }],
          opacity: 0.4 + d.value * 0.6,
        }));
        return (
          <Animated.View
            key={i}
            style={[style, { width: 8, height: 8, borderRadius: 4, backgroundColor: '#888' }]}
          />
        );
      })}
    </View>
  );
}

// ── Message Bubble ────────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <Animated.View
      entering={FadeInUp.duration(200)}
      className={`mb-3 max-w-[85%] ${isUser ? 'self-end' : 'self-start'}`}
    >
      {message.imageUri && (
        <View
          className="w-40 h-40 rounded-2xl mb-1 overflow-hidden"
          style={{ backgroundColor: '#1A1A1A' }}
        >
          <UIText style={{ color: '#555', textAlign: 'center', marginTop: 60 }}>📷 Image</UIText>
        </View>
      )}
      <View
        className="rounded-2xl px-4 py-3"
        style={{
          backgroundColor: isUser ? ACCENT : '#1A1A1A',
          borderWidth: isUser ? 0 : 1,
          borderColor: '#2A2A2A',
        }}
      >
        {message.streaming && message.content === '' ? (
          <TypingDots />
        ) : (
          <UIText
            style={{
              color: isUser ? '#0A0A0A' : '#EEE',
              lineHeight: 22,
              fontSize: 15,
            }}
          >
            {message.content}
            {message.streaming && (
              <UIText style={{ color: ACCENT, fontSize: 12 }}> ▌</UIText>
            )}
          </UIText>
        )}
      </View>
    </Animated.View>
  );
}

// ── Action Toast ──────────────────────────────────────────────────────────────

function ActionPrompt({
  action,
  onYes,
  onNo,
}: {
  action: NonNullable<Message['action']>;
  onYes: () => void;
  onNo: () => void;
}) {
  let text = '';
  if (action.type === 'LOG_FOOD') {
    text = `Log "${action.food_name}" (${Math.round(action.calories ?? 0)} cal)?`;
  } else if (action.type === 'LOG_WATER') {
    text = `Log ${action.ml}ml water?`;
  } else if (action.type === 'START_WORKOUT') {
    text = 'Start a workout session?';
  }
  if (!text) return null;

  return (
    <Animated.View
      entering={FadeIn.delay(200)}
      className="mx-4 mb-3 rounded-2xl p-4 flex-row items-center justify-between"
      style={{ backgroundColor: '#0F1F0F', borderWidth: 1, borderColor: ACCENT + '44' }}
    >
      <UIText style={{ color: '#CCC', flex: 1, marginRight: 12, fontSize: 14 }}>{text}</UIText>
      <View className="flex-row gap-2">
        <Pressable
          onPress={onYes}
          className="rounded-xl px-4 py-2"
          style={{ backgroundColor: ACCENT }}
        >
          <UIText style={{ color: '#0A0A0A', fontFamily: 'Inter-SemiBold', fontSize: 13 }}>Yes</UIText>
        </Pressable>
        <Pressable
          onPress={onNo}
          className="rounded-xl px-4 py-2"
          style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#333' }}
        >
          <UIText style={{ color: '#888', fontSize: 13 }}>No</UIText>
        </Pressable>
      </View>
    </Animated.View>
  );
}

// ── SSE via XHR (React Native compatible streaming) ───────────────────────────

function readSseStream(
  url: string,
  headers: Record<string, string>,
  body: string | FormData,
  onToken: (t: string) => void,
  onDone: (action: Message['action']) => void,
  onError: (e: string) => void,
): Promise<void> {
  return new Promise<void>((resolve) => {
    const xhr = new XMLHttpRequest();
    let processedLength = 0;
    let buffer = '';
    let completed = false;

    function processLine(line: string) {
      if (!line.startsWith('data: ')) return;
      const raw = line.slice(6).trim();
      if (!raw) return;
      try {
        const evt = JSON.parse(raw);
        if (evt.done) {
          completed = true;
          onDone(evt.action ?? null);
        } else if (evt.token) {
          onToken(evt.token);
        }
      } catch { /* partial JSON — ignore */ }
    }

    xhr.open('POST', url);
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.responseType = 'text';
    xhr.timeout = 120000;

    xhr.onprogress = () => {
      const newText = xhr.responseText.slice(processedLength);
      processedLength = xhr.responseText.length;
      buffer += newText;
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      lines.forEach(processLine);
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        buffer.split('\n').forEach(processLine);
        if (!completed) onError('Stream ended without a response');
      } else {
        onError(`Server error: ${xhr.status}`);
      }
      resolve();
    };

    xhr.onerror = () => { onError('Network error'); resolve(); };
    xhr.ontimeout = () => { onError('Request timed out'); resolve(); };

    xhr.send(body);
  });
}

async function streamChat(
  sessionId: number,
  content: string,
  token: string,
  onToken: (t: string) => void,
  onDone: (action: Message['action']) => void,
  onError: (e: string) => void,
) {
  await readSseStream(
    `${Config.apiUrl}/api/chat/session/${sessionId}/message`,
    { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    JSON.stringify({ content }),
    onToken,
    onDone,
    onError,
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function ChatScreen() {
  const { user } = useAuth();
  const token = useAuthStore((s) => s.token);

  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [pendingAction, setPendingAction] = useState<Message['action'] | null>(null);
  const [initError, setInitError] = useState<string | null>(null);

  const flatRef = useRef<FlatList>(null);
  const msgIdRef = useRef(0);

  function nextId() {
    msgIdRef.current += 1;
    return String(msgIdRef.current);
  }

  // ── Create session on mount ───────────────────────────────────────────────

  const createSession = useCallback(async () => {
    if (!token || !user) return;
    setInitError(null);
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(`${Config.apiUrl}/api/chat/session`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(tid);
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setSessionId(data.session_id);
      const name = user.name?.split(' ')[0] ?? 'there';
      setMessages([
        {
          id: nextId(),
          role: 'assistant',
          content: `Hi ${name}! 👋 I'm your FitAI coach. I can see your nutrition and workout data in real-time. How can I help you today?`,
        },
      ]);
    } catch (e: any) {
      clearTimeout(tid);
      setInitError('Could not connect to AI coach. Check your connection and try again.');
    }
  }, [token, user]);

  useEffect(() => {
    createSession();
  }, [createSession]);

  // ── Send message ──────────────────────────────────────────────────────────

  const sendMessage = useCallback(async () => {
    const text = inputText.trim();
    if (!text || !sessionId || !token || isStreaming) return;

    setInputText('');
    setIsStreaming(true);
    setPendingAction(null);

    const userMsgId = nextId();
    const assistantMsgId = nextId();

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', content: text },
      { id: assistantMsgId, role: 'assistant', content: '', streaming: true },
    ]);

    setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);

    await streamChat(
      sessionId,
      text,
      token,
      (token) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, content: m.content + token, streaming: true }
              : m,
          ),
        );
        flatRef.current?.scrollToEnd({ animated: false });
      },
      (action) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, streaming: false, action } : m,
          ),
        );
        if (action) setPendingAction(action);
        setIsStreaming(false);
      },
      (err) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: 'Sorry, I had trouble responding. Please try again.',
                  streaming: false,
                }
              : m,
          ),
        );
        setIsStreaming(false);
      },
    );
  }, [inputText, sessionId, token, isStreaming]);

  // ── Image pick ────────────────────────────────────────────────────────────

  const pickImage = useCallback(async () => {
    if (!sessionId || !token || isStreaming) return;
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Allow photo access to send food images.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.6,
      });
      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      const userMsgId = nextId();
      const assistantMsgId = nextId();

      setIsStreaming(true);
      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: 'user', content: inputText || 'What food is this?', hasImage: true, imageUri: asset.uri },
        { id: assistantMsgId, role: 'assistant', content: '', streaming: true },
      ]);
      setInputText('');

      const formData = new FormData();
      formData.append('file', { uri: asset.uri, type: 'image/jpeg', name: 'food.jpg' } as any);
      if (inputText) formData.append('content', inputText);

      await readSseStream(
        `${Config.apiUrl}/api/chat/session/${sessionId}/message/image`,
        { Authorization: `Bearer ${token}` },
        formData,
        (tok) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId ? { ...m, content: m.content + tok } : m,
            ),
          );
        },
        (action) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId ? { ...m, streaming: false, action: action ?? null } : m,
            ),
          );
          if (action) setPendingAction(action);
          setIsStreaming(false);
        },
        () => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? { ...m, content: 'Failed to analyse image.', streaming: false }
                : m,
            ),
          );
          setIsStreaming(false);
        },
      );
    } catch {
      Alert.alert('Error', 'Could not open photo library. Please try again.');
    }
  }, [sessionId, token, isStreaming, inputText]);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: '#0A0A0A' }}>
      {/* Header */}
      <View
        className="flex-row items-center px-5 py-3"
        style={{ borderBottomWidth: 1, borderBottomColor: '#1A1A1A' }}
      >
        <View
          className="w-9 h-9 rounded-xl items-center justify-center mr-3"
          style={{ backgroundColor: ACCENT + '22' }}
        >
          <UIText style={{ fontSize: 18 }}>🤖</UIText>
        </View>
        <View className="flex-1">
          <UIText variant="label" style={{ color: '#FFF' }}>FitAI Coach</UIText>
          <UIText variant="caption" style={{ color: isStreaming ? ACCENT : '#555' }}>
            {isStreaming ? 'Typing...' : 'Powered by Llama 3'}
          </UIText>
        </View>
      </View>

      {initError ? (
        <View className="flex-1 items-center justify-center px-8">
          <UIText style={{ fontSize: 36, marginBottom: 16 }}>🔌</UIText>
          <UIText style={{ color: '#888', textAlign: 'center', marginBottom: 24 }}>{initError}</UIText>
          <Pressable
            onPress={createSession}
            className="rounded-xl px-6 py-3"
            style={{ backgroundColor: ACCENT + '22', borderWidth: 1, borderColor: ACCENT }}
          >
            <UIText style={{ color: ACCENT }}>Retry Connection</UIText>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            ref={flatRef}
            data={messages}
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => <MessageBubble message={item} />}
            contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-20">
                <ActivityIndicator color={ACCENT} />
                <UIText style={{ color: '#555', marginTop: 12 }}>Connecting to AI coach...</UIText>
              </View>
            }
          />

          {/* Pending action */}
          {pendingAction && (
            <ActionPrompt
              action={pendingAction}
              onYes={() => setPendingAction(null)}
              onNo={() => setPendingAction(null)}
            />
          )}

          {/* Input bar */}
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={0}
          >
            <View
              className="flex-row items-end px-4 py-3 gap-2"
              style={{ borderTopWidth: 1, borderTopColor: '#1A1A1A', backgroundColor: '#0A0A0A' }}
            >
              {/* Image button */}
              <Pressable
                onPress={pickImage}
                disabled={isStreaming}
                className="w-10 h-10 rounded-xl items-center justify-center mb-1"
                style={{ backgroundColor: '#1A1A1A' }}
              >
                <Ionicons name="image-outline" size={20} color={isStreaming ? '#333' : '#666'} />
              </Pressable>

              {/* Text input */}
              <View
                className="flex-1 rounded-2xl px-4 py-2"
                style={{
                  backgroundColor: '#161616',
                  borderWidth: 1,
                  borderColor: '#2A2A2A',
                  maxHeight: 100,
                  minHeight: 42,
                }}
              >
                <TextInput
                  value={inputText}
                  onChangeText={setInputText}
                  placeholder="Ask your coach anything..."
                  placeholderTextColor="#444"
                  multiline
                  maxLength={1000}
                  returnKeyType="send"
                  onSubmitEditing={sendMessage}
                  style={{ color: '#FFF', fontSize: 15, fontFamily: 'Inter-Regular', paddingVertical: 4 }}
                />
              </View>

              {/* Send button */}
              <Pressable
                onPress={sendMessage}
                disabled={!inputText.trim() || isStreaming || !sessionId}
                className="w-10 h-10 rounded-xl items-center justify-center mb-1"
                style={{
                  backgroundColor:
                    inputText.trim() && !isStreaming && sessionId ? ACCENT : '#1A1A1A',
                }}
              >
                {isStreaming ? (
                  <ActivityIndicator size="small" color={ACCENT} />
                ) : (
                  <Ionicons
                    name="arrow-up"
                    size={18}
                    color={inputText.trim() && sessionId ? '#0A0A0A' : '#333'}
                  />
                )}
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </>
      )}
    </SafeAreaView>
  );
}
