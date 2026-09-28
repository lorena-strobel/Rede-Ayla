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
}

export default function MapaLeaflet({ zonasRisco, minhaLocalizacao, centroMapa }: MapaLeafletProps) {
  const defaultLat = -15.6014;
  const defaultLng = -56.0979;

  const centerLat = centroMapa ? centroMapa.lat : (minhaLocalizacao ? minhaLocalizacao.lat : defaultLat);
  const centerLng = centroMapa ? centroMapa.lng : (minhaLocalizacao ? minhaLocalizacao.lng : defaultLng);

  const marcadoresZonasJs = zonasRisco.map(zona => `
    try {
      L.marker([${zona.latitude}, ${zona.longitude}], {icon: iconeRisco}).addTo(map)
        .bindPopup('<b>${zona.nomeZona || 'Zona'}</b><br>Alerta: ${zona.nivelAlerta || 'N/A'}');
    } catch(e) {}
  `).join('\n');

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
 
  // centroMapa é usado duas vezes para verificiar se o destino existe e se ele não está vazio
  const rotaJs = (minhaLocalizacao && centroMapa && centroMapa !== minhaLocalizacao) ? `
    fetch('https://router.project-osrm.org/route/v1/driving/${minhaLocalizacao.lng},${minhaLocalizacao.lat};${centroMapa.lng},${centroMapa.lat}?overview=full&geometries=geojson')
      .then(res => res.json())
      .then(data => {
        if (data.routes && data.routes.length > 0) {
          var routeCoords = data.routes[0].geometry;
          
          // Desenha a linha da rota no mapa 
          var routeLayer = L.geoJSON(routeCoords, {
            style: { color: '#e91e63', weight: 5, opacity: 0.8 }
          }).addTo(map);
          
          // Truque de UX: Afasta o zoom automaticamente para a usuária ver a rota inteira na tela
          map.fitBounds(routeLayer.getBounds(), { padding: [40, 40] });
        }
      })
      .catch(err => console.error('Erro ao buscar rota:', err));
  ` : '';

  const htmlFinal = gerarHtmlMapa(centerLat, centerLng, marcadorUsuarioJs, marcadoresZonasJs + marcadorBuscaJs, rotaJs);

  return (
    <WebView
      originWhitelist={['*']}
      source={{ html: htmlFinal }}
      style={styles.map}
      scrollEnabled={false} 
      bounces={false}
    />
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});