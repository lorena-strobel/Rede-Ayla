package com.ayla.rede_ayla_api.dto;

public class RelatoDTO {
    private Double latitude;
    private Double longitude;
    private Long usuarioId;
    private Long tipoOcorrenciaId;

    public RelatoDTO() {}

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }

    public Long getTipoOcorrenciaId() { return tipoOcorrenciaId; }
    public void setTipoOcorrenciaId(Long tipoOcorrenciaId) { this.tipoOcorrenciaId = tipoOcorrenciaId; }
}