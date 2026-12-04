package com.ayla.rede_ayla_api.repository;

import com.ayla.rede_ayla_api.model.Perfil;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PerfilRepository extends JpaRepository<Perfil, Long> {

    @Query(value = "SELECT * FROM perfis WHERE nome = :nome", nativeQuery = true)
    Optional<Perfil> buscarPorNome(@Param("nome") String nome);
}
