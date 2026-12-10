import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface BarraPesquisaProps {
  textoBusca: string;
  setTextoBusca: (texto: string) => void;
  onBuscar: () => void;
  onLimpar?: () => void;
  placeholder?: string;
}

export default function BarraPesquisa({
  textoBusca,
  setTextoBusca,
  onBuscar,
  onLimpar,
  placeholder = "Pesquise um local",
}: BarraPesquisaProps) {
  const handleLimpar = () => {
    setTextoBusca('');
    if (onLimpar) {
      onLimpar();
    }
  };

  return (
    <View style={styles.searchContainer}>
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.searchInput}
          placeholder={placeholder}
          value={textoBusca}
          onChangeText={setTextoBusca}
          onSubmitEditing={onBuscar}
          returnKeyType="search"
          placeholderTextColor="#888888"
          autoCorrect={false}
          multiline={false}
          numberOfLines={1}
        />
        {textoBusca.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleLimpar}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
      <TouchableOpacity style={styles.searchButton} onPress={onBuscar} activeOpacity={0.8}>
        <Text style={styles.searchButtonText}>Buscar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    borderRadius: 14,
    flexDirection: 'row',
    padding: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    alignItems: 'center',
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EDF2F7',
    paddingHorizontal: 10,
    overflow: 'hidden',
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 14,
    color: '#1A202C',
    paddingVertical: 0,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  clearButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#A0AEC0',
    fontSize: 14,
    fontWeight: 'bold',
  },
  searchButton: {
    marginLeft: 8,
    backgroundColor: '#E91E63',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 13,
    height: 44,
    borderRadius: 10,
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});