package com.ayla.rede_ayla_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.ayla.rede_ayla_api.model.Relato;

@Repository
public interface RelatoRepository extends JpaRepository<Relato, Long> {
}
