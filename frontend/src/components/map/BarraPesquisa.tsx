import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface BarraPesquisaProps {
  textoBusca: string;
  setTextoBusca: (texto: string) => void;
  onBuscar: () => void;
}

export default function BarraPesquisa({ textoBusca, setTextoBusca, onBuscar }: BarraPesquisaProps) {
  return (
    <View style={styles.searchContainer}>
      <TextInput
        style={styles.searchInput}
        placeholder="Pesquise o local de destino"
        value={textoBusca}
        onChangeText={setTextoBusca}
        onSubmitEditing={onBuscar}
      />
      <TouchableOpacity style={styles.searchButton} onPress={onBuscar}>
        <Text style={styles.searchButtonText}>Buscar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchInput: {
    flex: 1,
    height: 45,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  searchButton: {
    marginLeft: 10,
    backgroundColor: '#e91e63',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  }
});