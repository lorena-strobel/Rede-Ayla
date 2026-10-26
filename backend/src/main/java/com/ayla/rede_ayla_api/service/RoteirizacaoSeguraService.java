package com.ayla.rede_ayla_api.service;

import com.ayla.rede_ayla_api.dto.AvaliacaoRotaDTO;
import com.ayla.rede_ayla_api.dto.RequisicaoAvaliacaoRotasDTO;
import com.ayla.rede_ayla_api.dto.RotaCandidataDTO;
import com.ayla.rede_ayla_api.model.ZonaRisco;
import com.ayla.rede_ayla_api.repository.ZonaRiscoRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.LineString;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class RoteirizacaoSeguraService {

    @Autowired
    private ZonaRiscoRepository zonaRiscoRepository;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    public List<AvaliacaoRotaDTO> avaliarRotas(RequisicaoAvaliacaoRotasDTO requisicao) {
        List<AvaliacaoRotaDTO> avaliacoes = new ArrayList<>();

        if (requisicao == null || requisicao.getRotas() == null || requisicao.getRotas().isEmpty()) {
            return avaliacoes;
        }

        for (RotaCandidataDTO rota : requisicao.getRotas()) {
            AvaliacaoRotaDTO avaliacao = avaliarRotaIndividual(rota);
            avaliacoes.add(avaliacao);
        }

        // Determina a rota recomendada (menor score de risco)
        // Em caso de empate no menor risco, prioriza a de menor duração
        AvaliacaoRotaDTO melhorRota = avaliacoes.stream()
                .min(Comparator.comparingDouble(AvaliacaoRotaDTO::getScoreRiscoTotal)
                        .thenComparing(AvaliacaoRotaDTO::getDuracaoSegundos, Comparator.nullsLast(Double::compareTo)))
                .orElse(null);

        if (melhorRota != null) {
            melhorRota.setRecomendadaAyla(true);
            if (melhorRota.getScoreRiscoTotal() == 0) {
                melhorRota.setJustificativa("Recomendada: rota 100% segura, desvia de todas as zonas de risco cadastradas.");
            } else {
                melhorRota.setJustificativa("Recomendada: melhor opção entre os trajetos possíveis, com menor índice de risco.");
            }
        }

        return avaliacoes;
    }

    private AvaliacaoRotaDTO avaliarRotaIndividual(RotaCandidataDTO rota) {
        AvaliacaoRotaDTO dto = new AvaliacaoRotaDTO();
        dto.setRotaId(rota.getId());
        dto.setDistanciaMetros(rota.getDistanciaMetros());
        dto.setDuracaoSegundos(rota.getDuracaoSegundos());

        List<List<Double>> coords = rota.getCoordenadas();
        if (coords == null || coords.size() < 2) {
            dto.setQuantidadeZonasCruzadas(0);
            dto.setScoreRiscoTotal(0.0);
            dto.setZonasCruzadasNomes(new ArrayList<>());
            dto.setJustificativa("Trajeto com coordenadas insuficientes.");
            return dto;
        }

        // Converte as coordenadas [lng, lat] em LineString JTS
        Coordinate[] coordenadasJts = coords.stream()
                .map(p -> new Coordinate(p.get(0), p.get(1)))
                .toArray(Coordinate[]::new);

        LineString linhaRota = geometryFactory.createLineString(coordenadasJts);
        String linhaWkt = linhaRota.toText();

        // Consulta espacial no PostGIS para buscar as zonas interceptadas pela rota
        List<ZonaRisco> zonasInterceptadas = zonaRiscoRepository.buscarZonasInterceptadasPelaLinha(linhaWkt);

        double scoreRisco = 0.0;
        List<String> nomesZonas = new ArrayList<>();

        for (ZonaRisco zona : zonasInterceptadas) {
            long nivel = zona.getNivelAlerta();
            // Zonas com alerta mais grave pesam mais no score de perigo da rota
            double peso = (nivel >= 4) ? 10.0 : (nivel == 3 ? 5.0 : 2.0);
            scoreRisco += (nivel * peso);
            nomesZonas.add(zona.getNomeZona() + " (Nível " + nivel + ")");
        }

        dto.setQuantidadeZonasCruzadas(zonasInterceptadas.size());
        dto.setScoreRiscoTotal(scoreRisco);
        dto.setZonasCruzadasNomes(nomesZonas);

        if (zonasInterceptadas.isEmpty()) {
            dto.setJustificativa("Trajeto limpo: não cruza nenhuma área de risco mapeada.");
        } else {
            dto.setJustificativa("Atenção: cruza " + zonasInterceptadas.size() + " área(s) de alerta ao longo do trajeto.");
        }

        return dto;
    }
}
