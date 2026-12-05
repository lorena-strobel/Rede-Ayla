package com.ayla.rede_ayla_api.dto;

public class UsuarioCadastroDTO {
    private String login;
    private String email;
    private String senha;
    private String cpf;
    private String perfil;

    public UsuarioCadastroDTO() {}

    public String getLogin() { return login; }
    public void setLogin(String login) { this.login = login; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getSenha() { return senha; }
    public void setSenha(String senha) { this.senha = senha; }

    public String getCpf() { return cpf; }
    public void setCpf(String cpf) { this.cpf = cpf; }

    public String getPerfil() { return perfil; }
    public void setPerfil(String perfil) { this.perfil = perfil; }
}

