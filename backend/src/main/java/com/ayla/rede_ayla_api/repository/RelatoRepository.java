package com.ayla.rede_ayla_api.repository;

import com.ayla.rede_ayla_api.model.Relato;
import org.locationtech.jts.geom.Point;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RelatoRepository extends JpaRepository<Relato, Long> {

    @Query(value = "SELECT * FROM relatos r WHERE ST_DWithin(cast(r.localizacao as geography), cast(:centro as geography), :raioMetros) = true", nativeQuery = true)
    List<Relato> buscarPorProximidade(@Param("centro") Point centro, @Param("raioMetros") double raioMetros);
}
