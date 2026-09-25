package com.ayla.rede_ayla_api.service;

import com.ayla.rede_ayla_api.dto.ZonaRiscoDTO;
import com.ayla.rede_ayla_api.model.ZonaRisco;
import com.ayla.rede_ayla_api.repository.ZonaRiscoRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ZonaRiscoService {

    @Autowired
    private ZonaRiscoRepository zonaRiscoRepository;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    public List<ZonaRisco> listarTodas() {
        return zonaRiscoRepository.findAll();
    }

    public ZonaRisco salvar(ZonaRiscoDTO dto) {
        ZonaRisco zonaRisco = new ZonaRisco();
        zonaRisco.setNomeZona(dto.getNomeZona());
        zonaRisco.setNivelAlerta(dto.getNivelAlerta());
        zonaRisco.setRaioAbrangencia(dto.getRaioAbrangencia());

        // Cria o Ponto Central da Zona de Risco no PostGIS
        Point pontoCentro = geometryFactory.createPoint(new Coordinate(dto.getLongitude(), dto.getLatitude()));
        zonaRisco.setCentro(pontoCentro);

        return zonaRiscoRepository.save(zonaRisco);
    }
}