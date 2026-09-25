package com.ayla.rede_ayla_api.controller;

import com.ayla.rede_ayla_api.dto.ZonaRiscoDTO;
import com.ayla.rede_ayla_api.model.ZonaRisco;
import com.ayla.rede_ayla_api.service.ZonaRiscoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/zonas-risco")
@CrossOrigin(origins = "*")
public class ZonaRiscoController {

    @Autowired
    private ZonaRiscoService zonaRiscoService;

    @GetMapping
    public ResponseEntity<List<ZonaRisco>> listarTodas() {
        return ResponseEntity.ok(zonaRiscoService.listarTodas());
    }

    @PostMapping
    public ResponseEntity<ZonaRisco> criar(@RequestBody ZonaRiscoDTO dto) {
        ZonaRisco novaZona = zonaRiscoService.salvar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(novaZona);
    }
}