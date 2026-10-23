import Mapbox from '@rnmapbox/maps';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Alert, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import BarraPesquisa from "./BarraPesquisa";

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN || '';
Mapbox.setAccessToken(MAPBOX_TOKEN);

export default function MapboxView() {
    const [zonasRisco, setZonasRisco] = useState([]);

    // Estados para a Rota e Pesquisa
    const [textoBusca, setTextoBusca] = useState('');
    const [userLocation, setUserLocation] = useState<number[] | null>(null);
    const [destinoCoords, setDestinoCoords] = useState<number[] | null>(null);
    const [rotaGeoJSON, setRotaGeoJSON] = useState<any>(null);

    // Estados para o Formulário de Ocorrência
    const [modalVisivel, setModalVisivel] = useState(false);
    const [coordSelecionada, setCoordSelecionada] = useState<number[] | null>(null);
    const [tipoOcorrencia, setTipoOcorrencia] = useState('');
    const [descricao, setDescricao] = useState('');

    // Tipos de ocorrências disponíveis para seleção
    const tiposDisponiveis = ['Assédio', 'Assalto/Roubo', 'Iluminação Precária', 'Via Esburacada', 'Outros'];

    useEffect(() => {
        fetch('http://localhost:8080/api/zonas-risco')
            .then(response => response.json())
            .then(data => setZonasRisco(data))
            .catch(error => console.error("Erro ao buscar zonas de risco:", error));
    }, []);

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permissão Negada', 'Precisamos do GPS para calcular a rota.');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setUserLocation([location.coords.longitude, location.coords.latitude]);
        })();
    }, []);

    const buscarRota = async () => {
        if (!textoBusca) return;
        if (!userLocation) {
            Alert.alert("Aguarde", "Ainda estamos buscando sua localização pelo GPS.");
            return;
        }

        try {
            // Adicionado country=br e language=pt para melhorar a precisão no Brasil
            const query = encodeURIComponent(textoBusca);
            const geocodeUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${query}.json?access_token=${MAPBOX_TOKEN}&limit=1&country=br&language=pt`;

            const geoRes = await fetch(geocodeUrl);
            const geoData = await geoRes.json();

            if (!geoData.features || geoData.features.length === 0) {
                Alert.alert("Ops", "Não encontramos esse local. Tente outro nome.");
                return;
            }

            const destino = geoData.features[0].center;
            setDestinoCoords(destino);

            const directionsUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${userLocation[0]},${userLocation[1]};${destino[0]},${destino[1]}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;

            const dirRes = await fetch(directionsUrl);
            const dirData = await dirRes.json();

            if (dirData.routes && dirData.routes.length > 0) {
                setRotaGeoJSON(dirData.routes[0].geometry);
            }
        } catch (error) {
            console.error("Erro na busca de rota:", error);
            Alert.alert("Erro", "Falha ao traçar a rota de navegação.");
        }
    };

    // 1. Ao clicar no mapa, abre o modal e salva a coordenada clicada
    const lidarComCliqueNoMapa = (evento: any) => {
        const coordenadas = evento.geometry.coordinates;
        setCoordSelecionada(coordenadas);
        setModalVisivel(true);
    };

    // 2. Envia os dados para o seu backend Spring Boot
    const registrarOcorrencia = () => {
        if (!tipoOcorrencia) {
            Alert.alert("Atenção", "Selecione o tipo de ocorrência.");
            return;
        }

        const novaOcorrencia = {
            tipo: tipoOcorrencia,
            descricao: descricao,
            longitude: coordSelecionada?.[0],
            latitude: coordSelecionada?.[1]
        };

        console.log("Enviando para a API:", novaOcorrencia);

        // TODO: Descomente e ajuste a URL abaixo para o seu endpoint real de ocorrências no Java
        /*
        fetch('http://localhost:8080/api/ocorrencias', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(novaOcorrencia)
        })
        .then(res => res.json())
        .then(() => {
            Alert.alert("Sucesso", "Ocorrência registrada!");
            fecharModal();
        })
        .catch(err => console.error(err));
        */

        // Por enquanto, apenas fecha e simula o sucesso
        Alert.alert("Sucesso", `Ocorrência de '${tipoOcorrencia}' registrada!`);
        fecharModal();
    };

    const fecharModal = () => {
        setModalVisivel(false);
        setTipoOcorrencia('');
        setDescricao('');
        setCoordSelecionada(null);
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerFlutuante}>
                <BarraPesquisa
                    textoBusca={textoBusca}
                    setTextoBusca={setTextoBusca}
                    onBuscar={buscarRota}
                />
            </View>

            <Mapbox.MapView style={styles.map} onPress={lidarComCliqueNoMapa}>
                <Mapbox.Camera
                    zoomLevel={13}
                    centerCoordinate={userLocation || [-56.0950, -15.5975]}
                    animationMode="flyTo"
                    animationDuration={2000}
                />

                {userLocation && (
                    <Mapbox.PointAnnotation id="minhaLocalizacao" coordinate={userLocation}>
                        <View style={styles.marcadorUsuario}>
                            <View style={styles.marcadorUsuarioCentro} />
                        </View>
                    </Mapbox.PointAnnotation>
                )}

                {zonasRisco.map((zona: any) => (
                    <Mapbox.PointAnnotation
                        key={zona.id}
                        id={`zona-${zona.id}`}
                        coordinate={[zona.longitude, zona.latitude]}
                    >
                        <View style={styles.marcadorZona}>
                            <Text style={styles.textoMarcador}>!</Text>
                        </View>

                        <Mapbox.Callout title={zona.nomeZona}>
                            <View style={styles.balaoInfo}>
                                <Text style={styles.tituloBalao}>{zona.nomeZona}</Text>
                                <Text style={styles.textoBalao}>Risco: Nível {zona.nivelAlerta}</Text>
                            </View>
                        </Mapbox.Callout>
                    </Mapbox.PointAnnotation>
                ))}

                {destinoCoords && (
                    <Mapbox.PointAnnotation id="pinoDestino" coordinate={destinoCoords}>
                        <View style={styles.marcadorDestino} />
                    </Mapbox.PointAnnotation>
                )}

                {rotaGeoJSON && (
                    <Mapbox.ShapeSource id="linhaRota" shape={rotaGeoJSON}>
                        <Mapbox.LineLayer
                            id="estiloRota"
                            style={{
                                lineColor: '#007AFF',
                                lineWidth: 6,
                                lineCap: 'round',
                                lineJoin: 'round',
                            }}
                        />
                    </Mapbox.ShapeSource>
                )}
            </Mapbox.MapView>

            {/* MODAL NATIVO DE REGISTRO DE OCORRÊNCIA */}
            <Modal
                visible={modalVisivel}
                animationType="slide"
                transparent={true}
                onRequestClose={fecharModal}
            >
                <View style={styles.modalFundo}>
                    <View style={styles.modalCartao}>
                        <Text style={styles.modalTitulo}>Registrar Ocorrência</Text>

                        <Text style={styles.modalSubtitulo}>Selecione o tipo:</Text>
                        <View style={styles.listaTipos}>
                            {tiposDisponiveis.map((tipo) => (
                                <TouchableOpacity
                                    key={tipo}
                                    style={[
                                        styles.botaoTipo,
                                        tipoOcorrencia === tipo && styles.botaoTipoSelecionado
                                    ]}
                                    onPress={() => setTipoOcorrencia(tipo)}
                                >
                                    <Text style={[
                                        styles.textoBotaoTipo,
                                        tipoOcorrencia === tipo && styles.textoBotaoTipoSelecionado
                                    ]}>{tipo}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.modalSubtitulo}>Detalhes (opcional):</Text>
                        <TextInput
                            style={styles.inputDescricao}
                            placeholder="Descreva o que aconteceu..."
                            value={descricao}
                            onChangeText={setDescricao}
                            multiline
                        />

                        <View style={styles.modalBotoes}>
                            <TouchableOpacity style={styles.botaoCancelar} onPress={fecharModal}>
                                <Text style={styles.textoBotaoCancelar}>Cancelar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.botaoSalvar} onPress={registrarOcorrencia}>
                                <Text style={styles.textoBotaoSalvar}>Registrar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { flex: 1 },
    headerFlutuante: {
        position: 'absolute',
        top: 50,
        left: 10,
        right: 10,
        zIndex: 10,
    },
    marcadorZona: {
        backgroundColor: '#FF3B30',
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'white',
        elevation: 5,
    },
    textoMarcador: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    balaoInfo: {
        backgroundColor: 'white',
        padding: 10,
        borderRadius: 8,
        minWidth: 150,
        elevation: 5,
    },
    tituloBalao: {
        fontWeight: 'bold',
        fontSize: 14,
        marginBottom: 4,
    },
    textoBalao: {
        fontSize: 13,
        color: '#666',
    },
    marcadorDestino: {
        backgroundColor: '#eb2f93ff',
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 3,
        borderColor: 'white',
        elevation: 5,
    },
    marcadorUsuario: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: 'rgba(52, 199, 89, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    marcadorUsuarioCentro: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#34C759',
        borderWidth: 2,
        borderColor: 'white',
    },

    // ESTILOS DO MODAL
    modalFundo: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalCartao: {
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        elevation: 10,
    },
    modalTitulo: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
    },
    modalSubtitulo: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 10,
        color: '#333',
    },
    listaTipos: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 15,
    },
    botaoTipo: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    botaoTipoSelecionado: {
        backgroundColor: '#e91e63',
        borderColor: '#e91e63',
    },
    textoBotaoTipo: {
        color: '#555',
        fontSize: 14,
    },
    textoBotaoTipoSelecionado: {
        color: 'white',
        fontWeight: 'bold',
    },
    inputDescricao: {
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
        padding: 15,
        minHeight: 80,
        textAlignVertical: 'top',
        marginBottom: 20,
    },
    modalBotoes: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    botaoCancelar: {
        flex: 1,
        padding: 15,
        borderRadius: 10,
        backgroundColor: '#eee',
        marginRight: 10,
        alignItems: 'center',
    },
    textoBotaoCancelar: {
        fontWeight: 'bold',
        color: '#666',
    },
    botaoSalvar: {
        flex: 1,
        padding: 15,
        borderRadius: 10,
        backgroundColor: '#e91e63',
        marginLeft: 10,
        alignItems: 'center',
    },
    textoBotaoSalvar: {
        fontWeight: 'bold',
        color: 'white',
    }
});