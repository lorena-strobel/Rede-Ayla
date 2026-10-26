package com.ayla.rede_ayla_api.dto;

import java.util.List;

public class RotaCandidataDTO {
    private String id;
    private List<List<Double>> coordenadas; // Cada ponto é [longitude, latitude]
    private Double distanciaMetros;
    private Double duracaoSegundos;

    public RotaCandidataDTO() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public List<List<Double>> getCoordenadas() { return coordenadas; }
    public void setCoordenadas(List<List<Double>> coordenadas) { this.coordenadas = coordenadas; }

    public Double getDistanciaMetros() { return distanciaMetros; }
    public void setDistanciaMetros(Double distanciaMetros) { this.distanciaMetros = distanciaMetros; }

    public Double getDuracaoSegundos() { return duracaoSegundos; }
    public void setDuracaoSegundos(Double duracaoSegundos) { this.duracaoSegundos = duracaoSegundos; }
}
