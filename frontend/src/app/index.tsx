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

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}>
        {/* Faixa de Sessão / Conta no topo */}
        <View style={styles.userBar}>
          {usuario ? (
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
                      {isAdmin ? '🛡️ ADMINISTRADORA' : '👩 USUÁRIA'}
                    </Text>
                  </View>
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
          ) : (
            <View style={styles.authButtonsRow}>
              <TouchableOpacity
                style={styles.authBtnOutline}
                onPress={() => router.push('/login' as never)}>
                <Text style={styles.authBtnOutlineText}>Entrar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.authBtnSolid}
                onPress={() => router.push('/cadastro' as never)}>
                <Text style={styles.authBtnSolidText}>Criar Conta</Text>
              </TouchableOpacity>
            </View>
          )}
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

          {/* Nome da Marca */}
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
          <View style={styles.mainCtaTextContainer}>
            <Text style={styles.mainCtaTitle}>Explorar Mapa Seguro</Text>
            <Text style={styles.mainCtaSubtitle}>Ver rotas seguras e alertas ao seu redor</Text>
          </View>
          <Text style={styles.mainCtaArrow}>➔</Text>
        </TouchableOpacity>

        {/* Botão de Cadastro / Gerenciamento de Pontos de Acolhimento */}
        <TouchableOpacity
          style={styles.secondaryCtaButton}
          activeOpacity={0.85}
          onPress={() => router.push('/cadastrar-ponto' as never)}>
          <View style={styles.mainCtaTextContainer}>
            <Text style={styles.secondaryCtaTitle}>🏠 Pontos de Acolhimento</Text>
            <Text style={styles.secondaryCtaSubtitle}>
              Cadastrar e atualizar locais físicos de apoio
            </Text>
          </View>
          <Text style={styles.secondaryCtaArrow}>➔</Text>
        </TouchableOpacity>

        {/* Área Administrativa (visível para Administradoras) */}
        {isAdmin && (
          <View style={styles.adminSection}>
            <Text style={styles.adminSectionTitle}>ÁREA ADMINISTRATIVA</Text>
            <TouchableOpacity
              style={styles.adminButton}
              activeOpacity={0.85}
              onPress={() => router.push('/moderar-relatos' as never)}>
              <View style={styles.mainCtaTextContainer}>
                <Text style={styles.adminButtonTitle}>🛡️ Moderar Relatos</Text>
                <Text style={styles.adminButtonSubtitle}>
                  Aprovar ou rejeitar ocorrências enviadas
                </Text>
              </View>
              <Text style={styles.adminButtonArrow}>➔</Text>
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
  userBar: {
    width: '100%',
    maxWidth: 340,
    marginBottom: 24,
  },
  authButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  authBtnOutline: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BRAND_COLORS.blue,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  authBtnOutlineText: {
    color: BRAND_COLORS.blueDark,
    fontSize: 14,
    fontWeight: '700',
  },
  authBtnSolid: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: BRAND_COLORS.blue,
    alignItems: 'center',
  },
  authBtnSolidText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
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
    marginTop: 4,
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
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: BRAND_COLORS.pink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 6,
    marginBottom: 12,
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
  secondaryCtaArrow: {
    color: '#4338CA',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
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
  adminButtonArrow: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
});