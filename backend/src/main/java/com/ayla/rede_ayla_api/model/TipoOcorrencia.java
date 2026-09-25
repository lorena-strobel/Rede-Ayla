package com.ayla.rede_ayla_api.model;

import jakarta.persistence.*;

@Entity
@Table(name="tipo_ocorrencia")

public class TipoOcorrencia {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String nome;

    @Column(nullable = false)
    private String gravidade;

    @Column(nullable = false)
    private long nivelGravidade;

    public TipoOcorrencia() {

    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getGravidade() {
        return gravidade;
    }

    public void setGravidade(String gravidade) {
        this.gravidade = gravidade;
    }

    public long getNivelGravidade() {
        return nivelGravidade;
    }

    public void setNivelGravidade(long nivelGravidade) {
        this.nivelGravidade = nivelGravidade;
    }
}
