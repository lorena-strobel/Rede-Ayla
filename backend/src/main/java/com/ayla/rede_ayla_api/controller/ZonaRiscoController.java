package com.ayla.rede_ayla_api.controller;

import com.ayla.rede_ayla_api.dto.ZonaRiscoDTO;
import com.ayla.rede_ayla_api.dto.ZonaRiscoResponseDTO;
import com.ayla.rede_ayla_api.model.ZonaRisco;
import com.ayla.rede_ayla_api.service.CalculoRiscoService;
import com.ayla.rede_ayla_api.service.ZonaRiscoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/zonas-risco")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class ZonaRiscoController {

    @Autowired
    private ZonaRiscoService zonaRiscoService;

    @Autowired
    private CalculoRiscoService calculoRiscoService;

    @GetMapping
    public ResponseEntity<List<ZonaRiscoResponseDTO>> listarTodas() {
        List<ZonaRiscoResponseDTO> resposta = zonaRiscoService.listarTodas().stream()
                .map(ZonaRiscoResponseDTO::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(resposta);
    }

    @PostMapping
    public ResponseEntity<ZonaRiscoResponseDTO> criar(@RequestBody ZonaRiscoDTO dto) {
        ZonaRisco novaZona = zonaRiscoService.salvar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(new ZonaRiscoResponseDTO(novaZona));
    }

    @PostMapping("/recalcular")
    public ResponseEntity<List<ZonaRiscoResponseDTO>> recalcularRisco() {
        List<ZonaRiscoResponseDTO> resposta = calculoRiscoService.recalcularTodasZonas().stream()
                .map(ZonaRiscoResponseDTO::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(resposta);
    }
}