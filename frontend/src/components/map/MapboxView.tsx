import Mapbox from '@rnmapbox/maps';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { api } from '../../services/api';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import BarraPesquisa from "./BarraPesquisa";
import { styles } from './MapboxView.styles';

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_TOKEN || '';
Mapbox.setAccessToken(MAPBOX_TOKEN);

interface ZonaRiscoItem {
    id: number;
    nomeZona: string;
    nivelAlerta: number;
    raioAbrangencia: number;
    latitude: number;
    longitude: number;
}

interface TipoOcorrenciaItem {
    id: number;
    nome: string;
    gravidade?: string;
    nivelGravidade?: number;
}

interface RelatoItem {
    id: number;
    latitude: number;
    longitude: number;
    tipoOcorrenciaNome?: string;
    gravidade?: string;
    nivelGravidade?: number;
    status: string;
    descricao?: string;
    dataCriacao?: string;
    dataOcorrencia?: string;
}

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

interface OpcaoRota {
    id: string;
    geometry: any;
    distanciaKm: string;
    tempoMin: string;
    duracaoSegundos: number;
    quantidadeZonasCruzadas: number;
    scoreRisco: number;
    recomendadaAyla: boolean;
    justificativa: string;
    zonasNomes: string[];
}

const TIPOS_FALLBACK: TipoOcorrenciaItem[] = [
    { id: 1, nome: 'Assédio', gravidade: 'ALTA', nivelGravidade: 4 },
    { id: 2, nome: 'Assalto/Roubo', gravidade: 'CRITICA', nivelGravidade: 5 },
    { id: 3, nome: 'Iluminação Precária', gravidade: 'MEDIA', nivelGravidade: 2 },
    { id: 4, nome: 'Via Deserta/Perigosa', gravidade: 'MEDIA', nivelGravidade: 3 },
    { id: 5, nome: 'Outros', gravidade: 'BAIXA', nivelGravidade: 1 },
];

