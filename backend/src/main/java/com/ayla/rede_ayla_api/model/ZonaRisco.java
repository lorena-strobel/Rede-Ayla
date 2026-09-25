package com.ayla.rede_ayla_api.model;

import jakarta.persistence.*;
import org.locationtech.jts.geom.Point;

@Entity
@Table(name="zona_risco")
public class ZonaRisco {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nomeZona;

    @Column(nullable = false)
    private long nivelAlerta;

    @Column(nullable = false)
    private long raioAbrangencia;

    // Adicionado: O ponto central da zona de risco para o PostGIS
    @Column(columnDefinition = "geometry(Point,4326)", nullable = false)
    private Point centro;

    public ZonaRisco() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNomeZona() { return nomeZona; }
    public void setNomeZona(String nomeZona) { this.nomeZona = nomeZona; }

    public long getNivelAlerta() { return nivelAlerta; }
    public void setNivelAlerta(long nivelAlerta) { this.nivelAlerta = nivelAlerta; }

    public long getRaioAbrangencia() { return raioAbrangencia; }
    public void setRaioAbrangencia(long raioAbrangencia) { this.raioAbrangencia = raioAbrangencia; }

    public Point getCentro() { return centro; }
    public void setCentro(Point centro) { this.centro = centro; }
}