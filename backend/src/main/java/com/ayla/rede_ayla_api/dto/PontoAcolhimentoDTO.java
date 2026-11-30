package com.ayla.rede_ayla_api.dto;

public class PontoAcolhimentoDTO {
    private String nomePonto;
    private String endereco;
    private String telefone;
    private int capacidadePessoas;
    private int vagas;
    private Double latitude;
    private Double longitude;

    public PontoAcolhimentoDTO() {}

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
