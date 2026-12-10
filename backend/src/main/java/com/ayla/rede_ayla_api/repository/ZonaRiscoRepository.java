package com.ayla.rede_ayla_api.repository;

import com.ayla.rede_ayla_api.model.ZonaRisco;
import org.locationtech.jts.geom.Point;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ZonaRiscoRepository extends JpaRepository<ZonaRisco, Long> {

    /**
     * Busca todas as zonas de risco cujo raio de abrangência intersecta
     * ou está a uma distância de risco da linha da rota .
     */
    @Query(value = "SELECT * FROM zona_risco z WHERE ST_DWithin(cast(z.centro as geography), cast(ST_GeomFromText(:linhaWkt, 4326) as geography), z.raio_abrangencia) = true", nativeQuery = true)
    List<ZonaRisco> buscarZonasInterceptadasPelaLinha(@Param("linhaWkt") String linhaWkt);

    /**
     * Verifica se um ponto geográfico (ex: novo relato) já está coberto
     * pelo raio de abrangência de alguma zona de risco existente.
     */
    @Query(value = "SELECT * FROM zona_risco z WHERE ST_DWithin(cast(z.centro as geography), cast(:ponto as geography), z.raio_abrangencia) = true", nativeQuery = true)
    List<ZonaRisco> buscarZonasQueContemPonto(@Param("ponto") Point ponto);
}