package com.ayla.rede_ayla_api.service;

import com.ayla.rede_ayla_api.dto.PontoAcolhimentoDTO;
import com.ayla.rede_ayla_api.dto.PontoAcolhimentoResponseDTO;
import com.ayla.rede_ayla_api.model.PontoAcolhimento;
import com.ayla.rede_ayla_api.repository.PontoAcolhimentoRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PontoAcolhimentoService {

    @Autowired
    private PontoAcolhimentoRepository pontoAcolhimentoRepository;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    public List<PontoAcolhimentoResponseDTO> listarTodos() {
        return pontoAcolhimentoRepository.findAll()
                .stream()
                .map(PontoAcolhimentoResponseDTO::new)
                .collect(Collectors.toList());
    }

    public PontoAcolhimentoResponseDTO buscarPorId(Long id) {
        PontoAcolhimento ponto = pontoAcolhimentoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ponto de acolhimento não encontrado"));
        return new PontoAcolhimentoResponseDTO(ponto);
    }

    public PontoAcolhimentoResponseDTO salvar(PontoAcolhimentoDTO dto) {
        PontoAcolhimento ponto = new PontoAcolhimento();
        ponto.setNomePonto(dto.getNomePonto());
        ponto.setEndereco(dto.getEndereco());
        ponto.setTelefone(dto.getTelefone());
        ponto.setCapacidadePessoas(dto.getCapacidadePessoas());
        ponto.setVagas(dto.getVagas());

        if (dto.getLongitude() != null && dto.getLatitude() != null) {
            Point localizacao = geometryFactory.createPoint(new Coordinate(dto.getLongitude(), dto.getLatitude()));
            ponto.setLocalizacao(localizacao);
        }

        PontoAcolhimento salvo = pontoAcolhimentoRepository.save(ponto);
        return new PontoAcolhimentoResponseDTO(salvo);
    }

    public PontoAcolhimentoResponseDTO atualizar(Long id, PontoAcolhimentoDTO dto) {
        PontoAcolhimento ponto = pontoAcolhimentoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ponto de acolhimento não encontrado"));

        ponto.setNomePonto(dto.getNomePonto());
        ponto.setEndereco(dto.getEndereco());
        ponto.setTelefone(dto.getTelefone());
        ponto.setCapacidadePessoas(dto.getCapacidadePessoas());
        ponto.setVagas(dto.getVagas());

        if (dto.getLongitude() != null && dto.getLatitude() != null) {
            Point localizacao = geometryFactory.createPoint(new Coordinate(dto.getLongitude(), dto.getLatitude()));
            ponto.setLocalizacao(localizacao);
        }

        PontoAcolhimento atualizado = pontoAcolhimentoRepository.save(ponto);
        return new PontoAcolhimentoResponseDTO(atualizado);
    }

    public void deletar(Long id) {
        pontoAcolhimentoRepository.deleteById(id);
    }
}
