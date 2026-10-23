package com.ayla.rede_ayla_api.controller;

import com.ayla.rede_ayla_api.model.TipoOcorrencia;
import com.ayla.rede_ayla_api.repository.TipoOcorrenciaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tipos-ocorrencia")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class TipoOcorrenciaController {

    @Autowired
    private TipoOcorrenciaRepository tipoOcorrenciaRepository;

    @GetMapping
    public ResponseEntity<List<TipoOcorrencia>> listar() {
        return ResponseEntity.ok(tipoOcorrenciaRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<TipoOcorrencia> criar(@RequestBody TipoOcorrencia tipoOcorrencia) {
        TipoOcorrencia novoTipo = tipoOcorrenciaRepository.save(tipoOcorrencia);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoTipo);
    }
}