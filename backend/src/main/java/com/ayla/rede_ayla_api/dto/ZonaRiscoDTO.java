package com.ayla.rede_ayla_api.dto;

public class ZonaRiscoDTO {
    private String nomeZona;
    private long nivelAlerta;
    private long raioAbrangencia;
    private Double latitude;
    private Double longitude;

    public ZonaRiscoDTO() {}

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