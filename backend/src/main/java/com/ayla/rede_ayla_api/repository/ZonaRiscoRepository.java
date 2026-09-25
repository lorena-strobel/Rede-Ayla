package com.ayla.rede_ayla_api.repository;

import com.ayla.rede_ayla_api.model.ZonaRisco;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ZonaRiscoRepository extends JpaRepository<ZonaRisco, Long> {
}