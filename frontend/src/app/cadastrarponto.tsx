import React, { useState } from 'react';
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
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

export default function CadastrarPontoScreen() {
    const { isAdmin } = useAuth();
    // Estados do Formulário
    const [nomePonto, setNomePonto] = useState('');
    const [endereco, setEndereco] = useState('');
    const [telefone, setTelefone] = useState('');
    const [capacidade, setCapacidade] = useState('');
    const [vagas, setVagas] = useState('');

    // Estados de Coordenadas Geográficas
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');

    // Estados de carregamento
    const [obtendoGPS, setObtendoGPS] = useState(false);
    const [salvando, setSalvando] = useState(false);

    /**
     * Obtém as coordenadas GPS atuais do aparelho
     */
    const handleObterLocalizacaoAtual = async () => {
        setObtendoGPS(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert(
                    'Permissão Negada',
                    'Precisamos de permissão para acessar o GPS e capturar a localização deste ponto.'
                );
                return;
            }

            const loc = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            setLatitude(loc.coords.latitude.toFixed(6));
            setLongitude(loc.coords.longitude.toFixed(6));

            // Tenta obter o nome da rua pelo GPS se o endereço estiver vazio
            if (!endereco.trim()) {
                try {
                    const rev = await Location.reverseGeocodeAsync({
                        latitude: loc.coords.latitude,
                        longitude: loc.coords.longitude,
                    });
                    if (rev && rev.length > 0) {
                        const r = rev[0];
                        const partes = [
                            r.street,
                            r.streetNumber ? `nº ${r.streetNumber}` : null,
                            r.district,
                            r.city || 'Cuiabá',
                            r.region || 'MT',
                        ].filter(Boolean);
                        if (partes.length > 0) {
                            setEndereco(partes.join(', '));
                        }
                    }
                } catch {
                    // Geocodificação reversa silenciosa se falhar
                }
            }

            Alert.alert('GPS Capturado', 'Coordenadas atualizadas com a sua posição atual!');
        } catch (error: any) {
            Alert.alert('Erro ao obter GPS', error?.message || 'Não foi possível obter sua localização.');
        } finally {
            setObtendoGPS(false);
        }
    };

    /**
     * Valida os campos e envia a requisição POST para o Backend
     */
    const handleSalvar = async () => {
        // Validações básicas
        if (!nomePonto.trim()) {
            Alert.alert('Campo Obrigatório', 'Informe o nome do ponto de acolhimento.');
            return;
        }

        if (!endereco.trim()) {
            Alert.alert('Campo Obrigatório', 'Informe o endereço completo do local.');
            return;
        }

        const latNum = parseFloat(latitude.replace(',', '.'));
        const lngNum = parseFloat(longitude.replace(',', '.'));

        if (isNaN(latNum) || isNaN(lngNum)) {
            Alert.alert(
                'Coordenadas Inválidas',
                'Preencha a Latitude e Longitude ou clique em "Usar GPS Atual" para capturar as coordenadas.'
            );
            return;
        }

        const capNum = parseInt(capacidade, 10) || 0;
        const vagasNum = parseInt(vagas, 10) || 0;

        if (vagasNum > capNum && capNum > 0) {
            Alert.alert('Atenção', 'A quantidade de vagas disponíveis não pode ser maior que a capacidade total.');
            return;
        }

        setSalvando(true);
        try {
            const payload = {
                nomePonto: nomePonto.trim(),
                endereco: endereco.trim(),
                telefone: telefone.trim(),
                capacidadePessoas: capNum,
                vagas: vagasNum,
                latitude: latNum,
                longitude: lngNum,
            };

            await api.post('/pontos-acolhimento', payload);

            Alert.alert(
                'Sucesso!',
                'Ponto de acolhimento cadastrado com sucesso na Rede Ayla!',
                [
                    {
                        text: 'Ver no Mapa',
                        onPress: () => router.push('/mapa'),
                    },
                    {
                        text: 'Cadastrar Outro',
                        onPress: limparCampos,
                        style: 'cancel',
                    },
                ]
            );
        } catch (error: any) {
            console.error('Erro ao salvar ponto de acolhimento:', error?.response?.data || error);
            const msg = error?.response?.data?.message || 'Falha ao salvar. Verifique se o backend está ligado.';
            Alert.alert('Erro no Cadastro', msg);
        } finally {
            setSalvando(false);
        }
    };

    const limparCampos = () => {
        setNomePonto('');
        setEndereco('');
        setTelefone('');
        setCapacidade('');
        setVagas('');
        setLatitude('');
        setLongitude('');
    };

    if (!isAdmin) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.bloqueadoContainer}>
                    <Ionicons name="lock-closed-outline" size={44} color="#1E1B4B" style={{ marginBottom: 12 }} />
                    <Text style={styles.bloqueadoTitulo}>Área restrita à Administração</Text>
                    <Text style={styles.bloqueadoTexto}>
                        Somente contas com perfil de Administradora podem cadastrar pontos de acolhimento.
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
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                {/* Cabeçalho */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.botaoVoltar}
                        onPress={() => router.back()}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.textoBotaoVoltar}>← Voltar</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitulo}>Cadastrar Ponto</Text>
                    <View style={{ width: 60 }} />
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.cardApresentacao}>
                        <Text style={styles.badgeAdmin}>Painel Administrativo</Text>
                        <Text style={styles.tituloSecao}>Novo Ponto de Acolhimento</Text>
                        <Text style={styles.subtituloSecao}>
                            Cadastre locais seguros (abrigos, delegacias e pontos parceiros) para que usuárias em risco possam se refugiar.
                        </Text>
                    </View>

                    {/* Bloco 1: Dados Institucionais */}
                    <View style={styles.secao}>
                        <Text style={styles.labelCampo}>
                            Nome do Ponto de Apoio <Text style={styles.obrigatorio}>*</Text>
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholderTextColor="#9CA3AF"
                            value={nomePonto}
                            onChangeText={setNomePonto}
                        />

                        <Text style={styles.labelCampo}>
                            Endereço Completo <Text style={styles.obrigatorio}>*</Text>
                        </Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex: Av. Historiador Rubens de Mendonça, 1200"
                            value={endereco}
                            onChangeText={setEndereco}
                        />

                        <Text style={styles.labelCampo}>Telefone / Plantão 24h</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ex: (65) 3613-1000"
                            placeholderTextColor="#9CA3AF"
                            keyboardType="phone-pad"
                            value={telefone}
                            onChangeText={setTelefone}
                        />

                        <View style={styles.linhaDoisCampos}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.labelCampo}>Capacidade Total</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="numeric"
                                    value={capacidade}
                                    onChangeText={setCapacidade}
                                />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.labelCampo}>Vagas Disponíveis</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="numeric"
                                    value={vagas}
                                    onChangeText={setVagas}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Bloco 2: Localização Geográfica */}
                    <View style={styles.secao}>
                        <Text style={styles.tituloSecaoBloco}>Localização no Mapa</Text>
                        <Text style={styles.descricaoLocalizacao}>
                            O ponto precisa de coordenadas GPS para ser exibido no mapa e incluído nas rotas seguras do app.
                        </Text>

                        <View style={styles.linhaDoisCampos}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.labelCampo}>
                                    Latitude <Text style={styles.obrigatorio}>*</Text>
                                </Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="-15.602200"
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="numeric"
                                    value={latitude}
                                    onChangeText={setLatitude}
                                />
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.labelCampo}>
                                    Longitude <Text style={styles.obrigatorio}>*</Text>
                                </Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="-56.094500"
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType="numeric"
                                    value={longitude}
                                    onChangeText={setLongitude}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Botão de Envio */}
                    <TouchableOpacity
                        style={[styles.botaoSalvar, salvando && styles.botaoDesabilitado]}
                        onPress={handleSalvar}
                        disabled={salvando}
                        activeOpacity={0.85}
                    >
                        {salvando ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <ActivityIndicator color="#FFFFFF" size="small" />
                                <Text style={styles.textoBotaoSalvar}>Salvando Ponto...</Text>
                            </View>
                        ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <Text style={styles.textoBotaoSalvar}>Salvar Ponto de Acolhimento</Text>
                                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                            </View>
                        )}
                    </TouchableOpacity>

                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#f3dbf3ff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    botaoVoltar: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
    },
    textoBotaoVoltar: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    headerTitulo: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#111827',
    },
    scrollContent: {
        padding: 16,
    },
    cardApresentacao: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    badgeAdmin: {
        backgroundColor: '#f9dcf1ff',
        color: '#e0136fff',
        fontSize: 11,
        fontWeight: '800',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        alignSelf: 'flex-start',
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    tituloSecao: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1E1B4B',
        marginBottom: 4,
    },
    subtituloSecao: {
        fontSize: 13,
        color: '#6B7280',
        lineHeight: 18,
    },
    secao: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    tituloSecaoBloco: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 4,
    },
    descricaoLocalizacao: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 12,
    },
    labelCampo: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 6,
        marginTop: 6,
    },
    obrigatorio: {
        color: '#DC2626',
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: '#111827',
        marginBottom: 8,
    },
    linhaDoisCampos: {
        flexDirection: 'row',
        gap: 12,
    },
    botaoSalvar: {
        backgroundColor: '#E7267B',
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        elevation: 3,
        shadowColor: '#2E7D32',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    botaoDesabilitado: {
        opacity: 0.6,
    },
    textoBotaoSalvar: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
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
        color: '#1E1B4B',
        textAlign: 'center',
        marginBottom: 8,
    },
    bloqueadoTexto: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 24,
    },
    botaoLoginAdmin: {
        backgroundColor: '#E7267B',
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
        color: '#6B7FD7',
        fontSize: 14,
        fontWeight: '700',
    },
});
