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
import { router, useLocalSearchParams } from 'expo-router';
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

function formatarCpf(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  if (digitos.length <= 3) return digitos;
  if (digitos.length <= 6) return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
  if (digitos.length <= 9) {
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
  }
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}

function validarCpf(valor: string): boolean {
  const digitos = valor.replace(/\D/g, '');
  if (digitos.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digitos)) return false;

  let soma1 = 0;
  for (let i = 0; i < 9; i++) {
    soma1 += Number(digitos[i]) * (10 - i);
  }
  const resto1 = (soma1 * 10) % 11;
  const dv1 = resto1 === 10 ? 0 : resto1;
  if (dv1 !== Number(digitos[9])) return false;

  let soma2 = 0;
  for (let i = 0; i < 10; i++) {
    soma2 += Number(digitos[i]) * (11 - i);
  }
  const resto2 = (soma2 * 10) % 11;
  const dv2 = resto2 === 10 ? 0 : resto2;
  return dv2 === Number(digitos[10]);
}

function validarEmail(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim());
}

export default function CadastroScreen() {
  const { modo } = useLocalSearchParams<{ modo?: string }>();
  const { usuario, setUsuario } = useAuth();
  const isEdicao = modo === 'editar' && usuario !== null;

  const [login, setLogin] = useState(isEdicao ? usuario.login : '');
  const [email, setEmail] = useState(isEdicao ? usuario.email : '');
  const [cpf, setCpf] = useState(isEdicao ? usuario.cpf : '');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [perfil, setPerfil] = useState<'USUARIA' | 'ADMIN'>('USUARIA');
  const [confirmaIdentidade, setConfirmaIdentidade] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const cpfDigitos = cpf.replace(/\D/g, '');
  const cpfCompleto = cpfDigitos.length === 11;
  const cpfEhValido = validarCpf(cpf);

  const handleSalvar = async () => {
    if (login.trim().length < 3) {
      Alert.alert('Atenção', 'O nome de usuário deve ter pelo menos 3 caracteres.');
      return;
    }

    if (!validarEmail(email)) {
      Alert.alert('E-mail Inválido', 'Informe um endereço de e-mail válido.');
      return;
    }

    const cpfAlteradoNaEdicao = isEdicao && usuario && cpf.trim() !== usuario.cpf;
    if ((!isEdicao || cpfAlteradoNaEdicao) && !cpfEhValido) {
      Alert.alert(
        'Verificação de Identidade',
        'Informe um CPF válido (11 dígitos verdadeiros) para confirmar sua identidade na Rede Ayla.'
      );
      return;
    }

    if (!isEdicao && !confirmaIdentidade) {
      Alert.alert(
        'Confirmação de Identidade',
        'Marque a caixa confirmando a veracidade dos seus dados para concluir o cadastro.'
      );
      return;
    }

    if (!isEdicao) {
      if (senha.trim().length < 6) {
        Alert.alert('Atenção', 'A senha deve ter pelo menos 6 caracteres.');
        return;
      }
      if (senha !== confirmarSenha) {
        Alert.alert('Atenção', 'As senhas digitadas não conferem.');
        return;
      }
    } else if (senha.trim().length > 0) {
      if (senha.trim().length < 6) {
        Alert.alert('Atenção', 'A nova senha deve ter pelo menos 6 caracteres.');
        return;
      }
      if (senha !== confirmarSenha) {
        Alert.alert('Atenção', 'As senhas digitadas não conferem.');
        return;
      }
    }

    setSalvando(true);
    try {
      if (isEdicao && usuario) {
        const res = await api.put(`/usuarios/${usuario.id}`, {
          login: login.trim(),
          email: email.trim(),
          cpf: cpf.trim(),
          senha: senha.trim() || undefined,
        });
        setUsuario(res.data);
        Alert.alert('Dados atualizados', 'Suas informações pessoais foram salvas com sucesso.');
        router.replace('/');
      } else {
        const res = await api.post('/usuarios/cadastro', {
          login: login.trim(),
          email: email.trim(),
          cpf: cpf.trim(),
          senha: senha.trim(),
          perfil,
        });
        setUsuario(res.data);
        Alert.alert(
          'Cadastro concluído!',
          `Bem-vinda à Rede Ayla, ${res.data.login}!`
        );
        router.replace('/');
      }
    } catch (error: any) {
      const msg =
        error?.response?.data?.erro ||
        'Não foi possível salvar os dados. Verifique a conexão com o servidor.';
      Alert.alert('Erro', msg);
    } finally {
      setSalvando(false);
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
            <Text style={styles.titulo}>
              {isEdicao ? 'Editar dados pessoais' : 'Criar nova conta'}
            </Text>
            <Text style={styles.subtitulo}>
              {isEdicao
                ? 'Atualize suas informações de cadastro na rede.'
                : 'Cadastre-se para enviar relatos colaborativos e fortalecer a rede de proteção.'}
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Nome de Usuário (Login) *</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: maria_cuiaba"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              value={login}
              onChangeText={setLogin}
            />

            <Text style={styles.label}>E-mail *</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: maria@email.com"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>CPF (para verificação de identidade) *</Text>
            <TextInput
              style={[
                styles.input,
                cpfCompleto && (cpfEhValido ? styles.inputValido : styles.inputInvalido),
              ]}
              placeholder="000.000.000-00"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={cpf}
              onChangeText={(texto) => setCpf(formatarCpf(texto))}
            />
            {cpfCompleto && (
              <View style={styles.statusCpfRow}>
                <Ionicons
                  name={cpfEhValido ? 'checkmark-circle' : 'alert-circle'}
                  size={15}
                  color={cpfEhValido ? '#15803D' : '#DC2626'}
                />
                <Text
                  style={[
                    styles.statusCpfTexto,
                    cpfEhValido ? styles.statusCpfValido : styles.statusCpfInvalido,
                  ]}
                >
                  {cpfEhValido
                    ? 'CPF válido — identidade verificada'
                    : 'CPF inválido — verifique os números digitados'}
                </Text>
              </View>
            )}

            {!isEdicao && (
              <>
                <Text style={styles.label}>Tipo de Perfil</Text>
                <View style={styles.perfilRow}>
                  <TouchableOpacity
                    style={[
                      styles.perfilOption,
                      perfil === 'USUARIA' && styles.perfilOptionAtivo,
                    ]}
                    onPress={() => setPerfil('USUARIA')}
                  >
                    <Text
                      style={[
                        styles.perfilOptionTexto,
                        perfil === 'USUARIA' && styles.perfilOptionTextoAtivo,
                      ]}
                    >
                      Usuária
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.perfilOption,
                      perfil === 'ADMIN' && styles.perfilOptionAdminAtivo,
                    ]}
                    onPress={() => setPerfil('ADMIN')}
                  >
                    <Text
                      style={[
                        styles.perfilOptionTexto,
                        perfil === 'ADMIN' && styles.perfilOptionTextoAdminAtivo,
                      ]}
                    >
                      Administradores
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            <Text style={styles.label}>
              {isEdicao ? 'Nova Senha (opcional)' : 'Senha (mín. 6 caracteres) *'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={isEdicao ? 'Deixe em branco para manter' : 'Crie uma senha'}
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              value={senha}
              onChangeText={setSenha}
            />

            <Text style={styles.label}>
              {isEdicao ? 'Confirmar Nova Senha' : 'Confirmar Senha *'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Repita a senha"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              value={confirmarSenha}
              onChangeText={setConfirmarSenha}
            />

            {!isEdicao && (
              <TouchableOpacity
                style={styles.verificacaoBox}
                activeOpacity={0.8}
                onPress={() => setConfirmaIdentidade(!confirmaIdentidade)}
              >
                <Ionicons
                  name={confirmaIdentidade ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={confirmaIdentidade ? BRAND.pink : '#6B7280'}
                />
                <Text style={styles.verificacaoTexto}>
                  Confirmo que os dados e o CPF informados são verdadeiros para verificação de
                  identidade na Rede Ayla.
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.botaoPrincipal, salvando && styles.botaoDesabilitado]}
              activeOpacity={0.85}
              disabled={salvando}
              onPress={handleSalvar}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotaoPrincipal}>
                  {isEdicao ? 'Salvar Alterações' : 'Finalizar Cadastro'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {!isEdicao && (
            <TouchableOpacity
              style={styles.linkRodape}
              onPress={() => router.replace('/login' as never)}
            >
              <Text style={styles.textoLinkRodape}>
                Já possui conta? <Text style={styles.textoLinkDestaque}>Fazer login</Text>
              </Text>
            </TouchableOpacity>
          )}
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
    paddingBottom: 36,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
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
    marginBottom: 20,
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
  perfilRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  perfilOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BRAND.border,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
  },
  perfilOptionAtivo: {
    borderColor: BRAND.pink,
    backgroundColor: '#FDF2F8',
  },
  perfilOptionAdminAtivo: {
    borderColor: BRAND.blue,
    backgroundColor: '#EEF2FF',
  },
  perfilOptionTexto: {
    fontSize: 13,
    fontWeight: '700',
    color: BRAND.muted,
  },
  perfilOptionTextoAtivo: {
    color: BRAND.pink,
  },
  perfilOptionTextoAdminAtivo: {
    color: '#4338CA',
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
  linkRodape: {
    marginTop: 22,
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
  inputValido: {
    borderColor: '#16A34A',
    backgroundColor: '#F0FDF4',
  },
  inputInvalido: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  statusCpfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  statusCpfTexto: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusCpfValido: {
    color: '#15803D',
  },
  statusCpfInvalido: {
    color: '#DC2626',
  },
  verificacaoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FDF2F8',
    borderWidth: 1,
    borderColor: '#FBCFE8',
  },
  verificacaoTexto: {
    flex: 1,
    fontSize: 12,
    color: BRAND.dark,
    lineHeight: 17,
  },
});

