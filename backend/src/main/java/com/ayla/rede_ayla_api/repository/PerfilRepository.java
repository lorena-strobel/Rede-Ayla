package com.ayla.rede_ayla_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.ayla.rede_ayla_api.model.Perfil;
import org.springframework.stereotype.Repository;

@Repository
public interface PerfilRepository extends JpaRepository<Perfil, Long> {
}
