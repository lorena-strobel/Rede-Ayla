import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

interface PontoAcolhimentoItem {
  id: number;
  nomePonto: string;
  endereco: string;
  telefone: string;
  capacidadePessoas: number;
  vagas: number;
  latitude: number;
  longitude: number;
}

interface SugestaoEndereco {
  id: string;
  enderecoFormatado: string;
  lat: string;
  lon: string;
}

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN || '';

const BRAND = {
  pink: '#E7267B',
  blue: '#6B7FD7',
  dark: '#1E1B4B',
  muted: '#6B7280',
  border: '#E5E7EB',
};

function formatarTelefone(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export default function CadastrarPontoScreen() {
  const scrollRef = useRef<ScrollView>(null);
  const { isAdmin } = useAuth();
  const { modo } = useLocalSearchParams<{ modo?: string }>();
  const apenasCadastro = modo === 'novo';
  const [pontos, setPontos] = useState<PontoAcolhimentoItem[]>([]);
  const [carregandoLista, setCarregandoLista] = useState(!apenasCadastro);

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nomePonto, setNomePonto] = useState('');
  const [endereco, setEndereco] = useState('');
  const [telefone, setTelefone] = useState('');
  const [capacidadePessoas, setCapacidadePessoas] = useState('');
  const [vagas, setVagas] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [sugestoesEndereco, setSugestoesEndereco] = useState<SugestaoEndereco[]>([]);

  const [buscandoCoords, setBuscandoCoords] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const carregarPontos = useCallback(async () => {
    try {
      const res = await api.get('/pontos-acolhimento');
      if (Array.isArray(res.data)) {
        setPontos(res.data);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar os pontos de acolhimento.');
    } finally {
      setCarregandoLista(false);
    }
  }, []);

  useEffect(() => {
    if (!apenasCadastro) {
      carregarPontos();
    }
  }, [apenasCadastro, carregarPontos]);

  const limparFormulario = () => {
    setEditandoId(null);
    setNomePonto('');
    setEndereco('');
    setTelefone('');
    setCapacidadePessoas('');
    setVagas('');
    setLatitude('');
    setLongitude('');
    setSugestoesEndereco([]);
  };

  const formatarDisplayNominatim = (displayName: string) => {
    const partes = displayName.split(',').map((p) => p.trim()).filter(Boolean);
    return partes.slice(0, Math.min(4, partes.length)).join(', ');
  };

  const buscarEnderecos = async () => {
    const termoBase = endereco.trim() || nomePonto.trim();
    if (!termoBase) {
      Alert.alert(
        'Digite para buscar',
        'Informe o nome do local ou parte da rua/bairro para buscar o endereço.'
      );
      return;
    }

    setBuscandoCoords(true);
    setSugestoesEndereco([]);
    try {
      const listaBruta: SugestaoEndereco[] = [];

      // 1. Tenta Mapbox Geocoding API (alta precisão com número, CEP e sem segmentos duplicados)
      if (MAPBOX_TOKEN) {
        try {
          const urlMapbox = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
            termoBase
          )}.json?access_token=${MAPBOX_TOKEN}&country=br&language=pt&proximity=-56.0979,-15.6014&bbox=-56.35,-15.80,-55.80,-15.40&limit=5`;
          const resMapbox = await fetch(urlMapbox);
          const dataMapbox = await resMapbox.json();

          if (Array.isArray(dataMapbox?.features)) {
            dataMapbox.features.forEach((feat: any, idx: number) => {
              if (Array.isArray(feat.center) && feat.center.length >= 2) {
                listaBruta.push({
                  id: String(feat.id || `mb-${idx}`),
                  enderecoFormatado: formatarDisplayNominatim(feat.place_name || termoBase),
                  lat: Number(feat.center[1]).toFixed(6),
                  lon: Number(feat.center[0]).toFixed(6),
                });
              }
            });
          }
        } catch {
          // Segue para fallback Nominatim
        }
      }

      // 2. Fallback: OpenStreetMap Nominatim (Cuiabá / Várzea Grande)
      if (listaBruta.length === 0) {
        const urlLocal = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          termoBase
        )}&format=json&limit=5&countrycodes=br&viewbox=-56.35,-15.40,-55.80,-15.80&bounded=1`;

        let res = await fetch(urlLocal, {
          headers: { 'User-Agent': 'RedeAylaApp/1.0 (contato@redeayla.com.br)' },
        });
        let dados = await res.json();

        if (!Array.isArray(dados) || dados.length === 0) {
          const termoCidade = `${termoBase}, Cuiabá, MT, Brasil`;
          const urlFallback = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
            termoCidade
          )}&format=json&limit=5&countrycodes=br`;
          res = await fetch(urlFallback, {
            headers: { 'User-Agent': 'RedeAylaApp/1.0 (contato@redeayla.com.br)' },
          });
          dados = await res.json();
        }

        if (Array.isArray(dados)) {
          dados.forEach((item: any, idx: number) => {
            listaBruta.push({
              id: String(item.place_id || `osm-${idx}`),
              enderecoFormatado: formatarDisplayNominatim(item.display_name || termoBase),
              lat: parseFloat(item.lat).toFixed(6),
              lon: parseFloat(item.lon).toFixed(6),
            });
          });
        }
      }

      // 3. Remove resultados duplicados (ex: vários segmentos da mesma avenida)
      const vistos = new Set<string>();
      const listaUnica = listaBruta.filter((item) => {
        const chave = item.enderecoFormatado
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .trim();
        if (vistos.has(chave)) return false;
        vistos.add(chave);
        return true;
      });

      if (listaUnica.length === 1) {
        // Se só houve 1 endereço único, já preenche direto sem exigir clique repetido
        const unico = listaUnica[0];
        if (!endereco.trim()) {
          setEndereco(unico.enderecoFormatado);
        }
        setLatitude(unico.lat);
        setLongitude(unico.lon);
        setSugestoesEndereco([]);
      } else if (listaUnica.length > 1) {
        setSugestoesEndereco(listaUnica);
      } else {
        Alert.alert(
          'Nenhum endereço encontrado',
          'Tente digitar o nome da rua ou avenida (ex: "Av. do CPA" ou "Av. Getúlio Vargas").'
        );
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível buscar endereços no momento.');
    } finally {
      setBuscandoCoords(false);
    }
  };

  const selecionarSugestao = (item: SugestaoEndereco) => {
    setEndereco(item.enderecoFormatado);
    setLatitude(item.lat);
    setLongitude(item.lon);
    setSugestoesEndereco([]);
  };

  const handleSalvar = async () => {
    if (!nomePonto.trim() || !endereco.trim()) {
      Alert.alert('Atenção', 'Informe o nome do ponto e o endereço.');
      return;
    }

    const latNum = parseFloat(latitude.replace(',', '.'));
    const lngNum = parseFloat(longitude.replace(',', '.'));
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      Alert.alert(
        'Localização necessária',
        'Toque na lupa ao lado do endereço e selecione uma opção da lista para localizar o ponto no mapa.'
      );
      return;
    }

    const payload = {
      nomePonto: nomePonto.trim(),
      endereco: endereco.trim(),
      telefone: telefone.trim(),
      capacidadePessoas: parseInt(capacidadePessoas || '0', 10) || 0,
      vagas: parseInt(vagas || '0', 10) || 0,
      latitude: latNum,
      longitude: lngNum,
    };

    setSalvando(true);
    try {
      if (editandoId !== null) {
        await api.put(`/pontos-acolhimento/${editandoId}`, payload);
        Alert.alert('Atualizado!', 'Ponto de acolhimento atualizado com sucesso.');
        limparFormulario();
        carregarPontos();
      } else {
        await api.post('/pontos-acolhimento', payload);
        limparFormulario();
        if (apenasCadastro) {
          Alert.alert(
            'Cadastrado!',
            'Novo ponto de acolhimento disponível no mapa.',
            [
              {
                text: 'Ver no Mapa',
                onPress: () => (router.canGoBack() ? router.back() : router.replace('/mapa')),
              },
            ]
          );
        } else {
          Alert.alert('Cadastrado!', 'Novo ponto de acolhimento disponível no mapa.');
          carregarPontos();
        }
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar o ponto de acolhimento.');
    } finally {
      setSalvando(false);
    }
  };

  const handleEditar = (ponto: PontoAcolhimentoItem) => {
    setEditandoId(ponto.id);
    setNomePonto(ponto.nomePonto || '');
    setEndereco(ponto.endereco || '');
    setTelefone(formatarTelefone(ponto.telefone || ''));
    setCapacidadePessoas(String(ponto.capacidadePessoas ?? ''));
    setVagas(String(ponto.vagas ?? ''));
    setLatitude(ponto.latitude != null ? String(ponto.latitude) : '');
    setLongitude(ponto.longitude != null ? String(ponto.longitude) : '');
    setSugestoesEndereco([]);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleExcluir = (ponto: PontoAcolhimentoItem) => {
    Alert.alert(
      'Remover ponto de acolhimento',
      `Deseja remover "${ponto.nomePonto}" da rede?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/pontos-acolhimento/${ponto.id}`);
              if (editandoId === ponto.id) limparFormulario();
              carregarPontos();
            } catch {
              Alert.alert('Erro', 'Não foi possível remover o ponto.');
            }
          },
        },
      ]
    );
  };

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.bloqueadoContainer}>
          <Ionicons name="lock-closed-outline" size={44} color={BRAND.dark} style={{ marginBottom: 12 }} />
          <Text style={styles.bloqueadoTitulo}>Área restrita à Administração</Text>
          <Text style={styles.bloqueadoTexto}>
            Somente contas com perfil de Administradora podem cadastrar ou editar pontos de acolhimento.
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
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        >
          <Text style={styles.textoVoltar}>← Voltar</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTag}>REDE DE APOIO</Text>
          <Text style={styles.headerTitulo}>Pontos de Acolhimento</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Formulário */}
          <View style={[styles.card, editandoId !== null && styles.cardEditando]}>
            <View style={styles.topoCard}>
              <View style={styles.linhaIcone}>
                {editandoId !== null ? (
                  <Ionicons name="create-outline" size={18} color={BRAND.dark} />
                ) : (
                  <MaterialCommunityIcons name="home-heart" size={20} color="#4338CA" />
                )}
                <Text style={styles.tituloSecao}>
                  {editandoId !== null
                    ? 'Editar Ponto'
                    : 'Cadastrar Novo Ponto'}
                </Text>
              </View>
              {editandoId !== null && (
                <TouchableOpacity onPress={limparFormulario}>
                  <Text style={styles.linkCancelar}>Cancelar edição</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.label}>Nome do Local *</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: Farmácia 24h Centro / Casa de Apoio"
              placeholderTextColor="#9CA3AF"
              value={nomePonto}
              onChangeText={setNomePonto}
            />

            <Text style={styles.label}>Endereço Completo *</Text>
            <View style={styles.enderecoBuscaRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Digite a rua, bairro ou local e toque na lupa"
                placeholderTextColor="#9CA3AF"
                returnKeyType="search"
                onSubmitEditing={buscarEnderecos}
                value={endereco}
                onChangeText={(txt) => {
                  setEndereco(txt);
                  if (sugestoesEndereco.length > 0) setSugestoesEndereco([]);
                }}
              />
              <TouchableOpacity
                style={styles.botaoLupa}
                disabled={buscandoCoords}
                onPress={buscarEnderecos}
                activeOpacity={0.8}
              >
                {buscandoCoords ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Ionicons name="search" size={18} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>

            {/* Sugestões clicáveis de endereço */}
            {sugestoesEndereco.length > 0 && (
              <View style={styles.listaSugestoes}>
                <Text style={styles.tituloSugestoes}>Selecione o endereço encontrado:</Text>
                {sugestoesEndereco.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.itemSugestao}
                    onPress={() => selecionarSugestao(item)}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="location-outline" size={16} color={BRAND.pink} />
                    <Text style={styles.textoSugestao} numberOfLines={2}>
                      {item.enderecoFormatado}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {latitude.trim() !== '' && longitude.trim() !== '' && (
              <View style={styles.coordsConfirmadasBox}>
                <Ionicons name="checkmark-circle" size={15} color="#15803D" />
                <Text style={styles.coordsConfirmadasTexto}>
                  Localização pronta para o mapa ({latitude}, {longitude})
                </Text>
              </View>
            )}

            <View style={styles.duasColunas}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Latitude *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="-15.6014"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numbers-and-punctuation"
                  value={latitude}
                  onChangeText={setLatitude}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Longitude *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="-56.0979"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numbers-and-punctuation"
                  value={longitude}
                  onChangeText={setLongitude}
                />
              </View>
            </View>

            <Text style={styles.label}>Telefone de Contato</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite o telefone (opcional)"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              autoComplete="off"
              importantForAutofill="no"
              maxLength={15}
              value={telefone}
              onChangeText={(txt) => setTelefone(formatarTelefone(txt))}
            />

            <View style={styles.duasColunas}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Capacidade Total</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ex: 30"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={capacidadePessoas}
                  onChangeText={setCapacidadePessoas}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Vagas Disponíveis</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ex: 12"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={vagas}
                  onChangeText={setVagas}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.botaoSalvar, salvando && styles.botaoDesabilitado]}
              disabled={salvando}
              onPress={handleSalvar}
            >
              {salvando ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotaoSalvar}>
                  {editandoId !== null ? 'Salvar Alterações' : 'Cadastrar Ponto de Acolhimento'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Lista de Pontos já Cadastrados (exibida no painel completo; oculta ao cadastrar direto pelo mapa) */}
          {!apenasCadastro && (
            <>
              <Text style={styles.tituloLista}>
                Pontos cadastrados ({pontos.length})
              </Text>

              {carregandoLista ? (
                <ActivityIndicator color={BRAND.pink} style={{ marginTop: 20 }} />
              ) : (
                pontos.map((ponto) => (
                  <View key={ponto.id} style={styles.cardPonto}>
                    <Text style={styles.nomePonto}>{ponto.nomePonto}</Text>
                    <View style={styles.linhaIcone}>
                      <Ionicons name="location-outline" size={14} color={BRAND.muted} />
                      <Text style={styles.infoPonto}>{ponto.endereco}</Text>
                    </View>
                    {ponto.telefone ? (
                      <View style={styles.linhaIcone}>
                        <Ionicons name="call-outline" size={14} color={BRAND.muted} />
                        <Text style={styles.infoPonto}>{ponto.telefone}</Text>
                      </View>
                    ) : null}
                    <Text style={styles.vagasTexto}>
                      Vagas disponíveis: {ponto.vagas} / {ponto.capacidadePessoas}
                    </Text>

                    <View style={styles.acoesPontoRow}>
                      <TouchableOpacity
                        style={styles.botaoEditarItem}
                        onPress={() => handleEditar(ponto)}
                      >
                        <View style={styles.linhaIconeCentro}>
                          <Ionicons name="create-outline" size={15} color="#4338CA" />
                          <Text style={styles.textoEditarItem}>Editar</Text>
                        </View>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.botaoExcluirItem}
                        onPress={() => handleExcluir(ponto)}
                      >
                        <View style={styles.linhaIconeCentro}>
                          <Ionicons name="trash-outline" size={15} color="#B91C1C" />
                          <Text style={styles.textoExcluirItem}>Remover</Text>
                        </View>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </>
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
  scrollContent: {
    padding: 18,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EDF0F7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 24,
  },
  cardEditando: {
    borderColor: BRAND.blue,
    borderWidth: 1.5,
  },
  topoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  tituloSecao: {
    fontSize: 16,
    fontWeight: '800',
    color: BRAND.dark,
  },
  linkCancelar: {
    fontSize: 12,
    fontWeight: '700',
    color: BRAND.pink,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: BRAND.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  geoBotoesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  enderecoBuscaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  botaoLupa: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: BRAND.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listaSugestoes: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  tituloSugestoes: {
    fontSize: 11,
    fontWeight: '700',
    color: BRAND.muted,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: '#F9FAFB',
  },
  itemSugestao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  textoSugestao: {
    flex: 1,
    fontSize: 13,
    color: '#1F2937',
  },
  coordsConfirmadasBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#DCFCE7',
  },
  coordsConfirmadasTexto: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  botaoGeo: {
    flex: 1,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  textoBotaoGeo: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4338CA',
  },
  duasColunas: {
    flexDirection: 'row',
    gap: 10,
  },
  botaoSalvar: {
    backgroundColor: BRAND.blue,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  textoBotaoSalvar: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  tituloLista: {
    fontSize: 15,
    fontWeight: '800',
    color: BRAND.dark,
    marginBottom: 12,
  },
  cardPonto: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#EDF0F7',
    marginBottom: 12,
  },
  nomePonto: {
    fontSize: 15,
    fontWeight: '800',
    color: BRAND.dark,
    marginBottom: 4,
  },
  infoPonto: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 2,
  },
  vagasTexto: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
    marginTop: 4,
    marginBottom: 10,
  },
  acoesPontoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  botaoEditarItem: {
    flex: 1,
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  textoEditarItem: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4338CA',
  },
  botaoExcluirItem: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  textoExcluirItem: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B91C1C',
  },
  bloqueadoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  bloqueadoEmoji: {
    fontSize: 44,
    marginBottom: 12,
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
    paddingHorizontal: 18,
  },
  textoVoltarSimples: {
    color: BRAND.blue,
    fontSize: 14,
    fontWeight: '700',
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

