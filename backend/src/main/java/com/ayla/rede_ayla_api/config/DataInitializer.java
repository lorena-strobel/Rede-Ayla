package com.ayla.rede_ayla_api.config;

import com.ayla.rede_ayla_api.model.Perfil;
import com.ayla.rede_ayla_api.model.TipoOcorrencia;
import com.ayla.rede_ayla_api.model.Usuario;
import com.ayla.rede_ayla_api.model.ZonaRisco;
import com.ayla.rede_ayla_api.repository.PerfilRepository;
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

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    @Override
    public void run(String... args) {
        // 1. Carga inicial de Perfis
        Perfil perfilUsuaria = null;
        if (perfilRepository.count() == 0) {
            perfilUsuaria = new Perfil();
            perfilUsuaria.setNome("USUARIA");
            perfilRepository.save(perfilUsuaria);

            Perfil perfilAdmin = new Perfil();
            perfilAdmin.setNome("ADMIN");
            perfilRepository.save(perfilAdmin);
        } else {
            perfilUsuaria = perfilRepository.findAll().get(0);
        }

        // 2. Carga inicial de Usuário Padrão para testes
        if (usuarioRepository.count() == 0 && perfilUsuaria != null) {
            Usuario usuario = new Usuario();
            usuario.setLogin("usuaria_padrao");
            usuario.setEmail("mulher@redeayla.com");
            usuario.setSenha("123456");
            usuario.setCpf("000.000.000-00");
            usuario.setPerfil(perfilUsuaria);
            usuarioRepository.save(usuario);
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
