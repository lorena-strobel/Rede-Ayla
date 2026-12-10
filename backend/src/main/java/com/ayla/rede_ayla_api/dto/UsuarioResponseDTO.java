package com.ayla.rede_ayla_api.dto;

import com.ayla.rede_ayla_api.model.Usuario;
import com.ayla.rede_ayla_api.service.UsuarioService;

public class UsuarioResponseDTO {
    private Long id;
    private String login;
    private String email;
    private String cpf;
    private String perfil;
    private boolean identidadeVerificada;

    public UsuarioResponseDTO() {}

    public UsuarioResponseDTO(Usuario usuario) {
        this.id = usuario.getId();
        this.login = usuario.getLogin();
        this.email = usuario.getEmail();
        this.cpf = usuario.getCpf();
        if (usuario.getPerfil() != null) {
            this.perfil = usuario.getPerfil().getNome();
        }
        this.identidadeVerificada = UsuarioService.isCpfValido(usuario.getCpf())
                && UsuarioService.isEmailValido(usuario.getEmail());
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getLogin() { return login; }
    public void setLogin(String login) { this.login = login; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getCpf() { return cpf; }
    public void setCpf(String cpf) { this.cpf = cpf; }

    public String getPerfil() { return perfil; }
    public void setPerfil(String perfil) { this.perfil = perfil; }

    public boolean isIdentidadeVerificada() { return identidadeVerificada; }
    public void setIdentidadeVerificada(boolean identidadeVerificada) { this.identidadeVerificada = identidadeVerificada; }
}

