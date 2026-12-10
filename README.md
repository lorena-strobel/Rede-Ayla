# Rede Ayla

> Aplicativo de segurança urbana colaborativa, roteirização preventiva e rede de acolhimento para mulheres em Cuiabá e Várzea Grande (MT).

**Ayla** remete à ideia de *"halo de luz"* — uma luz que orienta no escuro. Diferente de aplicativos focados apenas em botão de pânico ou mapas estáticos de denúncia, a **Rede Ayla** transforma relatos colaborativos em **classificação contextual de risco**, sugere **rotas com menor exposição ao perigo** e conecta usuárias a **pontos físicos de acolhimento** na cidade.

---

## Contexto Acadêmico

* **Instituição:** Instituto Federal de Educação, Ciência e Tecnologia de Mato Grosso (IFMT) — Campus Cuiabá (Cel. Octayde Jorge da Silva)
* **Curso:** Engenharia da Computação
* **Disciplina:** Extensão II
* **Autora:** Lorena Strobel Campos
* **Orientador:** Prof. Thiago Lacerda

---

## Principais Funcionalidades

### Mapa Interativo e Zonas de Risco
* Visualização da localização atual via GPS e mapa interativo de Cuiabá e Várzea Grande.
* Exibição de zonas classificadas em **5 níveis de risco** (Verde, Amarelo, Laranja e Vermelho) com detalhamento de nível e raio de abrangência.
* Geração automática de novas zonas de risco por **agrupamento espacial dinâmico** quando há concentração de relatos fora de áreas já mapeadas.

### Roteirização de Menor Risco
* Pesquisa de endereços e pontos de referência com foco metropolitano (OpenStreetMap Nominatim + fallback Mapbox Geocoding).
* Geração de rotas alternativas via **Mapbox Directions API** e avaliação espacial no backend com **PostGIS (`ST_DWithin`)**.
* Comparativo visual entre a **Rota Mais Segura (Selo Rede Ayla — linha verde)** e a **Rota Mais Rápida (linha roxa)**, listando tempo, distância, quantidade e nome das zonas de alerta cruzadas.

### Relatos Colaborativos
* Registro interativo tocando diretamente na rua/local do incidente, com geocodificação reversa do endereço em tempo real.
* Classificação por tipo de ocorrência (gravidade de 1 a 5), descrição mínima obrigatória (mín. 10 caracteres) e data/horário do fato (bloqueando datas futuras).
* Recálculo automático dos níveis de risco das zonas após cada novo relato ou decisão da moderação.

### Pontos de Acolhimento
* Visualização de locais físicos de apoio no mapa (ex.: *Casa da Mulher Cuiabana*, *DEDM*, *Plantão 24h*).
* Card detalhado com endereço, telefone, vagas disponíveis / capacidade total e botão para **traçar rota segura até o ponto**.
* Tela dedicada para cadastrar, editar e remover pontos de acolhimento, com busca automática de coordenadas pelo endereço ou GPS.

### Contas, Perfis e Moderação Administrativa
* Cadastro de contas com validação de **CPF**, e-mail e login únicos, edição de dados pessoais e login por e-mail ou nome de usuário.
* Separação por perfis (`USUARIA` e `ADMIN`).
* Painel de **Moderação de Relatos** (restrito a `ADMIN`) com filtros (*Pendentes*, *Aprovados*, *Rejeitados* e *Todos*), permitindo aprovar ou rejeitar ocorrências com recálculo imediato das zonas de risco e ocultação de relatos rejeitados no mapa.

---

## Inteligência Espacial e Algoritmo de Risco

A roteirização combina o conhecimento da malha viária do **Mapbox** com a inteligência geográfica do **PostgreSQL + PostGIS**:

1. **Classificação Contextual das Zonas (`CalculoRiscoService`):**
   Cada zona busca os relatos ativos dentro do seu raio (`ST_DWithin` em `geography`, precisão em metros) e calcula:

   ```text
   Score da Zona = Σ (Gravidade × Peso Temporal × Peso Horário)
   ```

   * **Gravidade:** `1` a `5` conforme o tipo de ocorrência.
   * **Decaimento Temporal:** até 7 dias (`1.0`), 8 a 30 dias (`0.6`), mais de 30 dias (`0.2`).
   * **Contexto Horário:** ocorrências noturnas entre `18h` e `04h59` recebem peso `1.2` (+20%); diurnas recebem `1.0`.
   * **Conversão para Nível de Alerta:** `≤ 3.0` (Nível 1) | `≤ 8.0` (Nível 2) | `≤ 18.0` (Nível 3) | `≤ 30.0` (Nível 4) | `> 30.0` (Nível 5).

