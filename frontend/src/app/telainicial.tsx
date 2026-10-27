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

// Cores da identidade visual da Rede Ayla
const BRAND_COLORS = {
  pink: '#E7267B',
  pinkDark: '#C2185B',
  blue: '#6B7FD7',
  blueDark: '#4A5EB8',
};

export default function TelaInicial() {
  // Navega até o mapa (rota raiz '/')
  const handleIrParaMapa = () => {
    router.push('/');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        bounces={false}
        showsVerticalScrollIndicator={false}>
        {/* Logo centralizada no MEIO */}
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

        {/* Botão único direcionando para o mapa */}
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
    paddingVertical: 32,
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 44,
  },
  logoCard: {
    width: 150,
    height: 150,
    borderRadius: 75,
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
    marginBottom: 16,
    overflow: 'hidden',
  },
  logoImage: {
    width: 125,
    height: 125,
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
  },
  mainCtaIcon: {
    fontSize: 26,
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
});