export default function MapboxView() {
    const cameraRef = useRef<Mapbox.Camera>(null);
    const { usuario, isAdmin } = useAuth();

    const [zonasRisco, setZonasRisco] = useState<ZonaRiscoItem[]>([]);
    const [relatos, setRelatos] = useState<RelatoItem[]>([]);
    const [tiposOcorrencia, setTiposOcorrencia] = useState<TipoOcorrenciaItem[]>(TIPOS_FALLBACK);
    const [pontosAcolhimento, setPontosAcolhimento] = useState<PontoAcolhimentoItem[]>([]);
    const [pontoSelecionado, setPontoSelecionado] = useState<PontoAcolhimentoItem | null>(null);

    // Estados para a Rota e Pesquisa
    const [textoBusca, setTextoBusca] = useState('');
    const [userLocation, setUserLocation] = useState<number[] | null>(null);
    const [destinoCoords, setDestinoCoords] = useState<number[] | null>(null);
    const [destinoNome, setDestinoNome] = useState<string>('');
    const [buscandoRotas, setBuscandoRotas] = useState(false);

    // Roteirização Comparativa (Pilar 2)
    const [opcoesRotas, setOpcoesRotas] = useState<OpcaoRota[]>([]);
    const [rotaAtivaId, setRotaAtivaId] = useState<string | null>(null);

    // Legenda visível/oculta
    const [legendaVisivel, setLegendaVisivel] = useState(false);

    // Estados para o Formulário de Ocorrência
    const [modalVisivel, setModalVisivel] = useState(false);
    const [coordSelecionada, setCoordSelecionada] = useState<number[] | null>(null);
    const [tipoSelecionado, setTipoSelecionado] = useState<TipoOcorrenciaItem | null>(null);
    const [descricao, setDescricao] = useState('');
    const [dataOcorrenciaTexto, setDataOcorrenciaTexto] = useState('');
    const [horaOcorrenciaTexto, setHoraOcorrenciaTexto] = useState('');
    const [enviando, setEnviando] = useState(false);

    // Novo fluxo de relato e localização com nome de rua real
    const [modoRelatoAtivo, setModoRelatoAtivo] = useState(false);
    const [enderecoSelecionado, setEnderecoSelecionado] = useState<string>('');
    const [buscandoEndereco, setBuscandoEndereco] = useState(false);

    const carregarZonasRisco = async () => {
        try {
            console.log("[MapboxView] Chamando API:", api.defaults.baseURL + '/zonas-risco');
            const res = await api.get('/zonas-risco');
            console.log("[MapboxView] Zonas de risco recebidas do banco:", res.data?.length, res.data);
            if (Array.isArray(res.data)) {
                setZonasRisco(res.data);
            }
        } catch (error: any) {
            console.error("[MapboxView] ERRO ao buscar zonas de risco:", error?.message || error);
        }
    };

    const carregarTiposOcorrencia = async () => {
        try {
            const res = await api.get('/tipos-ocorrencia');
            console.log("[MapboxView] Tipos de ocorrência recebidos:", res.data?.length);
            if (Array.isArray(res.data) && res.data.length > 0) {
                setTiposOcorrencia(res.data);
            }
        } catch (error: any) {
            console.warn("Usando tipos de ocorrência locais:", error?.message || error);
        }
    };

    const carregarRelatos = async () => {
        try {
            const res = await api.get('/relatos');
            console.log("[MapboxView] Relatos recebidos do banco:", res.data?.length, res.data);
            if (Array.isArray(res.data)) {
                const relatosVisiveis = res.data.filter(
                    (r: RelatoItem) => (r.status || '').toUpperCase() !== 'REJEITADO'
                );
                setRelatos(relatosVisiveis);
            }
        } catch (error: any) {
            console.warn("Aviso ao buscar relatos existentes:", error?.message || error);
        }
    };

    const carregarPontosAcolhimento = async () => {
        try {
            const res = await api.get('/pontos-acolhimento');
            console.log("[MapboxView] Pontos de acolhimento recebidos:", res.data?.length, res.data);
            if (Array.isArray(res.data)) {
                setPontosAcolhimento(res.data);
            }
        } catch (error: any) {
            console.warn("Aviso ao buscar pontos de acolhimento:", error?.message || error);
        }
    };

    /**
     * Atualização rápida de vagas do abrigo (História R36 do Backlog)
     */
    const handleAjustarVagas = async (ponto: PontoAcolhimentoItem, delta: number) => {
        const novasVagas = Math.max(0, Math.min(ponto.capacidadePessoas, ponto.vagas + delta));
        if (novasVagas === ponto.vagas) return;

        try {
            const payload = {
                nomePonto: ponto.nomePonto,
                endereco: ponto.endereco,
                telefone: ponto.telefone,
                capacidadePessoas: ponto.capacidadePessoas,
                vagas: novasVagas,
                latitude: ponto.latitude,
                longitude: ponto.longitude,
            };

            const res = await api.put(`/pontos-acolhimento/${ponto.id}`, payload);
            const atualizado = res.data;

            // Atualiza o ponto selecionado e a lista na memória
            setPontoSelecionado(atualizado);
            setPontosAcolhimento(prev =>
                prev.map(p => (p.id === atualizado.id ? atualizado : p))
            );
        } catch (error) {
            console.error("Erro ao atualizar vagas:", error);
            Alert.alert("Erro", "Não foi possível atualizar as vagas do ponto de acolhimento.");
        }
    };

    useEffect(() => {
        carregarZonasRisco();
        carregarTiposOcorrencia();
        carregarRelatos();
        carregarPontosAcolhimento();
    }, []);

    // Recarrega os pontos de acolhimento ao voltar da tela de cadastro para o mapa
    useFocusEffect(
        useCallback(() => {
            carregarPontosAcolhimento();
        }, [])
    );

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permissão Negada', 'Precisamos do GPS para calcular a rota.');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            const userCoords = [location.coords.longitude, location.coords.latitude];
            setUserLocation(userCoords);

            cameraRef.current?.setCamera({
                centerCoordinate: userCoords,
                zoomLevel: 14,
                animationDuration: 1500,
                animationMode: 'flyTo',
            });
        })();
    }, []);

    /**
     * Busca de precisão geográfica focada em Cuiabá e Várzea Grande - MT.
     * Utiliza OpenStreetMap (Nominatim) com Bounding Box metropolitano prioritário,
     * garantindo localização imediata de pontos de interesse comerciais e públicos
     * com fallback inteligente para o Mapbox Places Geocoding API.
     */
    const resolverCoordenadasDestino = async (
        termo: string,
        origem: [number, number]
    ): Promise<{ coords: [number, number]; nomeFormatado: string } | null> => {
        const userLng = origem[0];
        const userLat = origem[1];
        const termoLimpo = termo.trim();

        // 1. Tenta OpenStreetMap (Nominatim) delimitado estritamente em Cuiabá e Várzea Grande
        try {
            const urlOsmLocal = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(termoLimpo)}&format=json&limit=5&countrycodes=br&viewbox=-56.35,-15.40,-55.80,-15.80&bounded=1`;
            const resOsmLocal = await fetch(urlOsmLocal, {
                headers: { 'User-Agent': 'RedeAylaApp/1.0 (contato@redeayla.com.br)' }
            });
            const dadosOsmLocal = await resOsmLocal.json();

            if (Array.isArray(dadosOsmLocal) && dadosOsmLocal.length > 0) {
                // Normaliza texto sem acentos e em minúsculas para encontrar o melhor match
                const normalizar = (s: string) =>
                    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

                const termos = normalizar(termoLimpo).split(/\s+/).filter(t => t.length > 2);

                // Prioriza o resultado cujo nome contém todas as palavras pesquisadas (ex: "shopping" e "estacao")
                const matchExato = dadosOsmLocal.find((item: any) => {
                    const nomeNorm = normalizar(item.display_name || '');
                    return termos.every(t => nomeNorm.includes(t));
                });

                // Se houver correspondência exata das palavras, usa ela! Se não, usa o primeiro da relevância do Nominatim
                const escolhido = matchExato || dadosOsmLocal[0];
                const partes = escolhido.display_name.split(',');
                const nomeCurto = partes.slice(0, Math.min(3, partes.length)).join(',').trim();
                return {
                    coords: [parseFloat(escolhido.lon), parseFloat(escolhido.lat)],
                    nomeFormatado: nomeCurto
                };
            }
        } catch (e) {
            console.warn("Aviso na busca OSM Bounded:", e);
        }

        // 2. Tenta OpenStreetMap especificando Cuiabá MT caso a busca seja de bairro ou termo curto
        try {
            const urlOsmCuiaba = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(termoLimpo + ' Cuiabá MT')}&format=json&limit=5&countrycodes=br`;
            const resOsmCuiaba = await fetch(urlOsmCuiaba, {
                headers: { 'User-Agent': 'RedeAylaApp/1.0 (contato@redeayla.com.br)' }
            });
            const dadosOsmCuiaba = await resOsmCuiaba.json();

            if (Array.isArray(dadosOsmCuiaba) && dadosOsmCuiaba.length > 0) {
                const normalizar = (s: string) =>
                    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

                const termos = normalizar(termoLimpo).split(/\s+/).filter(t => t.length > 2);

                const matchExato = dadosOsmCuiaba.find((item: any) => {
                    const nomeNorm = normalizar(item.display_name || '');
                    return termos.every(t => nomeNorm.includes(t));
                });

                const escolhido = matchExato || dadosOsmCuiaba[0];
                const partes = escolhido.display_name.split(',');
                const nomeCurto = partes.slice(0, Math.min(3, partes.length)).join(',').trim();
                return {
                    coords: [parseFloat(escolhido.lon), parseFloat(escolhido.lat)],
                    nomeFormatado: nomeCurto
                };
            }
        } catch (e) {
            console.warn("Aviso na busca OSM Cuiabá:", e);
        }

        // 3. Fallback: Mapbox Places Geocoding API com proximity e bounding box de Cuiabá
        const bboxCuiaba = '-56.35,-15.80,-55.70,-15.35';
        try {
            let geocodeUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(termoLimpo)}.json?access_token=${MAPBOX_TOKEN}&limit=5&country=br&language=pt&proximity=${userLng},${userLat}&bbox=${bboxCuiaba}`;
            let geoRes = await fetch(geocodeUrl);
            let geoData = await geoRes.json();

            if (geoData.features && geoData.features.length > 0) {
                const feature = geoData.features[0];
                return {
                    coords: feature.center,
                    nomeFormatado: feature.text || feature.place_name
                };
            }

            // 4. Fallback final: Mapbox Places Geocoding sem restrição estrita de bbox
            geocodeUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(termoLimpo)}.json?access_token=${MAPBOX_TOKEN}&limit=5&country=br&language=pt&proximity=${userLng},${userLat}`;
            geoRes = await fetch(geocodeUrl);
            geoData = await geoRes.json();

            if (geoData.features && geoData.features.length > 0) {
                const feature = geoData.features[0];
                return {
                    coords: feature.center,
                    nomeFormatado: feature.text || feature.place_name
                };
            }
        } catch (e) {
            console.warn("Aviso na busca Mapbox Geocoding:", e);
        }

        return null;
    };

    // Busca um local especificamente para o relato (apenas move o mapa e posiciona o pino)
    const buscarLocalParaRelato = async () => {
        if (!textoBusca.trim()) return;

        const centroAtual = userLocation || [-56.0950, -15.5975];
        const resultado = await resolverCoordenadasDestino(textoBusca, centroAtual as [number, number]);

        if (resultado) {
            // 1. Move o mapa para o local com zoom bem aproximado (zoom 16)
            cameraRef.current?.setCamera({
                centerCoordinate: resultado.coords,
                zoomLevel: 16,
                animationDuration: 1200,
                animationMode: 'flyTo',
            });

            // 2. Coloca o pino nesse ponto
            setCoordSelecionada(resultado.coords);

            // 3. Obtém o nome da rua em tempo real
            await obterEnderecoPorCoordenadas(resultado.coords);
        } else {
            Alert.alert("Local não encontrado", `Não encontramos "${textoBusca}". Tente o nome de uma avenida, praça ou bairro.`);
        }
    };

    const tracarRotaAteDestino = async (destino: [number, number], nomeDestino: string) => {
        if (!userLocation) {
            Alert.alert("Aguarde", "Ainda estamos buscando sua localização pelo GPS.");
            return;
        }

        setBuscandoRotas(true);
        try {
            setDestinoCoords(destino);
            setDestinoNome(nomeDestino);

            // 1. Mapbox Directions solicitando rotas alternativas (Pilar 2)
            const directionsUrl = `https://api.mapbox.com/directions/v5/mapbox/driving/${userLocation[0]},${userLocation[1]};${destino[0]},${destino[1]}?geometries=geojson&alternatives=true&access_token=${MAPBOX_TOKEN}&overview=full`;

            const dirRes = await fetch(directionsUrl);
            const dirData = await dirRes.json();

            if (!dirData.routes || dirData.routes.length === 0) {
                Alert.alert("Aviso", "Nenhuma rota viável encontrada para este destino.");
                setBuscandoRotas(false);
                return;
            }

            // 2. Prepara as rotas candidatas para avaliação espacial no Backend PostGIS
            const rotasParaAvaliar = dirData.routes.map((r: any, idx: number) => ({
                id: `rota-${idx}`,
                coordenadas: r.geometry.coordinates,
                distanciaMetros: r.distance,
                duracaoSegundos: r.duration,
            }));

            let avaliacoesBackend: any[] = [];
            try {
                const resAvaliacao = await api.post('/rotas/avaliar-risco', { rotas: rotasParaAvaliar });
                if (Array.isArray(resAvaliacao.data)) {
                    avaliacoesBackend = resAvaliacao.data;
                }
            } catch (err) {
                console.warn("Aviso ao avaliar rotas no backend:", err);
            }

            // 3. Cruza os dados do Mapbox com a pontuação de risco calculada pelo PostGIS
            const rotasProcessadas: OpcaoRota[] = dirData.routes.map((r: any, idx: number) => {
                const id = `rota-${idx}`;
                const av = avaliacoesBackend.find((a: any) => a.rotaId === id);
                const km = (r.distance / 1000).toFixed(1);
                const min = Math.ceil(r.duration / 60);

                return {
                    id,
                    geometry: r.geometry,
                    distanciaKm: `${km} km`,
                    tempoMin: `${min} min`,
                    duracaoSegundos: r.duration,
                    quantidadeZonasCruzadas: av ? av.quantidadeZonasCruzadas : 0,
                    scoreRisco: av ? av.scoreRiscoTotal : 0,
                    recomendadaAyla: av ? av.recomendadaAyla : (idx === 0),
                    justificativa: av?.justificativa || (idx === 0 ? "Rota padrão" : "Rota alternativa"),
                    zonasNomes: av?.zonasCruzadasNomes || [],
                };
            });

            setOpcoesRotas(rotasProcessadas);

            // Seleciona a recomendada pela Rede Ayla (menor risco)
            const melhor = rotasProcessadas.find(rt => rt.recomendadaAyla) || rotasProcessadas[0];
            setRotaAtivaId(melhor.id);

            // Enquadra a rota inteira na tela
            const centroLng = (userLocation[0] + destino[0]) / 2;
            const centroLat = (userLocation[1] + destino[1]) / 2;

            cameraRef.current?.setCamera({
                centerCoordinate: [centroLng, centroLat],
                zoomLevel: 12,
                animationDuration: 1500,
                animationMode: 'flyTo',
            });
        } catch (error) {
            console.error("Erro na busca de rota:", error);
            Alert.alert("Erro", "Falha ao traçar e avaliar as rotas de navegação.");
        } finally {
            setBuscandoRotas(false);
        }
    };

    const buscarRota = async () => {
        if (!textoBusca.trim()) return;
        if (!userLocation) {
            Alert.alert("Aguarde", "Ainda estamos buscando sua localização pelo GPS.");
            return;
        }

        setBuscandoRotas(true);
        try {
            const userLng = userLocation[0];
            const userLat = userLocation[1];

            const resultadoDestino = await resolverCoordenadasDestino(textoBusca, [userLng, userLat]);

            if (!resultadoDestino) {
                Alert.alert(
                    "Local não encontrado",
                    `Não conseguimos encontrar "${textoBusca}". Tente digitar um ponto de referência, avenida ou bairro (ex: "Shopping Pantanal", "Arena Pantanal", "Shopping Estação", "Centro Cuiabá").`
                );
                setBuscandoRotas(false);
                return;
            }

            await tracarRotaAteDestino(resultadoDestino.coords, resultadoDestino.nomeFormatado);
        } catch (error) {
            console.error("Erro na busca de rota:", error);
            Alert.alert("Erro", "Falha ao traçar e avaliar as rotas de navegação.");
            setBuscandoRotas(false);
        }
    };

    const limparRota = () => {
        setOpcoesRotas([]);
        setRotaAtivaId(null);
        setDestinoCoords(null);
        setDestinoNome('');
        setTextoBusca('');
        if (userLocation) {
            cameraRef.current?.setCamera({
                centerCoordinate: userLocation,
                zoomLevel: 14,
                animationDuration: 1000,
                animationMode: 'flyTo',
            });
        }
    };

    // Geocodificação reversa para obter o nome amigável da rua e bairro
    const obterEnderecoPorCoordenadas = async (coords: [number, number]) => {
        const [lng, lat] = coords;
        setBuscandoEndereco(true);
        setEnderecoSelecionado('Identificando endereço da rua...');
        try {
            // 1. Tenta Mapbox Geocoding API (rápido e de alta precisão)
            if (MAPBOX_TOKEN) {
                const urlMapbox = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&language=pt&types=address,poi,neighborhood,locality`;
                const resMapbox = await fetch(urlMapbox);
                const dataMapbox = await resMapbox.json();
                if (dataMapbox.features && dataMapbox.features.length > 0) {
                    const placeName = dataMapbox.features[0].place_name;
                    const partes = placeName.split(',');
                    const enderecoLimpo = partes.slice(0, Math.min(3, partes.length)).join(',').trim();
                    setEnderecoSelecionado(enderecoLimpo);
                    setBuscandoEndereco(false);
                    return enderecoLimpo;
                }
            }

            // 2. Fallback: OpenStreetMap Nominatim
            const urlOsm = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
            const resOsm = await fetch(urlOsm, {
                headers: { 'User-Agent': 'RedeAylaApp/1.0 (contato@redeayla.com.br)' }
            });
            const dataOsm = await resOsm.json();
            if (dataOsm && dataOsm.display_name) {
                const partes = dataOsm.display_name.split(',');
                const enderecoLimpo = partes.slice(0, Math.min(3, partes.length)).join(',').trim();
                setEnderecoSelecionado(enderecoLimpo);
                setBuscandoEndereco(false);
                return enderecoLimpo;
            }
        } catch (e) {
            console.warn("Aviso no reverse geocoding:", e);
        }

        const fallback = `Local selecionado (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        setEnderecoSelecionado(fallback);
        setBuscandoEndereco(false);
        return fallback;
    };

    // Ao clicar no mapa, só posiciona o pino de ocorrência se a usuária ativou "Relatar Ocorrência"
    const lidarComCliqueNoMapa = async (evento: any) => {
        if (!modoRelatoAtivo) {
            if (pontoSelecionado) {
                setPontoSelecionado(null);
            }
            return;
        }
        const coordenadas = evento.geometry.coordinates;
        setCoordSelecionada(coordenadas);
        await obterEnderecoPorCoordenadas(coordenadas as [number, number]);
    };

    const formatarDataMask = (valor: string) => {
        const d = valor.replace(/\D/g, '').slice(0, 8);
        if (d.length <= 2) return d;
        if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
        return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
    };

    const formatarHoraMask = (valor: string) => {
        const d = valor.replace(/\D/g, '').slice(0, 4);
        if (d.length <= 2) return d;
        return `${d.slice(0, 2)}:${d.slice(2)}`;
    };

    const definirDataHora = (base: Date) => {
        const dd = String(base.getDate()).padStart(2, '0');
        const mm = String(base.getMonth() + 1).padStart(2, '0');
        const yyyy = String(base.getFullYear());
        const hh = String(base.getHours()).padStart(2, '0');
        const min = String(base.getMinutes()).padStart(2, '0');
        setDataOcorrenciaTexto(`${dd}/${mm}/${yyyy}`);
        setHoraOcorrenciaTexto(`${hh}:${min}`);
    };

    const formatarDataParaExibicao = (iso?: string) => {
        if (!iso) return null;
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return null;
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        const hh = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');
        return `${dd}/${mm}/${yyyy} às ${hh}:${min}`;
    };

    const parseDataHoraOcorrencia = (dataStr: string, horaStr: string): { iso?: string; erro?: string } => {
        const mData = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataStr.trim());
        const mHora = /^(\d{2}):(\d{2})$/.exec(horaStr.trim());
        if (!mData) {
            return { erro: 'Informe a data da ocorrência no formato DD/MM/AAAA.' };
        }
        if (!mHora) {
            return { erro: 'Informe o horário da ocorrência no formato HH:MM.' };
        }
        const dia = Number(mData[1]);
        const mes = Number(mData[2]);
        const ano = Number(mData[3]);
        const hora = Number(mHora[1]);
        const minuto = Number(mHora[2]);

        if (mes < 1 || mes > 12 || dia < 1 || dia > 31 || hora > 23 || minuto > 59 || ano < 2020) {
            return { erro: 'Data ou horário da ocorrência inválido.' };
        }

        const dataObj = new Date(ano, mes - 1, dia, hora, minuto, 0);
        if (
            dataObj.getFullYear() !== ano ||
            dataObj.getMonth() !== mes - 1 ||
            dataObj.getDate() !== dia
        ) {
            return { erro: 'A data informada não existe no calendário.' };
        }

        const limiteFuturo = new Date(Date.now() + 5 * 60 * 1000);
        if (dataObj > limiteFuturo) {
            return { erro: 'A data e o horário da ocorrência não podem estar no futuro.' };
        }

        const iso = `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}T${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}:00`;
        return { iso };
    };

    const abrirModalFormulario = () => {
        if (!coordSelecionada) {
            Alert.alert("Atenção", "Toque na rua ou local exato no mapa onde ocorreu o incidente.");
            return;
        }
        definirDataHora(new Date());
        setModalVisivel(true);
    };

    const cancelarModoRelato = () => {
        setModoRelatoAtivo(false);
        setCoordSelecionada(null);
        setEnderecoSelecionado('');
        setModalVisivel(false);
    };

    // Envia os dados para a API Spring Boot (com validação mínima - R19 e R22)
    const registrarOcorrencia = async () => {
        if (!tipoSelecionado) {
            Alert.alert("Informações Mínimas", "Selecione o tipo de ocorrência antes de enviar.");
            return;
        }

        if (!coordSelecionada) {
            Alert.alert("Informações Mínimas", "Coordenadas não identificadas. Toque novamente no mapa.");
            return;
        }

        const { iso: dataOcorrenciaIso, erro: erroDataHora } = parseDataHoraOcorrencia(
            dataOcorrenciaTexto,
            horaOcorrenciaTexto
        );
        if (erroDataHora || !dataOcorrenciaIso) {
            Alert.alert("Data e Horário Inválidos", erroDataHora || "Verifique a data e o horário informados.");
            return;
        }

        const descricaoLimpa = descricao.trim();
        if (descricaoLimpa.length < 10) {
            Alert.alert(
                "Informações Mínimas",
                "Escreva uma descrição com pelo menos 10 caracteres explicando o ocorrido para ajudar outras mulheres."
            );
            return;
        }

        const prefixoEndereco = enderecoSelecionado ? `[${enderecoSelecionado}] ` : '';
        const payload = {
            latitude: coordSelecionada[1],
            longitude: coordSelecionada[0],
            descricao: (prefixoEndereco + descricaoLimpa).trim(),
            tipoOcorrenciaId: tipoSelecionado.id,
            usuarioId: usuario?.id ?? 1,
            dataOcorrencia: dataOcorrenciaIso,
        };

        setEnviando(true);
        try {
            await api.post('/relatos', payload);
            Alert.alert(
                "Relato Registrado",
                `Agradecemos pela colaboração! O relato foi registrado em "${enderecoSelecionado || 'local selecionado'}".`
            );
            fecharModal();
            carregarRelatos();
            carregarZonasRisco(); // Atualiza também os níveis das zonas recalculadas
        } catch (err: any) {
            console.error("Erro ao salvar relato:", err);
            const msgErro =
                err?.response?.data?.erro ||
                "Não foi possível enviar o relato. Verifique a conexão com o servidor.";
            Alert.alert("Erro ao Registrar", msgErro);
        } finally {
            setEnviando(false);
        }
    };

    const fecharModal = () => {
        setModalVisivel(false);
        setTipoSelecionado(null);
        setDescricao('');
        setDataOcorrenciaTexto('');
        setHoraOcorrenciaTexto('');
        setModoRelatoAtivo(false);
        setCoordSelecionada(null);
        setEnderecoSelecionado('');
    };

    const obterCorPorNivelAlerta = (nivel: number) => {
        if (nivel >= 4) return '#E53935'; // Vermelho (Risco Alto/Crítico)
        if (nivel === 3) return '#FB8C00'; // Laranja (Risco Médio / Noturno)
        if (nivel === 2) return '#FDD835'; // Amarelo (Risco Moderado)
        return '#43A047'; // Verde (Risco Baixo)
    };

    const rotaAtiva = opcoesRotas.find(r => r.id === rotaAtivaId);

    return (
        <View style={styles.container}>
            {/* Barra de Busca Superior com Botão de Voltar */}
            <View style={styles.headerFlutuante}>
                <View style={styles.headerRow}>
                    <TouchableOpacity
                        style={styles.botaoVoltar}
                        activeOpacity={0.8}
                        onPress={() => {
                            if (router.canGoBack()) {
                                router.back();
                            } else {
                                router.replace('/');
                            }
                        }}
                    >
                        <Text style={styles.textoIconeVoltar}>←</Text>
                    </TouchableOpacity>
                    <View style={styles.buscaWrapper}>
                        <BarraPesquisa
                            textoBusca={textoBusca}
                            setTextoBusca={setTextoBusca}
                            placeholder={
                                modoRelatoAtivo
                                    ? "Local da ocorrência"
                                    : "Pesquise um local"
                            }
                            onBuscar={modoRelatoAtivo ? buscarLocalParaRelato : buscarRota}
                            onLimpar={modoRelatoAtivo ? () => setTextoBusca('') : limparRota}
                        />
                    </View>
                </View>
            </View>

            {/* Banner de instrução quando o modo de posicionamento está ativo */}
            {modoRelatoAtivo && !coordSelecionada && (
                <View style={styles.bannerModoRelato}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                        <Ionicons name="location-outline" size={16} color="#E7267B" />
                        <Text style={styles.textoBannerModoRelato}>
                            Toque no mapa ou pesquise o local da ocorrência
                        </Text>
                    </View>
                    <TouchableOpacity onPress={cancelarModoRelato} style={styles.botaoFecharBanner}>
                        <Text style={styles.textoFecharBanner}>Sair</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Botão Flutuante Principal de Relatar Ocorrência */}
            {!modoRelatoAtivo && opcoesRotas.length === 0 && (
                <TouchableOpacity
                    style={styles.botaoFlutuanteRelatar}
                    activeOpacity={0.85}
                    onPress={() => setModoRelatoAtivo(true)}
                >
                    <Text style={styles.textoBotaoRelatar}>Relatar Ocorrência</Text>
                </TouchableOpacity>
            )}

            {/* Botão de Alternar Legenda */}
            <TouchableOpacity
                style={styles.botaoLegenda}
                onPress={() => setLegendaVisivel(!legendaVisivel)}
            >
                <Text style={styles.textoBotaoLegenda}>
                    {legendaVisivel ? '✕ Fechar Legenda' : 'Legenda do Mapa'}
                </Text>
            </TouchableOpacity>

            {/* Botão de Atalho para Cadastrar Ponto de Acolhimento (somente Administradora) */}
            {isAdmin && !modoRelatoAtivo && opcoesRotas.length === 0 && (
                <TouchableOpacity
                    style={styles.botaoAdicionarPonto}
                    activeOpacity={0.85}
                    onPress={() => router.push('/cadastrar-ponto?modo=novo' as any)}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                        <MaterialCommunityIcons name="home-plus-outline" size={16} color="#4338CA" />
                        <Text style={styles.textoBotaoAdicionarPonto}>Novo Abrigo</Text>
                    </View>
                </TouchableOpacity>
            )}

            {/* Painel Flutuante da Legenda de Cores */}
            {legendaVisivel && (
                <View style={styles.cardLegenda}>
                    <View style={styles.cabecalhoLegenda}>
                        <Text style={styles.tituloLegenda}>Significado das Cores</Text>
                        <TouchableOpacity
                            style={styles.botaoFecharLegendaCard}
                            onPress={() => setLegendaVisivel(false)}
                        >
                            <Ionicons name="close" size={16} color="#4B5563" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.itemLegenda}>
                        <Ionicons name="location" size={16} color="#2563EB" />
                        <Text style={styles.textoLegenda}>Pino Azul: Sua localização atual</Text>
                    </View>

                    <View style={styles.itemLegenda}>
                        <View style={[styles.circuloLegenda, { backgroundColor: '#E53935' }]} />
                        <Text style={styles.textoLegenda}>Nível 4-5: Risco Alto / Crítico</Text>
                    </View>

                    <View style={styles.itemLegenda}>
                        <View style={[styles.circuloLegenda, { backgroundColor: '#FB8C00' }]} />
                        <Text style={styles.textoLegenda}>Nível 3: Risco Médio (Noturno)</Text>
                    </View>

                    <View style={styles.itemLegenda}>
                        <View style={[styles.circuloLegenda, { backgroundColor: '#FDD835' }]} />
                        <Text style={styles.textoLegenda}>Nível 2: Risco Moderado</Text>
                    </View>

                    <View style={styles.itemLegenda}>
                        <View style={[styles.circuloLegenda, { backgroundColor: '#43A047' }]} />
                        <Text style={styles.textoLegenda}>Nível 1: Risco Baixo</Text>
                    </View>

                    <View style={styles.itemLegenda}>
                        <Ionicons name="warning" size={16} color="#F59E0B" />
                        <Text style={styles.textoLegenda}>Alerta: Relato de Usuária</Text>
                    </View>

                    <View style={styles.itemLegenda}>
                        <MaterialCommunityIcons name="home-heart" size={16} color="#4338CA" />
                        <Text style={styles.textoLegenda}>Ponto de Acolhimento / Apoio</Text>
                    </View>

                    <View style={styles.itemLegenda}>
                        <View style={[styles.circuloLegenda, { backgroundColor: '#2E7D32' }]} />
                        <Text style={styles.textoLegenda}>Linha Verde: Rota Segura (Ayla)</Text>
                    </View>

                    <View style={styles.itemLegenda}>
                        <View style={[styles.circuloLegenda, { backgroundColor: '#8E24AA' }]} />
                        <Text style={styles.textoLegenda}>Linha Roxa: Rota Mais Rápida</Text>
                    </View>
                </View>
            )}

            <Mapbox.MapView style={styles.map} onPress={lidarComCliqueNoMapa}>
                <Mapbox.Camera
                    ref={cameraRef}
                    zoomLevel={13}
                    centerCoordinate={userLocation || [-56.0950, -15.5975]}
                    animationMode="flyTo"
                    animationDuration={1500}
                />

                {/* PINO DE LOCALIZAÇÃO ATUAL (ESTILO TEARDROP / DROP PIN CLÁSSICO) */}
                {userLocation && (
                    <Mapbox.PointAnnotation
                        id="minhaLocalizacaoPino"
                        coordinate={userLocation}
                        anchor={{ x: 0.5, y: 1 }}
                    >
                        <View style={styles.pinoMapaWrapper}>
                            <View style={styles.pinoEtiqueta}>
                                <Text style={styles.pinoEtiquetaTexto}>Você</Text>
                            </View>
                            <View style={[styles.pinoCabeca, styles.pinoAzul]}>
                                <View style={styles.pinoCirculoInterno}>
                                    <View style={styles.pinoPontoCentroAzul} />
                                </View>
                            </View>
                            <View style={[styles.pinoPonta, styles.pinoPontaAzul]} />
                            <View style={styles.pinoSombra} />
                        </View>

                        <Mapbox.Callout title="Sua Localização">
                            <View style={styles.balaoInfo}>
                                <Text style={styles.tituloBalao}>Você está aqui</Text>
                            </View>
                        </Mapbox.Callout>
                    </Mapbox.PointAnnotation>
                )}

                {/* Marcador Temporário do Ponto Selecionado pelo Toque */}
                {coordSelecionada && (
                    <Mapbox.PointAnnotation
                        id="pontoSelecionadoTemp"
                        coordinate={coordSelecionada}
                        anchor={{ x: 0.5, y: 1 }}
                    >
                        <View style={styles.marcadorTemp}>
                            <View style={[styles.pinoCabeca, styles.pinoRosa]}>
                                <View style={styles.pinoCirculoInterno}>
                                    <View style={styles.pinoPontoCentroRosa} />
                                </View>
                            </View>
                            <View style={[styles.pinoPonta, styles.pinoPontaRosa]} />
                            <View style={styles.pinoSombra} />
                        </View>
                    </Mapbox.PointAnnotation>
                )}

                {/* Zonas de Risco Cadastradas no PostGIS */}
                {zonasRisco.map((zona) => {
                    const cor = obterCorPorNivelAlerta(zona.nivelAlerta);
                    return (
                        <Mapbox.PointAnnotation
                            key={`zona-${zona.id}`}
                            id={`zona-${zona.id}`}
                            coordinate={[zona.longitude, zona.latitude]}
                        >
                            <View style={[styles.marcadorZona, { backgroundColor: cor }]}>
                                <Text style={styles.textoMarcador}>!</Text>
                            </View>

                            <Mapbox.Callout title={zona.nomeZona}>
                                <View style={styles.balaoInfo}>
                                    <Text style={styles.tituloBalao}>{zona.nomeZona}</Text>
                                    <Text style={styles.textoBalao}>Nível de Risco: {zona.nivelAlerta}/5</Text>
                                    <Text style={styles.textoBalaoSub}>
                                        Raio de Abrangência: {zona.raioAbrangencia}m
                                    </Text>
                                </View>
                            </Mapbox.Callout>
                        </Mapbox.PointAnnotation>
                    );
                })}

                {/* Relatos Comunitários Reportados */}
                {relatos.map((relato) => (
                    <Mapbox.PointAnnotation
                        key={`relato-${relato.id}`}
                        id={`relato-${relato.id}`}
                        coordinate={[relato.longitude, relato.latitude]}
                    >
                        <View style={styles.marcadorRelato}>
                            <Text style={styles.textoMarcadorRelato}>!</Text>
                        </View>

                        <Mapbox.Callout title={relato.tipoOcorrenciaNome || 'Relato'}>
                            <View style={styles.balaoInfo}>
                                <Text style={styles.tituloBalao}>
                                    {relato.tipoOcorrenciaNome || 'Ocorrência Reportada'}
                                </Text>
                                {relato.descricao ? (
                                    <Text style={styles.textoBalaoDescricao}>"{relato.descricao}"</Text>
                                ) : null}
                                {formatarDataParaExibicao(relato.dataOcorrencia || relato.dataCriacao) ? (
                                    <Text style={styles.textoBalaoSub}>
                                        Data: {formatarDataParaExibicao(relato.dataOcorrencia || relato.dataCriacao)}
                                    </Text>
                                ) : null}
                                <Text style={styles.textoBalaoSub}>
                                    Status: {relato.status || 'Ativo'}
                                </Text>
                            </View>
                        </Mapbox.Callout>
                    </Mapbox.PointAnnotation>
                ))}

                {/* Pontos de Acolhimento e Abrigos Seguros (Sprint 3) */}
                {pontosAcolhimento.map((ponto) => (
                    <Mapbox.PointAnnotation
                        key={`acolhimento-${ponto.id}`}
                        id={`acolhimento-${ponto.id}`}
                        coordinate={[ponto.longitude, ponto.latitude]}
                        onSelected={() => setPontoSelecionado(ponto)}
                    >
                        <View style={styles.marcadorPontoAcolhimento}>
                            <View style={styles.casaIconeWrapper}>
                                <View style={styles.casaTelhado} />
                                <View style={styles.casaCorpo}>
                                    <View style={styles.casaPorta} />
                                </View>
                            </View>
                        </View>

                        <Mapbox.Callout title={ponto.nomePonto}>
                            <View style={styles.balaoInfo}>
                                <Text style={styles.tituloBalao}>{ponto.nomePonto}</Text>
                                <Text style={styles.textoBalao}>{ponto.endereco}</Text>
                                <Text style={styles.textoBalaoSub}>
                                    Vagas disponíveis: {ponto.vagas} / {ponto.capacidadePessoas}
                                </Text>
                            </View>
                        </Mapbox.Callout>
                    </Mapbox.PointAnnotation>
                ))}

                {/* Pino do Destino Pesquisado (ESTILO TEARDROP / DROP PIN CLÁSSICO) */}
                {destinoCoords && (
                    <Mapbox.PointAnnotation
                        id="pinoDestino"
                        coordinate={destinoCoords}
                        anchor={{ x: 0.5, y: 1 }}
                    >
                        <View style={styles.pinoMapaWrapper}>
                            <View style={[styles.pinoEtiqueta, styles.pinoEtiquetaDestino]}>
                                <Text style={styles.pinoEtiquetaTexto} numberOfLines={1}>
                                    Destino
                                </Text>
                            </View>
                            <View style={[styles.pinoCabeca, styles.pinoVermelho]}>
                                <View style={styles.pinoCirculoInterno}>
                                    <View style={styles.pinoPontoCentroVermelho} />
                                </View>
                            </View>
                            <View style={[styles.pinoPonta, styles.pinoPontaVermelha]} />
                            <View style={styles.pinoSombra} />
                        </View>
                    </Mapbox.PointAnnotation>
                )}

                {/* RENDERIZAÇÃO DAS ROTAS CANDIDATAS (PILAR 2) */}
                {opcoesRotas.map((opcao) => {
                    const isAtiva = opcao.id === rotaAtivaId;
                    const corRota = opcao.recomendadaAyla ? '#2E7D32' : '#8E24AA'; // Verde para Segura, Roxo para Rápida

                    return (
                        <Mapbox.ShapeSource
                            key={`shape-${opcao.id}`}
                            id={`shape-${opcao.id}`}
                            shape={opcao.geometry}
                        >
                            <Mapbox.LineLayer
                                id={`line-${opcao.id}`}
                                style={{
                                    lineColor: corRota,
                                    lineWidth: isAtiva ? 7 : 4,
                                    lineOpacity: isAtiva ? 1.0 : 0.45,
                                    lineCap: 'round',
                                    lineJoin: 'round',
                                }}
                            />
                        </Mapbox.ShapeSource>
                    );
                })}
            </Mapbox.MapView>

            {/* CARD FLUTUANTE DE DETALHES DO PONTO DE ACOLHIMENTO (SPRINT 3) */}
            {pontoSelecionado && !modoRelatoAtivo && (
                <View style={styles.cardPontoAcolhimento}>
                    <View style={styles.topoPontoAcolhimento}>
                        <View style={{ flex: 1 }}>
                            <View style={styles.tagAcolhimento}>
                                <Text style={styles.textoTagAcolhimento}>Ponto de Acolhimento</Text>
                            </View>
                            <Text style={styles.tituloPontoAcolhimento} numberOfLines={2}>
                                {pontoSelecionado.nomePonto}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={styles.botaoFecharPonto}
                            onPress={() => setPontoSelecionado(null)}
                        >
                            <Text style={styles.textoFecharPonto}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.detalhesPontoContainer}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Ionicons name="location-outline" size={15} color="#4B5563" />
                            <Text style={[styles.textoEnderecoPonto, { flex: 1 }]}>{pontoSelecionado.endereco}</Text>
                        </View>
                        {pontoSelecionado.telefone ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <Ionicons name="call-outline" size={15} color="#4B5563" />
                                <Text style={styles.textoTelefonePonto}>{pontoSelecionado.telefone}</Text>
                            </View>
                        ) : null}
                        <View style={styles.badgeVagasContainer}>
                            <View style={styles.badgeVagas}>
                                <Text style={styles.textoBadgeVagas}>
                                    {pontoSelecionado.vagas} vagas disponíveis ({pontoSelecionado.capacidadePessoas} total)
                                </Text>
                            </View>

                            {/* Gestão rápida de vagas (somente Administradora) */}
                            {isAdmin && (
                                <View style={styles.botoesAjusteVagasWrapper}>
                                    <TouchableOpacity
                                        style={styles.botaoAjusteVaga}
                                        activeOpacity={0.7}
                                        onPress={() => handleAjustarVagas(pontoSelecionado, -1)}
                                    >
                                        <Text style={styles.textoBotaoAjusteVaga}>-1</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.botaoAjusteVaga}
                                        activeOpacity={0.7}
                                        onPress={() => handleAjustarVagas(pontoSelecionado, 1)}
                                    >
                                        <Text style={styles.textoBotaoAjusteVaga}>+1</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.botaoTracarRotaPonto}
                        activeOpacity={0.85}
                        onPress={() => {
                            const coords: [number, number] = [pontoSelecionado.longitude, pontoSelecionado.latitude];
                            const nome = pontoSelecionado.nomePonto;
                            setPontoSelecionado(null);
                            tracarRotaAteDestino(coords, nome);
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Ionicons name="shield-checkmark-outline" size={18} color="#FFFFFF" />
                            <Text style={styles.textoBotaoTracarRotaPonto}>Traçar Rota Segura até aqui</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            )}

            {/* SELETOR E COMPARADOR DE ROTAS FLUTUANTE (PILAR 2) */}
            {opcoesRotas.length > 0 && (
                <View style={styles.containerComparacaoRotas}>
                    <View style={styles.cabecalhoComparacao}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.tituloComparacao}>Comparativo de Trajetos</Text>
                            <Text style={styles.subtituloComparacao} numberOfLines={1}>
                                {destinoNome}
                            </Text>
                        </View>
                        <TouchableOpacity style={styles.botaoFecharRotas} onPress={limparRota}>
                            <Text style={styles.textoFecharRotas}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Cards de Escolha de Trajeto */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollRotas}>
                        {opcoesRotas.map((opcao) => {
                            const isAtiva = opcao.id === rotaAtivaId;
                            const isSegura = opcao.recomendadaAyla;

                            return (
                                <TouchableOpacity
                                    key={opcao.id}
                                    style={[
                                        styles.cardOpcaoRota,
                                        isAtiva && (isSegura ? styles.cardRotaSeguraAtiva : styles.cardRotaRapidaAtiva)
                                    ]}
                                    onPress={() => setRotaAtivaId(opcao.id)}
                                >
                                    <View style={styles.topoCardRota}>
                                        <Text style={styles.iconeTipoRota}>
                                            {isSegura ? 'Mais Segura' : 'Mais Rápida'}
                                        </Text>
                                        {isSegura && (
                                            <View style={styles.badgeAyla}>
                                                <Text style={styles.textoBadgeAyla}>Rede Ayla</Text>
                                            </View>
                                        )}
                                    </View>

                                    <Text style={styles.tempoRota}>
                                        {opcao.tempoMin} <Text style={styles.distanciaRota}>({opcao.distanciaKm})</Text>
                                    </Text>

                                    <View style={[styles.rodapeCardRota, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
                                        <Ionicons
                                            name={opcao.quantidadeZonasCruzadas === 0 ? 'checkmark-circle' : 'warning'}
                                            size={14}
                                            color={opcao.quantidadeZonasCruzadas === 0 ? '#2E7D32' : '#D81B60'}
                                        />
                                        <Text style={[
                                            styles.statusRiscoRota,
                                            opcao.quantidadeZonasCruzadas === 0 ? styles.riscoZero : styles.riscoAlerta
                                        ]}>
                                            {opcao.quantidadeZonasCruzadas === 0
                                                ? '0 áreas de risco'
                                                : `Cruza ${opcao.quantidadeZonasCruzadas} área(s)`}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>

                    {/* Justificativa da Rota Selecionada */}
                    {rotaAtiva && (
                        <View style={styles.caixaJustificativa}>
                            <Text style={styles.textoJustificativa}>
                                {rotaAtiva.justificativa}
                            </Text>
                            {rotaAtiva.zonasNomes.length > 0 && (
                                <Text style={styles.textoZonasCruzadas}>
                                    Atenção nas áreas: {rotaAtiva.zonasNomes.join(', ')}
                                </Text>
                            )}
                        </View>
                    )}
                </View>
            )}

            {/* Barra Inferior com Nome da Rua em tempo real ao selecionar um ponto */}
            {modoRelatoAtivo && coordSelecionada && !modalVisivel && (
                <View style={styles.barraConfirmacaoLocal}>
                    <View style={styles.infoLocalWrapper}>
                        <Text style={styles.tituloConfirmacaoLocal}>Local da Ocorrência:</Text>
                        {buscandoEndereco ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                                <ActivityIndicator size="small" color="#E7267B" />
                                <Text style={styles.textoBuscandoEndereco}>Identificando rua e arredores...</Text>
                            </View>
                        ) : (
                            <Text style={styles.textoEnderecoBarra} numberOfLines={2}>
                                {enderecoSelecionado}
                            </Text>
                        )}
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                            <Ionicons name="bulb-outline" size={13} color="#6B7280" />
                            <Text style={[styles.dicaAjuste, { marginTop: 0 }]}>Toque em outro ponto da rua para ajustar o local</Text>
                        </View>
                    </View>

                    <View style={styles.acoesBarraConfirmacao}>
                        <TouchableOpacity
                            style={styles.botaoCancelarSelecao}
                            onPress={cancelarModoRelato}
                        >
                            <Ionicons name="close" size={18} color="#4B5563" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.botaoConfirmarLocal}
                            onPress={abrirModalFormulario}
                            disabled={buscandoEndereco}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                <Text style={styles.textoBotaoConfirmarLocal}>Confirmar Local e Continuar</Text>
                                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {/* Spinner durante o cálculo */}
            {buscandoRotas && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#E91E63" />
                    <Text style={styles.textoLoading}>Analisando rotas seguras...</Text>
                </View>
            )}

            {/* MODAL NATIVO DE REGISTRO DE OCORRÊNCIA */}
            <Modal
                visible={modalVisivel}
                animationType="slide"
                transparent={true}
                onRequestClose={fecharModal}
            >
                <View style={styles.modalFundo}>
                    <View style={styles.modalCartao}>
                        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                            <Text style={styles.modalTitulo}>Registrar Situação de Risco</Text>

                            {/* Nome do Local Confirmado em vez de latitude/longitude */}
                            <View style={styles.caixaEnderecoConfirmado}>
                                <Ionicons name="location" size={20} color="#E7267B" />
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.labelEnderecoConfirmado}>Local do Incidente:</Text>
                                    <Text style={styles.textoEnderecoConfirmado} numberOfLines={2}>
                                        {enderecoSelecionado || "Local marcado no mapa"}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.botaoAlterarLocal}
                                    onPress={() => setModalVisivel(false)}
                                >
                                    <Text style={styles.textoBotaoAlterarLocal}>Ajustar</Text>
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.modalSubtitulo}>Tipo de ocorrência *:</Text>
                            <View style={styles.listaTipos}>
                                {tiposOcorrencia.map((tipo) => {
                                    const selecionado = tipoSelecionado?.id === tipo.id;
                                    return (
                                        <TouchableOpacity
                                            key={tipo.id}
                                            style={[
                                                styles.botaoTipo,
                                                selecionado && styles.botaoTipoSelecionado,
                                            ]}
                                            onPress={() => setTipoSelecionado(tipo)}
                                        >
                                            <Text
                                                style={[
                                                    styles.textoBotaoTipo,
                                                    selecionado && styles.textoBotaoTipoSelecionado,
                                                ]}
                                            >
                                                {tipo.nome}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            {/* Data e Horário da Ocorrência (R19) */}
                            <Text style={styles.modalSubtitulo}>Data e horário da ocorrência *:</Text>
                            <View style={styles.linhaDataHora}>
                                <TextInput
                                    style={styles.inputDataHora}
                                    placeholder="DD/MM/AAAA"
                                    placeholderTextColor="#999"
                                    keyboardType="numeric"
                                    maxLength={10}
                                    value={dataOcorrenciaTexto}
                                    onChangeText={(t) => setDataOcorrenciaTexto(formatarDataMask(t))}
                                />
                                <TextInput
                                    style={styles.inputDataHora}
                                    placeholder="HH:MM"
                                    placeholderTextColor="#999"
                                    keyboardType="numeric"
                                    maxLength={5}
                                    value={horaOcorrenciaTexto}
                                    onChangeText={(t) => setHoraOcorrenciaTexto(formatarHoraMask(t))}
                                />
                            </View>

                            {/* Descrição obrigatória com mínimo de caracteres (R22) */}
                            <Text style={styles.modalSubtitulo}>Descrição do ocorrido * (mín. 10 caracteres):</Text>
                            <TextInput
                                style={styles.inputDescricao}
                                placeholder="Descreva o que aconteceu ou detalhes do local..."
                                placeholderTextColor="#999"
                                value={descricao}
                                onChangeText={setDescricao}
                                multiline
                                maxLength={500}
                            />
                            <Text
                                style={[
                                    styles.contadorDescricao,
                                    descricao.trim().length >= 10 && styles.contadorDescricaoOk,
                                ]}
                            >
                                {descricao.trim().length >= 10
                                    ? `✓ ${descricao.trim().length}/500 caracteres`
                                    : `${descricao.trim().length}/10 caracteres mínimos`}
                            </Text>

                            <View style={styles.modalBotoes}>
                                <TouchableOpacity
                                    style={styles.botaoCancelar}
                                    onPress={fecharModal}
                                    disabled={enviando}
                                >
                                    <Text style={styles.textoBotaoCancelar}>Cancelar</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.botaoSalvar,
                                        (enviando || !tipoSelecionado || descricao.trim().length < 10) &&
                                        styles.botaoDesabilitado,
                                    ]}
                                    onPress={registrarOcorrencia}
                                    disabled={enviando}
                                >
                                    {enviando ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text style={styles.textoBotaoSalvar}>Registrar</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}