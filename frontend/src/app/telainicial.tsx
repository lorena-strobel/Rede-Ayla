import React from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

// Cores da identidade visual extraídas diretamente do logotipo da Rede Ayla
const BRAND_COLORS = {
  pink: '#E7267B',
  pinkDark: '#C2185B',
  blue: '#6B7FD7',
  blueDark: '#4A5EB8',
  purple: '#8B5CF6',
  emergency: '#EF4444',
  success: '#10B981',
};

export default function TelaInicial() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Cores dinâmicas para modo claro e escuro
  const theme = {
    background: isDark ? '#0D0E15' : '#F8F9FD',
    cardBg: isDark ? '#181A26' : '#FFFFFF',
    cardBorder: isDark ? '#26293B' : '#EDF0F7',
    textPrimary: isDark ? '#F1F2F6' : '#1A1D2D',
    textSecondary: isDark ? '#9CA3AF' : '#64748B',
    emergencyBg: isDark ? '#2A1519' : '#FEF2F2',
    emergencyBorder: isDark ? '#521D25' : '#FEE2E2',
  };

  // Função para abrir o discador de emergência de forma segura com confirmação
  const handleLigarEmergencia = (numero: string, nome: string) => {
    Alert.alert(
      `Ligar para ${nome}?`,
      `Deseja abrir a chamada de emergência para o número ${numero}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Ligar',
          style: 'destructive',
          onPress: () => Linking.openURL(`tel:${numero}`),
        },
      ]
    );
  };

  // Navega até o mapa (rota raiz '/')
  const handleIrParaMapa = () => {
    router.push('/');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        
        {/* Banner de Status da Rede */}
        <View style={[styles.statusBadge, { backgroundColor: isDark ? '#122B22' : '#ECFDF5' }]}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>Rede Ayla ativa e protegendo você</Text>
        </View>

        {/* Cabeçalho com o Logotipo */}
        <View style={styles.headerContainer}>
          <View style={[styles.logoCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}>
            <Image
              source={require('@/assets/images/logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Nome da Aplicação com as cores da marca */}
          <View style={styles.brandTitleRow}>
            <Text style={[styles.brandTextRede, { color: BRAND_COLORS.blue }]}>REDE </Text>
            <Text style={[styles.brandTextAyla, { color: BRAND_COLORS.pink }]}>AYLA</Text>
          </View>

          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Sua rede de segurança colaborativa, rotas seguras e acolhimento para se deslocar com tranquilidade.
          </Text>
        </View>

        {/* Botão de Destaque - Abrir Mapa */}
        <TouchableOpacity
          style={styles.mainCtaButton}
          activeOpacity={0.85}
          onPress={handleIrParaMapa}>
          <Text style={styles.mainCtaIcon}>🗺️</Text>
          <View style={styles.mainCtaTextContainer}>
            <Text style={styles.mainCtaTitle}>Explorar Mapa Seguro</Text>
            <Text style={styles.mainCtaSubtitle}>Ver rotas seguras e alertas ao seu redor</Text>
          </View>
          <Text style={styles.mainCtaArrow}>➔</Text>
        </TouchableOpacity>

        {/* Cards de Recursos / Funcionalidades */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
          O que você pode fazer
        </Text>

        <View style={styles.featuresGrid}>
          {/* Recurso 1: Rotas Protegidas */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}
            activeOpacity={0.7}
            onPress={handleIrParaMapa}>
            <View style={[styles.iconCircle, { backgroundColor: '#EEF2FF' }]}>
              <Text style={styles.featureEmoji}>🧭</Text>
            </View>
            <View style={styles.featureInfo}>
              <Text style={[styles.featureTitle, { color: theme.textPrimary }]}>
                Rotas Protegidas
              </Text>
              <Text style={[styles.featureDesc, { color: theme.textSecondary }]}>
                Trajetos calculados para evitar zonas de risco e vias pouco movimentadas.
              </Text>
            </View>
          </TouchableOpacity>

          {/* Recurso 2: Pontos de Acolhimento */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}
            activeOpacity={0.7}
            onPress={handleIrParaMapa}>
            <View style={[styles.iconCircle, { backgroundColor: '#FDF2F8' }]}>
              <Text style={styles.featureEmoji}>🤝</Text>
            </View>
            <View style={styles.featureInfo}>
              <Text style={[styles.featureTitle, { color: theme.textPrimary }]}>
                Pontos de Acolhimento
              </Text>
              <Text style={[styles.featureDesc, { color: theme.textSecondary }]}>
                Comércios, parceiros e locais seguros prontos para oferecer abrigo.
              </Text>
            </View>
          </TouchableOpacity>

          {/* Recurso 3: Relatos Colaborativos */}
          <TouchableOpacity
            style={[styles.featureCard, { backgroundColor: theme.cardBg, borderColor: theme.cardBorder }]}
            activeOpacity={0.7}
            onPress={handleIrParaMapa}>
            <View style={[styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
              <Text style={styles.featureEmoji}>📢</Text>
            </View>
            <View style={styles.featureInfo}>
              <Text style={[styles.featureTitle, { color: theme.textPrimary }]}>
                Relatar Ocorrência
              </Text>
              <Text style={[styles.featureDesc, { color: theme.textSecondary }]}>
                Alerte a comunidade sobre incidentes ou áreas perigosas na sua região.
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Seção de Contatos de Emergência Rápidos */}
        <View style={[styles.emergencyContainer, { backgroundColor: theme.emergencyBg, borderColor: theme.emergencyBorder }]}>
          <View style={styles.emergencyHeader}>
            <Text style={styles.emergencyHeaderEmoji}>🚨</Text>
            <Text style={[styles.emergencyHeaderTitle, { color: BRAND_COLORS.emergency }]}>
              Canais de Emergência Rápidos
            </Text>
          </View>
          <Text style={[styles.emergencyHeaderDesc, { color: theme.textSecondary }]}>
            Em situações de perigo imediato, acione ajuda oficial imediatamente:
          </Text>

          <View style={styles.emergencyButtonsRow}>
            <TouchableOpacity
              style={[styles.emergencyButton, { backgroundColor: BRAND_COLORS.emergency }]}
              activeOpacity={0.8}
              onPress={() => handleLigarEmergencia('190', '190 - Polícia Militar')}>
              <Text style={styles.emergencyBtnText}>📞 190 (Polícia)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.emergencyButton, { backgroundColor: BRAND_COLORS.pink }]}
              activeOpacity={0.8}
              onPress={() => handleLigarEmergencia('180', '180 - Central da Mulher')}>
              <Text style={styles.emergencyBtnText}>💜 180 (Mulher)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Rodapé informativo */}
        <View style={styles.footerContainer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            Rede Ayla • Você nunca está sozinha
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginBottom: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 8,
  },
  statusText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '600',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCard: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6B7FD7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  logoImage: {
    width: 120,
    height: 120,
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  brandTextRede: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 2,
  },
  brandTextAyla: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  mainCtaButton: {
    backgroundColor: BRAND_COLORS.pink,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: BRAND_COLORS.pink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
    marginBottom: 28,
  },
  mainCtaIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  mainCtaTextContainer: {
    flex: 1,
  },
  mainCtaTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 2,
  },
  mainCtaSubtitle: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 12,
  },
  mainCtaArrow: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
  featuresGrid: {
    gap: 12,
    marginBottom: 24,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  featureEmoji: {
    fontSize: 22,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  featureDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  emergencyContainer: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  emergencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  emergencyHeaderEmoji: {
    fontSize: 18,
    marginRight: 8,
  },
  emergencyHeaderTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emergencyHeaderDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  emergencyButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  emergencyButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  emergencyBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  footerText: {
    fontSize: 12,
  },
});
