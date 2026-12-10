import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

const BRAND = {
  pink: '#E7267B',
  blue: '#6B7FD7',
  dark: '#1E1B4B',
  muted: '#6B7280',
  border: '#E5E7EB',
};

export default function LoginScreen() {
  const { setUsuario } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha seu e-mail (ou nome de usuário) e senha.');
      return;
    }

    setCarregando(true);
    try {
      const res = await api.post('/usuarios/login', {
        email: email.trim(),
        senha: senha.trim(),
      });
      setUsuario(res.data);
      router.replace('/');
    } catch (error: any) {
      const msg =
        error?.response?.data?.erro ||
        'Não foi possível entrar. Verifique suas credenciais e a conexão com o servidor.';
      Alert.alert('Erro no Login', msg);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Cabeçalho com botão voltar */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.botaoVoltar}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            >
              <Text style={styles.textoVoltar}>← Voltar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.titleSection}>
            <Text style={styles.tag}>REDE AYLA</Text>
            <Text style={styles.titulo}>Entrar na sua conta</Text>
            <Text style={styles.subtitulo}>
              Acesse com seu perfil de usuária ou administradora da rede de apoio.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>E-mail ou Nome de Usuário</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: mulher@redeayla.com"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>Senha</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite sua senha"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              value={senha}
              onChangeText={setSenha}
            />

            <TouchableOpacity
              style={[styles.botaoPrincipal, carregando && styles.botaoDesabilitado]}
              activeOpacity={0.85}
              disabled={carregando}
              onPress={handleLogin}
            >
              {carregando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotaoPrincipal}>Entrar</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Atalhos rápidos para demonstração */}
          <View style={styles.atalhosBox}>
            <Text style={styles.atalhosTitulo}>Acesso rápido para demonstração:</Text>
            <View style={styles.atalhosRow}>
              <TouchableOpacity
                style={styles.chipAtalho}
                onPress={() => {
                  setEmail('mulher@redeayla.com');
                  setSenha('123456');
                }}
              >
                <Ionicons name="person-outline" size={16} color={BRAND.pink} />
                <Text style={styles.textoChipAtalho}>Usuária Padrão</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.chipAtalho, styles.chipAdmin]}
                onPress={() => {
                  setEmail('admin@redeayla.com');
                  setSenha('admin123');
                }}
              >
                <Ionicons name="shield-checkmark-outline" size={16} color="#4338CA" />
                <Text style={[styles.textoChipAtalho, styles.textoChipAdmin]}>
                  Administradora
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.linkRodape}
            onPress={() => router.push('/cadastro' as never)}
          >
            <Text style={styles.textoLinkRodape}>
              Ainda não tem conta? <Text style={styles.textoLinkDestaque}>Cadastre-se</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  botaoVoltar: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BRAND.border,
  },
  textoVoltar: {
    fontSize: 14,
    fontWeight: '600',
    color: BRAND.dark,
  },
  titleSection: {
    marginBottom: 24,
  },
  tag: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: BRAND.pink,
    marginBottom: 6,
  },
  titulo: {
    fontSize: 26,
    fontWeight: '800',
    color: BRAND.dark,
    marginBottom: 6,
  },
  subtitulo: {
    fontSize: 14,
    color: BRAND.muted,
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EDF0F7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: BRAND.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  botaoPrincipal: {
    backgroundColor: BRAND.pink,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    shadowColor: BRAND.pink,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  textoBotaoPrincipal: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  atalhosBox: {
    marginTop: 22,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EDF0F7',
  },
  atalhosTitulo: {
    fontSize: 12,
    fontWeight: '600',
    color: BRAND.muted,
    marginBottom: 10,
  },
  atalhosRow: {
    flexDirection: 'row',
    gap: 10,
  },
  chipAtalho: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#FDF2F8',
    borderWidth: 1,
    borderColor: '#FBCFE8',
    alignItems: 'center',
  },
  chipAdmin: {
    backgroundColor: '#EEF2FF',
    borderColor: '#C7D2FE',
  },
  textoChipAtalho: {
    fontSize: 12,
    fontWeight: '700',
    color: BRAND.pink,
  },
  textoChipAdmin: {
    color: '#4338CA',
  },
  linkRodape: {
    marginTop: 24,
    alignItems: 'center',
  },
  textoLinkRodape: {
    fontSize: 14,
    color: BRAND.muted,
  },
  textoLinkDestaque: {
    color: BRAND.pink,
    fontWeight: '700',
  },
});

