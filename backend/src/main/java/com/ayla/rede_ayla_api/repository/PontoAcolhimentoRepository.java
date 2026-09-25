package com.ayla.rede_ayla_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.ayla.rede_ayla_api.model.PontoAcolhimento;

@Repository
public interface PontoAcolhimentoRepository extends JpaRepository<PontoAcolhimento, Long> {
}
