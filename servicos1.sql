--
-- PostgreSQL database dump
--

-- Dumped from database version 14.18
-- Dumped by pg_dump version 14.18

-- Started on 2026-01-14 12:16:28

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'WIN1252';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 3 (class 2615 OID 2200)
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA public;


ALTER SCHEMA public OWNER TO postgres;

--
-- TOC entry 3527 (class 0 OID 0)
-- Dependencies: 3
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS 'standard public schema';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 209 (class 1259 OID 176091)
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- TOC entry 217 (class 1259 OID 176136)
-- Name: concessionarias; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.concessionarias (
    id integer NOT NULL,
    nome character varying(200) NOT NULL,
    cnpj character varying(18) NOT NULL,
    endereco text,
    cidade character varying(100),
    estado character varying(2),
    cep character varying(10),
    telefone character varying(20),
    email character varying(100),
    contato_responsavel character varying(100),
    ativo boolean DEFAULT true NOT NULL,
    criado_por integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.concessionarias OWNER TO postgres;

--
-- TOC entry 216 (class 1259 OID 176135)
-- Name: concessionarias_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.concessionarias_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.concessionarias_id_seq OWNER TO postgres;

--
-- TOC entry 3528 (class 0 OID 0)
-- Dependencies: 216
-- Name: concessionarias_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.concessionarias_id_seq OWNED BY public.concessionarias.id;


--
-- TOC entry 221 (class 1259 OID 176160)
-- Name: estoque_central; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.estoque_central (
    id integer NOT NULL,
    pelicula_id integer,
    quantidade integer DEFAULT 0 NOT NULL,
    quantidade_minima integer DEFAULT 10,
    quantidade_maxima integer DEFAULT 100,
    localizacao character varying(100),
    ultima_atualizacao timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.estoque_central OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 176159)
-- Name: estoque_central_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.estoque_central_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.estoque_central_id_seq OWNER TO postgres;

--
-- TOC entry 3529 (class 0 OID 0)
-- Dependencies: 220
-- Name: estoque_central_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.estoque_central_id_seq OWNED BY public.estoque_central.id;


--
-- TOC entry 231 (class 1259 OID 176213)
-- Name: estoque_concessionaria; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.estoque_concessionaria (
    id integer NOT NULL,
    concessionaria_id integer,
    pelicula_id integer,
    quantidade integer DEFAULT 0 NOT NULL,
    quantidade_minima integer DEFAULT 5,
    ultima_entrada date,
    ultima_saida date,
    ultima_atualizacao timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.estoque_concessionaria OWNER TO postgres;

--
-- TOC entry 230 (class 1259 OID 176212)
-- Name: estoque_concessionaria_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.estoque_concessionaria_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.estoque_concessionaria_id_seq OWNER TO postgres;

--
-- TOC entry 3530 (class 0 OID 0)
-- Dependencies: 230
-- Name: estoque_concessionaria_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.estoque_concessionaria_id_seq OWNED BY public.estoque_concessionaria.id;


--
-- TOC entry 237 (class 1259 OID 176245)
-- Name: estoque_movimentacoes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.estoque_movimentacoes (
    id integer NOT NULL,
    tipo_estoque character varying(20) NOT NULL,
    estoque_central_id integer,
    concessionaria_id integer,
    pelicula_id integer,
    tipo_movimentacao character varying(20) NOT NULL,
    quantidade integer NOT NULL,
    saldo_anterior integer NOT NULL,
    saldo_atual integer NOT NULL,
    motivo character varying(100),
    nota_fiscal_id integer,
    os_id integer,
    pedido_id integer,
    lote character varying(50),
    data_validade date,
    observacao text,
    usuario_id integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.estoque_movimentacoes OWNER TO postgres;

--
-- TOC entry 236 (class 1259 OID 176244)
-- Name: estoque_movimentacoes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.estoque_movimentacoes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.estoque_movimentacoes_id_seq OWNER TO postgres;

--
-- TOC entry 3531 (class 0 OID 0)
-- Dependencies: 236
-- Name: estoque_movimentacoes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.estoque_movimentacoes_id_seq OWNED BY public.estoque_movimentacoes.id;


--
-- TOC entry 215 (class 1259 OID 176126)
-- Name: logs_atividades; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.logs_atividades (
    id integer NOT NULL,
    usuario_id integer,
    acao character varying(100) NOT NULL,
    tabela_afetada character varying(50),
    registro_id integer,
    dados_anteriores jsonb,
    dados_novos jsonb,
    ip_address character varying(45),
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.logs_atividades OWNER TO postgres;

--
-- TOC entry 214 (class 1259 OID 176125)
-- Name: logs_atividades_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.logs_atividades_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.logs_atividades_id_seq OWNER TO postgres;

--
-- TOC entry 3532 (class 0 OID 0)
-- Dependencies: 214
-- Name: logs_atividades_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.logs_atividades_id_seq OWNED BY public.logs_atividades.id;


--
-- TOC entry 229 (class 1259 OID 176202)
-- Name: notas_fiscais; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notas_fiscais (
    id integer NOT NULL,
    pedido_id integer,
    concessionaria_id integer,
    numero_nf character varying(50) NOT NULL,
    serie character varying(10),
    data_emissao date NOT NULL,
    valor_produtos numeric(10,2) NOT NULL,
    valor_desconto numeric(10,2) DEFAULT 0,
    valor_total numeric(10,2) NOT NULL,
    chave_acesso character varying(44),
    xml_path text,
    pdf_path text,
    emitido_por integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.notas_fiscais OWNER TO postgres;

--
-- TOC entry 228 (class 1259 OID 176201)
-- Name: notas_fiscais_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notas_fiscais_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.notas_fiscais_id_seq OWNER TO postgres;

--
-- TOC entry 3533 (class 0 OID 0)
-- Dependencies: 228
-- Name: notas_fiscais_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notas_fiscais_id_seq OWNED BY public.notas_fiscais.id;


--
-- TOC entry 233 (class 1259 OID 176223)
-- Name: ordens_servico; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ordens_servico (
    id integer NOT NULL,
    concessionaria_id integer,
    tecnico_id integer,
    numero_os character varying(50) NOT NULL,
    data_agendamento date,
    data_servico date NOT NULL,
    hora_inicio time without time zone,
    hora_fim time without time zone,
    veiculo_marca character varying(50),
    veiculo_modelo character varying(100),
    veiculo_placa character varying(10),
    veiculo_ano integer,
    veiculo_cor character varying(30),
    cliente_nome character varying(100),
    cliente_telefone character varying(20),
    status character varying(20) DEFAULT 'agendada'::character varying,
    valor_servico numeric(10,2),
    observacoes text,
    fotos_antes text[],
    fotos_depois text[],
    criado_por integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.ordens_servico OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 176222)
-- Name: ordens_servico_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ordens_servico_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.ordens_servico_id_seq OWNER TO postgres;

--
-- TOC entry 3534 (class 0 OID 0)
-- Dependencies: 232
-- Name: ordens_servico_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ordens_servico_id_seq OWNED BY public.ordens_servico.id;


--
-- TOC entry 235 (class 1259 OID 176235)
-- Name: ordens_servico_itens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ordens_servico_itens (
    id integer NOT NULL,
    os_id integer,
    pelicula_id integer,
    quantidade integer NOT NULL,
    area_aplicada character varying(100),
    observacao text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.ordens_servico_itens OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 176234)
-- Name: ordens_servico_itens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ordens_servico_itens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.ordens_servico_itens_id_seq OWNER TO postgres;

--
-- TOC entry 3535 (class 0 OID 0)
-- Dependencies: 234
-- Name: ordens_servico_itens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ordens_servico_itens_id_seq OWNED BY public.ordens_servico_itens.id;


--
-- TOC entry 225 (class 1259 OID 176181)
-- Name: pedidos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pedidos (
    id integer NOT NULL,
    concessionaria_id integer,
    numero_pedido character varying(50) NOT NULL,
    data_pedido date NOT NULL,
    data_entrega_prevista date,
    status character varying(20) DEFAULT 'pendente'::character varying,
    valor_total numeric(10,2),
    observacoes text,
    criado_por integer,
    aprovado_por integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.pedidos OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 176180)
-- Name: pedidos_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pedidos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.pedidos_id_seq OWNER TO postgres;

--
-- TOC entry 3536 (class 0 OID 0)
-- Dependencies: 224
-- Name: pedidos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pedidos_id_seq OWNED BY public.pedidos.id;


--
-- TOC entry 227 (class 1259 OID 176193)
-- Name: pedidos_itens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pedidos_itens (
    id integer NOT NULL,
    pedido_id integer,
    pelicula_id integer,
    quantidade integer NOT NULL,
    preco_unitario numeric(10,2) NOT NULL,
    desconto_percentual numeric(5,2) DEFAULT 0,
    subtotal numeric(10,2) NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.pedidos_itens OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 176192)
-- Name: pedidos_itens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pedidos_itens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.pedidos_itens_id_seq OWNER TO postgres;

--
-- TOC entry 3537 (class 0 OID 0)
-- Dependencies: 226
-- Name: pedidos_itens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pedidos_itens_id_seq OWNED BY public.pedidos_itens.id;


--
-- TOC entry 219 (class 1259 OID 176148)
-- Name: peliculas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.peliculas (
    id integer NOT NULL,
    nome character varying(100) NOT NULL,
    codigo character varying(50) NOT NULL,
    descricao text,
    categoria character varying(50),
    preco_unitario numeric(10,2) NOT NULL,
    preco_custo numeric(10,2),
    ativo boolean DEFAULT true NOT NULL,
    criado_por integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.peliculas OWNER TO postgres;

--
-- TOC entry 218 (class 1259 OID 176147)
-- Name: peliculas_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.peliculas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.peliculas_id_seq OWNER TO postgres;

--
-- TOC entry 3538 (class 0 OID 0)
-- Dependencies: 218
-- Name: peliculas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.peliculas_id_seq OWNED BY public.peliculas.id;


--
-- TOC entry 213 (class 1259 OID 176116)
-- Name: sessoes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sessoes (
    id integer NOT NULL,
    usuario_id integer,
    token character varying(255) NOT NULL,
    ip_address character varying(45),
    user_agent text,
    expira_em timestamp(3) without time zone NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.sessoes OWNER TO postgres;

--
-- TOC entry 212 (class 1259 OID 176115)
-- Name: sessoes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sessoes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.sessoes_id_seq OWNER TO postgres;

--
-- TOC entry 3539 (class 0 OID 0)
-- Dependencies: 212
-- Name: sessoes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sessoes_id_seq OWNED BY public.sessoes.id;


--
-- TOC entry 223 (class 1259 OID 176171)
-- Name: tecnicos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tecnicos (
    id integer NOT NULL,
    usuario_id integer,
    nome character varying(100) NOT NULL,
    cpf character varying(14) NOT NULL,
    telefone character varying(20),
    email character varying(100),
    especialidade character varying(100),
    comissao_percentual numeric(5,2) DEFAULT 10.00,
    ativo boolean DEFAULT true NOT NULL,
    criado_por integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.tecnicos OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 176170)
-- Name: tecnicos_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tecnicos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.tecnicos_id_seq OWNER TO postgres;

--
-- TOC entry 3540 (class 0 OID 0)
-- Dependencies: 222
-- Name: tecnicos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tecnicos_id_seq OWNED BY public.tecnicos.id;


--
-- TOC entry 211 (class 1259 OID 176103)
-- Name: usuarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nome character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    senha_hash character varying(255) NOT NULL,
    cpf character varying(14),
    telefone character varying(20),
    tipo character varying(20) DEFAULT 'operador'::character varying NOT NULL,
    ativo boolean DEFAULT true NOT NULL,
    ultimo_acesso timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    reset_token character varying(255),
    reset_token_expires timestamp(3) without time zone
);


ALTER TABLE public.usuarios OWNER TO postgres;

--
-- TOC entry 210 (class 1259 OID 176102)
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.usuarios_id_seq OWNER TO postgres;

--
-- TOC entry 3541 (class 0 OID 0)
-- Dependencies: 210
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- TOC entry 3244 (class 2604 OID 176139)
-- Name: concessionarias id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.concessionarias ALTER COLUMN id SET DEFAULT nextval('public.concessionarias_id_seq'::regclass);


--
-- TOC entry 3252 (class 2604 OID 176163)
-- Name: estoque_central id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_central ALTER COLUMN id SET DEFAULT nextval('public.estoque_central_id_seq'::regclass);


--
-- TOC entry 3271 (class 2604 OID 176216)
-- Name: estoque_concessionaria id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_concessionaria ALTER COLUMN id SET DEFAULT nextval('public.estoque_concessionaria_id_seq'::regclass);


--
-- TOC entry 3281 (class 2604 OID 176248)
-- Name: estoque_movimentacoes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes ALTER COLUMN id SET DEFAULT nextval('public.estoque_movimentacoes_id_seq'::regclass);


--
-- TOC entry 3242 (class 2604 OID 176129)
-- Name: logs_atividades id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.logs_atividades ALTER COLUMN id SET DEFAULT nextval('public.logs_atividades_id_seq'::regclass);


--
-- TOC entry 3268 (class 2604 OID 176205)
-- Name: notas_fiscais id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notas_fiscais ALTER COLUMN id SET DEFAULT nextval('public.notas_fiscais_id_seq'::regclass);


--
-- TOC entry 3275 (class 2604 OID 176226)
-- Name: ordens_servico id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico ALTER COLUMN id SET DEFAULT nextval('public.ordens_servico_id_seq'::regclass);


--
-- TOC entry 3279 (class 2604 OID 176238)
-- Name: ordens_servico_itens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico_itens ALTER COLUMN id SET DEFAULT nextval('public.ordens_servico_itens_id_seq'::regclass);


--
-- TOC entry 3261 (class 2604 OID 176184)
-- Name: pedidos id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos ALTER COLUMN id SET DEFAULT nextval('public.pedidos_id_seq'::regclass);


--
-- TOC entry 3265 (class 2604 OID 176196)
-- Name: pedidos_itens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos_itens ALTER COLUMN id SET DEFAULT nextval('public.pedidos_itens_id_seq'::regclass);


--
-- TOC entry 3248 (class 2604 OID 176151)
-- Name: peliculas id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.peliculas ALTER COLUMN id SET DEFAULT nextval('public.peliculas_id_seq'::regclass);


--
-- TOC entry 3240 (class 2604 OID 176119)
-- Name: sessoes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessoes ALTER COLUMN id SET DEFAULT nextval('public.sessoes_id_seq'::regclass);


--
-- TOC entry 3257 (class 2604 OID 176174)
-- Name: tecnicos id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tecnicos ALTER COLUMN id SET DEFAULT nextval('public.tecnicos_id_seq'::regclass);


--
-- TOC entry 3235 (class 2604 OID 176106)
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- TOC entry 3493 (class 0 OID 176091)
-- Dependencies: 209
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
97c53e27-b8ae-41ae-a1c1-e7be14e6471e	8497bd53053f0b9370bed29e23bbc36402e10dd6f46aec19cf3055f8a0716bad	2026-01-12 21:21:00.106914-03	20260113002058_init	\N	\N	2026-01-12 21:20:58.691877-03	1
7ba9dcc1-25d9-45e7-ac58-2d1dc3a61c19	72473d94ce6166ae647b08630c068a0229656cc6248c30092cf3a15a85c86dbc	2026-01-13 00:16:11.94364-03	20260113031611_add_reset_token	\N	\N	2026-01-13 00:16:11.939325-03	1
\.


--
-- TOC entry 3501 (class 0 OID 176136)
-- Dependencies: 217
-- Data for Name: concessionarias; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.concessionarias (id, nome, cnpj, endereco, cidade, estado, cep, telefone, email, contato_responsavel, ativo, criado_por, created_at, updated_at) FROM stdin;
1	REVEMAR PSA	40.070.881/0001-31			\N			\N		t	1	2026-01-14 01:07:58.355	2026-01-14 01:07:58.355
2	MONACO DOCA	18.548.319/0002-00			\N			\N		t	1	2026-01-14 01:09:11.811	2026-01-14 01:09:11.811
3	MONACO BR	18.485.319/0001-11			\N			\N		t	1	2026-01-14 01:09:51.131	2026-01-14 01:09:51.131
\.


--
-- TOC entry 3505 (class 0 OID 176160)
-- Dependencies: 221
-- Data for Name: estoque_central; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.estoque_central (id, pelicula_id, quantidade, quantidade_minima, quantidade_maxima, localizacao, ultima_atualizacao) FROM stdin;
4	4	50	10	100	\N	2026-01-13 00:21:03.06
3	3	40	10	100	\N	2026-01-13 00:21:03.056
5	5	40	10	100	\N	2026-01-13 00:21:03.066
1	1	20	10	100	\N	2026-01-13 00:21:03.044
2	2	30	10	100	\N	2026-01-13 00:21:03.053
\.


--
-- TOC entry 3515 (class 0 OID 176213)
-- Dependencies: 231
-- Data for Name: estoque_concessionaria; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.estoque_concessionaria (id, concessionaria_id, pelicula_id, quantidade, quantidade_minima, ultima_entrada, ultima_saida, ultima_atualizacao) FROM stdin;
1	1	3	10	5	2026-01-14	\N	2026-01-14 01:13:14.318
2	1	5	10	5	2026-01-14	\N	2026-01-14 01:13:14.324
3	3	1	30	5	2026-01-14	\N	2026-01-14 01:13:49.629
4	3	2	20	5	2026-01-14	\N	2026-01-14 01:13:49.635
\.


--
-- TOC entry 3521 (class 0 OID 176245)
-- Dependencies: 237
-- Data for Name: estoque_movimentacoes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) FROM stdin;
1	central	3	\N	3	saida	10	50	40	Emissão de NF 266 - Pedido PED-2026-0002	1	\N	2	\N	\N	\N	1	2026-01-14 01:13:14.311
2	concessionaria	\N	1	3	entrada	10	0	10	Recebimento NF 266	1	\N	2	\N	\N	\N	1	2026-01-14 01:13:14.32
3	central	5	\N	5	saida	10	50	40	Emissão de NF 266 - Pedido PED-2026-0002	1	\N	2	\N	\N	\N	1	2026-01-14 01:13:14.322
4	concessionaria	\N	1	5	entrada	10	0	10	Recebimento NF 266	1	\N	2	\N	\N	\N	1	2026-01-14 01:13:14.325
5	central	1	\N	1	saida	30	50	20	Emissão de NF 261 - Pedido PED-2026-0001	2	\N	1	\N	\N	\N	1	2026-01-14 01:13:49.628
6	concessionaria	\N	3	1	entrada	30	0	30	Recebimento NF 261	2	\N	1	\N	\N	\N	1	2026-01-14 01:13:49.63
7	central	2	\N	2	saida	20	50	30	Emissão de NF 261 - Pedido PED-2026-0001	2	\N	1	\N	\N	\N	1	2026-01-14 01:13:49.633
8	concessionaria	\N	3	2	entrada	20	0	20	Recebimento NF 261	2	\N	1	\N	\N	\N	1	2026-01-14 01:13:49.637
\.


--
-- TOC entry 3499 (class 0 OID 176126)
-- Dependencies: 215
-- Data for Name: logs_atividades; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.logs_atividades (id, usuario_id, acao, tabela_afetada, registro_id, dados_anteriores, dados_novos, ip_address, created_at) FROM stdin;
\.


--
-- TOC entry 3513 (class 0 OID 176202)
-- Dependencies: 229
-- Data for Name: notas_fiscais; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notas_fiscais (id, pedido_id, concessionaria_id, numero_nf, serie, data_emissao, valor_produtos, valor_desconto, valor_total, chave_acesso, xml_path, pdf_path, emitido_por, created_at) FROM stdin;
1	2	1	266	1	2026-01-14	5000.00	0.00	5000.00	\N	\N	\N	1	2026-01-14 01:13:14.278
2	1	3	261	1	2026-01-14	7300.00	0.00	7300.00	\N	\N	\N	1	2026-01-14 01:13:49.625
\.


--
-- TOC entry 3517 (class 0 OID 176223)
-- Dependencies: 233
-- Data for Name: ordens_servico; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ordens_servico (id, concessionaria_id, tecnico_id, numero_os, data_agendamento, data_servico, hora_inicio, hora_fim, veiculo_marca, veiculo_modelo, veiculo_placa, veiculo_ano, veiculo_cor, cliente_nome, cliente_telefone, status, valor_servico, observacoes, fotos_antes, fotos_depois, criado_por, created_at, updated_at) FROM stdin;
1	3	2	OS-2026-00001	\N	2026-01-14	\N	\N	TOYOTA	COROLLA	JTQ-5236	2024	PRATA	Raimundo Souza	91 98522-6369	agendada	\N	\N	\N	\N	1	2026-01-14 01:16:28.564	2026-01-14 01:16:28.564
\.


--
-- TOC entry 3519 (class 0 OID 176235)
-- Dependencies: 235
-- Data for Name: ordens_servico_itens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ordens_servico_itens (id, os_id, pelicula_id, quantidade, area_aplicada, observacao, created_at) FROM stdin;
1	1	1	1	Vidros Laterais	\N	2026-01-14 01:16:28.564
\.


--
-- TOC entry 3509 (class 0 OID 176181)
-- Dependencies: 225
-- Data for Name: pedidos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pedidos (id, concessionaria_id, numero_pedido, data_pedido, data_entrega_prevista, status, valor_total, observacoes, criado_por, aprovado_por, created_at, updated_at) FROM stdin;
2	1	PED-2026-0002	2026-01-14	2026-01-12	faturado	5000.00		1	1	2026-01-14 01:12:08.985	2026-01-14 01:13:14.326
1	3	PED-2026-0001	2026-01-14	2026-01-13	faturado	7300.00		1	1	2026-01-14 01:11:00.853	2026-01-14 01:13:49.638
\.


--
-- TOC entry 3511 (class 0 OID 176193)
-- Dependencies: 227
-- Data for Name: pedidos_itens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pedidos_itens (id, pedido_id, pelicula_id, quantidade, preco_unitario, desconto_percentual, subtotal, created_at) FROM stdin;
1	1	1	30	150.00	0.00	4500.00	2026-01-14 01:11:00.853
2	1	2	20	140.00	0.00	2800.00	2026-01-14 01:11:00.853
3	2	3	10	220.00	0.00	2200.00	2026-01-14 01:12:08.985
4	2	5	10	280.00	0.00	2800.00	2026-01-14 01:12:08.985
\.


--
-- TOC entry 3503 (class 0 OID 176148)
-- Dependencies: 219
-- Data for Name: peliculas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.peliculas (id, nome, codigo, descricao, categoria, preco_unitario, preco_custo, ativo, criado_por, created_at, updated_at) FROM stdin;
1	Professional G5	PROF-G5	Película profissional com 5% de transparência	profissional	150.00	80.00	t	1	2026-01-13 00:21:03.039	2026-01-13 00:21:03.039
2	Professional G20	PROF-G20	Película profissional com 20% de transparência	profissional	140.00	75.00	t	1	2026-01-13 00:21:03.05	2026-01-13 00:21:03.05
3	Nano Ceramic G5	NANO-G5	Película nano cerâmica com 5% de transparência	nano	220.00	120.00	t	1	2026-01-13 00:21:03.055	2026-01-13 00:21:03.055
4	Nano Ceramic G20	NANO-G20	Película nano cerâmica com 20% de transparência	nano	200.00	110.00	t	1	2026-01-13 00:21:03.058	2026-01-13 00:21:03.058
5	Carbon Premium	CARB-PREM	Película carbon premium de alta performance	carbon	280.00	150.00	t	1	2026-01-13 00:21:03.062	2026-01-13 00:21:03.062
\.


--
-- TOC entry 3497 (class 0 OID 176116)
-- Dependencies: 213
-- Data for Name: sessoes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sessoes (id, usuario_id, token, ip_address, user_agent, expira_em, created_at) FROM stdin;
\.


--
-- TOC entry 3507 (class 0 OID 176171)
-- Dependencies: 223
-- Data for Name: tecnicos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tecnicos (id, usuario_id, nome, cpf, telefone, email, especialidade, comissao_percentual, ativo, criado_por, created_at) FROM stdin;
3	\N	DIEGO	333.333.333-33	91 98333-3333	\N	Aplicação de Peliculas	5.00	t	1	2026-01-14 01:04:47.342
1	5	Técnico	111.111.111-11	(11) 99999-9999	tecnico@sistema.com	Instalação de Películas	10.00	t	1	2026-01-13 13:08:37.465
2	6	EDINELSON	222.222.222-22	91 98222-2222	\N	Aplicação de Peliculas	5.00	t	1	2026-01-14 01:03:53.847
\.


--
-- TOC entry 3495 (class 0 OID 176103)
-- Dependencies: 211
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuarios (id, nome, email, senha_hash, cpf, telefone, tipo, ativo, ultimo_acesso, created_at, updated_at, reset_token, reset_token_expires) FROM stdin;
3	Gerente	gerente@sistema.com	$2a$10$IPDRkLfDN.miSSMLKeJv/ekWYTaWYBNB0X4X.DXQgDP1sdzpZz0iy	\N	\N	gerente	t	2026-01-13 20:11:41.284	2026-01-13 13:08:37.458	2026-01-13 20:11:41.297	\N	\N
4	Operador	operador@sistema.com	$2a$10$IPDRkLfDN.miSSMLKeJv/ekWYTaWYBNB0X4X.DXQgDP1sdzpZz0iy	\N	\N	operador	t	2026-01-13 20:12:17.001	2026-01-13 13:08:37.461	2026-01-13 20:12:17.003	\N	\N
1	Administrador	admin@sistema.com	$2a$10$IPDRkLfDN.miSSMLKeJv/ekWYTaWYBNB0X4X.DXQgDP1sdzpZz0iy	\N	\N	admin	t	2026-01-14 02:23:33.084	2026-01-13 00:21:03.012	2026-01-14 02:23:33.086	\N	\N
5	Técnico	tecnico@sistema.com	$2a$10$IPDRkLfDN.miSSMLKeJv/ekWYTaWYBNB0X4X.DXQgDP1sdzpZz0iy	\N	\N	tecnico	t	2026-01-13 20:14:27.647	2026-01-13 13:08:37.463	2026-01-14 02:24:14.111	\N	\N
6	Edinelson	bigromao@gmail.com	$2a$10$SrHUTG3WdsflYXcldDArdu1XnaIiG0Usrvau22rkNn71KPn5YzHz2	859.632.658-96	9198266-9589	tecnico	t	2026-01-14 02:48:18.851	2026-01-14 00:49:02.997	2026-01-14 02:48:18.853	4d144eee5da504245e3b770d308a29b95f83f3fe	2026-01-14 01:53:06.636
\.


--
-- TOC entry 3542 (class 0 OID 0)
-- Dependencies: 216
-- Name: concessionarias_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.concessionarias_id_seq', 3, true);


--
-- TOC entry 3543 (class 0 OID 0)
-- Dependencies: 220
-- Name: estoque_central_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.estoque_central_id_seq', 5, true);


--
-- TOC entry 3544 (class 0 OID 0)
-- Dependencies: 230
-- Name: estoque_concessionaria_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.estoque_concessionaria_id_seq', 4, true);


--
-- TOC entry 3545 (class 0 OID 0)
-- Dependencies: 236
-- Name: estoque_movimentacoes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.estoque_movimentacoes_id_seq', 8, true);


--
-- TOC entry 3546 (class 0 OID 0)
-- Dependencies: 214
-- Name: logs_atividades_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.logs_atividades_id_seq', 1, false);


--
-- TOC entry 3547 (class 0 OID 0)
-- Dependencies: 228
-- Name: notas_fiscais_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notas_fiscais_id_seq', 2, true);


--
-- TOC entry 3548 (class 0 OID 0)
-- Dependencies: 232
-- Name: ordens_servico_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ordens_servico_id_seq', 1, true);


--
-- TOC entry 3549 (class 0 OID 0)
-- Dependencies: 234
-- Name: ordens_servico_itens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ordens_servico_itens_id_seq', 1, true);


--
-- TOC entry 3550 (class 0 OID 0)
-- Dependencies: 224
-- Name: pedidos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pedidos_id_seq', 2, true);


--
-- TOC entry 3551 (class 0 OID 0)
-- Dependencies: 226
-- Name: pedidos_itens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pedidos_itens_id_seq', 4, true);


--
-- TOC entry 3552 (class 0 OID 0)
-- Dependencies: 218
-- Name: peliculas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.peliculas_id_seq', 5, true);


--
-- TOC entry 3553 (class 0 OID 0)
-- Dependencies: 212
-- Name: sessoes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.sessoes_id_seq', 1, false);


--
-- TOC entry 3554 (class 0 OID 0)
-- Dependencies: 222
-- Name: tecnicos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tecnicos_id_seq', 3, true);


--
-- TOC entry 3555 (class 0 OID 0)
-- Dependencies: 210
-- Name: usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuarios_id_seq', 6, true);


--
-- TOC entry 3284 (class 2606 OID 176099)
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- TOC entry 3296 (class 2606 OID 176146)
-- Name: concessionarias concessionarias_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.concessionarias
    ADD CONSTRAINT concessionarias_pkey PRIMARY KEY (id);


--
-- TOC entry 3302 (class 2606 OID 176169)
-- Name: estoque_central estoque_central_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_central
    ADD CONSTRAINT estoque_central_pkey PRIMARY KEY (id);


--
-- TOC entry 3317 (class 2606 OID 176221)
-- Name: estoque_concessionaria estoque_concessionaria_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_concessionaria
    ADD CONSTRAINT estoque_concessionaria_pkey PRIMARY KEY (id);


--
-- TOC entry 3324 (class 2606 OID 176253)
-- Name: estoque_movimentacoes estoque_movimentacoes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes
    ADD CONSTRAINT estoque_movimentacoes_pkey PRIMARY KEY (id);


--
-- TOC entry 3293 (class 2606 OID 176134)
-- Name: logs_atividades logs_atividades_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.logs_atividades
    ADD CONSTRAINT logs_atividades_pkey PRIMARY KEY (id);


--
-- TOC entry 3314 (class 2606 OID 176211)
-- Name: notas_fiscais notas_fiscais_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notas_fiscais
    ADD CONSTRAINT notas_fiscais_pkey PRIMARY KEY (id);


--
-- TOC entry 3322 (class 2606 OID 176243)
-- Name: ordens_servico_itens ordens_servico_itens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico_itens
    ADD CONSTRAINT ordens_servico_itens_pkey PRIMARY KEY (id);


--
-- TOC entry 3320 (class 2606 OID 176233)
-- Name: ordens_servico ordens_servico_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico
    ADD CONSTRAINT ordens_servico_pkey PRIMARY KEY (id);


--
-- TOC entry 3311 (class 2606 OID 176200)
-- Name: pedidos_itens pedidos_itens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos_itens
    ADD CONSTRAINT pedidos_itens_pkey PRIMARY KEY (id);


--
-- TOC entry 3309 (class 2606 OID 176191)
-- Name: pedidos pedidos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_pkey PRIMARY KEY (id);


--
-- TOC entry 3299 (class 2606 OID 176158)
-- Name: peliculas peliculas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.peliculas
    ADD CONSTRAINT peliculas_pkey PRIMARY KEY (id);


--
-- TOC entry 3290 (class 2606 OID 176124)
-- Name: sessoes sessoes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessoes
    ADD CONSTRAINT sessoes_pkey PRIMARY KEY (id);


--
-- TOC entry 3305 (class 2606 OID 176179)
-- Name: tecnicos tecnicos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tecnicos
    ADD CONSTRAINT tecnicos_pkey PRIMARY KEY (id);


--
-- TOC entry 3288 (class 2606 OID 176114)
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- TOC entry 3294 (class 1259 OID 176257)
-- Name: concessionarias_cnpj_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX concessionarias_cnpj_key ON public.concessionarias USING btree (cnpj);


--
-- TOC entry 3300 (class 1259 OID 176259)
-- Name: estoque_central_pelicula_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX estoque_central_pelicula_id_key ON public.estoque_central USING btree (pelicula_id);


--
-- TOC entry 3315 (class 1259 OID 176264)
-- Name: estoque_concessionaria_concessionaria_id_pelicula_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX estoque_concessionaria_concessionaria_id_pelicula_id_key ON public.estoque_concessionaria USING btree (concessionaria_id, pelicula_id);


--
-- TOC entry 3312 (class 1259 OID 176263)
-- Name: notas_fiscais_numero_nf_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX notas_fiscais_numero_nf_key ON public.notas_fiscais USING btree (numero_nf);


--
-- TOC entry 3318 (class 1259 OID 176265)
-- Name: ordens_servico_numero_os_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ordens_servico_numero_os_key ON public.ordens_servico USING btree (numero_os);


--
-- TOC entry 3307 (class 1259 OID 176262)
-- Name: pedidos_numero_pedido_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX pedidos_numero_pedido_key ON public.pedidos USING btree (numero_pedido);


--
-- TOC entry 3297 (class 1259 OID 176258)
-- Name: peliculas_codigo_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX peliculas_codigo_key ON public.peliculas USING btree (codigo);


--
-- TOC entry 3291 (class 1259 OID 176256)
-- Name: sessoes_token_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX sessoes_token_key ON public.sessoes USING btree (token);


--
-- TOC entry 3303 (class 1259 OID 176261)
-- Name: tecnicos_cpf_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX tecnicos_cpf_key ON public.tecnicos USING btree (cpf);


--
-- TOC entry 3306 (class 1259 OID 176260)
-- Name: tecnicos_usuario_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX tecnicos_usuario_id_key ON public.tecnicos USING btree (usuario_id);


--
-- TOC entry 3285 (class 1259 OID 176255)
-- Name: usuarios_cpf_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX usuarios_cpf_key ON public.usuarios USING btree (cpf);


--
-- TOC entry 3286 (class 1259 OID 176254)
-- Name: usuarios_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX usuarios_email_key ON public.usuarios USING btree (email);


--
-- TOC entry 3327 (class 2606 OID 176276)
-- Name: concessionarias concessionarias_criado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.concessionarias
    ADD CONSTRAINT concessionarias_criado_por_fkey FOREIGN KEY (criado_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3329 (class 2606 OID 176286)
-- Name: estoque_central estoque_central_pelicula_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_central
    ADD CONSTRAINT estoque_central_pelicula_id_fkey FOREIGN KEY (pelicula_id) REFERENCES public.peliculas(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3340 (class 2606 OID 176341)
-- Name: estoque_concessionaria estoque_concessionaria_concessionaria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_concessionaria
    ADD CONSTRAINT estoque_concessionaria_concessionaria_id_fkey FOREIGN KEY (concessionaria_id) REFERENCES public.concessionarias(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3341 (class 2606 OID 176346)
-- Name: estoque_concessionaria estoque_concessionaria_pelicula_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_concessionaria
    ADD CONSTRAINT estoque_concessionaria_pelicula_id_fkey FOREIGN KEY (pelicula_id) REFERENCES public.peliculas(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3348 (class 2606 OID 176381)
-- Name: estoque_movimentacoes estoque_movimentacoes_concessionaria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes
    ADD CONSTRAINT estoque_movimentacoes_concessionaria_id_fkey FOREIGN KEY (concessionaria_id) REFERENCES public.concessionarias(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3347 (class 2606 OID 176376)
-- Name: estoque_movimentacoes estoque_movimentacoes_estoque_central_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes
    ADD CONSTRAINT estoque_movimentacoes_estoque_central_id_fkey FOREIGN KEY (estoque_central_id) REFERENCES public.estoque_central(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3350 (class 2606 OID 176391)
-- Name: estoque_movimentacoes estoque_movimentacoes_nota_fiscal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes
    ADD CONSTRAINT estoque_movimentacoes_nota_fiscal_id_fkey FOREIGN KEY (nota_fiscal_id) REFERENCES public.notas_fiscais(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3351 (class 2606 OID 176396)
-- Name: estoque_movimentacoes estoque_movimentacoes_os_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes
    ADD CONSTRAINT estoque_movimentacoes_os_id_fkey FOREIGN KEY (os_id) REFERENCES public.ordens_servico(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3352 (class 2606 OID 176401)
-- Name: estoque_movimentacoes estoque_movimentacoes_pedido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes
    ADD CONSTRAINT estoque_movimentacoes_pedido_id_fkey FOREIGN KEY (pedido_id) REFERENCES public.pedidos(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3349 (class 2606 OID 176386)
-- Name: estoque_movimentacoes estoque_movimentacoes_pelicula_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes
    ADD CONSTRAINT estoque_movimentacoes_pelicula_id_fkey FOREIGN KEY (pelicula_id) REFERENCES public.peliculas(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3353 (class 2606 OID 176406)
-- Name: estoque_movimentacoes estoque_movimentacoes_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.estoque_movimentacoes
    ADD CONSTRAINT estoque_movimentacoes_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3326 (class 2606 OID 176271)
-- Name: logs_atividades logs_atividades_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.logs_atividades
    ADD CONSTRAINT logs_atividades_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3338 (class 2606 OID 176331)
-- Name: notas_fiscais notas_fiscais_concessionaria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notas_fiscais
    ADD CONSTRAINT notas_fiscais_concessionaria_id_fkey FOREIGN KEY (concessionaria_id) REFERENCES public.concessionarias(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3339 (class 2606 OID 176336)
-- Name: notas_fiscais notas_fiscais_emitido_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notas_fiscais
    ADD CONSTRAINT notas_fiscais_emitido_por_fkey FOREIGN KEY (emitido_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3337 (class 2606 OID 176326)
-- Name: notas_fiscais notas_fiscais_pedido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notas_fiscais
    ADD CONSTRAINT notas_fiscais_pedido_id_fkey FOREIGN KEY (pedido_id) REFERENCES public.pedidos(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3342 (class 2606 OID 176351)
-- Name: ordens_servico ordens_servico_concessionaria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico
    ADD CONSTRAINT ordens_servico_concessionaria_id_fkey FOREIGN KEY (concessionaria_id) REFERENCES public.concessionarias(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3344 (class 2606 OID 176361)
-- Name: ordens_servico ordens_servico_criado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico
    ADD CONSTRAINT ordens_servico_criado_por_fkey FOREIGN KEY (criado_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3345 (class 2606 OID 176366)
-- Name: ordens_servico_itens ordens_servico_itens_os_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico_itens
    ADD CONSTRAINT ordens_servico_itens_os_id_fkey FOREIGN KEY (os_id) REFERENCES public.ordens_servico(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 3346 (class 2606 OID 176371)
-- Name: ordens_servico_itens ordens_servico_itens_pelicula_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico_itens
    ADD CONSTRAINT ordens_servico_itens_pelicula_id_fkey FOREIGN KEY (pelicula_id) REFERENCES public.peliculas(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3343 (class 2606 OID 176356)
-- Name: ordens_servico ordens_servico_tecnico_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ordens_servico
    ADD CONSTRAINT ordens_servico_tecnico_id_fkey FOREIGN KEY (tecnico_id) REFERENCES public.tecnicos(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3334 (class 2606 OID 176311)
-- Name: pedidos pedidos_aprovado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_aprovado_por_fkey FOREIGN KEY (aprovado_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3332 (class 2606 OID 176301)
-- Name: pedidos pedidos_concessionaria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_concessionaria_id_fkey FOREIGN KEY (concessionaria_id) REFERENCES public.concessionarias(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3333 (class 2606 OID 176306)
-- Name: pedidos pedidos_criado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos
    ADD CONSTRAINT pedidos_criado_por_fkey FOREIGN KEY (criado_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3335 (class 2606 OID 176316)
-- Name: pedidos_itens pedidos_itens_pedido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos_itens
    ADD CONSTRAINT pedidos_itens_pedido_id_fkey FOREIGN KEY (pedido_id) REFERENCES public.pedidos(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 3336 (class 2606 OID 176321)
-- Name: pedidos_itens pedidos_itens_pelicula_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pedidos_itens
    ADD CONSTRAINT pedidos_itens_pelicula_id_fkey FOREIGN KEY (pelicula_id) REFERENCES public.peliculas(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3328 (class 2606 OID 176281)
-- Name: peliculas peliculas_criado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.peliculas
    ADD CONSTRAINT peliculas_criado_por_fkey FOREIGN KEY (criado_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3325 (class 2606 OID 176266)
-- Name: sessoes sessoes_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessoes
    ADD CONSTRAINT sessoes_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 3331 (class 2606 OID 176296)
-- Name: tecnicos tecnicos_criado_por_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tecnicos
    ADD CONSTRAINT tecnicos_criado_por_fkey FOREIGN KEY (criado_por) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 3330 (class 2606 OID 176291)
-- Name: tecnicos tecnicos_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tecnicos
    ADD CONSTRAINT tecnicos_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


-- Completed on 2026-01-14 12:16:28

--
-- PostgreSQL database dump complete
--

