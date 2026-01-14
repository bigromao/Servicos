## 1. Arquitetura do Sistema

```mermaid
graph TD
  A[Navegador do Usuário] --> B[Aplicação React]
  B --> C[Fastify Backend API]
  C --> D[PostgreSQL Database]
  C --> E[Prisma ORM]
  C --> F[JWT Authentication]
  C --> G[Activity Logger]

  subgraph "Camada de Apresentação"
    B
  end

  subgraph "Camada de Serviço"
    C
    F
    G
  end

  subgraph "Camada de Dados"
    D
    E
  end
```

## 2. Descrição das Tecnologias

- **Frontend**: React@18 + TailwindCSS@3 + Vite
- **Ferramenta de Inicialização**: vite-init
- **Backend**: Fastify@4 + Prisma@5
- **Banco de Dados**: PostgreSQL@15
- **Autenticação**: JWT + bcrypt
- **Validação**: Zod
- **ORM**: Prisma Client

## 3. Definições de Rotas

| Rota | Propósito |
|------|-----------|
| /login | Página de autenticação de usuários |
| /dashboard | Dashboard principal com métricas e alertas |
| /estoque-central | Gestão do estoque principal da empresa |
| /concessionarias | Lista e cadastro de concessionárias |
| /concessionarias/:id/estoque | Visualização de estoque por concessionária |
| /pedidos | Criação e acompanhamento de pedidos |
| /pedidos/:id | Detalhes do pedido e aprovação |
| /notas-fiscais | Emissão e consulta de notas fiscais |
| /ordens-servico | Criação e gestão de ordens de serviço |
| /ordens-servico/:id | Detalhes e execução da OS |
| /relatorios | Geração de relatórios diversos |
| /cadastros/usuarios | Gestão de usuários do sistema |
| /cadastros/tecnicos | Cadastro de técnicos instaladores |
| /cadastros/peliculas | Gestão do catálogo de películas |

## 4. Definições de API

### 4.1 Autenticação

**POST /api/auth/login**

Request:
| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| email | string | sim | Email do usuário |
| senha | string | sim | Senha em texto plano |

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": 1,
    "nome": "Administrador",
    "tipo": "admin",
    "email": "admin@sistema.com"
  }
}
```

**POST /api/auth/logout**

Headers: `Authorization: Bearer {token}`

### 4.2 Gestão de Estoque

**GET /api/estoque-central**

Headers: `Authorization: Bearer {token}`

Response:
```json
{
  "data": [
    {
      "id": 1,
      "pelicula": {
        "id": 1,
        "nome": "Professional G5",
        "codigo": "PROF-G5",
        "categoria": "profissional"
      },
      "quantidade": 50,
      "quantidade_minima": 10,
      "quantidade_maxima": 100,
      "status": "normal",
      "localizacao": "Prateleira A1"
    }
  ]
}
```

**POST /api/estoque-central/movimentacao**

Headers: `Authorization: Bearer {token}`

Request:
| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| pelicula_id | number | sim | ID da película |
| tipo | string | sim | "entrada" ou "saida" |
| quantidade | number | sim | Quantidade a movimentar |
| motivo | string | sim | Justificativa da movimentação |

### 4.3 Pedidos

**POST /api/pedidos**

Headers: `Authorization: Bearer {token}`

Request:
```json
{
  "concessionaria_id": 1,
  "data_entrega_prevista": "2024-01-20",
  "itens": [
    {
      "pelicula_id": 1,
      "quantidade": 10,
      "preco_unitario": 150.00,
      "desconto_percentual": 5
    }
  ]
}
```

**PUT /api/pedidos/:id/aprovar**

Headers: `Authorization: Bearer {token}`

### 4.4 Notas Fiscais

**POST /api/notas-fiscais**

Headers: `Authorization: Bearer {token}`

Request:
```json
{
  "pedido_id": 1,
  "numero_nf": "0001",
  "serie": "1",
  "data_emissao": "2024-01-15",
  "valor_desconto": 75.00
}
```

### 4.5 Ordens de Serviço

**POST /api/ordens-servico**

Headers: `Authorization: Bearer {token}`

Request:
```json
{
  "concessionaria_id": 1,
  "tecnico_id": 1,
  "data_servico": "2024-01-16",
  "hora_inicio": "09:00",
  "hora_fim": "11:00",
  "veiculo": {
    "marca": "Toyota",
    "modelo": "Corolla",
    "placa": "ABC-1234",
    "ano": 2023,
    "cor": "Prata"
  },
  "cliente": {
    "nome": "João Silva",
    "telefone": "(11) 98765-4321"
  },
  "itens": [
    {
      "pelicula_id": 1,
      "quantidade": 1,
      "area_aplicada": "Vidros laterais"
    }
  ]
}
```

## 5. Arquitetura do Servidor

```mermaid
graph TD
  A[Cliente React] --> B[Fastify Routes]
  B --> C[Middleware Layer]
  C --> D[Controllers]
  D --> E[Services]
  E --> F[Prisma Repository]
  F --> G[(PostgreSQL)]
  E --> H[Activity Logger]

  subgraph "Server Architecture"
    B
    C
    D
    E
    F
    H
  end
