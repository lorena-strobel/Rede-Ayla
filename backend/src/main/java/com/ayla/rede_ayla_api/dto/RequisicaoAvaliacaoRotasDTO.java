package com.ayla.rede_ayla_api.dto;

import java.util.List;

public class RequisicaoAvaliacaoRotasDTO {
    private List<RotaCandidataDTO> rotas;

    public RequisicaoAvaliacaoRotasDTO() {}

    public List<RotaCandidataDTO> getRotas() { return rotas; }
    public void setRotas(List<RotaCandidataDTO> rotas) { this.rotas = rotas; }
}
