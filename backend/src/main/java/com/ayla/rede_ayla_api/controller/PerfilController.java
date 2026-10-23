package com.ayla.rede_ayla_api.controller;

import com.ayla.rede_ayla_api.model.Perfil;
import com.ayla.rede_ayla_api.repository.PerfilRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/perfis")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class PerfilController {

    @Autowired
    private PerfilRepository perfilRepository;

    @GetMapping
    public ResponseEntity<List<Perfil>> listar() {
        return ResponseEntity.ok(perfilRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Perfil> criar(@RequestBody Perfil perfil) {
        Perfil novoPerfil = perfilRepository.save(perfil);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoPerfil);
    }
}