package com.ayla.rede_ayla_api.controller;

import com.ayla.rede_ayla_api.dto.RelatoDTO;
import com.ayla.rede_ayla_api.dto.RelatoResponseDTO;
import com.ayla.rede_ayla_api.service.RelatoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/relatos")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class RelatoController {

    @Autowired
    private RelatoService relatoService;

    @GetMapping
    public ResponseEntity<List<RelatoResponseDTO>> listarTodos() {
        // Agora o controller espera uma Lista de RelatoResponseDTO
        return ResponseEntity.ok(relatoService.listarTodos());
    }

    @PostMapping
    public ResponseEntity<RelatoResponseDTO> criar(@RequestBody RelatoDTO dto) {
        // Agora recebemos um RelatoResponseDTO do serviço e devolvemos na resposta
        RelatoResponseDTO novoRelato = relatoService.salvar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoRelato);
    }
}