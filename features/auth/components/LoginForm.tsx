import React, { useState } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, Divider, UIText } from '@/components/ui';
import { useLogin } from '../hooks/useLogin';
import { loginSchema, type LoginFormData } from '@/utils/validation';
import { useTheme } from '@/hooks/useTheme';

export function LoginForm() {
  const { mutate: login, isPending } = useLogin();
  const { colors } = useTheme();
  const [form, setForm] = useState<LoginFormData>({ email: '', password: '' });
  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (key: keyof LoginFormData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = () => {
    const result = loginSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Partial<LoginFormData> = {};
      result.error.errors.forEach((e) => {
        const key = e.path[0] as keyof LoginFormData;
        fieldErrors[key] = e.message;
      });
      setErrors(fieldErrors);
      return;
    }
    login(form);
  };

  return (
    <View className="gap-4">
      <Input
        label="Email"
        value={form.email}
        onChangeText={(v) => handleChange('email', v)}
        error={errors.email}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        leftIcon={<Ionicons name="mail-outline" size={18} color={colors.textSecondary} />}
      />

      <Input
        label="Password"
        value={form.password}
        onChangeText={(v) => handleChange('password', v)}
        error={errors.password}
        placeholder="••••••••"
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        leftIcon={<Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} />}
        rightIcon={
          <Ionicons
            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
            size={18}
            color={colors.textSecondary}
          />
        }
        onRightIconPress={() => setShowPassword((v) => !v)}
      />

      <Button title="Sign In" onPress={handleSubmit} loading={isPending} fullWidth className="mt-2" />

      <Divider label="or continue with" className="my-2" />

      <View className="flex-row gap-3">
        <Button title="Google" variant="outline" fullWidth className="flex-1" />
        <Button title="Apple" variant="outline" fullWidth className="flex-1" />
      </View>
    </View>
  );
}
