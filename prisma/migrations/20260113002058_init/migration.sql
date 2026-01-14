-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "senha_hash" VARCHAR(255) NOT NULL,
    "cpf" VARCHAR(14),
    "telefone" VARCHAR(20),
    "tipo" VARCHAR(20) NOT NULL DEFAULT 'operador',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "ultimo_acesso" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessoes" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER,
    "token" VARCHAR(255) NOT NULL,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "expira_em" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sessoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logs_atividades" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER,
    "acao" VARCHAR(100) NOT NULL,
    "tabela_afetada" VARCHAR(50),
    "registro_id" INTEGER,
    "dados_anteriores" JSONB,
    "dados_novos" JSONB,
    "ip_address" VARCHAR(45),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "logs_atividades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "concessionarias" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(200) NOT NULL,
    "cnpj" VARCHAR(18) NOT NULL,
    "endereco" TEXT,
    "cidade" VARCHAR(100),
    "estado" VARCHAR(2),
    "cep" VARCHAR(10),
    "telefone" VARCHAR(20),
    "email" VARCHAR(100),
    "contato_responsavel" VARCHAR(100),
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_por" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "concessionarias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "peliculas" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "codigo" VARCHAR(50) NOT NULL,
    "descricao" TEXT,
    "categoria" VARCHAR(50),
    "preco_unitario" DECIMAL(10,2) NOT NULL,
    "preco_custo" DECIMAL(10,2),
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_por" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "peliculas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estoque_central" (
    "id" SERIAL NOT NULL,
    "pelicula_id" INTEGER,
    "quantidade" INTEGER NOT NULL DEFAULT 0,
    "quantidade_minima" INTEGER DEFAULT 10,
    "quantidade_maxima" INTEGER DEFAULT 100,
    "localizacao" VARCHAR(100),
    "ultima_atualizacao" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "estoque_central_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tecnicos" (
    "id" SERIAL NOT NULL,
    "usuario_id" INTEGER,
    "nome" VARCHAR(100) NOT NULL,
    "cpf" VARCHAR(14) NOT NULL,
    "telefone" VARCHAR(20),
    "email" VARCHAR(100),
    "especialidade" VARCHAR(100),
    "comissao_percentual" DECIMAL(5,2) DEFAULT 10.00,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_por" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tecnicos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos" (
    "id" SERIAL NOT NULL,
    "concessionaria_id" INTEGER,
    "numero_pedido" VARCHAR(50) NOT NULL,
    "data_pedido" DATE NOT NULL,
    "data_entrega_prevista" DATE,
    "status" VARCHAR(20) DEFAULT 'pendente',
    "valor_total" DECIMAL(10,2),
    "observacoes" TEXT,
    "criado_por" INTEGER,
    "aprovado_por" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos_itens" (
    "id" SERIAL NOT NULL,
    "pedido_id" INTEGER,
    "pelicula_id" INTEGER,
    "quantidade" INTEGER NOT NULL,
    "preco_unitario" DECIMAL(10,2) NOT NULL,
    "desconto_percentual" DECIMAL(5,2) DEFAULT 0,
    "subtotal" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pedidos_itens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notas_fiscais" (
    "id" SERIAL NOT NULL,
    "pedido_id" INTEGER,
    "concessionaria_id" INTEGER,
    "numero_nf" VARCHAR(50) NOT NULL,
    "serie" VARCHAR(10),
    "data_emissao" DATE NOT NULL,
    "valor_produtos" DECIMAL(10,2) NOT NULL,
    "valor_desconto" DECIMAL(10,2) DEFAULT 0,
    "valor_total" DECIMAL(10,2) NOT NULL,
    "chave_acesso" VARCHAR(44),
    "xml_path" TEXT,
    "pdf_path" TEXT,
    "emitido_por" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notas_fiscais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estoque_concessionaria" (
    "id" SERIAL NOT NULL,
    "concessionaria_id" INTEGER,
    "pelicula_id" INTEGER,
    "quantidade" INTEGER NOT NULL DEFAULT 0,
    "quantidade_minima" INTEGER DEFAULT 5,
    "ultima_entrada" DATE,
    "ultima_saida" DATE,
    "ultima_atualizacao" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "estoque_concessionaria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ordens_servico" (
    "id" SERIAL NOT NULL,
    "concessionaria_id" INTEGER,
    "tecnico_id" INTEGER,
    "numero_os" VARCHAR(50) NOT NULL,
    "data_agendamento" DATE,
    "data_servico" DATE NOT NULL,
    "hora_inicio" TIME,
    "hora_fim" TIME,
    "veiculo_marca" VARCHAR(50),
    "veiculo_modelo" VARCHAR(100),
    "veiculo_placa" VARCHAR(10),
    "veiculo_ano" INTEGER,
    "veiculo_cor" VARCHAR(30),
    "cliente_nome" VARCHAR(100),
    "cliente_telefone" VARCHAR(20),
    "status" VARCHAR(20) DEFAULT 'agendada',
    "valor_servico" DECIMAL(10,2),
    "observacoes" TEXT,
    "fotos_antes" TEXT[],
    "fotos_depois" TEXT[],
    "criado_por" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ordens_servico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ordens_servico_itens" (
    "id" SERIAL NOT NULL,
    "os_id" INTEGER,
    "pelicula_id" INTEGER,
    "quantidade" INTEGER NOT NULL,
    "area_aplicada" VARCHAR(100),
    "observacao" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ordens_servico_itens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estoque_movimentacoes" (
    "id" SERIAL NOT NULL,
    "tipo_estoque" VARCHAR(20) NOT NULL,
    "estoque_central_id" INTEGER,
    "concessionaria_id" INTEGER,
    "pelicula_id" INTEGER,
    "tipo_movimentacao" VARCHAR(20) NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "saldo_anterior" INTEGER NOT NULL,
    "saldo_atual" INTEGER NOT NULL,
    "motivo" VARCHAR(100),
    "nota_fiscal_id" INTEGER,
    "os_id" INTEGER,
    "pedido_id" INTEGER,
    "lote" VARCHAR(50),
    "data_validade" DATE,
    "observacao" TEXT,
    "usuario_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "estoque_movimentacoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_cpf_key" ON "usuarios"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "sessoes_token_key" ON "sessoes"("token");

-- CreateIndex
CREATE UNIQUE INDEX "concessionarias_cnpj_key" ON "concessionarias"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "peliculas_codigo_key" ON "peliculas"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "estoque_central_pelicula_id_key" ON "estoque_central"("pelicula_id");

-- CreateIndex
CREATE UNIQUE INDEX "tecnicos_usuario_id_key" ON "tecnicos"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "tecnicos_cpf_key" ON "tecnicos"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_numero_pedido_key" ON "pedidos"("numero_pedido");

-- CreateIndex
CREATE UNIQUE INDEX "notas_fiscais_numero_nf_key" ON "notas_fiscais"("numero_nf");

-- CreateIndex
CREATE UNIQUE INDEX "estoque_concessionaria_concessionaria_id_pelicula_id_key" ON "estoque_concessionaria"("concessionaria_id", "pelicula_id");

-- CreateIndex
CREATE UNIQUE INDEX "ordens_servico_numero_os_key" ON "ordens_servico"("numero_os");

-- AddForeignKey
ALTER TABLE "sessoes" ADD CONSTRAINT "sessoes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "logs_atividades" ADD CONSTRAINT "logs_atividades_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "concessionarias" ADD CONSTRAINT "concessionarias_criado_por_fkey" FOREIGN KEY ("criado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peliculas" ADD CONSTRAINT "peliculas_criado_por_fkey" FOREIGN KEY ("criado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_central" ADD CONSTRAINT "estoque_central_pelicula_id_fkey" FOREIGN KEY ("pelicula_id") REFERENCES "peliculas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tecnicos" ADD CONSTRAINT "tecnicos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tecnicos" ADD CONSTRAINT "tecnicos_criado_por_fkey" FOREIGN KEY ("criado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_concessionaria_id_fkey" FOREIGN KEY ("concessionaria_id") REFERENCES "concessionarias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_criado_por_fkey" FOREIGN KEY ("criado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_aprovado_por_fkey" FOREIGN KEY ("aprovado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_itens" ADD CONSTRAINT "pedidos_itens_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_itens" ADD CONSTRAINT "pedidos_itens_pelicula_id_fkey" FOREIGN KEY ("pelicula_id") REFERENCES "peliculas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notas_fiscais" ADD CONSTRAINT "notas_fiscais_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notas_fiscais" ADD CONSTRAINT "notas_fiscais_concessionaria_id_fkey" FOREIGN KEY ("concessionaria_id") REFERENCES "concessionarias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notas_fiscais" ADD CONSTRAINT "notas_fiscais_emitido_por_fkey" FOREIGN KEY ("emitido_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_concessionaria" ADD CONSTRAINT "estoque_concessionaria_concessionaria_id_fkey" FOREIGN KEY ("concessionaria_id") REFERENCES "concessionarias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_concessionaria" ADD CONSTRAINT "estoque_concessionaria_pelicula_id_fkey" FOREIGN KEY ("pelicula_id") REFERENCES "peliculas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_concessionaria_id_fkey" FOREIGN KEY ("concessionaria_id") REFERENCES "concessionarias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_tecnico_id_fkey" FOREIGN KEY ("tecnico_id") REFERENCES "tecnicos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_criado_por_fkey" FOREIGN KEY ("criado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico_itens" ADD CONSTRAINT "ordens_servico_itens_os_id_fkey" FOREIGN KEY ("os_id") REFERENCES "ordens_servico"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordens_servico_itens" ADD CONSTRAINT "ordens_servico_itens_pelicula_id_fkey" FOREIGN KEY ("pelicula_id") REFERENCES "peliculas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_movimentacoes" ADD CONSTRAINT "estoque_movimentacoes_estoque_central_id_fkey" FOREIGN KEY ("estoque_central_id") REFERENCES "estoque_central"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_movimentacoes" ADD CONSTRAINT "estoque_movimentacoes_concessionaria_id_fkey" FOREIGN KEY ("concessionaria_id") REFERENCES "concessionarias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_movimentacoes" ADD CONSTRAINT "estoque_movimentacoes_pelicula_id_fkey" FOREIGN KEY ("pelicula_id") REFERENCES "peliculas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_movimentacoes" ADD CONSTRAINT "estoque_movimentacoes_nota_fiscal_id_fkey" FOREIGN KEY ("nota_fiscal_id") REFERENCES "notas_fiscais"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_movimentacoes" ADD CONSTRAINT "estoque_movimentacoes_os_id_fkey" FOREIGN KEY ("os_id") REFERENCES "ordens_servico"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_movimentacoes" ADD CONSTRAINT "estoque_movimentacoes_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estoque_movimentacoes" ADD CONSTRAINT "estoque_movimentacoes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
