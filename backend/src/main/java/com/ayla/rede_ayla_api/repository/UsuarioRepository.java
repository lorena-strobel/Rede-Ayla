package com.ayla.rede_ayla_api.repository;

import com.ayla.rede_ayla_api.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    @Query(value = "SELECT * FROM usuarios WHERE email = :email", nativeQuery = true)
    Optional<Usuario> buscarPorEmail(@Param("email") String email);

    @Query(value = "SELECT * FROM usuarios WHERE login = :login", nativeQuery = true)
    Optional<Usuario> buscarPorLogin(@Param("login") String login);

    @Query(value = "SELECT * FROM usuarios WHERE cpf = :cpf", nativeQuery = true)
    Optional<Usuario> buscarPorCpf(@Param("cpf") String cpf);
}
