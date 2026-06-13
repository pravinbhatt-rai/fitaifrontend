import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  FadeInDown,
  FadeIn,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { UIText } from '@/components/ui/Text';
import {
  useWorkoutToday,
  useStartSession,
  useLogExercise,
  useCompleteSession,
  useGenerateWorkout,
  type WorkoutPlan,
  type DailyPlan,
  type ExerciseInPlan,
} from '@/services/workoutService';
import { useWeeklyAnalysis } from '@/services/workoutService';
import { useWorkoutStore } from '@/store/workoutStore';

const ACCENT = '#00FF87';

// ── Helpers ───────────────────────────────────────────────────────────────────

function DifficultyBadge({ level }: { level: string | undefined | null }) {
  const colors: Record<string, string> = {
    beginner: '#22C55E',
    intermediate: '#F59E0B',
    advanced: '#EF4444',
  };
  const key = (level ?? '').toLowerCase();
  const color = colors[key] ?? '#888';
  return (
    <View className="rounded-full px-3 py-0.5" style={{ backgroundColor: color + '33', borderWidth: 1, borderColor: color }}>
      <UIText variant="caption" style={{ color, textTransform: 'capitalize' }}>{level ?? 'Unknown'}</UIText>
    </View>
  );
}

function MuscleChip({ label }: { label: string }) {
  return (
    <View className="rounded-full px-3 py-1 mr-2 mb-2" style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A' }}>
      <UIText variant="caption" style={{ color: '#AAA' }}>{label}</UIText>
    </View>
  );
}

function Skeleton({ h, className = '' }: { h: number; className?: string }) {
  const op = useSharedValue(0.3);
  useEffect(() => { op.value = withRepeat(withTiming(0.7, { duration: 800 }), -1, true); }, []);
  const style = useAnimatedStyle(() => ({ opacity: op.value }));
  return <Animated.View style={[style, { height: h, borderRadius: 10, backgroundColor: '#1F1F1F' }]} className={`w-full ${className}`} />;
}

// ── Rest Timer ────────────────────────────────────────────────────────────────

function RestTimer({ seconds, onSkip }: { seconds: number; onSkip: () => void }) {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(withSpring(1.05, { damping: 5 }), -1, true);
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <Animated.View entering={FadeIn} className="absolute inset-0 items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}>
      <UIText style={{ color: '#888', letterSpacing: 2, marginBottom: 12 }}>REST</UIText>
      <Animated.View style={style}>
        <UIText style={{ color: ACCENT, fontSize: 80, fontFamily: 'Inter-Bold' }}>{seconds}</UIText>
      </Animated.View>
      <Pressable onPress={onSkip} className="mt-8 rounded-2xl px-8 py-3" style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#333' }}>
        <UIText style={{ color: '#888' }}>Skip Rest</UIText>
      </Pressable>
    </Animated.View>
  );
}

// ── Active Workout Mode ───────────────────────────────────────────────────────

