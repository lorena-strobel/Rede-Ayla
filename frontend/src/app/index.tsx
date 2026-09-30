import axios from 'axios';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Keyboard, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarraPesquisa from '../components/BarraPesquisa';
import MapaLeaflet from '../components/MapaLeaflet';
import { api } from '../services/api';

interface Zona {
  id?: number;
  nomeZona?: string;
  latitude: number;
  longitude: number;
  nivelAlerta?: string;
  raioAbrangencia?: number;
}

export default function MapaCuiabaScreen() {
  const [zonasRisco, setZonasRisco] = useState<Zona[]>([]);
  const [minhaLocalizacao, setMinhaLocalizacao] = useState<{ lat: number; lng: number } | null>(null);
  const [textoBusca, setTextoBusca] = useState('');
  const [centroMapa, setCentroMapa] = useState<{ lat: number; lng: number } | null>(null);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erroMsg, setErroMsg] = useState<string | null>(null);

  // NOVOS ESTADOS PARA O RELATO
  const [modalVisivel, setModalVisivel] = useState(false);
  const [coordsRelato, setCoordsRelato] = useState<{ lat: number; lng: number } | null>(null);
  const [enviando, setEnviando] = useState(false);

  // IDs dos tipos de ocorrência criados no seu banco de dados
  const tiposOcorrencia = [
    { id: 1, nome: 'Assédio' },
    { id: 2, nome: 'Assalto/Roubo' },
    { id: 3, nome: 'Falta de Iluminação' },
    { id: 4, nome: 'Via Esburacada' },
  ];

  useEffect(() => {
    async function inicializarDados() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({});
          const coords = {
            lat: location.coords.latitude,
            lng: location.coords.longitude,
          };
          setMinhaLocalizacao(coords);
          setCentroMapa(coords);
        } else {
          setErroMsg('Permissão de localização negada.');
        }

        const { data } = await api.get<Zona[]>('/zonas-risco');
        setZonasRisco(data);
        setErroMsg(null);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        setErroMsg('Não foi possível conectar ao servidor.');
      } finally {
        setCarregando(false);
      }
    }

    inicializarDados();
  }, []);

  const buscarEndereco = async () => {
    // ... (Mantenha o seu buscarEndereco exatamente como está)
    if (!textoBusca.trim()) return;
    Keyboard.dismiss();
    setCarregando(true);
    try {
      const termoBusca = textoBusca.toLowerCase().includes('cuiabá') 
        ? textoBusca 
        : `${textoBusca}, Cuiabá`;
      const query = encodeURIComponent(termoBusca);
      const resposta = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`, {
        headers: { 'User-Agent': 'AppSegurancaMulheresCuiaba/1.0' }
      });
      if (resposta.data && resposta.data.length > 0) {
        const resultado = resposta.data[0];
        setCentroMapa({ lat: parseFloat(resultado.lat), lng: parseFloat(resultado.lon) });
      } else {
        alert('Endereço não encontrado.');
      }
    } catch (error) {
      alert('Erro na comunicação com o servidor de mapas.');
    } finally {
      setCarregando(false);
    }
  };

  // NOVA FUNÇÃO: Acionada ao clicar no mapa
  const handleMapClick = (coords: { latitude: number; longitude: number }) => {
    setCoordsRelato({ lat: coords.latitude, lng: coords.longitude });
    setModalVisivel(true);
  };

  // NOVA FUNÇÃO: Envia o POST para a API
  const enviarRelato = async (tipoOcorrenciaId: number) => {
    if (!coordsRelato) return;
    setEnviando(true);
    try {
      await api.post('/relatos', {
        latitude: coordsRelato.lat,
        longitude: coordsRelato.lng,
        usuarioId: 1, // ID fixo que criamos no banco de dados
        tipoOcorrenciaId: tipoOcorrenciaId
      });
      
      Alert.alert("Sucesso", "Ocorrência registrada e enviada para o servidor!");
      setModalVisivel(false);
      
      // Opcional: Atualizar os marcadores no mapa aqui chamando a API novamente
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível enviar o relato.");
    } finally {
      setEnviando(false);
    }
  };

  if (carregando && !centroMapa) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#e91e63" />
        <Text style={styles.loadingText}>A obter localização...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <BarraPesquisa 
        textoBusca={textoBusca} 
        setTextoBusca={setTextoBusca} 
        onBuscar={buscarEndereco} 
      />

      {erroMsg && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{erroMsg}</Text>
        </View>
      )}
      
      <MapaLeaflet 
        zonasRisco={zonasRisco} 
        minhaLocalizacao={minhaLocalizacao} 
        centroMapa={centroMapa}
        onMapClick={handleMapClick} // NOVO: Passando a função para o mapa
      />

      {/* MODAL DE RELATOS */}
      <Modal animationType="slide" transparent={true} visible={modalVisivel}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>Registrar Ocorrência</Text>
            <Text style={styles.modalSubtitulo}>O que aconteceu neste local?</Text>

            {enviando ? (
              <ActivityIndicator size="large" color="#e91e63" style={{ marginVertical: 20 }} />
            ) : (
              tiposOcorrencia.map((tipo) => (
                <TouchableOpacity
                  key={tipo.id}
                  style={styles.botaoOcorrencia}
                  onPress={() => enviarRelato(tipo.id)}
                >
                  <Text style={styles.textoBotao}>{tipo.nome}</Text>
                </TouchableOpacity>
              ))
            )}

            <TouchableOpacity
              style={styles.botaoCancelar}
              onPress={() => setModalVisivel(false)}
              disabled={enviando}
            >
              <Text style={styles.textoCancelar}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  loadingText: { marginTop: 10, color: '#666' },
  errorBanner: { backgroundColor: '#ff5252', padding: 10, alignItems: 'center' },
  errorText: { color: '#fff', fontWeight: 'bold' },
  
  // ESTILOS DA MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    elevation: 5,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modalSubtitulo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  botaoOcorrencia: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginBottom: 10,
    alignItems: 'center',
  },
  textoBotao: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  botaoCancelar: {
    padding: 16,
    marginTop: 10,
    alignItems: 'center',
  },
  textoCancelar: {
    color: '#dc3545',
    fontSize: 16,
    fontWeight: 'bold',
  },
});