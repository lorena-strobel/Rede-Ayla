package com.ayla.rede_ayla_api.config;

import com.ayla.rede_ayla_api.model.Perfil;
import com.ayla.rede_ayla_api.model.PontoAcolhimento;
import com.ayla.rede_ayla_api.model.TipoOcorrencia;
import com.ayla.rede_ayla_api.model.Usuario;
import com.ayla.rede_ayla_api.model.ZonaRisco;
import com.ayla.rede_ayla_api.repository.PerfilRepository;
import com.ayla.rede_ayla_api.repository.PontoAcolhimentoRepository;
import com.ayla.rede_ayla_api.repository.TipoOcorrenciaRepository;
import com.ayla.rede_ayla_api.repository.UsuarioRepository;
import com.ayla.rede_ayla_api.repository.ZonaRiscoRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private PerfilRepository perfilRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TipoOcorrenciaRepository tipoOcorrenciaRepository;

    @Autowired
    private ZonaRiscoRepository zonaRiscoRepository;

    @Autowired
    private PontoAcolhimentoRepository pontoAcolhimentoRepository;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    @Override
    public void run(String... args) {
        // 1. Carga inicial de Perfis
        Perfil perfilUsuaria = perfilRepository.buscarPorNome("USUARIA").orElseGet(() -> {
            Perfil p = new Perfil();
            p.setNome("USUARIA");
            return perfilRepository.save(p);
        });

        Perfil perfilAdmin = perfilRepository.buscarPorNome("ADMIN").orElseGet(() -> {
            Perfil p = new Perfil();
            p.setNome("ADMIN");
            return perfilRepository.save(p);
        });

        // 2. Carga inicial de Usuária Padrão e Administradora Padrão para testes
        if (usuarioRepository.buscarPorEmail("mulher@redeayla.com").isEmpty()) {
            Usuario usuario = new Usuario();
            usuario.setLogin("usuaria_padrao");
            usuario.setEmail("mulher@redeayla.com");
            usuario.setSenha("123456");
            usuario.setCpf("000.000.000-00");
            usuario.setPerfil(perfilUsuaria);
            usuarioRepository.save(usuario);
        }

        if (usuarioRepository.buscarPorEmail("admin@redeayla.com").isEmpty()) {
            Usuario admin = new Usuario();
            admin.setLogin("admin_ayla");
            admin.setEmail("admin@redeayla.com");
            admin.setSenha("admin123");
            admin.setCpf("111.111.111-11");
            admin.setPerfil(perfilAdmin);
            usuarioRepository.save(admin);
        }

        // 3. Carga inicial de Tipos de Ocorrência
        if (tipoOcorrenciaRepository.count() == 0) {
            criarTipoOcorrencia("Assédio", "ALTA", 4);
            criarTipoOcorrencia("Assalto/Roubo", "CRITICA", 5);
            criarTipoOcorrencia("Iluminação Precária", "MEDIA", 2);
            criarTipoOcorrencia("Via Deserta/Perigosa", "MEDIA", 3);
            criarTipoOcorrencia("Outros", "BAIXA", 1);
        }

        // 4. Carga inicial de Zonas de Risco de Teste (Cuiabá - MT)
        if (zonaRiscoRepository.count() == 0) {
            criarZonaRisco("Centro Histórico (Alerta Noturno)", 3, 450, -56.0965, -15.5989);
            criarZonaRisco("Região do Porto / Orla", 2, 350, -56.1050, -15.6120);
            criarZonaRisco("Entorno Rodoviária de Cuiabá", 4, 500, -56.0820, -15.5810);
        }

        // 5. Carga inicial de Pontos de Acolhimento Físicos (Cuiabá - MT)
        if (pontoAcolhimentoRepository.count() == 0) {
            criarPontoAcolhimento(
                    "Casa da Mulher Cuiabana",
                    "Rua Barão de Melgaço, 2777 - Centro Sul, Cuiabá - MT",
                    "(65) 3614-5500",
                    50,
                    20,
                    -56.0945,
                    -15.6022
            );
            criarPontoAcolhimento(
                    "Delegacia Especializada de Defesa da Mulher (DEDM)",
                    "Av. Dante Martins de Oliveira, s/n - Planalto, Cuiabá - MT",
                    "(65) 3901-4263",
                    30,
                    15,
                    -56.0489,
                    -15.5845
            );
            criarPontoAcolhimento(
                    "Plantão 24h de Atendimento à Mulher",
                    "Rua Joaquim Murtinho, 789 - Centro Norte, Cuiabá - MT",
                    "(65) 3901-4825",
                    25,
                    10,
                    -56.0980,
                    -15.5960
            );
        }
    }

    private void criarPontoAcolhimento(String nome, String endereco, String telefone, int capacidade, int vagas, double lng, double lat) {
        PontoAcolhimento ponto = new PontoAcolhimento();
        ponto.setNomePonto(nome);
        ponto.setEndereco(endereco);
        ponto.setTelefone(telefone);
        ponto.setCapacidadePessoas(capacidade);
        ponto.setVagas(vagas);
        ponto.setLocalizacao(geometryFactory.createPoint(new Coordinate(lng, lat)));
        pontoAcolhimentoRepository.save(ponto);
    }

    private void criarTipoOcorrencia(String nome, String gravidade, long nivel) {
        TipoOcorrencia tipo = new TipoOcorrencia();
        tipo.setNome(nome);
        tipo.setGravidade(gravidade);
        tipo.setNivelGravidade(nivel);
        tipoOcorrenciaRepository.save(tipo);
    }

    private void criarZonaRisco(String nome, long nivelAlerta, long raio, double lng, double lat) {
        ZonaRisco zona = new ZonaRisco();
        zona.setNomeZona(nome);
        zona.setNivelAlerta(nivelAlerta);
        zona.setRaioAbrangencia(raio);
        zona.setCentro(geometryFactory.createPoint(new Coordinate(lng, lat)));
        zonaRiscoRepository.save(zona);
    }
}