2. **Detecção Automática de Novas Zonas:**
   Quando um relato ativo ocorre fora das zonas existentes, o sistema cria automaticamente uma nova zona (raio de `400 m`, centrada no centroide geográfico dos relatos) se houver **2 ou mais relatos ativos** em `400 m` ou **1 relato de gravidade crítica (nível 5) aprovado** pela moderação.

3. **Avaliação de Rotas (`RoteirizacaoSeguraService`):**
   Cada rota candidata do Mapbox é convertida em uma `LineString` (SRID `4326`) e cruzada com `zona_risco` via `ST_DWithin`. Cada zona interceptada soma `nível × multiplicador` (`10.0` para níveis 4–5, `5.0` para nível 3 e `2.0` para níveis 1–2). A rota com **menor score de risco** (desempate por **menor duração**) recebe a recomendação da Rede Ayla.

---

## Tecnologias Utilizadas

### Backend (`backend/`)
* **Java 17+** e **Spring Boot 4.1** (WebMVC, Data JPA, Validation)
* **PostgreSQL 16 + PostGIS 3.4** (via Docker Compose)
* **Hibernate Spatial** e **JTS (Java Topology Suite)** para geometrias `Point` e `LineString` (WGS 84 / SRID `4326`)
* **Maven Wrapper (`mvnw`)** e **Lombok**

### Frontend Mobile (`frontend/`)
* **React Native 0.86** + **Expo SDK 57** + **TypeScript**
* **Expo Router** (navegação baseada em arquivos)
* **Mapbox Maps SDK (`@rnmapbox/maps`)** + **Mapbox Directions / Geocoding API**
* **OpenStreetMap Nominatim** (busca de endereços e geocodificação reversa)
* **Expo Location**, **Axios** e **@expo/vector-icons**

---

## Estrutura do Repositório

```text
Rede-Ayla/
├── backend/
│   ├── docker-compose.yml              # PostgreSQL 16 + PostGIS 3.4 (porta 15433)
│   ├── pom.xml
│   └── src/main/java/com/ayla/rede_ayla_api/
│       ├── config/                     # DataInitializer (carga inicial de perfis, contas, tipos, zonas e pontos)
│       ├── controller/                 # Endpoints REST (/api/*)
│       ├── dto/                        # Objetos de entrada e saída da API
│       ├── model/                      # Entidades JPA + PostGIS
│       ├── repository/                 # Consultas JPA e SQL/PostGIS nativas
│       └── service/                    # Regras de negócio, cálculo de risco e roteirização segura
├── frontend/
│   ├── app.json                        # Configuração Expo + plugin @rnmapbox/maps
│   ├── package.json                    # Versões fixadas para estabilidade de build
│   └── src/
│       ├── app/                        # Telas: index, mapa, login, cadastro, moderar-relatos, cadastrar-ponto
│       ├── components/map/             # MapboxView, BarraPesquisa e estilos
│       ├── contexts/                   # AuthContext (sessão de usuária / perfil)
│       └── services/                   # Cliente HTTP Axios (api.ts)
├── diagrama_banco_mermaid.txt          # Diagrama ER em Mermaid
├── Rede Ayla Backlog (2).xlsx          # Backlog das sprints
└── utils/                              # Documentação de visão do produto
```

---

## Modelagem do Banco de Dados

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

> **Nota:** `ZONA_RISCO` e `PONTO_ACOLHIMENTO` não possuem chave estrangeira direta para `RELATOS` porque o cruzamento entre ocorrências, zonas e rotas é resolvido **espacialmente em tempo real** pelo PostGIS (`ST_DWithin`).

---

## Endpoints Principais da API

Base URL padrão: `http://localhost:8080/api`

