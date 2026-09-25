package com.ayla.rede_ayla_api.service;

import com.ayla.rede_ayla_api.dto.RelatoDTO;
import com.ayla.rede_ayla_api.model.Relato;
import com.ayla.rede_ayla_api.model.TipoOcorrencia;
import com.ayla.rede_ayla_api.model.Usuario;
import com.ayla.rede_ayla_api.repository.RelatoRepository;
import com.ayla.rede_ayla_api.repository.TipoOcorrenciaRepository;
import com.ayla.rede_ayla_api.repository.UsuarioRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RelatoService {

    @Autowired
    private RelatoRepository relatoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TipoOcorrenciaRepository tipoOcorrenciaRepository;

    // SRID 4326 é o padrão mundial de coordenadas GPS WGS84
    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    public Relato salvar(RelatoDTO dto) {
        Relato relato = new Relato();
        relato.setDataCriacao(LocalDateTime.now());
        relato.setDataAtualizacao(LocalDateTime.now());
        relato.setStatus("PENDENTE");

        // Cria o Ponto PostGIS: Longitude (X), Latitude (Y)
        Point ponto = geometryFactory.createPoint(new Coordinate(dto.getLongitude(), dto.getLatitude()));
        relato.setLocalizacao(ponto);

        Usuario usuario = usuarioRepository.findById(dto.getUsuarioId())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        TipoOcorrencia tipo = tipoOcorrenciaRepository.findById(dto.getTipoOcorrenciaId())
                .orElseThrow(() -> new RuntimeException("Tipo de ocorrência não encontrado"));

        relato.setUsuario(usuario);
        relato.setTipoOcorrencia(tipo);

        return relatoRepository.save(relato);
    }

    public List<Relato> listarTodos() {
        return relatoRepository.findAll();
    }
}