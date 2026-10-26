package com.ayla.rede_ayla_api.dto;

import java.time.LocalDateTime;

public class RelatoDTO {
    private Double latitude;
    private Double longitude;
    private Long usuarioId;
    private Long tipoOcorrenciaId;
    private String descricao;
    private LocalDateTime dataOcorrencia;

    public RelatoDTO() {}

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public Long getTipoOcorrenciaId() { return tipoOcorrenciaId; }
    public void setTipoOcorrenciaId(Long tipoOcorrenciaId) { this.tipoOcorrenciaId = tipoOcorrenciaId; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public LocalDateTime getDataOcorrencia() { return dataOcorrencia; }
    public void setDataOcorrencia(LocalDateTime dataOcorrencia) { this.dataOcorrencia = dataOcorrencia; }
}