function ActiveWorkout({ onEnd }: { onEnd: (result: any) => void }) {
  const store = useWorkoutStore();
  const plan = store.currentWorkoutPlan!;
  const sessionId = store.activeSessionId;

  const logExercise = useLogExercise(sessionId);
  const completeSession = useCompleteSession(sessionId);

  const [weightInput, setWeightInput] = useState('0');
  const [repsInput, setRepsInput] = useState('10');
  const [elapsed, setElapsed] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const restTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const exercises = plan.exercises ?? [];
  const ex: ExerciseInPlan | undefined = exercises[store.currentExerciseIndex];
  const totalExercises = exercises.length;
  const isLastExercise = store.currentExerciseIndex === totalExercises - 1;
  const setsCompleted = store.currentSets.length;
  const setsNeeded = ex?.sets ?? 3;

  // Elapsed timer
  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  // Rest timer tick with haptic feedback
  useEffect(() => {
    if (store.isResting) {
      restTimerRef.current = setInterval(() => {
        store.tickRest();
        if (store.restSecondsRemaining <= 1) {
          if (restTimerRef.current) clearInterval(restTimerRef.current);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }, 1000);
    } else {
      if (restTimerRef.current) clearInterval(restTimerRef.current);
    }
    return () => { if (restTimerRef.current) clearInterval(restTimerRef.current); };
  }, [store.isResting]);

  const formatElapsed = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  async function handleCompleteSet() {
    const weight = parseFloat(weightInput) || 0;
    const reps = parseInt(repsInput) || 0;
    store.completeSet({ weight_kg: weight, reps });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // If all sets done, log to backend
    if (setsCompleted + 1 >= setsNeeded) {
      store.finishExercise();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await logExercise.mutateAsync({
        exercise_name: ex!.name,
        muscle_group: ex!.muscle_group,
        sets: [...store.currentSets, { weight_kg: weight, reps }],
        duration_mins: ex!.rest_seconds / 60 + setsNeeded * 1.5,
      }).catch(() => {}); // don't block on log failure
      if (!isLastExercise) {
        store.startRest(ex!.rest_seconds);
      }
    } else {
      store.startRest(ex!.rest_seconds);
    }
  }

  async function handleNextExercise() {
    store.nextExercise();
  }

  async function handleFinishWorkout() {
    if (timerRef.current) clearInterval(timerRef.current);
    store.completeSession();
    const result = await completeSession.mutateAsync().catch(() => null);
    onEnd(result);
  }

  const allSetsForCurrentExDone = setsCompleted >= setsNeeded;

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: '#0A0A0A' }}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-3" style={{ borderBottomWidth: 1, borderBottomColor: '#1A1A1A' }}>
        <View>
          <UIText variant="caption" style={{ color: '#555' }}>{plan.workout_name}</UIText>
          <UIText style={{ color: ACCENT, fontSize: 22, fontFamily: 'Inter-Bold' }}>{formatElapsed(elapsed)}</UIText>
        </View>
        <Pressable
          onPress={() => Alert.alert('End Workout?', 'Log your progress so far?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'End', style: 'destructive', onPress: handleFinishWorkout },
          ])}
          className="rounded-xl px-4 py-2"
          style={{ backgroundColor: '#2A0A0A', borderWidth: 1, borderColor: '#EF4444' + '44' }}
        >
          <UIText style={{ color: '#EF4444', fontSize: 13 }}>End Early</UIText>
        </Pressable>
      </View>

      {/* Progress bar */}
      <View className="px-5 py-3">
        <View className="flex-row items-center justify-between mb-2">
          <UIText variant="caption" style={{ color: '#666' }}>
            Exercise {store.currentExerciseIndex + 1} of {totalExercises}
          </UIText>
          <UIText variant="caption" style={{ color: ACCENT }}>
            {Math.round(((store.currentExerciseIndex) / totalExercises) * 100)}%
          </UIText>
        </View>
        <View style={{ height: 4, backgroundColor: '#1A1A1A', borderRadius: 2 }}>
          <View style={{ height: 4, width: `${(store.currentExerciseIndex / totalExercises) * 100}%`, backgroundColor: ACCENT, borderRadius: 2 }} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {ex ? (
          <>
            {/* Current exercise card */}
            <Animated.View entering={FadeInDown.duration(300)} className="rounded-3xl p-5 mb-5" style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}>
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-1">
                  <UIText variant="h3" style={{ color: '#FFF', marginBottom: 6 }}>{ex.name}</UIText>
                  <View className="flex-row items-center gap-2">
                    <View className="rounded-full px-3 py-1" style={{ backgroundColor: ACCENT + '22' }}>
                      <UIText variant="caption" style={{ color: ACCENT }}>{ex.muscle_group}</UIText>
                    </View>
                    <UIText variant="caption" style={{ color: '#555' }}>{ex.equipment}</UIText>
                  </View>
                </View>
                <View className="items-center">
                  <UIText style={{ color: '#FFF', fontSize: 28, fontFamily: 'Inter-Bold' }}>{setsCompleted}</UIText>
                  <UIText variant="caption" style={{ color: '#555' }}>/ {setsNeeded} sets</UIText>
                </View>
              </View>

              <View className="rounded-xl p-3 mb-4" style={{ backgroundColor: '#1A1A1A' }}>
                <UIText style={{ color: '#888', lineHeight: 20 }}>{ex.instructions}</UIText>
              </View>

              <View className="flex-row items-center gap-3 mb-2">
                <UIText variant="caption" style={{ color: '#555' }}>Target:</UIText>
                <UIText style={{ color: '#CCC' }}>{ex.sets} × {ex.reps}</UIText>
                <UIText variant="caption" style={{ color: '#555' }}>· Rest {ex.rest_seconds}s</UIText>
              </View>
            </Animated.View>

            {/* Set logger */}
            {!allSetsForCurrentExDone && (
              <View className="rounded-2xl p-5 mb-5" style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}>
                <UIText variant="label" style={{ color: '#888', marginBottom: 16 }}>
                  Set {setsCompleted + 1} of {setsNeeded}
                </UIText>

                <View className="flex-row gap-4 mb-5">
                  {/* Weight */}
                  <View className="flex-1">
                    <UIText variant="caption" style={{ color: '#666', marginBottom: 6 }}>Weight (kg)</UIText>
                    <View className="flex-row items-center">
                      <Pressable onPress={() => setWeightInput((v) => String(Math.max(0, parseFloat(v || '0') - 2.5)))}
                        className="w-9 h-9 rounded-xl items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
                        <Ionicons name="remove" size={18} color="#888" />
                      </Pressable>
                      <TextInput
                        value={weightInput}
                        onChangeText={setWeightInput}
                        keyboardType="numeric"
                        textAlign="center"
                        style={{ flex: 1, color: '#FFF', fontSize: 20, fontFamily: 'Inter-Bold', textAlign: 'center' }}
                      />
                      <Pressable onPress={() => setWeightInput((v) => String(parseFloat(v || '0') + 2.5))}
                        className="w-9 h-9 rounded-xl items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
                        <Ionicons name="add" size={18} color="#888" />
                      </Pressable>
                    </View>
                  </View>

                  {/* Reps */}
                  <View className="flex-1">
                    <UIText variant="caption" style={{ color: '#666', marginBottom: 6 }}>Reps</UIText>
                    <View className="flex-row items-center">
                      <Pressable onPress={() => setRepsInput((v) => String(Math.max(1, parseInt(v || '1') - 1)))}
                        className="w-9 h-9 rounded-xl items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
                        <Ionicons name="remove" size={18} color="#888" />
                      </Pressable>
                      <TextInput
                        value={repsInput}
                        onChangeText={setRepsInput}
                        keyboardType="numeric"
                        style={{ flex: 1, color: '#FFF', fontSize: 20, fontFamily: 'Inter-Bold', textAlign: 'center' }}
                      />
                      <Pressable onPress={() => setRepsInput((v) => String(parseInt(v || '0') + 1))}
                        className="w-9 h-9 rounded-xl items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
                        <Ionicons name="add" size={18} color="#888" />
                      </Pressable>
                    </View>
                  </View>
                </View>

                <Pressable
                  onPress={handleCompleteSet}
                  className="w-full items-center py-4 rounded-2xl"
                  style={{ backgroundColor: ACCENT }}
                >
                  <UIText style={{ color: '#0A0A0A', fontFamily: 'Inter-SemiBold', fontSize: 16 }}>
                    Complete Set ✓
                  </UIText>
                </Pressable>
              </View>
            )}

            {/* Next / Finish */}
            {allSetsForCurrentExDone && (
              <Pressable
                onPress={isLastExercise ? handleFinishWorkout : handleNextExercise}
                className="w-full items-center py-4 rounded-2xl"
                style={{ backgroundColor: isLastExercise ? ACCENT : '#1A1A1A', borderWidth: isLastExercise ? 0 : 1, borderColor: '#2A2A2A' }}
              >
                <UIText style={{ color: isLastExercise ? '#0A0A0A' : '#FFF', fontFamily: 'Inter-SemiBold', fontSize: 16 }}>
                  {isLastExercise ? '🎉 Finish Workout' : 'Next Exercise →'}
                </UIText>
              </Pressable>
            )}
          </>
        ) : null}
      </ScrollView>

      {/* Rest overlay */}
      {store.isResting && (
        <RestTimer seconds={store.restSecondsRemaining} onSkip={store.skipRest} />
      )}
    </SafeAreaView>
  );
}

