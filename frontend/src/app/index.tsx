// src/app/index.tsx
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator, Text, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // Importação atualizada sem avisos!
import * as Location from 'expo-location';
import { api } from '../services/api';
import axios from 'axios';
import MapaLeaflet from '../components/MapaLeaflet';
import BarraPesquisa from '../components/BarraPesquisa';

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

  useEffect(() => {
    async function inicializarDados() {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          let location = await Location.getCurrentPositionAsync({});
          const coords = { lat: location.coords.latitude, lng: location.coords.longitude };
          setMinhaLocalizacao(coords);
          setCentroMapa(coords);
        } else {
          setErroMsg('Permissão de GPS negada.');
        }

        const resposta = await api.get<Zona[]>('/zonas-risco');
        setZonasRisco(resposta.data);
      } catch (erro) {
        setErroMsg('Erro ao conectar ao servidor.');
      } finally {
        setCarregando(false);
      }
    }
    inicializarDados();
  }, []);

  const buscarEndereco = async () => {
    if (!textoBusca.trim()) return;
    
    Keyboard.dismiss();
    setCarregando(true);

    try {
      // caso cuiabá foi digitado já ele não será digitado de novo, caso contrário será adicionado na busca
      const termoBusca = textoBusca.toLowerCase().includes('cuiabá') 
        ? textoBusca 
        : `${textoBusca}, Cuiabá`;
        
      const query = encodeURIComponent(termoBusca);

      // 2. Colocamos um cabeçalho 'User-Agent' para o mapa não nos bloquear
      const resposta = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`, {
        headers: {
          'User-Agent': 'AppSegurancaMulheresCuiaba/1.0'
        }
      });

      if (resposta.data && resposta.data.length > 0) {
        // Pega no melhor resultado encontrado
        const resultado = resposta.data[0];
        setCentroMapa({ lat: parseFloat(resultado.lat), lng: parseFloat(resultado.lon) });
      } else {
        alert('Endereço não encontrado. Tente digitar apenas o nome da rua ou um ponto de referência próximo.');
      }
    } catch (error) {
      alert('Erro na comunicação com o servidor de mapas. Verifique a sua internet.');
      console.error(error);
    } finally {
      setCarregando(false);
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
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  loadingText: { marginTop: 10, color: '#666' },
  errorBanner: { backgroundColor: '#ff5252', padding: 10, alignItems: 'center' },
  errorText: { color: '#fff', fontWeight: 'bold' },
});