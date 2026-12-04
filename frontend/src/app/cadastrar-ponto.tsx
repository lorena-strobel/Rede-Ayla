import React, { useCallback, useEffect, useState } from 'react';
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
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { api } from '@/services/api';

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

const BRAND = {
  pink: '#E7267B',
  blue: '#6B7FD7',
  dark: '#1E1B4B',
  muted: '#6B7280',
  border: '#E5E7EB',
};

export default function CadastrarPontoScreen() {
  const [pontos, setPontos] = useState<PontoAcolhimentoItem[]>([]);
  const [carregandoLista, setCarregandoLista] = useState(true);

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nomePonto, setNomePonto] = useState('');
  const [endereco, setEndereco] = useState('');
  const [telefone, setTelefone] = useState('');
  const [capacidadePessoas, setCapacidadePessoas] = useState('');
  const [vagas, setVagas] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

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
    carregarPontos();
  }, [carregarPontos]);

  const limparFormulario = () => {
    setEditandoId(null);
    setNomePonto('');
    setEndereco('');
    setTelefone('');
    setCapacidadePessoas('');
    setVagas('');
    setLatitude('');
    setLongitude('');
  };

  const buscarCoordenadasPorEndereco = async () => {
    if (!endereco.trim()) {
      Alert.alert('Atenção', 'Digite um endereço em Cuiabá ou Várzea Grande primeiro.');
      return;
    }

    setBuscandoCoords(true);
    try {
      const termo = `${endereco.trim()}, Cuiabá, MT, Brasil`;
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        termo
      )}&format=json&limit=1&countrycodes=br`;

      const res = await fetch(url, {
        headers: { 'User-Agent': 'RedeAylaApp/1.0 (contato@redeayla.com.br)' },
      });
      const dados = await res.json();

      if (Array.isArray(dados) && dados.length > 0) {
        setLatitude(String(parseFloat(dados[0].lat).toFixed(6)));
        setLongitude(String(parseFloat(dados[0].lon).toFixed(6)));
        Alert.alert('Localização encontrada!', 'Latitude e longitude preenchidas automaticamente.');
      } else {
        Alert.alert(
          'Endereço não localizado',
          'Tente informar o nome da rua e bairro (ex: "Av. do CPA, Cuiabá") ou use sua localização atual.'
        );
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível consultar as coordenadas desse endereço.');
    } finally {
      setBuscandoCoords(false);
    }
  };

  const usarMinhaLocalizacao = async () => {
    setBuscandoCoords(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'Autorize o acesso ao GPS para usar sua localização.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLatitude(loc.coords.latitude.toFixed(6));
      setLongitude(loc.coords.longitude.toFixed(6));
    } catch {
      Alert.alert('Erro', 'Não foi possível obter sua localização pelo GPS.');
    } finally {
      setBuscandoCoords(false);
    }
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
        'Coordenadas obrigatórias',
        'Clique em "Buscar pelo endereço" ou "Usar meu GPS" para preencher latitude e longitude.'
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
      } else {
        await api.post('/pontos-acolhimento', payload);
        Alert.alert('Cadastrado!', 'Novo ponto de acolhimento disponível no mapa.');
      }
      limparFormulario();
      carregarPontos();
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
    setTelefone(ponto.telefone || '');
    setCapacidadePessoas(String(ponto.capacidadePessoas ?? ''));
    setVagas(String(ponto.vagas ?? ''));
    setLatitude(ponto.latitude != null ? String(ponto.latitude) : '');
    setLongitude(ponto.longitude != null ? String(ponto.longitude) : '');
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
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Formulário */}
          <View style={styles.card}>
            <View style={styles.topoCard}>
              <Text style={styles.tituloSecao}>
                {editandoId !== null
                  ? '✏️ Editar Ponto de Acolhimento'
                  : '🏠 Cadastrar Novo Ponto'}
              </Text>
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
            <TextInput
              style={styles.input}
              placeholder="ex: Av. Getúlio Vargas, 500 - Centro, Cuiabá"
              placeholderTextColor="#9CA3AF"
              value={endereco}
              onChangeText={setEndereco}
            />

            <View style={styles.geoBotoesRow}>
              <TouchableOpacity
                style={styles.botaoGeo}
                disabled={buscandoCoords}
                onPress={buscarCoordenadasPorEndereco}
              >
                <Text style={styles.textoBotaoGeo}>
                  {buscandoCoords ? 'Buscando...' : '🔍 Buscar pelo endereço'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoGeo}
                disabled={buscandoCoords}
                onPress={usarMinhaLocalizacao}
              >
                <Text style={styles.textoBotaoGeo}>📍 Usar meu GPS</Text>
              </TouchableOpacity>
            </View>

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
              placeholder="(65) 3600-0000"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              value={telefone}
              onChangeText={setTelefone}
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

          {/* Lista de Pontos já Cadastrados */}
          <Text style={styles.tituloLista}>
            Pontos cadastrados ({pontos.length})
          </Text>

          {carregandoLista ? (
            <ActivityIndicator color={BRAND.pink} style={{ marginTop: 20 }} />
          ) : (
            pontos.map((ponto) => (
              <View key={ponto.id} style={styles.cardPonto}>
                <Text style={styles.nomePonto}>{ponto.nomePonto}</Text>
                <Text style={styles.infoPonto}>📍 {ponto.endereco}</Text>
                {ponto.telefone ? (
                  <Text style={styles.infoPonto}>📞 {ponto.telefone}</Text>
                ) : null}
                <Text style={styles.vagasTexto}>
                  Vagas disponíveis: {ponto.vagas} / {ponto.capacidadePessoas}
                </Text>

                <View style={styles.acoesPontoRow}>
                  <TouchableOpacity
                    style={styles.botaoEditarItem}
                    onPress={() => handleEditar(ponto)}
                  >
                    <Text style={styles.textoEditarItem}>✏️ Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.botaoExcluirItem}
                    onPress={() => handleExcluir(ponto)}
                  >
                    <Text style={styles.textoExcluirItem}>🗑️ Remover</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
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
});

