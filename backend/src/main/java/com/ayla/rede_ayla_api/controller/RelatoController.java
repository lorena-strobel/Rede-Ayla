package com.ayla.rede_ayla_api.controller;

import com.ayla.rede_ayla_api.dto.AtualizarStatusRelatoDTO;
import com.ayla.rede_ayla_api.dto.RelatoDTO;
import com.ayla.rede_ayla_api.dto.RelatoResponseDTO;
import com.ayla.rede_ayla_api.service.RelatoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/relatos")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class RelatoController {

    @Autowired
    private RelatoService relatoService;

    @GetMapping
    public ResponseEntity<List<RelatoResponseDTO>> listarTodos(@RequestParam(required = false) String status) {
        if (status != null && !status.trim().isEmpty()) {
            return ResponseEntity.ok(relatoService.listarPorStatus(status));
        }
        return ResponseEntity.ok(relatoService.listarTodos());
    }

    @PostMapping
    public ResponseEntity<?> criar(@RequestBody RelatoDTO dto) {
        try {
            RelatoResponseDTO novoRelato = relatoService.salvar(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(novoRelato);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @RequestMapping(value = "/{id}/status", method = {RequestMethod.PATCH, RequestMethod.PUT})
    public ResponseEntity<?> atualizarStatus(@PathVariable Long id, @RequestBody AtualizarStatusRelatoDTO dto) {
        try {
            RelatoResponseDTO atualizado = relatoService.atualizarStatus(id, dto.getStatus());
            return ResponseEntity.ok(atualizado);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("erro", e.getMessage()));
        }
    }

    @RequestMapping(value = "/{id}/aprovar", method = {RequestMethod.PATCH, RequestMethod.PUT})
    public ResponseEntity<?> aprovar(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(relatoService.aprovar(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }

    @RequestMapping(value = "/{id}/rejeitar", method = {RequestMethod.PATCH, RequestMethod.PUT})
    public ResponseEntity<?> rejeitar(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(relatoService.rejeitar(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }
}