package com.ayla.rede_ayla_api.controller;

import com.ayla.rede_ayla_api.dto.AvaliacaoRotaDTO;
import com.ayla.rede_ayla_api.dto.RequisicaoAvaliacaoRotasDTO;
import com.ayla.rede_ayla_api.service.RoteirizacaoSeguraService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rotas")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class RotaController {

    @Autowired
    private RoteirizacaoSeguraService roteirizacaoSeguraService;

    @PostMapping("/avaliar-risco")
    public ResponseEntity<List<AvaliacaoRotaDTO>> avaliarRotas(@RequestBody RequisicaoAvaliacaoRotasDTO requisicao) {
        List<AvaliacaoRotaDTO> avaliacoes = roteirizacaoSeguraService.avaliarRotas(requisicao);
        return ResponseEntity.ok(avaliacoes);
    }
}
