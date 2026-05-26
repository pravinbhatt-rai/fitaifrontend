import React, { useState, useRef } from 'react';
import {
  View,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeIn,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { UIText } from '@/components/ui/Text';
import { useLogFoodText, useLogFoodImage, type FoodAnalysis } from '@/services/nutritionService';

const ACCENT = '#00FF87';

type Tab = 'camera' | 'text' | 'manual';

// ── Result Card ───────────────────────────────────────────────────────────────

function AnalysisResult({
  analysis,
  onLog,
  onRetry,
}: {
  analysis: FoodAnalysis;
  onLog: () => void;
  onRetry: () => void;
}) {
  return (
    <Animated.View entering={FadeIn.springify()} className="mb-4">
      <View
        className="rounded-2xl p-4"
        style={{ backgroundColor: '#0F1F0F', borderWidth: 1, borderColor: ACCENT + '44' }}
      >
        <View className="flex-row items-center justify-between mb-3">
          <UIText variant="h4" style={{ color: '#FFF' }}>{analysis.food_name}</UIText>
          <View
            className="rounded-full px-2 py-1"
            style={{ backgroundColor: ACCENT + '22' }}
          >
            <UIText variant="caption" style={{ color: ACCENT }}>
              {Math.round(analysis.confidence * 100)}% confident
            </UIText>
          </View>
        </View>

        <View className="flex-row gap-3 mb-3">
          {[
            { label: 'Cal', value: Math.round(analysis.calories), color: '#F97316' },
            { label: 'Protein', value: `${Math.round(analysis.protein_g)}g`, color: '#3B82F6' },
            { label: 'Carbs', value: `${Math.round(analysis.carbs_g)}g`, color: '#EAB308' },
            { label: 'Fat', value: `${Math.round(analysis.fat_g)}g`, color: '#EC4899' },
          ].map((m) => (
            <View key={m.label} className="flex-1 items-center rounded-xl py-2" style={{ backgroundColor: '#1A1A1A' }}>
              <UIText style={{ color: m.color, fontSize: 16, fontFamily: 'Inter-Bold' }}>{m.value}</UIText>
              <UIText variant="caption" style={{ color: '#555' }}>{m.label}</UIText>
            </View>
          ))}
        </View>

        {analysis.notes ? (
          <UIText variant="caption" style={{ color: '#666', marginBottom: 12 }}>
            {analysis.notes}
          </UIText>
        ) : null}

        <View className="flex-row gap-3">
          <Pressable
            onPress={onLog}
            className="flex-1 items-center py-3 rounded-xl"
            style={{ backgroundColor: ACCENT }}
          >
            <UIText style={{ color: '#0A0A0A', fontFamily: 'Inter-SemiBold' }}>Log It ✓</UIText>
          </Pressable>
          <Pressable
            onPress={onRetry}
            className="flex-1 items-center py-3 rounded-xl"
            style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A' }}
          >
            <UIText style={{ color: '#888' }}>Try Again</UIText>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

// ── Camera Tab ────────────────────────────────────────────────────────────────

function CameraTab({
  onAnalysis,
}: {
  onAnalysis: (result: FoodAnalysis) => void;
}) {
  const [weightInput, setWeightInput] = useState('');
  const logImage = useLogFoodImage();

  async function pickImage() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        base64: false,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const formData = new FormData();
        formData.append('file', {
          uri: asset.uri,
          type: 'image/jpeg',
          name: 'food.jpg',
        } as any);
        if (weightInput) {
          formData.append('weight_grams', weightInput);
        }
        const res = await logImage.mutateAsync(formData);
        onAnalysis(res.analysis);
      }
    } catch (e) {
      Alert.alert('Error', 'Could not open photo library. Please try again.');
    }
  }

  async function openCamera() {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Please allow camera access in your device Settings to take food photos.',
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        base64: false,
        allowsEditing: false,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const formData = new FormData();
        formData.append('file', {
          uri: asset.uri,
          type: 'image/jpeg',
          name: 'food.jpg',
        } as any);
        if (weightInput) {
          formData.append('weight_grams', weightInput);
        }
        const res = await logImage.mutateAsync(formData);
        onAnalysis(res.analysis);
      }
    } catch (e) {
      Alert.alert('Error', 'Could not open camera. Please try again.');
    }
  }

  return (
    <View className="flex-1">
      {logImage.isPending ? (
        <View className="items-center py-12">
          <ActivityIndicator size="large" color={ACCENT} />
          <UIText style={{ color: '#888', marginTop: 16 }}>Analyzing your food... 🤔</UIText>
        </View>
      ) : (
        <>
          <View className="gap-4 mb-4">
            <Pressable
              onPress={openCamera}
              className="w-full h-40 rounded-2xl items-center justify-center"
              style={{ backgroundColor: '#1A1A1A', borderWidth: 1.5, borderColor: '#2A2A2A', borderStyle: 'dashed' }}
            >
              <Ionicons name="camera" size={36} color={ACCENT} />
              <UIText style={{ color: '#888', marginTop: 8 }}>Take a photo</UIText>
            </Pressable>

            <Pressable
              onPress={pickImage}
              className="w-full py-4 rounded-2xl items-center"
              style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A' }}
            >
              <View className="flex-row items-center gap-2">
                <Ionicons name="images-outline" size={20} color="#888" />
                <UIText style={{ color: '#888' }}>Choose from gallery</UIText>
              </View>
            </Pressable>
          </View>

          <View className="mb-4">
            <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>
              Portion weight (optional)
            </UIText>
            <View
              className="flex-row items-center rounded-xl px-4"
              style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', height: 48 }}
            >
              <TextInput
                value={weightInput}
                onChangeText={setWeightInput}
                placeholder="e.g. 200"
                placeholderTextColor="#444"
                keyboardType="numeric"
                style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
              />
              <UIText style={{ color: '#555' }}>g</UIText>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

// ── Text Tab ──────────────────────────────────────────────────────────────────

function TextTab({ onAnalysis }: { onAnalysis: (r: FoodAnalysis) => void }) {
  const [description, setDescription] = useState('');
  const [weight, setWeight] = useState('');
  const logText = useLogFoodText();

  async function analyze() {
    if (!description.trim()) return;
    const res = await logText.mutateAsync({
      description: description.trim(),
      weight_grams: weight ? parseFloat(weight) : undefined,
    });
    onAnalysis(res.analysis);
  }

  return (
    <View className="flex-1">
      <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>
        What did you eat?
      </UIText>
      <View
        className="rounded-xl px-4 py-3 mb-4"
        style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', minHeight: 100 }}
      >
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="e.g. 2 eggs scrambled with cheese and a slice of toast"
          placeholderTextColor="#444"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          style={{ color: '#FFF', fontSize: 15, fontFamily: 'Inter-Regular' }}
        />
      </View>

      <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>
        Portion weight (optional)
      </UIText>
      <View
        className="flex-row items-center rounded-xl px-4 mb-6"
        style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', height: 48 }}
      >
        <TextInput
          value={weight}
          onChangeText={setWeight}
          placeholder="e.g. 200"
          placeholderTextColor="#444"
          keyboardType="numeric"
          style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
        />
        <UIText style={{ color: '#555' }}>g</UIText>
      </View>

      <Pressable
        onPress={analyze}
        disabled={!description.trim() || logText.isPending}
        className="w-full items-center py-4 rounded-2xl"
        style={{ backgroundColor: description.trim() ? ACCENT : '#1A1A1A' }}
      >
        {logText.isPending ? (
          <ActivityIndicator color="#0A0A0A" />
        ) : (
          <UIText style={{ color: description.trim() ? '#0A0A0A' : '#444', fontFamily: 'Inter-SemiBold' }}>
            Analyze 🔍
          </UIText>
        )}
      </Pressable>
    </View>
  );
}

// ── Manual Tab ────────────────────────────────────────────────────────────────

function ManualTab({ onDone }: { onDone: () => void }) {
  const logText = useLogFoodText();
  const [form, setForm] = useState({
    name: '', calories: '', protein: '', carbs: '', fat: '', weight: '',
  });

  function setF(k: keyof typeof form, v: string) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  const isValid = form.name.trim() && form.calories;

  async function submit() {
    if (!isValid) return;
    // Build a description that the text analyzer can parse, but we already have the values
    // so just log directly via text endpoint with a structured description
    const desc = `${form.name}: ${form.calories}kcal, ${form.protein || 0}g protein, ${form.carbs || 0}g carbs, ${form.fat || 0}g fat`;
    await logText.mutateAsync({
      description: desc,
      weight_grams: form.weight ? parseFloat(form.weight) : undefined,
    });
    onDone();
  }

  const fields = [
    { key: 'name' as const, label: 'Food name', placeholder: 'e.g. Chicken Breast', type: 'default' },
    { key: 'calories' as const, label: 'Calories', placeholder: 'kcal', type: 'numeric' },
    { key: 'protein' as const, label: 'Protein (g)', placeholder: 'g', type: 'decimal-pad' },
    { key: 'carbs' as const, label: 'Carbs (g)', placeholder: 'g', type: 'decimal-pad' },
    { key: 'fat' as const, label: 'Fat (g)', placeholder: 'g', type: 'decimal-pad' },
    { key: 'weight' as const, label: 'Weight (optional)', placeholder: 'g', type: 'numeric' },
  ] as const;

  return (
    <View className="flex-1">
      {fields.map((f) => (
        <View key={f.key} className="mb-3">
          <UIText variant="caption" style={{ color: '#888', marginBottom: 4 }}>{f.label}</UIText>
          <View
            className="rounded-xl px-4"
            style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', height: 44 }}
          >
            <TextInput
              value={form[f.key]}
              onChangeText={(v) => setF(f.key, v)}
              placeholder={f.placeholder}
              placeholderTextColor="#444"
              keyboardType={f.type as any}
              style={{ flex: 1, color: '#FFF', fontSize: 15, fontFamily: 'Inter-Regular', height: 44 }}
            />
          </View>
        </View>
      ))}
      <Pressable
        onPress={submit}
        disabled={!isValid || logText.isPending}
        className="w-full items-center py-4 rounded-2xl mt-2"
        style={{ backgroundColor: isValid ? ACCENT : '#1A1A1A' }}
      >
        {logText.isPending ? (
          <ActivityIndicator color="#0A0A0A" />
        ) : (
          <UIText style={{ color: isValid ? '#0A0A0A' : '#444', fontFamily: 'Inter-SemiBold' }}>
            Add Food
          </UIText>
        )}
      </Pressable>
    </View>
  );
}

// ── Main Modal ────────────────────────────────────────────────────────────────

export function AddFoodModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<Tab>('text');
  const [analysisResult, setAnalysisResult] = useState<FoodAnalysis | null>(null);

  function handleAnalysis(result: FoodAnalysis) {
    setAnalysisResult(result);
  }

  function handleLogged() {
    setAnalysisResult(null);
    onClose();
  }

  function handleRetry() {
    setAnalysisResult(null);
  }

  const TABS: { key: Tab; label: string; emoji: string }[] = [
    { key: 'camera', label: 'Camera', emoji: '📸' },
    { key: 'text', label: 'Describe', emoji: '🔍' },
    { key: 'manual', label: 'Manual', emoji: '✏️' },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View className="flex-1" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
        <Pressable className="flex-1" onPress={onClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Animated.View
            entering={SlideInDown.springify().damping(18)}
            exiting={SlideOutDown.springify()}
            className="rounded-t-3xl"
            style={{ backgroundColor: '#0F0F0F', borderTopWidth: 1, borderTopColor: '#1F1F1F', maxHeight: '92%' }}
          >
            {/* Handle */}
            <View className="items-center pt-3 pb-1">
              <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: '#333' }} />
            </View>

            <View className="flex-row items-center justify-between px-6 py-3">
              <UIText variant="h4" style={{ color: '#FFF' }}>Log Food</UIText>
              <Pressable onPress={onClose}>
                <Ionicons name="close" size={24} color="#666" />
              </Pressable>
            </View>

            {/* Tabs */}
            <View className="flex-row px-6 gap-2 mb-4">
              {TABS.map((t) => (
                <Pressable
                  key={t.key}
                  onPress={() => {
                    setActiveTab(t.key);
                    setAnalysisResult(null);
                  }}
                  className="flex-1 flex-row items-center justify-center py-2.5 rounded-xl gap-1"
                  style={{
                    backgroundColor: activeTab === t.key ? ACCENT + '22' : '#161616',
                    borderWidth: 1.5,
                    borderColor: activeTab === t.key ? ACCENT : '#2A2A2A',
                  }}
                >
                  <UIText style={{ fontSize: 14 }}>{t.emoji}</UIText>
                  <UIText
                    variant="caption"
                    style={{ color: activeTab === t.key ? ACCENT : '#666' }}
                  >
                    {t.label}
                  </UIText>
                </Pressable>
              ))}
            </View>

            <ScrollView
              className="px-6"
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{ maxHeight: 500 }}
            >
              {analysisResult ? (
                <AnalysisResult
                  analysis={analysisResult}
                  onLog={handleLogged}
                  onRetry={handleRetry}
                />
              ) : (
                <>
                  {activeTab === 'camera' && <CameraTab onAnalysis={handleAnalysis} />}
                  {activeTab === 'text' && <TextTab onAnalysis={handleAnalysis} />}
                  {activeTab === 'manual' && <ManualTab onDone={handleLogged} />}
                </>
              )}
              <View style={{ height: 32 }} />
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
