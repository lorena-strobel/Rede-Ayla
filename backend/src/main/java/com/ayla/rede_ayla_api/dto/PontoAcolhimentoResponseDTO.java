package com.ayla.rede_ayla_api.dto;

import com.ayla.rede_ayla_api.model.PontoAcolhimento;

public class PontoAcolhimentoResponseDTO {
    private Long id;
    private String nomePonto;
    private String endereco;
    private String telefone;
    private int capacidadePessoas;
    private int vagas;
    private Double latitude;
    private Double longitude;

    public PontoAcolhimentoResponseDTO() {}

    public PontoAcolhimentoResponseDTO(PontoAcolhimento ponto) {
        this.id = ponto.getId();
        this.nomePonto = ponto.getNomePonto();
        this.endereco = ponto.getEndereco();
        this.telefone = ponto.getTelefone();
        this.capacidadePessoas = ponto.getCapacidadePessoas();
        this.vagas = ponto.getVagas();
        if (ponto.getLocalizacao() != null) {
            this.latitude = ponto.getLocalizacao().getY(); // Y = Latitude
            this.longitude = ponto.getLocalizacao().getX(); // X = Longitude
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNomePonto() { return nomePonto; }
    public void setNomePonto(String nomePonto) { this.nomePonto = nomePonto; }

    public String getEndereco() { return endereco; }
    public void setEndereco(String endereco) { this.endereco = endereco; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public int getCapacidadePessoas() { return capacidadePessoas; }
    public void setCapacidadePessoas(int capacidadePessoas) { this.capacidadePessoas = capacidadePessoas; }

    public int getVagas() { return vagas; }
    public void setVagas(int vagas) { this.vagas = vagas; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
}