```

## 6. Modelo de Dados

### 6.1 Definição do Modelo de Dados

```mermaid
erDiagram
  USUARIOS ||--o{ SESSOES : possui
  USUARIOS ||--o{ LOGS_ATIVIDADES : registra
  USUARIOS ||--o{ CONCESSIONARIAS : cria
  USUARIOS ||--o{ PEDIDOS : cria
  USUARIOS ||--o{ NOTAS_FISCAIS : emite
  USUARIOS ||--o{ ORDENS_SERVICO : cria
  
  CONCESSIONARIAS ||--o{ PEDIDOS : faz
  CONCESSIONARIAS ||--o{ ESTOQUE_CONCESSIONARIA : tem
  CONCESSIONARIAS ||--o{ ORDENS_SERVICO : solicita
  CONCESSIONARIAS ||--o{ NOTAS_FISCAIS : recebe
  
  PELICULAS ||--o{ ESTOQUE_CENTRAL : compoe
  PELICULAS ||--o{ ESTOQUE_CONCESSIONARIA : compoe
  PELICULAS ||--o{ PEDIDOS_ITENS : compoe
  PELICULAS ||--o{ ORDENS_SERVICO_ITENS : utilizada_em
  
  PEDIDOS ||--o{ PEDIDOS_ITENS : contem
  PEDIDOS ||--o{ NOTAS_FISCAIS : gera
  
  ORDENS_SERVICO ||--o{ ORDENS_SERVICO_ITENS : contem
  
  TECNICOS ||--o{ ORDENS_SERVICO : executa
  TECNICOS }o--|| USUARIOS : e_um
```

### 6.2 Linguagem de Definição de Dados (DDL)

```sql
-- Tabela de Usuários
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  cpf VARCHAR(14) UNIQUE,
  telefone VARCHAR(20),
  tipo VARCHAR(20) NOT NULL DEFAULT 'operador',
  ativo BOOLEAN DEFAULT true,
  ultimo_acesso TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Sessões
CREATE TABLE sessoes (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  expira_em TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Concessionárias
CREATE TABLE concessionarias (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(200) NOT NULL,
  cnpj VARCHAR(18) UNIQUE NOT NULL,
  endereco TEXT,
  cidade VARCHAR(100),
  estado VARCHAR(2),
  cep VARCHAR(10),
  telefone VARCHAR(20),
  email VARCHAR(100),
  contato_responsavel VARCHAR(100),
  ativo BOOLEAN DEFAULT true,
  criado_por INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Películas
CREATE TABLE peliculas (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  codigo VARCHAR(50) UNIQUE NOT NULL,
  descricao TEXT,
  categoria VARCHAR(50),
  preco_unitario DECIMAL(10,2) NOT NULL,
  preco_custo DECIMAL(10,2),
  ativo BOOLEAN DEFAULT true,
  criado_por INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Estoque Central
CREATE TABLE estoque_central (
  id SERIAL PRIMARY KEY,
  pelicula_id INTEGER REFERENCES peliculas(id),
  quantidade INTEGER NOT NULL DEFAULT 0,
  quantidade_minima INTEGER DEFAULT 10,
  quantidade_maxima INTEGER DEFAULT 100,
  localizacao VARCHAR(100),
  ultima_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(pelicula_id)
);

-- Tabela de Técnicos
CREATE TABLE tecnicos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) UNIQUE,
  nome VARCHAR(100) NOT NULL,
  cpf VARCHAR(14) UNIQUE NOT NULL,
  telefone VARCHAR(20),
  email VARCHAR(100),
  especialidade VARCHAR(100),
  comissao_percentual DECIMAL(5,2) DEFAULT 10.00,
  ativo BOOLEAN DEFAULT true,
  criado_por INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Pedidos
CREATE TABLE pedidos (
  id SERIAL PRIMARY KEY,
  concessionaria_id INTEGER REFERENCES concessionarias(id),
  numero_pedido VARCHAR(50) UNIQUE NOT NULL,
  data_pedido DATE NOT NULL,
  data_entrega_prevista DATE,
  status VARCHAR(20) DEFAULT 'pendente',
  valor_total DECIMAL(10,2),
  observacoes TEXT,
  criado_por INTEGER REFERENCES usuarios(id),
  aprovado_por INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Itens do Pedido
CREATE TABLE pedidos_itens (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER REFERENCES pedidos(id) ON DELETE CASCADE,
  pelicula_id INTEGER REFERENCES peliculas(id),
  quantidade INTEGER NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  desconto_percentual DECIMAL(5,2) DEFAULT 0,
  subtotal DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Notas Fiscais
CREATE TABLE notas_fiscais (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER REFERENCES pedidos(id),
  concessionaria_id INTEGER REFERENCES concessionarias(id),
  numero_nf VARCHAR(50) UNIQUE NOT NULL,
  serie VARCHAR(10),
  data_emissao DATE NOT NULL,
  valor_produtos DECIMAL(10,2) NOT NULL,
  valor_desconto DECIMAL(10,2) DEFAULT 0,
  valor_total DECIMAL(10,2) NOT NULL,
  chave_acesso VARCHAR(44),
  xml_path TEXT,
  pdf_path TEXT,
  emitido_por INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Estoque por Concessionária
CREATE TABLE estoque_concessionaria (
  id SERIAL PRIMARY KEY,
  concessionaria_id INTEGER REFERENCES concessionarias(id),
  pelicula_id INTEGER REFERENCES peliculas(id),
  quantidade INTEGER NOT NULL DEFAULT 0,
  quantidade_minima INTEGER DEFAULT 5,
  ultima_entrada DATE,
  ultima_saida DATE,
  ultima_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(concessionaria_id, pelicula_id)
);

-- Tabela de Ordens de Serviço
CREATE TABLE ordens_servico (
  id SERIAL PRIMARY KEY,
  concessionaria_id INTEGER REFERENCES concessionarias(id),
  tecnico_id INTEGER REFERENCES tecnicos(id),
  numero_os VARCHAR(50) UNIQUE NOT NULL,
  data_agendamento DATE,
  data_servico DATE NOT NULL,
  hora_inicio TIME,
  hora_fim TIME,
  veiculo_marca VARCHAR(50),
  veiculo_modelo VARCHAR(100),
  veiculo_placa VARCHAR(10),
  veiculo_ano INTEGER,
  veiculo_cor VARCHAR(30),
  cliente_nome VARCHAR(100),
  cliente_telefone VARCHAR(20),
  status VARCHAR(20) DEFAULT 'agendada',
  valor_servico DECIMAL(10,2),
  observacoes TEXT,
  fotos_antes TEXT[],
  fotos_depois TEXT[],
  criado_por INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Itens da Ordem de Serviço
CREATE TABLE ordens_servico_itens (
  id SERIAL PRIMARY KEY,
  os_id INTEGER REFERENCES ordens_servico(id) ON DELETE CASCADE,
  pelicula_id INTEGER REFERENCES peliculas(id),
  quantidade INTEGER NOT NULL,
  area_aplicada VARCHAR(100),
  observacao TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Movimentações de Estoque
CREATE TABLE estoque_movimentacoes (
  id SERIAL PRIMARY KEY,
  tipo_estoque VARCHAR(20) NOT NULL,
  estoque_central_id INTEGER REFERENCES estoque_central(id),
  concessionaria_id INTEGER REFERENCES concessionarias(id),
  pelicula_id INTEGER REFERENCES peliculas(id),
  tipo_movimentacao VARCHAR(20) NOT NULL,
  quantidade INTEGER NOT NULL,
  saldo_anterior INTEGER NOT NULL,
  saldo_atual INTEGER NOT NULL,
  motivo VARCHAR(100),
  nota_fiscal_id INTEGER REFERENCES notas_fiscais(id),
  os_id INTEGER REFERENCES ordens_servico(id),
  pedido_id INTEGER REFERENCES pedidos(id),
  lote VARCHAR(50),
  data_validade DATE,
  observacao TEXT,
  usuario_id INTEGER REFERENCES usuarios(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Logs de Atividades
CREATE TABLE logs_atividades (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id),
  acao VARCHAR(100) NOT NULL,
  tabela_afetada VARCHAR(50),
  registro_id INTEGER,
  dados_anteriores JSONB,
  dados_novos JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_tipo ON usuarios(tipo);
CREATE INDEX idx_sessoes_token ON sessoes(token);
CREATE INDEX idx_sessoes_expira ON sessoes(expira_em);
CREATE INDEX idx_logs_usuario ON logs_atividades(usuario_id);
CREATE INDEX idx_logs_data ON logs_atividades(created_at);
CREATE INDEX idx_estoque_central_pelicula ON estoque_central(pelicula_id);
CREATE INDEX idx_estoque_concessionaria_conc ON estoque_concessionaria(concessionaria_id);
CREATE INDEX idx_estoque_concessionaria_pel ON estoque_concessionaria(pelicula_id);
CREATE INDEX idx_pedidos_status ON pedidos(status);
CREATE INDEX idx_pedidos_data ON pedidos(data_pedido);
CREATE INDEX idx_pedidos_concessionaria ON pedidos(concessionaria_id);
CREATE INDEX idx_os_concessionaria ON ordens_servico(concessionaria_id);
CREATE INDEX idx_os_tecnico ON ordens_servico(tecnico_id);
CREATE INDEX idx_os_data ON ordens_servico(data_servico);
CREATE INDEX idx_os_status ON ordens_servico(status);
CREATE INDEX idx_movimentacoes_tipo ON estoque_movimentacoes(tipo_movimentacao);
CREATE INDEX idx_movimentacoes_data ON estoque_movimentacoes(created_at);
CREATE INDEX idx_movimentacoes_pelicula ON estoque_movimentacoes(pelicula_id);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = CURRENT_TIMESTAMP;
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_concessionarias_updated_at BEFORE UPDATE ON concessionarias
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_peliculas_updated_at BEFORE UPDATE ON peliculas
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pedidos_updated_at BEFORE UPDATE ON pedidos
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_os_updated_at BEFORE UPDATE ON ordens_servico
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Triggers para estoque
CREATE OR REPLACE FUNCTION update_estoque_timestamp()
RETURNS TRIGGER AS $$
BEGIN
   NEW.ultima_atualizacao = CURRENT_TIMESTAMP;
   RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_estoque_central_timestamp BEFORE UPDATE ON estoque_central
FOR EACH ROW EXECUTE FUNCTION update_estoque_timestamp();

CREATE TRIGGER update_estoque_concessionaria_timestamp BEFORE UPDATE ON estoque_concessionaria
FOR EACH ROW EXECUTE FUNCTION update_estoque_timestamp();

-- Views úteis
CREATE VIEW vw_estoque_central_status AS
SELECT
  ec.id,
  p.nome as pelicula_nome,
  p.codigo as pelicula_codigo,
  ec.quantidade,
  ec.quantidade_minima,
  ec.quantidade_maxima,
  ec.localizacao,
  CASE
    WHEN ec.quantidade <= ec.quantidade_minima THEN 'critico'
    WHEN ec.quantidade <= (ec.quantidade_minima * 1.5) THEN 'baixo'
    WHEN ec.quantidade >= ec.quantidade_maxima THEN 'excesso'
    ELSE 'normal'
  END as status_estoque,
  ec.ultima_atualizacao
FROM estoque_central ec
JOIN peliculas p ON ec.pelicula_id = p.id
WHERE p.ativo = true;

CREATE VIEW vw_estoque_concessionarias AS
SELECT
  ec.id,
  c.nome as concessionaria_nome,
  c.cnpj,
  p.nome as pelicula_nome,
  p.codigo as pelicula_codigo,
  ec.quantidade,
  ec.quantidade_minima,
  CASE
    WHEN ec.quantidade <= ec.quantidade_minima THEN 'baixo'
    ELSE 'normal'
  END as status_estoque,
  ec.ultima_entrada,
  ec.ultima_saida
FROM estoque_concessionaria ec
JOIN concessionarias c ON ec.concessionaria_id = c.id
JOIN peliculas p ON ec.pelicula_id = p.id
WHERE c.ativo = true AND p.ativo = true;

CREATE VIEW vw_relatorio_os AS
SELECT
  os.id,
  os.numero_os,
  os.data_servico,
  c.nome as concessionaria,
  t.nome as tecnico,
  os.veiculo_modelo,
  os.veiculo_placa,
  os.status,
  os.valor_servico,
  COUNT(osi.id) as total_peliculas,
  u.nome as criado_por
FROM ordens_servico os
JOIN concessionarias c ON os.concessionaria_id = c.id
JOIN tecnicos t ON os.tecnico_id = t.id
LEFT JOIN ordens_servico_itens osi ON os.id = osi.os_id
LEFT JOIN usuarios u ON os.criado_por = u.id
GROUP BY os.id, c.nome, t.nome, u.nome;

-- Dados iniciais
INSERT INTO usuarios (nome, email, senha_hash, tipo) VALUES
('Administrador', 'admin@sistema.com', '$2b$10$rKZLvXJZjYGYxF8vQqYxj.X7YxhPJqJxWxY9xVQxZxHxPxJxZxXxJ', 'admin');

INSERT INTO peliculas (nome, codigo, descricao, categoria, preco_unitario, preco_custo, criado_por) VALUES
('Professional G5', 'PROF-G5', 'Película profissional com 5% de transparência', 'profissional', 150.00, 80.00, 1),
('Professional G20', 'PROF-G20', 'Película profissional com 20% de transparência', 'profissional', 140.00, 75.00, 1),
('Nano Ceramic G5', 'NANO-G5', 'Película nano cerâmica com 5% de transparência', 'nano', 220.00, 120.00, 1),
('Nano Ceramic G20', 'NANO-G20', 'Película nano cerâmica com 20% de transparência', 'nano', 200.00, 110.00, 1),
('Carbon Premium', 'CARB-PREM', 'Película carbon premium de alta performance', 'carbon', 280.00, 150.00, 1);

INSERT INTO estoque_central (pelicula_id, quantidade, quantidade_minima, quantidade_maxima) VALUES
(1, 50, 10, 100),
(2, 60, 10, 100),
(3, 40, 10, 80),
(4, 45, 10, 80),
(5, 30, 10, 60);
```