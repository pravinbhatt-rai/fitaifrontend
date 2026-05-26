import { Redirect } from 'expo-router';

// Registration requires the full onboarding flow (goal → metrics → activity → schedule → account → summary).
// This screen is never used directly; the login screen's Sign Up link goes to onboarding/welcome.
export default function RegisterScreen() {
  return <Redirect href="/(onboarding)/welcome" />;
}
