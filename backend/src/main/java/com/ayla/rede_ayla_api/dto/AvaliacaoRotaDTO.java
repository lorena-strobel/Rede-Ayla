package com.ayla.rede_ayla_api.dto;

import java.util.List;

public class AvaliacaoRotaDTO {
    private String rotaId;
    private Double distanciaMetros;
    private Double duracaoSegundos;
    private long quantidadeZonasCruzadas;
    private double scoreRiscoTotal;
    private boolean recomendadaAyla;
    private List<String> zonasCruzadasNomes;
    private String justificativa;

    public AvaliacaoRotaDTO() {}

    public String getRotaId() { return rotaId; }
    public void setRotaId(String rotaId) { this.rotaId = rotaId; }

    public Double getDistanciaMetros() { return distanciaMetros; }
    public void setDistanciaMetros(Double distanciaMetros) { this.distanciaMetros = distanciaMetros; }

    public Double getDuracaoSegundos() { return duracaoSegundos; }
    public void setDuracaoSegundos(Double duracaoSegundos) { this.duracaoSegundos = duracaoSegundos; }

    public long getQuantidadeZonasCruzadas() { return quantidadeZonasCruzadas; }
    public void setQuantidadeZonasCruzadas(long quantidadeZonasCruzadas) { this.quantidadeZonasCruzadas = quantidadeZonasCruzadas; }

    public double getScoreRiscoTotal() { return scoreRiscoTotal; }
    public void setScoreRiscoTotal(double scoreRiscoTotal) { this.scoreRiscoTotal = scoreRiscoTotal; }

    public boolean isRecomendadaAyla() { return recomendadaAyla; }
    public void setRecomendadaAyla(boolean recomendadaAyla) { this.recomendadaAyla = recomendadaAyla; }

    public List<String> getZonasCruzadasNomes() { return zonasCruzadasNomes; }
    public void setZonasCruzadasNomes(List<String> zonasCruzadasNomes) { this.zonasCruzadasNomes = zonasCruzadasNomes; }

    public String getJustificativa() { return justificativa; }
    public void setJustificativa(String justificativa) { this.justificativa = justificativa; }
}
