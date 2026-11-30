package com.ayla.rede_ayla_api.controller;

import com.ayla.rede_ayla_api.dto.PontoAcolhimentoDTO;
import com.ayla.rede_ayla_api.dto.PontoAcolhimentoResponseDTO;
import com.ayla.rede_ayla_api.service.PontoAcolhimentoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pontos-acolhimento")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class PontoAcolhimentoController {

    @Autowired
    private PontoAcolhimentoService pontoAcolhimentoService;

    @GetMapping
    public ResponseEntity<List<PontoAcolhimentoResponseDTO>> listarTodos() {
        return ResponseEntity.ok(pontoAcolhimentoService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PontoAcolhimentoResponseDTO> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(pontoAcolhimentoService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<PontoAcolhimentoResponseDTO> criar(@RequestBody PontoAcolhimentoDTO dto) {
        PontoAcolhimentoResponseDTO criado = pontoAcolhimentoService.salvar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PontoAcolhimentoResponseDTO> atualizar(@PathVariable Long id, @RequestBody PontoAcolhimentoDTO dto) {
        PontoAcolhimentoResponseDTO atualizado = pontoAcolhimentoService.atualizar(id, dto);
        return ResponseEntity.ok(atualizado);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        pontoAcolhimentoService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