| Recurso | Método | Rota | Descrição |
| :--- | :---: | :--- | :--- |
| **Usuários** | `POST` | `/usuarios/cadastro` | Cadastra nova conta (valida CPF, e-mail e login) |
| **Usuários** | `POST` | `/usuarios/login` | Autentica por e-mail ou nome de usuário |
| **Usuários** | `GET` / `PUT` | `/usuarios`, `/usuarios/{id}` | Lista usuários ou atualiza dados pessoais |
| **Rotas** | `POST` | `/rotas/avaliar-risco` | Avalia rotas candidatas no PostGIS e elege a mais segura |
| **Zonas de Risco** | `GET` / `POST` | `/zonas-risco` | Lista ou cadastra zonas de risco |
| **Zonas de Risco** | `POST` | `/zonas-risco/recalcular` | Recalcula o nível de alerta de todas as zonas |
| **Relatos** | `GET` / `POST` | `/relatos` | Lista relatos (aceita `?status=PENDENTE\|APROVADO\|REJEITADO`) ou cria relato |
| **Relatos** | `PATCH` / `PUT` | `/relatos/{id}/aprovar` | Aprova relato e recalcula zonas de risco |
| **Relatos** | `PATCH` / `PUT` | `/relatos/{id}/rejeitar` | Rejeita relato e recalcula zonas de risco |
| **Relatos** | `PATCH` / `PUT` | `/relatos/{id}/status` | Atualiza status manualmente |
| **Acolhimento** | `GET` / `POST` / `PUT` / `DELETE` | `/pontos-acolhimento`, `/pontos-acolhimento/{id}` | CRUD completo de pontos de acolhimento |
| **Catálogos** | `GET` | `/tipos-ocorrencia`, `/perfis` | Lista tipos de ocorrência e perfis disponíveis |

---

## Como Executar o Projeto Localmente

### Pré-requisitos
* **Docker** e **Docker Compose**
* **Java 17+** (recomendado Java 21)
* **Node.js 20+** e **npm**
* Dispositivo Android (com **Development Build** instalado, pois o projeto usa `@rnmapbox/maps` nativo) ou Emulador Android com `adb`

---

### 1. Subir o Banco de Dados (PostGIS)

```bash
cd backend
cp .env.example .env
# Edite backend/.env e defina POSTGRES_PASSWORD
docker compose up -d
```

O container `rede_ayla_db` subirá o PostgreSQL + PostGIS na porta **`15433`** (mapeada para `5432` interna).

---

### 2. Configurar e Rodar o Backend

Copie o arquivo de exemplo e ajuste a URL para a porta `15433` e a mesma senha do `.env`:

```bash
cp src/main/resources/application.properties.example src/main/resources/application.properties
```

Exemplo de `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:15433/rede_ayla
spring.datasource.username=postgres
spring.datasource.password=${POSTGRES_PASSWORD:sua_senha}
spring.jpa.hibernate.ddl-auto=update
```

Inicie a API Spring Boot (na pasta `backend/`):
```bash
sh mvnw spring-boot:run
```

Ao subir pela primeira vez, o `DataInitializer` popula automaticamente perfis, tipos de ocorrência, zonas iniciais, pontos de acolhimento em Cuiabá e duas contas de teste:
* **Usuária:** `mulher@redeayla.com` / `123456`
* **Administradora:** `admin@redeayla.com` / `admin123`

---

### 3. Configurar e Rodar o Frontend Mobile

```bash
cd frontend
npm ci
```

Crie o arquivo `frontend/.env` com o token público do Mapbox e a URL do seu backend:
```env
EXPO_PUBLIC_MAPBOX_TOKEN=seu_token_mapbox
EXPO_PUBLIC_API_URL=http://<SEU_IP_LOCAL>:8080/api
```

Inicie o servidor Expo:
* **Via Wi-Fi (mesma rede do computador):**
  ```bash
  npm start
  ```
* **Via cabo USB (Android com `adb`):**
  ```bash
  npm run start:usb
  ```
  *(Para usar via USB com `localhost`, defina `EXPO_PUBLIC_API_URL=http://localhost:8080/api` no `frontend/.env`).*

* **Compilar e instalar o Development Build no Android conectado:**
  ```bash
  npm run android
  ```

---

## Melhorias Futuras

* **Segurança e Confiabilidade:** criptografia de senhas (`BCrypt`), autenticação stateless via **JWT** com proteção de rotas administrativas no servidor, persistência de sessão no dispositivo e verificação de identidade.
* **Relatos e Mapa Contextual:** visualização agrupada de relatos por região/zona (com filtros por período e tipo), rotas **a pé** (`walking`), visualização da área de abrangência em mapa de calor (`CircleLayer`/polígonos) e recálculo agendado do decaimento temporal.
* **Rede de Apoio e Capacitação:** indicação automática do ponto de acolhimento mais próximo ou ao longo da rota, cache offline de zonas e abrigos e capacitação presencial dos estabelecimentos parceiros.

