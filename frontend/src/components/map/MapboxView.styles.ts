import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    // ==========================================
    // 1. ESTRUTURA GERAL E MAPA
    // ==========================================
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    headerFlutuante: {
        position: 'absolute',
        top: 50,
        left: 12,
        right: 12,
        zIndex: 10,
    },

    // ==========================================
    // 2. PAINEL DA LEGENDA DO MAPA
    // ==========================================
    botaoLegenda: {
        position: 'absolute',
        top: 120,
        right: 14,
        backgroundColor: '#ffffff',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        zIndex: 10,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    textoBotaoLegenda: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#2d3748',
    },
    cardLegenda: {
        position: 'absolute',
        top: 165,
        right: 14,
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 16,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 8,
        zIndex: 20,
        width: 280, // Largura adequada para os textos não quebrarem feio
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    cabecalhoLegenda: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#edf2f7',
        paddingBottom: 6,
    },
    tituloLegenda: {
        fontWeight: 'bold',
        fontSize: 14,
        color: '#1a202c',
    },
    botaoFecharLegendaCard: {
        padding: 4,
    },
    textoFecharLegendaCard: {
        fontSize: 13,
        color: '#a0aec0',
        fontWeight: 'bold',
    },
    itemLegenda: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 7,
    },
    circuloLegenda: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },
    iconeLegenda: {
        fontSize: 13,
        marginRight: 6,
        width: 18,
        textAlign: 'center',
    },
    textoLegenda: {
        fontSize: 12,
        color: '#2d3748',
        flex: 1,
        fontWeight: '500',
    },

    // ==========================================
    // 3. PINOS CLÁSSICOS DE MAPA (ESTILO TEARDROP / DROP PIN)
    // ==========================================
    pinoMapaWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    pinoEtiqueta: {
        backgroundColor: '#1976D2',
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 10,
        marginBottom: 3,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
    },
    pinoEtiquetaDestino: {
        backgroundColor: '#E53935',
    },
    pinoEtiquetaTexto: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    pinoCabeca: {
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2.5,
        borderColor: '#FFFFFF',
        elevation: 7,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.35,
        shadowRadius: 3,
    },
    pinoAzul: {
        backgroundColor: '#1976D2',
    },
    pinoVermelho: {
        backgroundColor: '#E53935',
    },
    pinoCirculoInterno: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pinoPontoCentroAzul: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
        backgroundColor: '#1976D2',
    },
    pinoPontoCentroVermelho: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
        backgroundColor: '#E53935',
    },
    pinoPonta: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderTopWidth: 8,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        marginTop: -2,
    },
    pinoPontaAzul: {
        borderTopColor: '#1976D2',
    },
    pinoPontaVermelha: {
        borderTopColor: '#E53935',
    },
    pinoSombra: {
        width: 14,
        height: 4,
        borderRadius: 7,
        backgroundColor: 'rgba(0, 0, 0, 0.28)',
        marginTop: 2,
    },

    marcadorZona: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'white',
        elevation: 6,
    },
    textoMarcador: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },

    marcadorRelato: {
        backgroundColor: '#fff',
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#E91E63',
        elevation: 4,
    },
    textoMarcadorRelato: {
        fontSize: 14,
    },

    marcadorTemp: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textoMarcadorTemp: {
        fontSize: 24,
    },

    // ==========================================
    // 4. BALÕES DE INFORMAÇÃO (CALLOUTS)
    // ==========================================
    balaoInfo: {
        backgroundColor: 'white',
        padding: 12,
        borderRadius: 10,
        minWidth: 170,
        elevation: 6,
        borderWidth: 1,
        borderColor: '#eee',
    },
    tituloBalao: {
        fontWeight: 'bold',
        fontSize: 14,
        color: '#222',
        marginBottom: 4,
    },
    textoBalao: {
        fontSize: 13,
        color: '#444',
        fontWeight: '600',
    },
    textoBalaoDescricao: {
        fontSize: 12,
        color: '#666',
        fontStyle: 'italic',
        marginTop: 4,
    },
    textoBalaoSub: {
        fontSize: 11,
        color: '#888',
        marginTop: 4,
    },

    // ==========================================
    // 5. PAINEL COMPARATIVO DE ROTAS (PILAR 2)
    // ==========================================
    containerComparacaoRotas: {
        position: 'absolute',
        bottom: 20,
        left: 10,
        right: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.98)',
        borderRadius: 20,
        padding: 16,
        elevation: 10,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    cabecalhoComparacao: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    tituloComparacao: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    subtituloComparacao: {
        fontSize: 12,
        color: '#666',
        marginTop: 1,
    },
    botaoFecharRotas: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#f1f3f5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    textoFecharRotas: {
        fontSize: 14,
        color: '#666',
        fontWeight: 'bold',
    },
    scrollRotas: {
        gap: 10,
        paddingVertical: 4,
    },
    cardOpcaoRota: {
        backgroundColor: '#f8f9fa',
        borderRadius: 14,
        padding: 12,
        minWidth: 170,
        borderWidth: 2,
        borderColor: '#dee2e6',
    },
    cardRotaSeguraAtiva: {
        borderColor: '#2E7D32',
        backgroundColor: '#E8F5E9',
    },
    cardRotaRapidaAtiva: {
        borderColor: '#8E24AA',
        backgroundColor: '#F3E5F5',
    },
    topoCardRota: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    iconeTipoRota: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#333',
    },
    badgeAyla: {
        backgroundColor: '#2E7D32',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    textoBadgeAyla: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    tempoRota: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    distanciaRota: {
        fontSize: 13,
        fontWeight: 'normal',
        color: '#666',
    },
    rodapeCardRota: {
        marginTop: 4,
    },
    statusRiscoRota: {
        fontSize: 12,
        fontWeight: '600',
    },
    riscoZero: {
        color: '#2E7D32',
    },
    riscoAlerta: {
        color: '#D81B60',
    },
    caixaJustificativa: {
        backgroundColor: '#f1f3f5',
        padding: 10,
        borderRadius: 10,
        marginTop: 10,
    },
    textoJustificativa: {
        fontSize: 12,
        color: '#333',
        fontWeight: '500',
    },
    textoZonasCruzadas: {
        fontSize: 11,
        color: '#C2185B',
        marginTop: 4,
        fontWeight: 'bold',
    },
    loadingOverlay: {
        position: 'absolute',
        bottom: 40,
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.85)',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 24,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        zIndex: 20,
    },
    textoLoading: {
        color: 'white',
        fontSize: 13,
        fontWeight: '600',
    },

    // ==========================================
    // 6. MODAL DE REGISTRO DE OCORRÊNCIA
    // ==========================================
    modalFundo: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalCartao: {
        backgroundColor: 'white',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 22,
        elevation: 12,
    },
    modalTitulo: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
        color: '#1a1a1a',
    },
    caixaCoordenadas: {
        backgroundColor: '#f8f9fa',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignSelf: 'center',
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    textoCoordenadas: {
        fontSize: 12,
        color: '#666',
        fontWeight: '500',
    },
    modalSubtitulo: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: '#333',
    },
    listaTipos: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    botaoTipo: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: '#f1f3f5',
        borderWidth: 1,
        borderColor: '#dee2e6',
    },
    botaoTipoSelecionado: {
        backgroundColor: '#E91E63',
        borderColor: '#C2185B',
    },
    textoBotaoTipo: {
        color: '#495057',
        fontSize: 13,
        fontWeight: '500',
    },
    textoBotaoTipoSelecionado: {
        color: 'white',
        fontWeight: 'bold',
    },
    inputDescricao: {
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        padding: 14,
        minHeight: 85,
        textAlignVertical: 'top',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#e9ecef',
        fontSize: 14,
        color: '#212529',
    },
    modalBotoes: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    botaoCancelar: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#e9ecef',
        alignItems: 'center',
    },
    textoBotaoCancelar: {
        fontWeight: 'bold',
        color: '#495057',
        fontSize: 15,
    },
    botaoSalvar: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#E7267B',
        alignItems: 'center',
        justifyContent: 'center',
    },
    botaoDesabilitado: {
        opacity: 0.6,
    },
    textoBotaoSalvar: {
        fontWeight: 'bold',
        color: 'white',
        fontSize: 15,
    },

    // ==========================================
    // 5. FLUXO DE RELATO E GEOCODING REVERSO
    // ==========================================
    caixaEnderecoConfirmado: {
        backgroundColor: '#FDF2F8',
        borderColor: '#FCE7F3',
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
    },
    iconeEndereco: {
        fontSize: 22,
    },
    labelEnderecoConfirmado: {
        fontSize: 11,
        fontWeight: '600',
        color: '#BE185D',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    textoEnderecoConfirmado: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1F2937',
        marginTop: 2,
    },
    textoBuscandoEndereco: {
        fontSize: 12,
        color: '#E7267B',
        fontStyle: 'italic',
    },
    botaoAlterarLocal: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#FBCFE8',
    },
    textoBotaoAlterarLocal: {
        fontSize: 11,
        fontWeight: '700',
        color: '#BE185D',
    },

    // Botão Flutuante Principal de Relatar Ocorrência
    botaoFlutuanteRelatar: {
        position: 'absolute',
        bottom: 24,
        right: 14,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E7267B',
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: 26,
        elevation: 8,
        shadowColor: '#E7267B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        gap: 8,
        zIndex: 25,
    },
    iconeBotaoRelatar: {
        fontSize: 18,
    },
    textoBotaoRelatar: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },

    // Banner Superior do Modo de Posicionamento
    bannerModoRelato: {
        position: 'absolute',
        top: 115,
        left: 12,
        right: 12,
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        borderWidth: 1,
        borderColor: '#FCE7F3',
        zIndex: 30,
        gap: 8,
    },
    textoBannerModoRelato: {
        flex: 1,
        fontSize: 12,
        fontWeight: '600',
        color: '#831843',
    },
    botaoFecharBanner: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
    },
    textoFecharBanner: {
        fontSize: 11,
        fontWeight: '700',
        color: '#4B5563',
    },

    // Barra Inferior de Confirmação do Local Selecionado
    barraConfirmacaoLocal: {
        position: 'absolute',
        bottom: 20,
        left: 12,
        right: 12,
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 16,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        borderWidth: 1,
        borderColor: '#FCE7F3',
        zIndex: 35,
    },
    infoLocalWrapper: {
        marginBottom: 12,
    },
    tituloConfirmacaoLocal: {
        fontSize: 11,
        fontWeight: '700',
        color: '#BE185D',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    textoEnderecoBarra: {
        fontSize: 14,
        fontWeight: '700',
        color: '#111827',
        lineHeight: 19,
    },
    dicaAjuste: {
        fontSize: 11,
        color: '#6B7280',
        marginTop: 4,
    },
    acoesBarraConfirmacao: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    botaoCancelarSelecao: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    textoBotaoCancelarSelecao: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#4B5563',
    },
    botaoConfirmarLocal: {
        flex: 1,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#E7267B',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#E7267B',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 4,
    },
    textoBotaoConfirmarLocal: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
});
