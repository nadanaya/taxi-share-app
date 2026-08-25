import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';

export default function LoginScreen({ navigation }) {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();
  const isMjuEmail = normalizedEmail.endsWith('@mju.ac.kr');
  const showEmailError = emailTouched && email.length > 0 && !isMjuEmail;

  const handleLogin = () => {
    setEmailTouched(true);

    if (!isMjuEmail) {
      Alert.alert('학교 메일 확인', '명지대학교 메일(@mju.ac.kr)만 로그인할 수 있어요.');
      return;
    }

    const user = {
      email: normalizedEmail,
      name: normalizedEmail.split('@')[0],
    };
    login(user);
    navigation.replace('Home', { user });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <View style={styles.brandBlock}>
        <Text style={styles.badge}>MJU ONLY</Text>
        <Text style={styles.title}>명지대 택시쉐어</Text>
        <Text style={styles.subtitle}>학교 메일 인증으로 안전하게 동승자를 찾아요.</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>학교 이메일</Text>
        <TextInput
          autoCapitalize="none"
          keyboardType="email-address"
          onBlur={() => setEmailTouched(true)}
          onChangeText={setEmail}
          placeholder="student@mju.ac.kr"
          style={[styles.input, showEmailError && styles.inputError]}
          value={email}
        />
        {showEmailError && (
          <Text style={styles.error}>@mju.ac.kr 메일만 사용할 수 있습니다.</Text>
        )}

        <Text style={styles.label}>비밀번호</Text>
        <TextInput
          onChangeText={setPassword}
          placeholder="시연용 입력"
          secureTextEntry
          style={styles.input}
          value={password}
        />

        <Pressable
          onPress={handleLogin}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryButtonText}>로그인</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#f6f8fb',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  brandBlock: {
    marginBottom: 28,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#e8f3f1',
    borderRadius: 6,
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  title: {
    color: '#143d59',
    fontSize: 32,
    fontWeight: '800',
  },
  subtitle: {
    color: '#52616b',
    fontSize: 15,
    marginTop: 8,
  },
  form: {
    backgroundColor: '#fff',
    borderColor: '#d9e2ec',
    borderRadius: 8,
    borderWidth: 1,
    padding: 18,
  },
  label: {
    color: '#243b53',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    borderColor: '#bcccdc',
    borderRadius: 6,
    borderWidth: 1,
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  inputError: {
    borderColor: '#dc2626',
  },
  error: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: 6,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#f4b400',
    borderRadius: 6,
    marginTop: 20,
    paddingVertical: 14,
  },
  pressed: {
    opacity: 0.85,
  },
  primaryButtonText: {
    color: '#143d59',
    fontSize: 16,
    fontWeight: '800',
  },
});