// ── Completion Screen ─────────────────────────────────────────────────────────

function CompletionScreen({ result, plan, elapsed, onDone }: any) {
  const scale = useSharedValue(0);
  useEffect(() => { scale.value = withSpring(1, { damping: 12, stiffness: 100 }); }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <SafeAreaView className="flex-1 items-center justify-center px-8" style={{ backgroundColor: '#0A0A0A' }}>
      <Animated.View style={style} className="items-center">
        <UIText style={{ fontSize: 72 }}>🎉</UIText>
        <UIText variant="h2" style={{ color: '#FFF', marginTop: 16, marginBottom: 4, textAlign: 'center' }}>Workout Complete!</UIText>
        <UIText style={{ color: '#666', textAlign: 'center', marginBottom: 32 }}>Outstanding effort. You crushed it!</UIText>

        <View className="w-full rounded-2xl p-5 mb-8" style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}>
          {[
            { label: 'Duration', value: `${Math.round(elapsed / 60)} min`, emoji: '⏱' },
            { label: 'Exercises', value: String(plan?.exercises?.length ?? 0), emoji: '💪' },
            { label: 'Est. Calories', value: `${Math.round(plan?.estimated_calories ?? 0)} kcal`, emoji: '🔥' },
            { label: 'XP Earned', value: `+${result?.xp_earned ?? 50}`, emoji: '⚡' },
          ].map(({ label, value, emoji }) => (
            <View key={label} className="flex-row items-center justify-between py-3" style={{ borderBottomWidth: 1, borderBottomColor: '#1A1A1A' }}>
              <UIText style={{ color: '#888' }}>{emoji} {label}</UIText>
              <UIText style={{ color: '#FFF', fontFamily: 'Inter-SemiBold' }}>{value}</UIText>
            </View>
          ))}
        </View>

        <Pressable onPress={onDone} className="w-full items-center py-4 rounded-2xl" style={{ backgroundColor: ACCENT }}>
          <UIText style={{ color: '#0A0A0A', fontFamily: 'Inter-SemiBold', fontSize: 16 }}>Awesome! Back to Home</UIText>
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

// ── Plan Screen ───────────────────────────────────────────────────────────────

function WorkoutPlanCard({ plan, onStart }: { plan: WorkoutPlan; onStart: () => void }) {
  return (
    <Animated.View entering={FadeInDown.springify()} className="rounded-3xl p-5 mb-6" style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}>
      <View className="flex-row items-start justify-between mb-4">
        <View className="flex-1">
          <UIText variant="h3" style={{ color: '#FFF', marginBottom: 8 }}>{plan.workout_name}</UIText>
          <View className="flex-row items-center gap-2 flex-wrap">
            <DifficultyBadge level={plan.difficulty} />
            <UIText variant="caption" style={{ color: '#555' }}>⏱ {plan.estimated_duration_mins} min</UIText>
            <UIText variant="caption" style={{ color: '#555' }}>🔥 {Math.round(plan.estimated_calories)} kcal</UIText>
          </View>
        </View>
      </View>

      <UIText style={{ color: '#666', marginBottom: 12 }}>{plan.description}</UIText>

      <View className="flex-row flex-wrap mb-4">
        {(plan.target_muscles ?? []).map((m) => <MuscleChip key={m} label={m} />)}
      </View>

      <UIText variant="label" style={{ color: '#555', marginBottom: 8 }}>Exercises</UIText>
      {(plan.exercises ?? []).slice(0, 4).map((ex, i) => (
        <View key={ex.name} className="flex-row items-center py-2" style={{ borderBottomWidth: 1, borderBottomColor: '#1A1A1A' }}>
          <View className="w-6 h-6 rounded-full items-center justify-center mr-3" style={{ backgroundColor: ACCENT + '22' }}>
            <UIText style={{ color: ACCENT, fontSize: 11 }}>{i + 1}</UIText>
          </View>
          <UIText style={{ color: '#CCC', flex: 1 }}>{ex.name}</UIText>
          <UIText variant="caption" style={{ color: '#555' }}>{ex.sets}×{ex.reps}</UIText>
        </View>
      ))}
      {(plan.exercises ?? []).length > 4 && (
        <UIText variant="caption" style={{ color: '#555', marginTop: 8 }}>+{(plan.exercises ?? []).length - 4} more exercises</UIText>
      )}

      <Pressable onPress={onStart} className="w-full items-center py-4 rounded-2xl mt-5" style={{ backgroundColor: ACCENT }}>
        <UIText style={{ color: '#0A0A0A', fontFamily: 'Inter-SemiBold', fontSize: 16 }}>Start Workout 💪</UIText>
      </Pressable>
    </Animated.View>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function WorkoutScreen() {
  const store = useWorkoutStore();
  const { data: todayPlan, isLoading, isError, refetch } = useWorkoutToday();
  const { data: weeklyStats } = useWeeklyAnalysis();
  const startSession = useStartSession();

  const [completionData, setCompletionData] = useState<{ result: any; elapsed: number } | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (store.isActive && store.startTime) {
      const interval = setInterval(() => {
        elapsedRef.current = Math.floor((Date.now() - store.startTime!.getTime()) / 1000);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [store.isActive]);

  async function handleStartWorkout(plan: WorkoutPlan) {
    const session = await startSession.mutateAsync();
    store.startSession(session.session_id, plan);
  }

  function handleWorkoutEnd(result: any) {
    setCompletionData({ result, elapsed: elapsedRef.current });
    store.reset();
  }

  function handleDone() {
    setCompletionData(null);
  }

  // Active workout mode
  if (store.isActive) {
    return <ActiveWorkout onEnd={handleWorkoutEnd} />;
  }

  // Completion screen
  if (completionData) {
    return (
      <CompletionScreen
        result={completionData.result}
        plan={todayPlan}
        elapsed={completionData.elapsed}
        onDone={handleDone}
      />
    );
  }

  // Rest day or loading
  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: '#0A0A0A' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <UIText variant="h2" style={{ color: '#FFF' }}>Today's Workout</UIText>
          <View className="rounded-full px-3 py-1" style={{ backgroundColor: '#1A1A1A' }}>
            <UIText variant="caption" style={{ color: '#555' }}>
              {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
            </UIText>
          </View>
        </View>

        {/* Weekly stats */}
        {weeklyStats && (
          <Animated.View entering={FadeInDown.delay(0).springify()} className="flex-row gap-3 mb-6">
            {[
              { label: 'This Week', value: String(weeklyStats.sessions_count ?? 0), suffix: 'workouts', color: ACCENT },
              { label: 'Calories', value: String(Math.round(weeklyStats.total_calories ?? 0)), suffix: 'burned', color: '#F97316' },
              { label: 'Duration', value: String(Math.round(weeklyStats.total_duration_mins ?? 0)), suffix: 'mins', color: '#3B82F6' },
            ].map(({ label, value, suffix, color }) => (
              <View key={label} className="flex-1 items-center rounded-2xl py-4" style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}>
                <UIText style={{ color, fontSize: 22, fontFamily: 'Inter-Bold' }}>{value}</UIText>
                <UIText variant="caption" style={{ color: '#555' }}>{suffix}</UIText>
                <UIText variant="caption" style={{ color: '#333' }}>{label}</UIText>
              </View>
            ))}
          </Animated.View>
        )}

        {isLoading ? (
          <>
            <Skeleton h={300} className="rounded-3xl mb-4" />
            <Skeleton h={50} className="rounded-2xl" />
          </>
        ) : isError ? (
          <View className="items-center py-16">
            <UIText style={{ color: '#555', marginBottom: 16 }}>Could not load today's plan</UIText>
            <Pressable onPress={() => refetch()} className="rounded-xl px-5 py-3" style={{ backgroundColor: ACCENT + '22', borderWidth: 1, borderColor: ACCENT }}>
              <UIText style={{ color: ACCENT }}>Retry</UIText>
            </Pressable>
          </View>
        ) : todayPlan?.should_workout === false ? (
          <Animated.View entering={FadeInDown.springify()} className="rounded-3xl p-6 items-center" style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}>
            <UIText style={{ fontSize: 56, marginBottom: 16 }}>💤</UIText>
            <UIText variant="h3" style={{ color: '#FFF', marginBottom: 8 }}>Rest Day</UIText>
            <UIText style={{ color: '#666', textAlign: 'center', lineHeight: 22 }}>
              {todayPlan.reason ?? "Your body needs recovery time. Rest is part of the process!"}
            </UIText>
            {(todayPlan.rest_activities ?? []).length > 0 && (
              <View className="mt-4 w-full">
                <UIText variant="caption" style={{ color: '#555', marginBottom: 8 }}>Light activities you can do:</UIText>
                {(todayPlan.rest_activities ?? []).map((a) => (
                  <UIText key={a} style={{ color: '#888', marginBottom: 4 }}>• {a}</UIText>
                ))}
              </View>
            )}
          </Animated.View>
        ) : todayPlan?.workout_plan ? (
          <WorkoutPlanCard plan={todayPlan.workout_plan} onStart={() => handleStartWorkout(todayPlan.workout_plan!)} />
        ) : todayPlan ? (
          <Animated.View entering={FadeInDown.springify()} className="rounded-3xl p-6 items-center" style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}>
            <UIText style={{ fontSize: 48, marginBottom: 12 }}>💪</UIText>
            <UIText variant="h3" style={{ color: '#FFF', marginBottom: 8 }}>Time to Train!</UIText>
            <UIText style={{ color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 20 }}>
              {todayPlan.reason ?? "AI is generating your personalised plan. Tap below to retry."}
            </UIText>
            <Pressable onPress={() => refetch()} className="rounded-xl px-6 py-3" style={{ backgroundColor: ACCENT + '22', borderWidth: 1, borderColor: ACCENT }}>
              <UIText style={{ color: ACCENT }}>Generate Plan</UIText>
            </Pressable>
          </Animated.View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
