import React from 'react';
import { View, Pressable } from 'react-native';
import { Tabs, Redirect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/auth.store';
import { C, clayShadow } from '@/constants/clay';
import { UIText } from '@/components/ui/Text';

const TABS = [
  { name: 'index',     label: 'Home',    icon: 'home-outline',                iconActive: 'home',                color: C.violet  },
  { name: 'nutrition', label: 'Eat',     icon: 'nutrition-outline',           iconActive: 'nutrition',           color: C.emerald },
  { name: 'workout',   label: 'Train',   icon: 'barbell-outline',             iconActive: 'barbell',             color: C.blue    },
  { name: 'game',      label: 'Map',     icon: 'map-outline',                 iconActive: 'map',                 color: C.teal    },
  { name: 'chat',      label: 'AI',      icon: 'chatbubble-ellipses-outline', iconActive: 'chatbubble-ellipses', color: C.pink    },
  { name: 'profile',   label: 'Me',      icon: 'person-outline',              iconActive: 'person',              color: C.amber   },
] as const;

function AnimatedTabButton({
  tab,
  focused,
  onPress,
}: {
  tab: (typeof TABS)[number];
  focused: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const press = useSharedValue(0);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const pillStyle = useAnimatedStyle(() => ({
    opacity: interpolate(press.value, [0, 1], [focused ? 1 : 0, 1]),
    transform: [{ scaleX: interpolate(press.value, [0, 1], [focused ? 1 : 0.6, 1]) }],
  }));

  return (
    <Pressable
      onPress={() => {
        scale.value = withSpring(0.80, { damping: 14, stiffness: 600 }, () => {
          scale.value = withSpring(1, { damping: 10, stiffness: 180 });
        });
        onPress();
      }}
      style={{ flex: 1, alignItems: 'center', paddingTop: 10, paddingBottom: 4 }}
      accessibilityRole="button"
      accessibilityLabel={tab.label}
    >
      <Animated.View style={[animStyle, { alignItems: 'center', gap: 4 }]}>
        {/* Icon container */}
        <View
          style={{
            width: 44,
            height: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: focused ? `${tab.color}22` : 'transparent',
            ...(focused ? {
              borderTopWidth: 1,
              borderTopColor: `${tab.color}40`,
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(0,0,0,0.2)',
            } : {}),
          }}
        >
          <Ionicons
            name={focused ? (tab.iconActive as any) : (tab.icon as any)}
            size={20}
            color={focused ? tab.color : C.textMuted}
          />
        </View>

        {/* Label */}
        <UIText
          style={{
            fontSize: 10,
            fontWeight: focused ? '700' : '500',
            color: focused ? tab.color : C.textMuted,
            letterSpacing: 0.3,
          }}
        >
          {tab.label}
        </UIText>

        {/* Active dot */}
        {focused && (
          <View
            style={{
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: tab.color,
              shadowColor: tab.color,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 4,
            }}
          />
        )}
      </Animated.View>
    </Pressable>
  );
}

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
        paddingHorizontal: 12,
        paddingTop: 4,
        backgroundColor: C.surface1,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.08)',
        ...clayShadow(C.purple, 'lg'),
        // flip shadow upward
        shadowOffset: { width: 0, height: -6 },
      }}
    >
      <View style={{ flexDirection: 'row' }}>
        {state.routes.map((route: any, index: number) => {
          const focused = state.index === index;
          const tab = TABS.find((t) => t.name === route.name) ?? TABS[0];
          return (
            <AnimatedTabButton
              key={route.key}
              tab={tab}
              focused={focused}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isOnboarded = useAuthStore((s) => s.isOnboarded);

  if (!isAuthenticated || !isOnboarded) {
    return <Redirect href="/(onboarding)/welcome" />;
  }

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="nutrition" />
      <Tabs.Screen name="workout" />
      <Tabs.Screen name="game" />
      <Tabs.Screen name="chat" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
