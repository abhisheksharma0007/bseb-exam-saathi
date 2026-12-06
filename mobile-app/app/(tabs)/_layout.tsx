// Tabs — Devanagari titles (website mobile nav: होम, पढ़ाई, Mentor,
// AI, प्रोफ़ाइल; the app keeps its 5 tabs: होम, पढ़ाई, अभ्यास, मेंटर,
// प्रोफ़ाइल). Auth guard: without a session the user is sent to login;
// without onboarding the user is sent to onboarding.
import { Tabs, router } from 'expo-router';
import { useEffect } from 'react';
import { fetchProfile } from '../../src/lib/api';
import { supabase } from '../../src/lib/supabase';

export default function TabsLayout() {
  useEffect(() => {
    let cancelled = false;
    supabase.auth.getSession().then(async ({ data }) => {
      if (cancelled) return;
      if (!data.session) {
        router.replace('/(auth)/login');
        return;
      }
      try {
        const p = (await fetchProfile(data.session.user.id)) as { onboarded?: boolean | null } | null;
        if (p && p.onboarded === false) {
          router.replace('/(auth)/onboarding');
        }
      } catch {
        // Profile read failure must not lock the user out of the tabs.
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#1e2a5e' }}>
      <Tabs.Screen name="index" options={{ title: 'होम' }} />
      <Tabs.Screen name="study" options={{ title: 'पढ़ाई' }} />
      <Tabs.Screen name="practice" options={{ title: 'अभ्यास' }} />
      <Tabs.Screen name="mentor" options={{ title: 'मेंटर' }} />
      <Tabs.Screen name="profile" options={{ title: 'प्रोफ़ाइल' }} />
    </Tabs>
  );
}
