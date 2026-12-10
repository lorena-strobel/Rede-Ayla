import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';

// Cores da identidade visual da Rede Ayla
const BRAND_COLORS = {
  pink: '#E7267B',
  pinkDark: '#C2185B',
  blue: '#6B7FD7',
  blueDark: '#4A5EB8',
  dark: '#1E1B4B',
  muted: '#6B7280',
};

export default function HomeScreen() {
  const { usuario, isAdmin, logout } = useAuth();

  const handleIrParaMapa = () => {
    router.push('/mapa');
  };

  // 1. Primeira tela ao instalar/abrir o app (usuária ainda não autenticada)
  if (!usuario) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          bounces={false}
          showsVerticalScrollIndicator={false}>
          {/* Logo centralizada */}
          <View style={styles.logoSection}>
            <View style={styles.logoCard}>
              <Image
                source={require('@/assets/images/logo.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.brandTitleRow}>
              <Text style={styles.brandTextRede}>REDE </Text>
              <Text style={styles.brandTextAyla}>AYLA</Text>
            </View>

            <Text style={styles.welcomeSubtitle}>
              Rotas seguras, relatos colaborativos e pontos de acolhimento ao seu alcance.
            </Text>
          </View>

          {/* Ações iniciais: Entrar e Criar Conta */}
          <View style={styles.welcomeActions}>
            <TouchableOpacity
              style={styles.mainCtaButton}
              activeOpacity={0.85}
              onPress={() => router.push('/login' as never)}>
              <Ionicons
                name="log-in-outline"
                size={24}
                color="#FFFFFF"
                style={styles.ctaIconLeft}
              />
              <View style={styles.mainCtaTextContainer}>
                <Text style={styles.mainCtaTitle}>Entrar</Text>
                <Text style={styles.mainCtaSubtitle}>Acesse sua conta existente</Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.createAccountButton}
              activeOpacity={0.85}
              onPress={() => router.push('/cadastro' as never)}>
              <Ionicons
                name="person-add-outline"
                size={22}
                color={BRAND_COLORS.blueDark}
                style={styles.ctaIconLeft}
              />
              <View style={styles.mainCtaTextContainer}>
                <Text style={styles.createAccountTitle}>Criar Conta</Text>
                <Text style={styles.createAccountSubtitle}>
                  Cadastre-se gratuitamente na Rede Ayla
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={BRAND_COLORS.blueDark} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // 2. Tela principal após login (Usuária ou Administradora)
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}>
        {/* Faixa de Sessão / Conta no topo */}
        <View style={styles.userBar}>
          <View style={styles.userInfoCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.userGreeting}>Olá, {usuario.login}</Text>
              <View style={styles.userBadgesRow}>
                <View
                  style={[
                    styles.perfilBadge,
                    isAdmin ? styles.perfilBadgeAdmin : styles.perfilBadgeUsuaria,
                  ]}>
                  <Text
                    style={[
                      styles.perfilBadgeTexto,
                      isAdmin ? styles.perfilBadgeTextoAdmin : styles.perfilBadgeTextoUsuaria,
                    ]}>
                    {isAdmin ? 'ADMINISTRADORA' : 'USUÁRIA'}
                  </Text>
                </View>

                {usuario.identidadeVerificada && (
                  <View style={styles.verificadaBadge}>
                    <Ionicons name="checkmark-circle" size={12} color="#15803D" />
                    <Text style={styles.verificadaBadgeTexto}>VERIFICADA</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.userActionsRow}>
              <TouchableOpacity
                style={styles.smallBtn}
                onPress={() => router.push('/cadastro?modo=editar' as never)}>
                <Text style={styles.smallBtnText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.smallBtn, styles.smallBtnSair]}
                onPress={logout}>
                <Text style={[styles.smallBtnText, styles.smallBtnSairText]}>Sair</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Logo centralizada */}
        <View style={styles.logoSection}>
          <View style={styles.logoCard}>
            <Image
              source={require('@/assets/images/logo.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.brandTitleRow}>
            <Text style={styles.brandTextRede}>REDE </Text>
            <Text style={styles.brandTextAyla}>AYLA</Text>
          </View>
        </View>

        {/* Botão principal direcionando para o mapa */}
        <TouchableOpacity
          style={styles.mainCtaButton}
          activeOpacity={0.85}
          onPress={handleIrParaMapa}>
          <Ionicons name="map-outline" size={24} color="#FFFFFF" style={styles.ctaIconLeft} />
          <View style={styles.mainCtaTextContainer}>
            <Text style={styles.mainCtaTitle}>Explorar Mapa Seguro</Text>
            <Text style={styles.mainCtaSubtitle}>
              Ver rotas seguras, alertas e pontos de acolhimento
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Área Administrativa (visível SOMENTE para Administradoras) */}
        {isAdmin && (
          <View style={styles.adminSection}>
            <Text style={styles.adminSectionTitle}>ÁREA ADMINISTRATIVA</Text>

            {/* Cadastro / Gerenciamento de Pontos de Acolhimento */}
            <TouchableOpacity
              style={styles.secondaryCtaButton}
              activeOpacity={0.85}
              onPress={() => router.push('/cadastrar-ponto' as never)}>
              <MaterialCommunityIcons
                name="home-heart"
                size={24}
                color="#4338CA"
                style={styles.ctaIconLeft}
              />
              <View style={styles.mainCtaTextContainer}>
                <Text style={styles.secondaryCtaTitle}>Pontos de Acolhimento</Text>
                <Text style={styles.secondaryCtaSubtitle}>
                  Cadastrar e atualizar locais físicos de apoio
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#4338CA" />
            </TouchableOpacity>

            {/* Moderação de Relatos */}
            <TouchableOpacity
              style={styles.adminButton}
              activeOpacity={0.85}
              onPress={() => router.push('/moderar-relatos' as never)}>
              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color="#FFFFFF"
                style={styles.ctaIconLeft}
              />
              <View style={styles.mainCtaTextContainer}>
                <Text style={styles.adminButtonTitle}>Moderar Relatos</Text>
                <Text style={styles.adminButtonSubtitle}>
                  Aprovar ou rejeitar ocorrências enviadas
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  welcomeSubtitle: {
    marginTop: 12,
    fontSize: 14,
    color: BRAND_COLORS.muted,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
  welcomeActions: {
    width: '100%',
    maxWidth: 340,
    gap: 12,
  },
  ctaIconLeft: {
    marginRight: 12,
  },
  createAccountButton: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: BRAND_COLORS.blue,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  createAccountTitle: {
    color: BRAND_COLORS.blueDark,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  createAccountSubtitle: {
    color: BRAND_COLORS.muted,
    fontSize: 12,
  },
  userBar: {
    width: '100%',
    maxWidth: 340,
    marginBottom: 24,
  },
  userInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#EDF0F7',
    gap: 10,
  },
  userGreeting: {
    fontSize: 14,
    fontWeight: '800',
    color: BRAND_COLORS.dark,
  },
  userBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  verificadaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#DCFCE7',
  },
  verificadaBadgeTexto: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  perfilBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  perfilBadgeUsuaria: {
    backgroundColor: '#FDF2F8',
  },
  perfilBadgeAdmin: {
    backgroundColor: '#EEF2FF',
  },
  perfilBadgeTexto: {
    fontSize: 10,
    fontWeight: '800',
  },
  perfilBadgeTextoUsuaria: {
    color: BRAND_COLORS.pink,
  },
  perfilBadgeTextoAdmin: {
    color: '#4338CA',
  },
  userActionsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  smallBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#EEF2FF',
  },
  smallBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4338CA',
  },
  smallBtnSair: {
    backgroundColor: '#FEE2E2',
  },
  smallBtnSairText: {
    color: '#B91C1C',
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  logoCard: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFFFFF',
    borderColor: '#EDF0F7',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6B7FD7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 5,
    marginBottom: 14,
    overflow: 'hidden',
  },
  logoImage: {
    width: 115,
    height: 115,
  },
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandTextRede: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 2,
    color: BRAND_COLORS.blue,
  },
  brandTextAyla: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 2,
    color: BRAND_COLORS.pink,
  },
  mainCtaButton: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: BRAND_COLORS.pink,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: BRAND_COLORS.pink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 6,
    marginBottom: 4,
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
  secondaryCtaButton: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#EEF2FF',
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  secondaryCtaTitle: {
    color: BRAND_COLORS.dark,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  secondaryCtaSubtitle: {
    color: BRAND_COLORS.muted,
    fontSize: 12,
  },
  adminSection: {
    width: '100%',
    maxWidth: 340,
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: '#EDF0F7',
  },
  adminSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: BRAND_COLORS.blueDark,
    marginBottom: 10,
  },
  adminButton: {
    width: '100%',
    backgroundColor: BRAND_COLORS.dark,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminButtonTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  adminButtonSubtitle: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 12,
  },
});
