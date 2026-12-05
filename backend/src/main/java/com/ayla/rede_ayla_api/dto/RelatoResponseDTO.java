package com.ayla.rede_ayla_api.dto;

import java.time.LocalDateTime;

public class RelatoResponseDTO {
    private Long id;
    private Double latitude;
    private Double longitude;
    private String tipoOcorrenciaNome;
    private String gravidade;
    private long nivelGravidade;
    private String status;
    private LocalDateTime dataCriacao;
    private String descricao;
    private LocalDateTime dataOcorrencia;
    private String usuarioLogin;

    public RelatoResponseDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getTipoOcorrenciaNome() { return tipoOcorrenciaNome; }
    public void setTipoOcorrenciaNome(String tipoOcorrenciaNome) { this.tipoOcorrenciaNome = tipoOcorrenciaNome; }

    public String getGravidade() { return gravidade; }
    public void setGravidade(String gravidade) { this.gravidade = gravidade; }

    public long getNivelGravidade() { return nivelGravidade; }
    public void setNivelGravidade(long nivelGravidade) { this.nivelGravidade = nivelGravidade; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getDataCriacao() { return dataCriacao; }
    public void setDataCriacao(LocalDateTime dataCriacao) { this.dataCriacao = dataCriacao; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public LocalDateTime getDataOcorrencia() { return dataOcorrencia; }
    public void setDataOcorrencia(LocalDateTime dataOcorrencia) { this.dataOcorrencia = dataOcorrencia; }

    public String getUsuarioLogin() { return usuarioLogin; }
    public void setUsuarioLogin(String usuarioLogin) { this.usuarioLogin = usuarioLogin; }
}