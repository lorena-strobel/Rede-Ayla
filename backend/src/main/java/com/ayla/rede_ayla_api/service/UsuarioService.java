package com.ayla.rede_ayla_api.service;

import com.ayla.rede_ayla_api.dto.LoginDTO;
import com.ayla.rede_ayla_api.dto.UsuarioCadastroDTO;
import com.ayla.rede_ayla_api.dto.UsuarioResponseDTO;
import com.ayla.rede_ayla_api.model.Perfil;
import com.ayla.rede_ayla_api.model.Usuario;
import com.ayla.rede_ayla_api.repository.PerfilRepository;
import com.ayla.rede_ayla_api.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PerfilRepository perfilRepository;

    public List<UsuarioResponseDTO> listarTodos() {
        return usuarioRepository.findAll()
                .stream()
                .map(UsuarioResponseDTO::new)
                .collect(Collectors.toList());
    }

    public UsuarioResponseDTO buscarPorId(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));
        return new UsuarioResponseDTO(usuario);
    }

    public static boolean isCpfValido(String cpf) {
        if (cpf == null) return false;
        String digitos = cpf.replaceAll("\\D", "");
        if (digitos.length() != 11) return false;
        if (digitos.matches("(\\d)\\1{10}")) return false;

        try {
            int soma1 = 0;
            for (int i = 0; i < 9; i++) {
                soma1 += (digitos.charAt(i) - '0') * (10 - i);
            }
            int resto1 = (soma1 * 10) % 11;
            int dv1 = (resto1 == 10) ? 0 : resto1;
            if (dv1 != (digitos.charAt(9) - '0')) return false;

            int soma2 = 0;
            for (int i = 0; i < 10; i++) {
                soma2 += (digitos.charAt(i) - '0') * (11 - i);
            }
            int resto2 = (soma2 * 10) % 11;
            int dv2 = (resto2 == 10) ? 0 : resto2;
            return dv2 == (digitos.charAt(10) - '0');
        } catch (Exception e) {
            return false;
        }
    }

    public static String formatarCpf(String cpf) {
        String digitos = cpf.replaceAll("\\D", "");
        if (digitos.length() != 11) return cpf.trim();
        return digitos.substring(0, 3) + "." + digitos.substring(3, 6) + "."
                + digitos.substring(6, 9) + "-" + digitos.substring(9, 11);
    }

    public static boolean isEmailValido(String email) {
        if (email == null) return false;
        return email.trim().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");
    }

    public UsuarioResponseDTO cadastrar(UsuarioCadastroDTO dto) {
        if (dto.getLogin() == null || dto.getLogin().trim().length() < 3) {
            throw new IllegalArgumentException("Informe um nome de usuário com pelo menos 3 caracteres.");
        }
        if (dto.getEmail() == null || !isEmailValido(dto.getEmail())) {
            throw new IllegalArgumentException("Informe um e-mail válido.");
        }
        if (dto.getCpf() == null || !isCpfValido(dto.getCpf())) {
            throw new IllegalArgumentException("CPF inválido. Informe um CPF verdadeiro para verificação de identidade.");
        }
        if (dto.getSenha() == null || dto.getSenha().trim().length() < 6) {
            throw new IllegalArgumentException("A senha deve ter pelo menos 6 caracteres.");
        }

        String login = dto.getLogin().trim();
        String email = dto.getEmail().trim().toLowerCase();
        String cpf = formatarCpf(dto.getCpf());

        if (usuarioRepository.buscarPorEmail(email).isPresent()) {
            throw new IllegalArgumentException("Este e-mail já está cadastrado.");
        }
        if (usuarioRepository.buscarPorLogin(login).isPresent()) {
            throw new IllegalArgumentException("Este nome de usuário já está em uso.");
        }
        if (usuarioRepository.buscarPorCpf(cpf).isPresent()) {
            throw new IllegalArgumentException("Este CPF já está cadastrado.");
        }

        String nomePerfil = (dto.getPerfil() != null && !dto.getPerfil().trim().isEmpty())
                ? dto.getPerfil().trim().toUpperCase()
                : "USUARIA";

        Perfil perfil = perfilRepository.buscarPorNome(nomePerfil)
                .orElseThrow(() -> new IllegalArgumentException("Perfil '" + nomePerfil + "' não encontrado."));

        Usuario usuario = new Usuario();
        usuario.setLogin(login);
        usuario.setEmail(email);
        usuario.setCpf(cpf);
        usuario.setSenha(dto.getSenha().trim());
        usuario.setPerfil(perfil);

        Usuario salvo = usuarioRepository.save(usuario);
        return new UsuarioResponseDTO(salvo);
    }

    public UsuarioResponseDTO login(LoginDTO dto) {
        if (dto.getEmail() == null || dto.getEmail().trim().isEmpty()
                || dto.getSenha() == null || dto.getSenha().trim().isEmpty()) {
            throw new IllegalArgumentException("Informe o e-mail/usuário e a senha.");
        }

        String identificador = dto.getEmail().trim();

        Usuario usuario = usuarioRepository.buscarPorEmail(identificador.toLowerCase())
                .or(() -> usuarioRepository.buscarPorLogin(identificador))
                .orElseThrow(() -> new IllegalArgumentException("E-mail/usuário ou senha inválidos."));

        if (!usuario.getSenha().equals(dto.getSenha().trim())) {
            throw new IllegalArgumentException("E-mail/usuário ou senha inválidos.");
        }

        return new UsuarioResponseDTO(usuario);
    }

    public UsuarioResponseDTO atualizar(Long id, UsuarioCadastroDTO dto) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));

        if (dto.getLogin() != null && !dto.getLogin().trim().isEmpty()) {
            String novoLogin = dto.getLogin().trim();
            if (novoLogin.length() < 3) {
                throw new IllegalArgumentException("O nome de usuário deve ter pelo menos 3 caracteres.");
            }
            usuarioRepository.buscarPorLogin(novoLogin)
                    .filter(u -> !u.getId().equals(id))
                    .ifPresent(u -> {
                        throw new IllegalArgumentException("Este nome de usuário já está em uso.");
                    });
            usuario.setLogin(novoLogin);
        }

        if (dto.getEmail() != null && !dto.getEmail().trim().isEmpty()) {
            String novoEmail = dto.getEmail().trim().toLowerCase();
            if (!isEmailValido(novoEmail)) {
                throw new IllegalArgumentException("Informe um e-mail válido.");
            }
            usuarioRepository.buscarPorEmail(novoEmail)
                    .filter(u -> !u.getId().equals(id))
                    .ifPresent(u -> {
                        throw new IllegalArgumentException("Este e-mail já está cadastrado.");
                    });
            usuario.setEmail(novoEmail);
        }

        if (dto.getCpf() != null && !dto.getCpf().trim().isEmpty()) {
            String cpfRecebido = dto.getCpf().trim();
            if (!cpfRecebido.equals(usuario.getCpf())) {
                if (!isCpfValido(cpfRecebido)) {
                    throw new IllegalArgumentException("CPF inválido. Informe um CPF verdadeiro para verificação de identidade.");
                }
                String novoCpf = formatarCpf(cpfRecebido);
                usuarioRepository.buscarPorCpf(novoCpf)
                        .filter(u -> !u.getId().equals(id))
                        .ifPresent(u -> {
                            throw new IllegalArgumentException("Este CPF já está cadastrado.");
                        });
                usuario.setCpf(novoCpf);
            }
        }

        if (dto.getSenha() != null && !dto.getSenha().trim().isEmpty()) {
            if (dto.getSenha().trim().length() < 6) {
                throw new IllegalArgumentException("A senha deve ter pelo menos 6 caracteres.");
            }
            usuario.setSenha(dto.getSenha().trim());
        }

        Usuario atualizado = usuarioRepository.save(usuario);
        return new UsuarioResponseDTO(atualizado);
    }
}
