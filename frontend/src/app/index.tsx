import { View } from 'react-native';
import MapboxView from '../components/map/MapboxView';

export default function Home() {
  return (
    <View style={{ flex: 1 }}>
      <MapboxView />
    </View>
  );
}