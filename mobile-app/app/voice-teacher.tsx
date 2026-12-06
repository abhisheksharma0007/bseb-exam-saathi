// Voice Teacher — honest disabled state (audit §6.18, §7.8).
// Two blockers: (1) the AI endpoint has no provider key on the VPS,
// (2) there is no speech-recognition (STT) library in this Expo SDK 52
// project — the website uses the Web Speech API, which does not exist
// in React Native. TTS alone (expo-speech) is not installed either, and
// adding it without a working AI backend would be a dead button.
// Nothing here is faked: no recorded/canned voice answers.
import { ScrollView, Text, View } from 'react-native';
import { common } from '../src/lib/theme';

export default function VoiceTeacher() {
  return (
    <ScrollView contentContainerStyle={common.container}>
      <Text style={common.title}>Voice Teacher</Text>
      <Text style={common.body}>
        बोलकर सवाल पूछें, सुनकर समझें — वेबसाइट पर यह Web Speech API से चलता है।
      </Text>
      <View style={common.card}>
        <Text style={common.cardTitle}>Voice Teacher अभी उपलब्ध नहीं है</Text>
        <Text style={common.body}>
          दो कारणों से: (1) AI Teacher का सर्वर-की उपलब्ध नहीं है, इसलिए कोई भी बोला हुआ सवाल
          का जवाब नहीं दिया जा सकता; (2) इस ऐप में अभी आवाज़ पहचानने (speech recognition) का
          कोई तरीका जुड़ा नहीं है — React Native में वेबसाइट वाला Web Speech API नहीं चलता।
        </Text>
        <Text style={common.body}>
          जब AI की कुंजी मिलेगी और आवाज़ पहचानने का तरीका तय होगा, तब यह सुविधा जोड़ी जाएगी।
          तब तक अपने सवाल टाइप करके AI Teacher (लिखित) से पूछें — वह भी की मिलते ही चालू होगा।
        </Text>
      </View>
    </ScrollView>
  );
}
