package com.ayla.rede_ayla_api.dto;

import com.ayla.rede_ayla_api.model.ZonaRisco;

public class ZonaRiscoResponseDTO {
    private Long id;
    private String nomeZona;
    private long nivelAlerta;
    private long raioAbrangencia;
    private Double latitude;
    private Double longitude;

    // Construtor que converte a Entity do banco para o DTO extraindo as coordenadas do Point
    public ZonaRiscoResponseDTO(ZonaRisco zona) {
        this.id = zona.getId();
        this.nomeZona = zona.getNomeZona();
        this.nivelAlerta = zona.getNivelAlerta();
        this.raioAbrangencia = zona.getRaioAbrangencia();
        if (zona.getCentro() != null) {
            this.latitude = zona.getCentro().getY(); // Y = Latitude
            this.longitude = zona.getCentro().getX(); // X = Longitude
        }
    }

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNomeZona() { return nomeZona; }
    public void setNomeZona(String nomeZona) { this.nomeZona = nomeZona; }
    public long getNivelAlerta() { return nivelAlerta; }
    public void setNivelAlerta(long nivelAlerta) { this.nivelAlerta = nivelAlerta; }
    public long getRaioAbrangencia() { return raioAbrangencia; }
    public void setRaioAbrangencia(long raioAbrangencia) { this.raioAbrangencia = raioAbrangencia; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
}