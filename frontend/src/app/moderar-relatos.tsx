import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

interface RelatoModeracaoItem {
  id: number;
  latitude: number;
  longitude: number;
  tipoOcorrenciaNome: string;
  gravidade: string;
  nivelGravidade: number;
  status: string;
  descricao?: string;
  dataCriacao?: string;
  dataOcorrencia?: string;
  usuarioLogin?: string;
}

type FiltroStatus = 'PENDENTE' | 'APROVADO' | 'REJEITADO' | 'TODOS';

const BRAND = {
  pink: '#E7267B',
  blue: '#6B7FD7',
  dark: '#1E1B4B',
  muted: '#6B7280',
  border: '#E5E7EB',
};

function formatarDataHora(iso?: string): string {
  if (!iso) return 'Data não informada';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const ano = d.getFullYear();
  const hora = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dia}/${mes}/${ano} às ${hora}:${min}`;
}

export default function ModerarRelatosScreen() {
  const { isAdmin } = useAuth();
  const [relatos, setRelatos] = useState<RelatoModeracaoItem[]>([]);
  const [filtro, setFiltro] = useState<FiltroStatus>('PENDENTE');
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [processandoId, setProcessandoId] = useState<number | null>(null);

  const carregarRelatos = useCallback(async () => {
    try {
      const res = await api.get('/relatos');
      if (Array.isArray(res.data)) {
        setRelatos(res.data);
      }
    } catch (error: any) {
      Alert.alert(
        'Erro',
        'Não foi possível carregar os relatos. Verifique se o backend está rodando.'
      );
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => {
    carregarRelatos();
  }, [carregarRelatos]);

  const handleAlterarStatus = async (id: number, acao: 'aprovar' | 'rejeitar') => {
    setProcessandoId(id);
    try {
      const res = await api.patch(`/relatos/${id}/${acao}`);
      const atualizado: RelatoModeracaoItem = res.data;

      setRelatos((prev) => prev.map((r) => (r.id === id ? atualizado : r)));

      Alert.alert(
        acao === 'aprovar' ? 'Relato Aprovado' : 'Relato Rejeitado',
        acao === 'aprovar'
          ? 'O relato foi validado e as zonas de risco foram atualizadas.'
          : 'O relato foi rejeitado, removido do mapa e o nível de risco das zonas foi recalculado.'
      );
    } catch (error: any) {
      const msg =
        error?.response?.data?.erro || 'Não foi possível atualizar o status do relato.';
      Alert.alert('Erro', msg);
    } finally {
      setProcessandoId(null);
    }
  };

  const relatosFiltrados = relatos.filter((r) => {
    if (filtro === 'TODOS') return true;
    return (r.status || 'PENDENTE').toUpperCase() === filtro;
  });

  const contadores = {
    PENDENTE: relatos.filter((r) => (r.status || 'PENDENTE').toUpperCase() === 'PENDENTE').length,
    APROVADO: relatos.filter((r) => (r.status || '').toUpperCase() === 'APROVADO').length,
    REJEITADO: relatos.filter((r) => (r.status || '').toUpperCase() === 'REJEITADO').length,
    TODOS: relatos.length,
  };

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.bloqueadoContainer}>
          <Ionicons name="lock-closed-outline" size={44} color={BRAND.dark} style={{ marginBottom: 12 }} />
          <Text style={styles.bloqueadoTitulo}>Área restrita à Administração</Text>
          <Text style={styles.bloqueadoTexto}>
            Faça login com uma conta de perfil Administradora para aprovar ou rejeitar relatos.
          </Text>
          <TouchableOpacity
            style={styles.botaoLoginAdmin}
            onPress={() => router.replace('/login' as never)}
          >
            <Text style={styles.textoBotaoLoginAdmin}>Ir para Login</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.botaoVoltarSimples}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          >
            <Text style={styles.textoVoltarSimples}>Voltar ao início</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        >
          <Text style={styles.textoVoltar}>← Voltar</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTag}>ADMINISTRAÇÃO</Text>
          <Text style={styles.headerTitulo}>Moderar Relatos</Text>
        </View>
      </View>

      {/* Filtros por Status */}
      <View style={styles.filtrosWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtrosRow}>
          {(['PENDENTE', 'APROVADO', 'REJEITADO', 'TODOS'] as FiltroStatus[]).map((statusKey) => {
            const ativo = filtro === statusKey;
            const rotulo =
              statusKey === 'PENDENTE'
                ? 'Pendentes'
                : statusKey === 'APROVADO'
                  ? 'Aprovados'
                  : statusKey === 'REJEITADO'
                    ? 'Rejeitados'
                    : 'Todos';

            return (
              <TouchableOpacity
                key={statusKey}
                style={[styles.chipFiltro, ativo && styles.chipFiltroAtivo]}
                onPress={() => setFiltro(statusKey)}
              >
                <Text style={[styles.textoChipFiltro, ativo && styles.textoChipFiltroAtivo]}>
                  {rotulo} ({contadores[statusKey]})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Lista de Relatos */}
      {carregando ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={BRAND.pink} />
          <Text style={styles.loadingTexto}>Carregando relatos...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listaContent}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => {
                setAtualizando(true);
                carregarRelatos();
              }}
              colors={[BRAND.pink]}
            />
          }
        >
          {relatosFiltrados.length === 0 ? (
            <View style={styles.vazioBox}>
              <Ionicons name="checkmark-circle-outline" size={44} color="#15803D" style={{ marginBottom: 10 }} />
              <Text style={styles.vazioTitulo}>Nenhum relato nesta categoria</Text>
              <Text style={styles.vazioTexto}>
                Puxe para baixo para atualizar ou selecione outro filtro acima.
              </Text>
            </View>
          ) : (
            relatosFiltrados.map((relato) => {
              const statusAtual = (relato.status || 'PENDENTE').toUpperCase();
              const isProcessando = processandoId === relato.id;

              const badgeStyle =
                statusAtual === 'APROVADO'
                  ? styles.badgeAprovado
                  : statusAtual === 'REJEITADO'
                    ? styles.badgeRejeitado
                    : styles.badgePendente;

              const badgeTextoStyle =
                statusAtual === 'APROVADO'
                  ? styles.badgeTextoAprovado
                  : statusAtual === 'REJEITADO'
                    ? styles.badgeTextoRejeitado
                    : styles.badgeTextoPendente;

              return (
                <View key={relato.id} style={styles.cardRelato}>
                  <View style={styles.cardTopo}>
                    <View style={{ flex: 1 }}>
                      <View style={styles.linhaIcone}>
                        <Ionicons name="warning-outline" size={16} color="#D97706" />
                        <Text style={styles.tipoOcorrencia}>
                          {relato.tipoOcorrenciaNome || 'Ocorrência'}
                        </Text>
                      </View>
                      <Text style={styles.metaTexto}>
                        Gravidade: {relato.gravidade || 'N/A'} (Nível {relato.nivelGravidade || '-'})
                      </Text>
                    </View>
                    <View style={[styles.badgeStatus, badgeStyle]}>
                      <Text style={[styles.badgeStatusTexto, badgeTextoStyle]}>
                        {statusAtual}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.descricaoTexto}>
                    {relato.descricao && relato.descricao.trim().length > 0
                      ? relato.descricao
                      : 'Sem descrição detalhada informada.'}
                  </Text>

                  <View style={styles.rodapeInfo}>
                    <View style={styles.linhaIcone}>
                      <Ionicons name="time-outline" size={14} color={BRAND.muted} />
                      <Text style={styles.rodapeTexto}>
                        {formatarDataHora(relato.dataOcorrencia || relato.dataCriacao)}
                      </Text>
                    </View>
                    {relato.usuarioLogin ? (
                      <View style={styles.linhaIcone}>
                        <Ionicons name="person-outline" size={14} color={BRAND.muted} />
                        <Text style={styles.rodapeTexto}>Enviado por: {relato.usuarioLogin}</Text>
                      </View>
                    ) : null}
                    <View style={styles.linhaIcone}>
                      <Ionicons name="location-outline" size={14} color={BRAND.muted} />
                      <Text style={styles.rodapeTexto}>
                        Coordenadas: {relato.latitude?.toFixed(5)}, {relato.longitude?.toFixed(5)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.acoesRow}>
                    <TouchableOpacity
                      style={[
                        styles.botaoAprovar,
                        (statusAtual === 'APROVADO' || isProcessando) && styles.botaoDesabilitado,
                      ]}
                      disabled={statusAtual === 'APROVADO' || isProcessando}
                      onPress={() => handleAlterarStatus(relato.id, 'aprovar')}
                    >
                      {isProcessando ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <View style={styles.linhaIconeCentro}>
                          <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                          <Text style={styles.textoBotaoAcao}>Aprovar</Text>
                        </View>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.botaoRejeitar,
                        (statusAtual === 'REJEITADO' || isProcessando) && styles.botaoDesabilitado,
                      ]}
                      disabled={statusAtual === 'REJEITADO' || isProcessando}
                      onPress={() => handleAlterarStatus(relato.id, 'rejeitar')}
                    >
                      {isProcessando ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <View style={styles.linhaIconeCentro}>
                          <Ionicons name="close-circle-outline" size={16} color="#FFFFFF" />
                          <Text style={styles.textoBotaoAcao}>Rejeitar</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#EDF0F7',
  },
  botaoVoltar: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: BRAND.border,
  },
  textoVoltar: {
    fontSize: 13,
    fontWeight: '700',
    color: BRAND.dark,
  },
  headerTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: BRAND.blue,
  },
  headerTitulo: {
    fontSize: 20,
    fontWeight: '800',
    color: BRAND.dark,
  },
  filtrosWrapper: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#EDF0F7',
  },
  filtrosRow: {
    paddingHorizontal: 18,
    gap: 8,
  },
  chipFiltro: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  chipFiltroAtivo: {
    backgroundColor: BRAND.pink,
  },
  textoChipFiltro: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B5563',
  },
  textoChipFiltroAtivo: {
    color: '#FFFFFF',
  },
  loadingBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingTexto: {
    fontSize: 14,
    color: BRAND.muted,
  },
  listaContent: {
    padding: 18,
    gap: 14,
    paddingBottom: 36,
  },
  vazioBox: {
    marginTop: 48,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  vazioEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  vazioTitulo: {
    fontSize: 17,
    fontWeight: '700',
    color: BRAND.dark,
    marginBottom: 4,
  },
  vazioTexto: {
    fontSize: 13,
    color: BRAND.muted,
    textAlign: 'center',
  },
  cardRelato: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EDF0F7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTopo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  tipoOcorrencia: {
    fontSize: 16,
    fontWeight: '800',
    color: BRAND.dark,
  },
  metaTexto: {
    fontSize: 12,
    color: BRAND.muted,
    marginTop: 2,
  },
  badgeStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgePendente: {
    backgroundColor: '#FEF3C7',
  },
  badgeAprovado: {
    backgroundColor: '#DCFCE7',
  },
  badgeRejeitado: {
    backgroundColor: '#FEE2E2',
  },
  badgeStatusTexto: {
    fontSize: 11,
    fontWeight: '800',
  },
  badgeTextoPendente: {
    color: '#B45309',
  },
  badgeTextoAprovado: {
    color: '#15803D',
  },
  badgeTextoRejeitado: {
    color: '#B91C1C',
  },
  descricaoTexto: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  rodapeInfo: {
    gap: 3,
    marginBottom: 14,
  },
  rodapeTexto: {
    fontSize: 12,
    color: BRAND.muted,
  },
  acoesRow: {
    flexDirection: 'row',
    gap: 10,
  },
  botaoAprovar: {
    flex: 1,
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoRejeitar: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoDesabilitado: {
    opacity: 0.45,
  },
  textoBotaoAcao: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  bloqueadoContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  bloqueadoEmoji: {
    fontSize: 48,
    marginBottom: 14,
  },
  bloqueadoTitulo: {
    fontSize: 20,
    fontWeight: '800',
    color: BRAND.dark,
    textAlign: 'center',
    marginBottom: 8,
  },
  bloqueadoTexto: {
    fontSize: 14,
    color: BRAND.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  botaoLoginAdmin: {
    backgroundColor: BRAND.pink,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28,
    marginBottom: 12,
  },
  textoBotaoLoginAdmin: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  botaoVoltarSimples: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  textoVoltarSimples: {
    color: BRAND.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  linhaIcone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linhaIconeCentro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});

