# Modelo Entidade-Relacionamento (MER) — Rede Ayla

Diagrama do banco de dados relacional e espacial (**PostgreSQL + PostGIS — SRID 4326**) do aplicativo **Rede Ayla**.

```mermaid
erDiagram
    PERFIS ||--o{ USUARIOS : "possui"
    USUARIOS ||--o{ RELATOS : "registra"
    TIPO_OCORRENCIA ||--o{ RELATOS : "categoriza"

    PERFIS {
        BIGINT id PK
        VARCHAR nome UK
    }

    USUARIOS {
        BIGINT id PK
        VARCHAR login UK
        VARCHAR email UK
        VARCHAR senha
        VARCHAR cpf UK
        BIGINT perfil_id FK
    }

    TIPO_OCORRENCIA {
        BIGINT id PK
        VARCHAR nome UK
        VARCHAR gravidade
        BIGINT nivel_gravidade
    }

    RELATOS {
        BIGINT id PK
        GEOMETRY localizacao "Point SRID 4326"
        VARCHAR status
        TEXT descricao
        TIMESTAMP data_criacao
        TIMESTAMP data_atualizacao
        TIMESTAMP data_ocorrencia
        BIGINT usuario_id FK
        BIGINT tipo_ocorrencia_id FK
    }

    ZONA_RISCO {
        BIGINT id PK
        VARCHAR nome_zona
        BIGINT nivel_alerta
        BIGINT raio_abrangencia
        GEOMETRY centro "Point SRID 4326"
    }

    PONTO_ACOLHIMENTO {
        BIGINT id PK
        VARCHAR nome_ponto UK
        VARCHAR endereco
        VARCHAR telefone
        INT capacidade_pessoas
        INT vagas
        GEOMETRY localizacao "Point SRID 4326"
    }
```

> **Nota sobre PostGIS:** `ZONA_RISCO` e `PONTO_ACOLHIMENTO` não possuem chave estrangeira direta para `RELATOS` ou `USUARIOS` porque o cruzamento entre ocorrências, zonas, pontos de acolhimento e rotas é resolvido **espacialmente em tempo real** pelo PostGIS (`ST_DWithin`).
