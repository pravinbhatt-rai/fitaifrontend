import React, { useState, useEffect } from 'react';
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
  FadeIn,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { UIText } from '@/components/ui/Text';
import {
  useAnalyzeFoodImage,
  useCalculateFoodMacros,
  useLogFoodItems,
  useLogFoodText,
  useSearchFoods,
  useManualAddFood,
  type DetectedItem,
  type CalculatedItem,
  type MacroTotal,
  type FoodAnalysis,
  type SearchResult,
} from '@/services/nutritionService';

const ACCENT = '#00FF87';

type Tab = 'camera' | 'text' | 'manual';
type Step =
  | { name: 'input' }
  | { name: 'confirming'; analysisId: string; mealType: string; items: DetectedItem[] }
  | { name: 'result'; items: CalculatedItem[]; total: MacroTotal; mealType: string }
  | { name: 'legacy_result'; analysis: FoodAnalysis };  // text/manual path

// ── Helpers ───────────────────────────────────────────────────────────────────

function autoMealType(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'breakfast';
  if (h >= 11 && h < 15) return 'lunch';
  if (h >= 15 && h < 18) return 'snack';
  if (h >= 18 && h < 22) return 'dinner';
  return 'snack';
}

function macroColor(label: string) {
  if (label === 'Protein') return '#3B82F6';
  if (label === 'Carbs') return '#EAB308';
  if (label === 'Fat') return '#EC4899';
  return '#F97316';
}

// ── Step 1 camera tab — analyzes only, does NOT log ──────────────────────────

function CameraTab({ onAnalyzed }: { onAnalyzed: (items: DetectedItem[], analysisId: string, mealType: string) => void }) {
  const analyze = useAnalyzeFoodImage();

  async function submit(uri: string) {
    const formData = new FormData();
    formData.append('file', { uri, type: 'image/jpeg', name: 'food.jpg' } as any);
    formData.append('meal_type', autoMealType());
    try {
      const res = await analyze.mutateAsync(formData);
      if (res.detected_items.length === 0) {
        Alert.alert('No food detected', 'Could not identify any food. Try a clearer photo or add food manually.');
        return;
      }
      onAnalyzed(res.detected_items, res.analysis_id, res.meal_type ?? autoMealType());
    } catch (e: any) {
      Alert.alert('Analysis failed', e?.message ?? 'Could not analyse the image. Please try again.');
    }
  }

  async function openCamera() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera permission required', 'Allow camera access in Settings to take food photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!result.canceled && result.assets[0]) submit(result.assets[0].uri);
  }

  async function openGallery() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!result.canceled && result.assets[0]) submit(result.assets[0].uri);
    } catch {
      Alert.alert('Error', 'Could not open photo library.');
    }
  }

  if (analyze.isPending) {
    return (
      <View className="items-center py-12">
        <ActivityIndicator size="large" color={ACCENT} />
        <UIText style={{ color: '#888', marginTop: 16 }}>Detecting food items… 🔍</UIText>
        <UIText variant="caption" style={{ color: '#555', marginTop: 6 }}>
          YOLOv8 is scanning your photo
        </UIText>
      </View>
    );
  }

  return (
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
        onPress={openGallery}
        className="w-full py-4 rounded-2xl items-center"
        style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A' }}
      >
        <View className="flex-row items-center gap-2">
          <Ionicons name="images-outline" size={20} color="#888" />
          <UIText style={{ color: '#888' }}>Choose from gallery</UIText>
        </View>
      </Pressable>
      <UIText variant="caption" style={{ color: '#444', textAlign: 'center' }}>
        Takes a clear photo for best detection results
      </UIText>
    </View>
  );
}

// ── Inline food search for unrecognised items ─────────────────────────────────

