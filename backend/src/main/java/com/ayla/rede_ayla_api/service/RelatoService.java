package com.ayla.rede_ayla_api.service;

import com.ayla.rede_ayla_api.dto.RelatoDTO;
import com.ayla.rede_ayla_api.dto.RelatoResponseDTO;
import com.ayla.rede_ayla_api.model.Relato;
import com.ayla.rede_ayla_api.model.TipoOcorrencia;
import com.ayla.rede_ayla_api.model.Usuario;
import com.ayla.rede_ayla_api.repository.RelatoRepository;
import com.ayla.rede_ayla_api.repository.TipoOcorrenciaRepository;
import com.ayla.rede_ayla_api.repository.UsuarioRepository;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.PrecisionModel;
import org.locationtech.jts.geom.Point;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RelatoService {

    @Autowired
    private RelatoRepository relatoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private TipoOcorrenciaRepository tipoOcorrenciaRepository;

    @Autowired
    private CalculoRiscoService calculoRiscoService;

    private final GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);

    public RelatoResponseDTO salvar(RelatoDTO dto) {
        if (dto == null) {
            throw new IllegalArgumentException("Os dados do relato são obrigatórios.");
        }
        if (dto.getLatitude() == null || dto.getLongitude() == null) {
            throw new IllegalArgumentException("Informe a localização exata da ocorrência no mapa.");
        }
        if (dto.getLatitude() < -90.0 || dto.getLatitude() > 90.0
                || dto.getLongitude() < -180.0 || dto.getLongitude() > 180.0) {
            throw new IllegalArgumentException("Coordenadas geográficas inválidas.");
        }
        if (dto.getTipoOcorrenciaId() == null) {
            throw new IllegalArgumentException("Selecione o tipo de ocorrência.");
        }
        if (dto.getUsuarioId() == null) {
            throw new IllegalArgumentException("Usuária não identificada para o relato.");
        }

        // Valida informações mínimas na descrição (desconsiderando prefixo automático "[Endereço] ")
        String descricaoBruta = dto.getDescricao() != null ? dto.getDescricao().trim() : "";
        String descricaoSemPrefixo = descricaoBruta.replaceFirst("^\\[[^\\]]*\\]\\s*", "").trim();
        if (descricaoSemPrefixo.length() < 10) {
            throw new IllegalArgumentException("Informe uma descrição com pelo menos 10 caracteres explicando o ocorrido.");
        }

        // Valida data/hora da ocorrência (não pode estar no futuro)
        LocalDateTime dataOcorrencia = dto.getDataOcorrencia() != null ? dto.getDataOcorrencia() : LocalDateTime.now();
        if (dataOcorrencia.isAfter(LocalDateTime.now().plusMinutes(5))) {
            throw new IllegalArgumentException("A data e o horário da ocorrência não podem estar no futuro.");
        }

        Relato relato = new Relato();
        relato.setDataCriacao(LocalDateTime.now());
        relato.setDataAtualizacao(LocalDateTime.now());
        relato.setStatus("PENDENTE");

        Point ponto = geometryFactory.createPoint(new Coordinate(dto.getLongitude(), dto.getLatitude()));
        relato.setLocalizacao(ponto);

        Usuario usuario = usuarioRepository.findById(dto.getUsuarioId())
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));
        TipoOcorrencia tipo = tipoOcorrenciaRepository.findById(dto.getTipoOcorrenciaId())
                .orElseThrow(() -> new IllegalArgumentException("Tipo de ocorrência não encontrado."));

        relato.setUsuario(usuario);
        relato.setTipoOcorrencia(tipo);
        relato.setDescricao(descricaoBruta);
        relato.setDataOcorrencia(dataOcorrencia);

        Relato relatoSalvo = relatoRepository.save(relato);

        // Avalia geração automática de nova zona por densidade e recalcula zonas impactadas
        try {
            calculoRiscoService.avaliarGeracaoAutomaticaZona(relatoSalvo);
            calculoRiscoService.recalcularTodasZonas();
        } catch (Exception e) {
            // Continua mesmo se houver aviso no cálculo
        }

        return converterParaResponseDTO(relatoSalvo);
    }

    public List<RelatoResponseDTO> listarTodos() {
        return relatoRepository.buscarTodosOrdenados()
                .stream()
                .map(this::converterParaResponseDTO)
                .collect(Collectors.toList());
    }

    public List<RelatoResponseDTO> listarPorStatus(String status) {
        return relatoRepository.buscarPorStatus(status.trim().toUpperCase())
                .stream()
                .map(this::converterParaResponseDTO)
                .collect(Collectors.toList());
    }

    public RelatoResponseDTO atualizarStatus(Long id, String novoStatus) {
        if (novoStatus == null || novoStatus.trim().isEmpty()) {
            throw new IllegalArgumentException("Informe o novo status (PENDENTE, APROVADO ou REJEITADO).");
        }

        String statusNormalizado = novoStatus.trim().toUpperCase();
        if (!statusNormalizado.equals("PENDENTE")
                && !statusNormalizado.equals("APROVADO")
                && !statusNormalizado.equals("REJEITADO")) {
            throw new IllegalArgumentException("Status inválido. Use PENDENTE, APROVADO ou REJEITADO.");
        }

        Relato relato = relatoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Relato não encontrado."));

        relato.setStatus(statusNormalizado);
        relato.setDataAtualizacao(LocalDateTime.now());
        Relato atualizado = relatoRepository.save(relato);

        // Avalia geração automática de nova zona (ex: relato crítico aprovado) e recalcula zonas
        try {
            calculoRiscoService.avaliarGeracaoAutomaticaZona(atualizado);
            calculoRiscoService.recalcularTodasZonas();
        } catch (Exception e) {
            // Continua mesmo se houver aviso no cálculo
        }

        return converterParaResponseDTO(atualizado);
    }

    public RelatoResponseDTO aprovar(Long id) {
        return atualizarStatus(id, "APROVADO");
    }

    public RelatoResponseDTO rejeitar(Long id) {
        return atualizarStatus(id, "REJEITADO");
    }

    private RelatoResponseDTO converterParaResponseDTO(Relato relato) {
        RelatoResponseDTO dto = new RelatoResponseDTO();
        dto.setId(relato.getId());

        if (relato.getLocalizacao() != null) {
            dto.setLatitude(relato.getLocalizacao().getY()); // Y = Latitude
            dto.setLongitude(relato.getLocalizacao().getX()); // X = Longitude
        }

        dto.setStatus(relato.getStatus());
        dto.setDataCriacao(relato.getDataCriacao());
        dto.setDescricao(relato.getDescricao());
        dto.setDataOcorrencia(relato.getDataOcorrencia() != null ? relato.getDataOcorrencia() : relato.getDataCriacao());

        if (relato.getUsuario() != null) {
            dto.setUsuarioLogin(relato.getUsuario().getLogin());
        }

        if (relato.getTipoOcorrencia() != null) {
            dto.setTipoOcorrenciaNome(relato.getTipoOcorrencia().getNome());
            dto.setGravidade(relato.getTipoOcorrencia().getGravidade());
            dto.setNivelGravidade(relato.getTipoOcorrencia().getNivelGravidade());
        }

        return dto;
    }
}