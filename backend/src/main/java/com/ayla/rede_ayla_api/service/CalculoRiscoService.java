package com.ayla.rede_ayla_api.service;

import com.ayla.rede_ayla_api.model.Relato;
import com.ayla.rede_ayla_api.model.ZonaRisco;
import com.ayla.rede_ayla_api.repository.RelatoRepository;
import com.ayla.rede_ayla_api.repository.ZonaRiscoRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class CalculoRiscoService {

    // Parâmetros de agrupamento espacial dinâmico para criação automática de zonas
    private static final long RAIO_ZONA_AUTOMATICA_METROS = 400L;
    private static final int MINIMO_RELATOS_NOVA_ZONA = 2;
    private static final long GRAVIDADE_CRITICA_MINIMA = 5L;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    @Autowired
    private ZonaRiscoRepository zonaRiscoRepository;

    @Autowired
    private RelatoRepository relatoRepository;

    /**
     * Recalcula o nível de alerta de todas as zonas de risco cadastradas
     * com base nos relatos colaborativos e retorna as zonas atualizadas.
     */
    public List<ZonaRisco> recalcularTodasZonas() {
        List<ZonaRisco> zonas = zonaRiscoRepository.findAll();

        for (ZonaRisco zona : zonas) {
            if (zona.getCentro() != null) {
                // 1. Busca os relatos dentro do raio da zona via PostGIS (em metros)
                List<Relato> relatosNaZona = relatoRepository.buscarPorProximidade(
                        zona.getCentro(),
                        zona.getRaioAbrangencia()
                );

                // 2. Calcula o novo nível ponderado
                long novoNivel = calcularNivelPonderado(relatosNaZona);
                zona.setNivelAlerta(novoNivel);

                zonaRiscoRepository.save(zona);
            }
        }

        return zonas;
    }

    /**
     * Agrupamento Espacial Dinâmico:
     * Quando um relato ocorre fora das zonas existentes, verifica se há concentração
     * mínima de relatos ativos (2+ em 400m) ou 1 relato de gravidade crítica aprovado
     * pela moderação. Se atingir o critério, cria automaticamente uma nova ZonaRisco
     * centrada no centroide geográfico dos relatos da região.
     */
    public ZonaRisco avaliarGeracaoAutomaticaZona(Relato relato) {
        if (relato == null || relato.getLocalizacao() == null) {
            return null;
        }
        if ("REJEITADO".equalsIgnoreCase(relato.getStatus())) {
            return null;
        }

        // Se o ponto já pertence a uma zona existente, não cria zona duplicada
        List<ZonaRisco> zonasExistentes = zonaRiscoRepository.buscarZonasQueContemPonto(relato.getLocalizacao());
        if (!zonasExistentes.isEmpty()) {
            return null;
        }

        // Busca relatos ativos dentro do raio padrão de agrupamento (400m)
        List<Relato> relatosProximos = relatoRepository.buscarPorProximidade(
                relato.getLocalizacao(),
                RAIO_ZONA_AUTOMATICA_METROS
        );

        boolean criticoAprovado = "APROVADO".equalsIgnoreCase(relato.getStatus())
                && relato.getTipoOcorrencia() != null
                && relato.getTipoOcorrencia().getNivelGravidade() >= GRAVIDADE_CRITICA_MINIMA;

        if (relatosProximos.size() < MINIMO_RELATOS_NOVA_ZONA && !criticoAprovado) {
            return null;
        }

        // Calcula o centroide geográfico dos relatos agrupados
        double somaLng = 0.0;
        double somaLat = 0.0;
        int contagem = 0;
        for (Relato r : relatosProximos) {
            if (r.getLocalizacao() != null) {
                somaLng += r.getLocalizacao().getX();
                somaLat += r.getLocalizacao().getY();
                contagem++;
            }
        }

        Point centro = (contagem > 0)
                ? geometryFactory.createPoint(new Coordinate(somaLng / contagem, somaLat / contagem))
                : relato.getLocalizacao();

        ZonaRisco novaZona = new ZonaRisco();
        novaZona.setNomeZona(extrairNomeZonaDoRelato(relato));
        novaZona.setRaioAbrangencia(RAIO_ZONA_AUTOMATICA_METROS);
        novaZona.setCentro(centro);
        novaZona.setNivelAlerta(calcularNivelPonderado(relatosProximos));

        return zonaRiscoRepository.save(novaZona);
    }

    private String extrairNomeZonaDoRelato(Relato relato) {
        if (relato.getDescricao() != null) {
            Matcher matcher = Pattern.compile("^\\[([^\\]]+)\\]").matcher(relato.getDescricao().trim());
            if (matcher.find()) {
                String endereco = matcher.group(1).trim();
                if (!endereco.isEmpty()) {
                    if (endereco.length() > 60) {
                        endereco = endereco.substring(0, 60).trim();
                    }
                    return "Área de Atenção - " + endereco;
                }
            }
        }
        return "Área de Atenção (Detecção Automática)";
    }

    /**
     * Algoritmo de Classificação Contextual de Risco:
     * Pontuação = Σ (Gravidade * Peso Temporal * Peso Horário)
     */
    public long calcularNivelPonderado(List<Relato> relatos) {
        if (relatos == null || relatos.isEmpty()) {
            return 1; // Risco Baixo padrão caso não haja ocorrências
        }

        LocalDateTime agora = LocalDateTime.now();
        double scoreTotal = 0.0;

        for (Relato relato : relatos) {
            if ("REJEITADO".equalsIgnoreCase(relato.getStatus())) {
                continue; // Relatos rejeitados pela moderação não entram no cálculo de risco
            }

            // Fator 1: Gravidade do Tipo de Ocorrência (1 a 5)
            long gravidade = 2; // Padrão
            if (relato.getTipoOcorrencia() != null && relato.getTipoOcorrencia().getNivelGravidade() > 0) {
                gravidade = relato.getTipoOcorrencia().getNivelGravidade();
            }

            // Fator 2: Decaimento Temporal (Atualidade do Relato)
            LocalDateTime dataFato = relato.getDataOcorrencia() != null
                    ? relato.getDataOcorrencia()
                    : (relato.getDataCriacao() != null ? relato.getDataCriacao() : agora);

            long diasAtras = ChronoUnit.DAYS.between(dataFato, agora);
            if (diasAtras < 0) diasAtras = 0;

            double pesoTemporal;
            if (diasAtras <= 7) {
                pesoTemporal = 1.0; // Últimos 7 dias: peso total (100%)
            } else if (diasAtras <= 30) {
                pesoTemporal = 0.6; // Entre 8 e 30 dias: peso médio (60%)
            } else {
                pesoTemporal = 0.2; // Mais de 30 dias: peso residual (20%)
            }

            // Fator 3: Contexto Horário (Período Noturno)
            int horaDoFato = dataFato.getHour();
            boolean isNoturno = (horaDoFato >= 18 || horaDoFato < 5);
            double pesoHorario = isNoturno ? 1.2 : 1.0; // +20% se noturno

            // Pontuação individual do relato
            double scoreRelato = gravidade * pesoTemporal * pesoHorario;
            scoreTotal += scoreRelato;
        }

        // Conversão do Score Total no Nível de Alerta (1 a 5)
        if (scoreTotal <= 3.0) {
            return 1; // Nível 1 (Verde - Risco Baixo)
        } else if (scoreTotal <= 8.0) {
            return 2; // Nível 2 (Amarelo - Risco Moderado)
        } else if (scoreTotal <= 18.0) {
            return 3; // Nível 3 (Laranja - Risco Médio / Atenção)
        } else if (scoreTotal <= 30.0) {
            return 4; // Nível 4 (Vermelho - Risco Alto)
        } else {
            return 5; // Nível 5 (Vermelho Escuro - Risco Crítico)
        }
    }
}