function InlineFoodSearch({
  item,
  onSelect,
}: {
  item: DetectedItem;
  onSelect: (foodKey: string, displayName: string, nutrition: SearchResult['nutrition_per_100g']) => void;
}) {
  const [query, setQuery] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const results = useSearchFoods(debouncedQ);
  const hasResults = (results.data?.results?.length ?? 0) > 0;

  return (
    <View style={{ marginTop: 8, zIndex: 50 }}>
      <UIText variant="caption" style={{ color: '#F59E0B', marginBottom: 6 }}>
        Search to identify this item:
      </UIText>
      <View
        style={{
          flexDirection: 'row', alignItems: 'center', height: 38,
          backgroundColor: '#1A1A1A', borderRadius: 10, paddingHorizontal: 10,
          borderWidth: 1, borderColor: '#F59E0B44',
        }}
      >
        <Ionicons name="search-outline" size={15} color="#555" style={{ marginRight: 6 }} />
        <TextInput
          value={query}
          onChangeText={(v) => { setQuery(v); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder={`e.g. ${item.detected_name}…`}
          placeholderTextColor="#444"
          style={{ flex: 1, color: '#FFF', fontSize: 13, fontFamily: 'Inter-Regular' }}
        />
      </View>
      {open && hasResults && (
        <View
          style={{
            backgroundColor: '#1A1A1A', borderRadius: 10,
            borderWidth: 1, borderColor: '#2A2A2A', marginTop: 4,
          }}
        >
          <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 160 }}>
            {results.data!.results.slice(0, 5).map((food, idx) => (
              <Pressable
                key={food.food_key}
                onPress={() => {
                  onSelect(food.food_key, food.display_name, food.nutrition_per_100g);
                  setQuery(food.display_name);
                  setOpen(false);
                }}
                style={{
                  paddingHorizontal: 12, paddingVertical: 8,
                  borderBottomWidth: idx < results.data!.results.length - 1 ? 1 : 0,
                  borderBottomColor: '#2A2A2A',
                }}
              >
                <UIText style={{ color: '#FFF', fontSize: 13, fontFamily: 'Inter-SemiBold' }}>
                  {food.display_name}
                </UIText>
                <UIText variant="caption" style={{ color: '#555' }}>
                  {food.nutrition_per_100g.calories} cal · {food.nutrition_per_100g.protein}g protein per 100g
                </UIText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

// ── Step 2 — quantity confirmation ───────────────────────────────────────────

function QuantityConfirmStep({
  items: initialItems,
  mealType,
  onConfirm,
  onBack,
}: {
  items: DetectedItem[];
  mealType: string;
  onConfirm: (confirmed: Array<{ food_key: string; display_name: string; quantity_grams: number }>) => void;
  onBack: () => void;
}) {
  const [quantities, setQuantities] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const item of initialItems) {
      init[item.item_id] = String(item.suggested_quantity_grams);
    }
    return init;
  });
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [overrides, setOverrides] = useState<Record<string, { food_key: string; display_name: string; nutrition_per_100g: SearchResult['nutrition_per_100g'] | null }>>({});

  const visible = initialItems.filter((i) => !removed.has(i.item_id));

  const effectiveItems = visible.map((i) =>
    overrides[i.item_id]
      ? { ...i, food_key: overrides[i.item_id].food_key, display_name: overrides[i.item_id].display_name, nutrition_per_100g: overrides[i.item_id].nutrition_per_100g, needs_manual_selection: false }
      : i,
  );

  function confirm() {
    const ready = effectiveItems.filter((i) => i.food_key && !i.needs_manual_selection);
    if (ready.length === 0) {
      Alert.alert('Nothing to log', 'Remove unknown items or search to identify them first.');
      return;
    }
    onConfirm(
      ready.map((i) => ({
        food_key: i.food_key!,
        display_name: i.display_name,
        quantity_grams: parseFloat(quantities[i.item_id] || String(i.suggested_quantity_grams)) || i.suggested_quantity_grams,
      }))
    );
  }

  return (
    <View>
      <View className="flex-row items-center justify-between mb-4">
        <Pressable onPress={onBack} className="flex-row items-center gap-1">
          <Ionicons name="chevron-back" size={18} color="#888" />
          <UIText style={{ color: '#888' }}>Back</UIText>
        </Pressable>
        <UIText variant="label" style={{ color: '#FFF' }}>Confirm quantities</UIText>
        <View style={{ width: 60 }} />
      </View>

      <UIText variant="caption" style={{ color: '#555', marginBottom: 12 }}>
        These are estimated — adjust to match your actual portion.
      </UIText>

      {effectiveItems.map((item) => (
        <Animated.View key={item.item_id} entering={FadeIn.duration(200)}>
          <View
            className="rounded-2xl p-4 mb-3"
            style={{
              backgroundColor: '#111',
              borderWidth: 1,
              borderColor: item.needs_manual_selection ? '#F59E0B44' : '#1F1F1F',
            }}
          >
            {/* Header row */}
            <View className="flex-row items-start justify-between mb-3">
              <View className="flex-1 mr-2">
                <UIText variant="label" style={{ color: '#FFF' }}>{item.display_name}</UIText>
                <View className="flex-row items-center gap-2 mt-1">
                  <View
                    className="rounded-full px-2 py-0.5"
                    style={{ backgroundColor: item.confidence >= 0.65 ? ACCENT + '22' : '#F59E0B22' }}
                  >
                    <UIText variant="caption" style={{ color: item.confidence >= 0.65 ? ACCENT : '#F59E0B', fontSize: 10 }}>
                      {Math.round(item.confidence * 100)}% confidence
                    </UIText>
                  </View>
                  {item.needs_manual_selection && (
                    <UIText variant="caption" style={{ color: '#F59E0B', fontSize: 10 }}>
                      ⚠ Needs confirmation
                    </UIText>
                  )}
                </View>
              </View>
              <Pressable onPress={() => setRemoved((s) => new Set([...s, item.item_id]))} className="p-1">
                <Ionicons name="close-circle" size={20} color="#333" />
              </Pressable>
            </View>

            {/* Inline search for unidentified items */}
            {item.needs_manual_selection && (
              <InlineFoodSearch
                item={item}
                onSelect={(foodKey, displayName, nutrition) =>
                  setOverrides((o) => ({ ...o, [item.item_id]: { food_key: foodKey, display_name: displayName, nutrition_per_100g: nutrition } }))
                }
              />
            )}

            {/* Nutrition per 100g hint */}
            {item.nutrition_per_100g && (
              <View className="flex-row gap-2 mb-3">
                {[
                  { label: 'Cal', value: item.nutrition_per_100g.calories, unit: '' },
                  { label: 'P', value: item.nutrition_per_100g.protein, unit: 'g' },
                  { label: 'C', value: item.nutrition_per_100g.carbs, unit: 'g' },
                  { label: 'F', value: item.nutrition_per_100g.fat, unit: 'g' },
                ].map((m) => (
                  <View
                    key={m.label}
                    className="flex-1 items-center rounded-xl py-1.5"
                    style={{ backgroundColor: '#1A1A1A' }}
                  >
                    <UIText style={{ color: '#666', fontSize: 10 }}>per 100g</UIText>
                    <UIText style={{ color: '#CCC', fontSize: 13, fontFamily: 'Inter-SemiBold' }}>
                      {Math.round(m.value)}{m.unit}
                    </UIText>
                    <UIText variant="caption" style={{ color: '#555', fontSize: 10 }}>{m.label}</UIText>
                  </View>
                ))}
              </View>
            )}

            {/* Quantity quick-picks */}
            <View className="flex-row gap-2 mb-2">
              {item.quantity_options.map((opt) => {
                const active = quantities[item.item_id] === String(opt.grams);
                return (
                  <Pressable
                    key={opt.label}
                    onPress={() => setQuantities((q) => ({ ...q, [item.item_id]: String(opt.grams) }))}
                    className="flex-1 items-center py-2 rounded-xl"
                    style={{
                      backgroundColor: active ? ACCENT + '22' : '#1A1A1A',
                      borderWidth: 1,
                      borderColor: active ? ACCENT : '#2A2A2A',
                    }}
                  >
                    <UIText style={{ color: active ? ACCENT : '#666', fontSize: 11, fontFamily: 'Inter-SemiBold' }}>
                      {opt.label}
                    </UIText>
                    <UIText variant="caption" style={{ color: active ? ACCENT + 'AA' : '#444', fontSize: 10 }}>
                      {opt.grams}g
                    </UIText>
                  </Pressable>
                );
              })}
            </View>

            {/* Custom grams input */}
            <View
              className="flex-row items-center rounded-xl px-3"
              style={{ backgroundColor: '#161616', borderWidth: 1, borderColor: '#2A2A2A', height: 40 }}
            >
              <TextInput
                value={quantities[item.item_id]}
                onChangeText={(v) => setQuantities((q) => ({ ...q, [item.item_id]: v }))}
                keyboardType="numeric"
                placeholder="Custom grams"
                placeholderTextColor="#333"
                style={{ flex: 1, color: '#FFF', fontSize: 14, fontFamily: 'Inter-Regular' }}
              />
              <UIText style={{ color: '#444', fontSize: 13 }}>g</UIText>
            </View>
          </View>
        </Animated.View>
      ))}

      {effectiveItems.length === 0 && (
        <View className="items-center py-8">
          <UIText style={{ color: '#555' }}>All items removed.</UIText>
          <Pressable onPress={onBack} className="mt-4">
            <UIText style={{ color: ACCENT }}>← Try a different photo</UIText>
          </Pressable>
        </View>
      )}

      {effectiveItems.length > 0 && (
        <Pressable
          onPress={confirm}
          className="w-full items-center py-4 rounded-2xl mt-2"
          style={{ backgroundColor: ACCENT }}
        >
          <UIText style={{ color: '#0A0A0A', fontFamily: 'Inter-SemiBold' }}>
            Calculate Nutrition →
          </UIText>
        </Pressable>
      )}
    </View>
  );
}

// ── Step 3 — nutrition result + save ─────────────────────────────────────────

function NutritionResultStep({
  items,
  total,
  mealType,
  onSave,
  onBack,
  isSaving,
}: {
  items: CalculatedItem[];
  total: MacroTotal;
  mealType: string;
  onSave: () => void;
  onBack: () => void;
  isSaving: boolean;
}) {
  return (
    <View>
      <View className="flex-row items-center justify-between mb-4">
        <Pressable onPress={onBack} className="flex-row items-center gap-1">
          <Ionicons name="chevron-back" size={18} color="#888" />
          <UIText style={{ color: '#888' }}>Edit</UIText>
        </Pressable>
        <UIText variant="label" style={{ color: '#FFF' }}>Estimated nutrition</UIText>
        <View style={{ width: 60 }} />
      </View>

      <UIText variant="caption" style={{ color: '#555', marginBottom: 12, textAlign: 'center' }}>
        These are estimates. Actual values may vary.
      </UIText>

      {/* Per-item breakdown */}
      {items.map((item) => (
        <View
          key={item.food_key + item.quantity_grams}
          className="rounded-xl p-3 mb-2"
          style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}
        >
          <View className="flex-row items-center justify-between mb-2">
            <UIText variant="label" style={{ color: '#FFF' }}>{item.display_name}</UIText>
            <UIText variant="caption" style={{ color: '#666' }}>{item.quantity_grams}g</UIText>
          </View>
          <View className="flex-row gap-2">
            {[
              { label: 'Cal', value: item.calories, color: '#F97316' },
              { label: 'Protein', value: item.protein, color: '#3B82F6' },
              { label: 'Carbs', value: item.carbs, color: '#EAB308' },
              { label: 'Fat', value: item.fat, color: '#EC4899' },
            ].map((m) => (
              <View key={m.label} className="flex-1 items-center rounded-lg py-1.5" style={{ backgroundColor: '#1A1A1A' }}>
                <UIText style={{ color: m.color, fontSize: 13, fontFamily: 'Inter-Bold' }}>
                  {m.label === 'Cal' ? Math.round(m.value) : `${m.value}g`}
                </UIText>
                <UIText variant="caption" style={{ color: '#555', fontSize: 10 }}>{m.label}</UIText>
              </View>
            ))}
          </View>
        </View>
      ))}

      {/* Total */}
      <View
        className="rounded-2xl p-4 mb-4"
        style={{ backgroundColor: '#0F1F0F', borderWidth: 1, borderColor: ACCENT + '33' }}
      >
        <UIText variant="label" style={{ color: ACCENT, marginBottom: 10 }}>Total meal</UIText>
        <View className="flex-row gap-3">
          {[
            { label: 'Calories', value: `${Math.round(total.calories)}`, color: '#F97316' },
            { label: 'Protein', value: `${total.protein}g`, color: '#3B82F6' },
            { label: 'Carbs', value: `${total.carbs}g`, color: '#EAB308' },
            { label: 'Fat', value: `${total.fat}g`, color: '#EC4899' },
          ].map((m) => (
            <View key={m.label} className="flex-1 items-center rounded-xl py-2" style={{ backgroundColor: '#1A1A1A' }}>
              <UIText style={{ color: m.color, fontSize: 16, fontFamily: 'Inter-Bold' }}>{m.value}</UIText>
              <UIText variant="caption" style={{ color: '#555' }}>{m.label}</UIText>
            </View>
          ))}
        </View>
      </View>

      <View className="flex-row gap-3">
        <Pressable
          onPress={onSave}
          disabled={isSaving}
          className="flex-1 items-center py-4 rounded-2xl"
          style={{ backgroundColor: ACCENT }}
        >
          {isSaving ? (
            <ActivityIndicator color="#0A0A0A" />
          ) : (
            <UIText style={{ color: '#0A0A0A', fontFamily: 'Inter-SemiBold' }}>
              Save to {mealType.charAt(0).toUpperCase() + mealType.slice(1)} ✓
            </UIText>
          )}
        </Pressable>
        <Pressable
          onPress={onBack}
          className="flex-1 items-center py-4 rounded-2xl"
          style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A' }}
        >
          <UIText style={{ color: '#888' }}>Edit quantities</UIText>
        </Pressable>
      </View>
    </View>
  );
}

// ── Legacy result (text / manual path — still shows single-item result) ───────

function LegacyAnalysisResult({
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
          <View className="rounded-full px-2 py-1" style={{ backgroundColor: ACCENT + '22' }}>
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
          <UIText variant="caption" style={{ color: '#666', marginBottom: 12 }}>{analysis.notes}</UIText>
        ) : null}
        <View className="flex-row gap-3">
          <Pressable onPress={onLog} className="flex-1 items-center py-3 rounded-xl" style={{ backgroundColor: ACCENT }}>
            <UIText style={{ color: '#0A0A0A', fontFamily: 'Inter-SemiBold' }}>Log It ✓</UIText>
          </Pressable>
          <Pressable onPress={onRetry} className="flex-1 items-center py-3 rounded-xl" style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A' }}>
            <UIText style={{ color: '#888' }}>Try Again</UIText>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

// ── Text tab (uses existing single-item LLM path) ────────────────────────────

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
      <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>What did you eat?</UIText>
      <View
        className="rounded-xl px-4 py-3 mb-4"
        style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', minHeight: 100 }}
      >
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="e.g. 2 eggs scrambled with cheese and toast"
          placeholderTextColor="#444"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          style={{ color: '#FFF', fontSize: 15, fontFamily: 'Inter-Regular' }}
        />
      </View>
      <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>Portion weight (optional)</UIText>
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

// ── Manual tab — food search + unit-based quantity picker ─────────────────────

function ManualTab({ onDone }: { onDone: () => void }) {
  const [query, setQuery] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [selectedGrams, setSelectedGrams] = useState('');
  const [mealType, setMealType] = useState(autoMealType());
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchResults = useSearchFoods(debouncedQ);
  const manualAdd = useManualAddFood();

  // Debounce search query by 300ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  function pickFood(food: SearchResult) {
    setSelected(food);
    setQuery(food.display_name);
    setSelectedGrams(String(food.suggested_quantity_grams));
    setDropdownOpen(false);
  }

  function clearSelection() {
    setSelected(null);
    setQuery('');
    setSelectedGrams('');
    setDropdownOpen(false);
  }

  const grams = parseFloat(selectedGrams) || 0;

  const preview = selected && grams > 0 ? {
    calories: Math.round(selected.nutrition_per_100g.calories * grams / 100),
    protein:  Math.round(selected.nutrition_per_100g.protein  * grams / 100 * 10) / 10,
    carbs:    Math.round(selected.nutrition_per_100g.carbs    * grams / 100 * 10) / 10,
    fat:      Math.round(selected.nutrition_per_100g.fat      * grams / 100 * 10) / 10,
  } : null;

  async function save() {
    if (!selected || grams <= 0) return;
    try {
      await manualAdd.mutateAsync({
        food_key: selected.food_key,
        display_name: selected.display_name,
        quantity_grams: grams,
        meal_type: mealType,
      });
      onDone();
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not save food. Please try again.');
    }
  }

  const showDropdown = dropdownOpen && debouncedQ.length >= 1 && !selected;
  const hasResults = (searchResults.data?.results?.length ?? 0) > 0;

  return (
    <View>
      {/* ── Search input ── */}
      <UIText variant="label" style={{ color: '#888', marginBottom: 6 }}>Search food</UIText>
      <View style={{ zIndex: 20 }}>
        <View
          style={{
            flexDirection: 'row', alignItems: 'center', height: 48,
            backgroundColor: '#161616', borderRadius: 12, paddingHorizontal: 12,
            borderWidth: 1.5, borderColor: selected ? ACCENT : '#2A2A2A',
          }}
        >
          <Ionicons name="search-outline" size={18} color="#555" style={{ marginRight: 8 }} />
          <TextInput
            value={query}
            onChangeText={(v) => { setQuery(v); setSelected(null); setDropdownOpen(true); }}
            onFocus={() => setDropdownOpen(true)}
            placeholder="e.g. egg, roti, chicken, rice…"
            placeholderTextColor="#444"
            style={{ flex: 1, color: '#FFF', fontSize: 15, fontFamily: 'Inter-Regular' }}
          />
          {query.length > 0 && (
            <Pressable onPress={clearSelection} style={{ padding: 4 }}>
              <Ionicons name="close-circle" size={18} color="#555" />
            </Pressable>
          )}
        </View>

        {/* ── Search dropdown ── */}
        {showDropdown && hasResults && (
          <View
            style={{
              position: 'absolute', top: 52, left: 0, right: 0,
              backgroundColor: '#1A1A1A', borderRadius: 12,
              borderWidth: 1, borderColor: '#2A2A2A',
              zIndex: 100, maxHeight: 220,
            }}
          >
            <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
              {searchResults.data!.results.map((food, idx) => (
                <Pressable
                  key={food.food_key}
                  onPress={() => pickFood(food)}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 10,
                    borderBottomWidth: idx < searchResults.data!.results.length - 1 ? 1 : 0,
                    borderBottomColor: '#2A2A2A',
                  }}
                >
                  <UIText style={{ color: '#FFF', fontSize: 14, fontFamily: 'Inter-SemiBold' }}>
                    {food.display_name}
                  </UIText>
                  <UIText variant="caption" style={{ color: '#555' }}>
                    {food.nutrition_per_100g.calories} cal · {food.nutrition_per_100g.protein}g protein per 100g
                  </UIText>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {showDropdown && debouncedQ.length >= 1 && !searchResults.isLoading && !hasResults && (
          <View style={{ marginTop: 8, paddingHorizontal: 4 }}>
            <UIText variant="caption" style={{ color: '#555' }}>
              No results for "{debouncedQ}". Try a different name.
            </UIText>
          </View>
        )}
      </View>

      {/* ── Quantity + meal type (shown once food selected) ── */}
      {selected && (
        <Animated.View entering={FadeIn.duration(200)} style={{ marginTop: 20, zIndex: 1 }}>
          {/* Unit quick-picks */}
          <UIText variant="label" style={{ color: '#888', marginBottom: 8 }}>Quantity</UIText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {selected.quantity_options.map((opt) => {
              const active = selectedGrams === String(opt.grams);
              return (
                <Pressable
                  key={opt.label}
                  onPress={() => setSelectedGrams(String(opt.grams))}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
                    backgroundColor: active ? ACCENT + '22' : '#1A1A1A',
                    borderWidth: 1.5, borderColor: active ? ACCENT : '#2A2A2A',
                    minWidth: 72, alignItems: 'center',
                  }}
                >
                  <UIText style={{ color: active ? ACCENT : '#888', fontSize: 13, fontFamily: 'Inter-SemiBold' }}>
                    {opt.label}
                  </UIText>
                  <UIText variant="caption" style={{ color: active ? ACCENT + 'AA' : '#444', fontSize: 10 }}>
                    {opt.grams}g
                  </UIText>
                </Pressable>
              );
            })}
          </View>

          {/* Custom grams override */}
          <View
            style={{
              flexDirection: 'row', alignItems: 'center', height: 44,
              backgroundColor: '#161616', borderRadius: 12, paddingHorizontal: 12,
              borderWidth: 1, borderColor: '#2A2A2A', marginBottom: 16,
            }}
          >
            <TextInput
              value={selectedGrams}
              onChangeText={setSelectedGrams}
              keyboardType="numeric"
              placeholder="Custom grams"
              placeholderTextColor="#444"
              style={{ flex: 1, color: '#FFF', fontSize: 14, fontFamily: 'Inter-Regular' }}
            />
            <UIText style={{ color: '#555' }}>g</UIText>
          </View>

          {/* Nutrition preview */}
          {preview && (
            <View
              style={{
                backgroundColor: '#0F1F0F', borderRadius: 16, padding: 12,
                borderWidth: 1, borderColor: ACCENT + '33', marginBottom: 14,
              }}
            >
              <UIText variant="caption" style={{ color: ACCENT, marginBottom: 8 }}>
                Estimated for {grams}g of {selected.display_name}
              </UIText>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {([
                  { label: 'Cal',    value: String(preview.calories),     color: '#F97316' },
                  { label: 'Protein', value: `${preview.protein}g`,       color: '#3B82F6' },
                  { label: 'Carbs',  value: `${preview.carbs}g`,          color: '#EAB308' },
                  { label: 'Fat',    value: `${preview.fat}g`,            color: '#EC4899' },
                ] as const).map((m) => (
                  <View
                    key={m.label}
                    style={{ flex: 1, alignItems: 'center', backgroundColor: '#1A1A1A', borderRadius: 10, paddingVertical: 8 }}
                  >
                    <UIText style={{ color: m.color, fontSize: 14, fontFamily: 'Inter-Bold' }}>{m.value}</UIText>
                    <UIText variant="caption" style={{ color: '#555', fontSize: 10 }}>{m.label}</UIText>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Meal type selector */}
          <UIText variant="label" style={{ color: '#888', marginBottom: 6 }}>Meal</UIText>
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 16 }}>
            {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map((mt) => (
              <Pressable
                key={mt}
                onPress={() => setMealType(mt)}
                style={{
                  flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10,
                  backgroundColor: mealType === mt ? ACCENT + '22' : '#1A1A1A',
                  borderWidth: 1, borderColor: mealType === mt ? ACCENT : '#2A2A2A',
                }}
              >
                <UIText style={{ color: mealType === mt ? ACCENT : '#666', fontSize: 11, textTransform: 'capitalize' }}>
                  {mt}
                </UIText>
              </Pressable>
            ))}
          </View>

          {/* Save */}
          <Pressable
            onPress={save}
            disabled={grams <= 0 || manualAdd.isPending}
            style={{
              backgroundColor: grams > 0 ? ACCENT : '#1A1A1A',
              borderRadius: 16, paddingVertical: 16, alignItems: 'center',
            }}
          >
            {manualAdd.isPending ? (
              <ActivityIndicator color="#0A0A0A" />
            ) : (
              <UIText style={{ color: grams > 0 ? '#0A0A0A' : '#444', fontFamily: 'Inter-SemiBold', fontSize: 16 }}>
                Add to {mealType.charAt(0).toUpperCase() + mealType.slice(1)} ✓
              </UIText>
            )}
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

// ── Main modal ────────────────────────────────────────────────────────────────

export function AddFoodModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>('camera');
  const [step, setStep] = useState<Step>({ name: 'input' });

  const calculate = useCalculateFoodMacros();
  const logItems = useLogFoodItems();

  function reset() {
    setStep({ name: 'input' });
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function onQuantitiesConfirmed(
    confirmed: Array<{ food_key: string; display_name: string; quantity_grams: number }>
  ) {
    if (step.name !== 'confirming') return;
    try {
      const result = await calculate.mutateAsync(confirmed);
      setStep({ name: 'result', items: result.items, total: result.total, mealType: step.mealType });
    } catch (e: any) {
      Alert.alert('Calculation failed', e?.message ?? 'Could not calculate nutrition. Please try again.');
    }
  }

  async function onSaveMeal() {
    if (step.name !== 'result') return;
    try {
      await logItems.mutateAsync({ meal_type: step.mealType, items: step.items });
      handleClose();
    } catch (e: any) {
      Alert.alert('Save failed', e?.message ?? 'Could not save the meal. Please try again.');
    }
  }

  const TABS: { key: Tab; label: string; emoji: string }[] = [
    { key: 'camera', label: 'Camera', emoji: '📸' },
    { key: 'text', label: 'Describe', emoji: '🔍' },
    { key: 'manual', label: 'Manual', emoji: '✏️' },
  ];

  const isInputStep = step.name === 'input';

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose} statusBarTranslucent>
      <View className="flex-1" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
        <Pressable className="flex-1" onPress={handleClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
              <Pressable onPress={handleClose}>
                <Ionicons name="close" size={24} color="#666" />
              </Pressable>
            </View>

            {/* Tabs — only shown on input step */}
            {isInputStep && (
              <View className="flex-row px-6 gap-2 mb-4">
                {TABS.map((t) => (
                  <Pressable
                    key={t.key}
                    onPress={() => { setActiveTab(t.key); reset(); }}
                    className="flex-1 flex-row items-center justify-center py-2.5 rounded-xl gap-1"
                    style={{
                      backgroundColor: activeTab === t.key ? ACCENT + '22' : '#161616',
                      borderWidth: 1.5,
                      borderColor: activeTab === t.key ? ACCENT : '#2A2A2A',
                    }}
                  >
                    <UIText style={{ fontSize: 14 }}>{t.emoji}</UIText>
                    <UIText variant="caption" style={{ color: activeTab === t.key ? ACCENT : '#666' }}>
                      {t.label}
                    </UIText>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Loading overlay for calculation */}
            {calculate.isPending && (
              <View className="items-center py-8">
                <ActivityIndicator size="large" color={ACCENT} />
                <UIText style={{ color: '#888', marginTop: 12 }}>Calculating nutrition…</UIText>
              </View>
            )}

            <ScrollView
              className="px-6"
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{ maxHeight: 520 }}
            >
              {!calculate.isPending && (
                <>
                  {/* Step 1 — input */}
                  {step.name === 'input' && (
                    <>
                      {activeTab === 'camera' && (
                        <CameraTab
                          onAnalyzed={(items, id, mt) =>
                            setStep({ name: 'confirming', analysisId: id, mealType: mt, items })
                          }
                        />
                      )}
                      {activeTab === 'text' && (
                        <TextTab
                          onAnalysis={(analysis) => setStep({ name: 'legacy_result', analysis })}
                        />
                      )}
                      {activeTab === 'manual' && <ManualTab onDone={handleClose} />}
                    </>
                  )}

                  {/* Step 2 — quantity confirmation (camera path) */}
                  {step.name === 'confirming' && (
                    <QuantityConfirmStep
                      items={step.items}
                      mealType={step.mealType}
                      onConfirm={onQuantitiesConfirmed}
                      onBack={reset}
                    />
                  )}

                  {/* Step 3 — nutrition result (camera path) */}
                  {step.name === 'result' && (
                    <NutritionResultStep
                      items={step.items}
                      total={step.total}
                      mealType={step.mealType}
                      onSave={onSaveMeal}
                      onBack={() => {
                        // Go back to confirming step — need to reconstruct items from result
                        // For simplicity just go back to input
                        reset();
                      }}
                      isSaving={logItems.isPending}
                    />
                  )}

                  {/* Legacy result (text/manual path — already logged) */}
                  {step.name === 'legacy_result' && (
                    <LegacyAnalysisResult
                      analysis={step.analysis}
                      onLog={handleClose}
                      onRetry={reset}
                    />
                  )}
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
