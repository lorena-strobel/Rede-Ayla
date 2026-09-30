import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { gerarHtmlMapa } from '../utils/leafletTemplate';

interface Zona {
  id?: number;
  nomeZona?: string;
  latitude: number;
  longitude: number;
  nivelAlerta?: string;
  raioAbrangencia?: number;
}

interface MapaLeafletProps {
  zonasRisco: Zona[];
  minhaLocalizacao: { lat: number; lng: number } | null;
  centroMapa?: { lat: number; lng: number } | null; 
  onMapClick?: (coords: { latitude: number; longitude: number }) => void; // NOVO: Propriedade para enviar o clique
}

export default function MapaLeaflet({ zonasRisco, minhaLocalizacao, centroMapa, onMapClick }: MapaLeafletProps) {
  const defaultLat = -15.6014;
  const defaultLng = -56.0979;

  const centerLat = centroMapa ? centroMapa.lat : (minhaLocalizacao ? minhaLocalizacao.lat : defaultLat);
  const centerLng = centroMapa ? centroMapa.lng : (minhaLocalizacao ? minhaLocalizacao.lng : defaultLng);

  // ... (mantenha os seus marcadoresZonasJs, marcadorUsuarioJs, marcadorBuscaJs e rotaJs como estão) ...
  const marcadoresZonasJs = Array.isArray(zonasRisco) ? zonasRisco.map(zona => `
    try {
        L.marker([${zona.latitude}, ${zona.longitude}], {icon: iconeRisco}).addTo(map)
            .bindPopup('<b>${zona.nomeZona || 'Zona'}</b><br>Alerta: ${zona.nivelAlerta || 'N/A'}');
        } catch(e) {}
    `).join('\n') : '';

  const marcadorUsuarioJs = minhaLocalizacao ? `
    try {
      L.marker([${minhaLocalizacao.lat}, ${minhaLocalizacao.lng}], {icon: iconeUsuario}).addTo(map)
        .bindPopup('<b>Você está aqui!</b>');
    } catch(e) {}
  ` : '';

  const marcadorBuscaJs = centroMapa && centroMapa !== minhaLocalizacao ? `
    try {
       L.marker([${centroMapa.lat}, ${centroMapa.lng}]).addTo(map)
        .bindPopup('<b>Local Pesquisado</b>').openPopup();
    } catch(e) {}
  ` : '';
 
  const rotaJs = (minhaLocalizacao && centroMapa && centroMapa !== minhaLocalizacao) ? `
    fetch('https://router.project-osrm.org/route/v1/driving/${minhaLocalizacao.lng},${minhaLocalizacao.lat};${centroMapa.lng},${centroMapa.lat}?overview=full&geometries=geojson')
      .then(res => res.json())
      .then(data => {
        if (data.routes && data.routes.length > 0) {
          var routeCoords = data.routes[0].geometry;
          var routeLayer = L.geoJSON(routeCoords, {
            style: { color: '#e91e63', weight: 5, opacity: 0.8 }
          }).addTo(map);
          map.fitBounds(routeLayer.getBounds(), { padding: [40, 40] });
        }
      })
      .catch(err => console.error('Erro ao buscar rota:', err));
  ` : '';

  const htmlFinal = gerarHtmlMapa(centerLat, centerLng, marcadorUsuarioJs, marcadoresZonasJs + marcadorBuscaJs, rotaJs);

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'MAP_CLICK' && onMapClick) {
        onMapClick({ latitude: data.latitude, longitude: data.longitude });
      }
    } catch (error) {
      console.log("Erro ao processar clique no mapa", error);
    }
  };

  return (
    <WebView
      originWhitelist={['*']}
      source={{ html: htmlFinal }}
      style={styles.map}
      scrollEnabled={false} 
      bounces={false}
      onMessage={handleMessage} // NOVO: Conecta a função à WebView
    />
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});