--
-- PostgreSQL database dump
--

-- Dumped from database version 14.18
-- Dumped by pg_dump version 14.18

-- Started on 2026-01-14 12:14:37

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
-- TOC entry 3493 (class 0 OID 176091)
-- Dependencies: 209
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) VALUES ('97c53e27-b8ae-41ae-a1c1-e7be14e6471e', '8497bd53053f0b9370bed29e23bbc36402e10dd6f46aec19cf3055f8a0716bad', '2026-01-12 21:21:00.106914-03', '20260113002058_init', NULL, NULL, '2026-01-12 21:20:58.691877-03', 1);
INSERT INTO public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) VALUES ('7ba9dcc1-25d9-45e7-ac58-2d1dc3a61c19', '72473d94ce6166ae647b08630c068a0229656cc6248c30092cf3a15a85c86dbc', '2026-01-13 00:16:11.94364-03', '20260113031611_add_reset_token', NULL, NULL, '2026-01-13 00:16:11.939325-03', 1);


--
-- TOC entry 3501 (class 0 OID 176136)
-- Dependencies: 217
-- Data for Name: concessionarias; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.concessionarias (id, nome, cnpj, endereco, cidade, estado, cep, telefone, email, contato_responsavel, ativo, criado_por, created_at, updated_at) VALUES (1, 'REVEMAR PSA', '40.070.881/0001-31', '', '', NULL, '', '', NULL, '', true, 1, '2026-01-14 01:07:58.355', '2026-01-14 01:07:58.355');
INSERT INTO public.concessionarias (id, nome, cnpj, endereco, cidade, estado, cep, telefone, email, contato_responsavel, ativo, criado_por, created_at, updated_at) VALUES (2, 'MONACO DOCA', '18.548.319/0002-00', '', '', NULL, '', '', NULL, '', true, 1, '2026-01-14 01:09:11.811', '2026-01-14 01:09:11.811');
INSERT INTO public.concessionarias (id, nome, cnpj, endereco, cidade, estado, cep, telefone, email, contato_responsavel, ativo, criado_por, created_at, updated_at) VALUES (3, 'MONACO BR', '18.485.319/0001-11', '', '', NULL, '', '', NULL, '', true, 1, '2026-01-14 01:09:51.131', '2026-01-14 01:09:51.131');


--
-- TOC entry 3505 (class 0 OID 176160)
-- Dependencies: 221
-- Data for Name: estoque_central; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.estoque_central (id, pelicula_id, quantidade, quantidade_minima, quantidade_maxima, localizacao, ultima_atualizacao) VALUES (4, 4, 50, 10, 100, NULL, '2026-01-13 00:21:03.06');
INSERT INTO public.estoque_central (id, pelicula_id, quantidade, quantidade_minima, quantidade_maxima, localizacao, ultima_atualizacao) VALUES (3, 3, 40, 10, 100, NULL, '2026-01-13 00:21:03.056');
INSERT INTO public.estoque_central (id, pelicula_id, quantidade, quantidade_minima, quantidade_maxima, localizacao, ultima_atualizacao) VALUES (5, 5, 40, 10, 100, NULL, '2026-01-13 00:21:03.066');
INSERT INTO public.estoque_central (id, pelicula_id, quantidade, quantidade_minima, quantidade_maxima, localizacao, ultima_atualizacao) VALUES (1, 1, 20, 10, 100, NULL, '2026-01-13 00:21:03.044');
INSERT INTO public.estoque_central (id, pelicula_id, quantidade, quantidade_minima, quantidade_maxima, localizacao, ultima_atualizacao) VALUES (2, 2, 30, 10, 100, NULL, '2026-01-13 00:21:03.053');


--
-- TOC entry 3515 (class 0 OID 176213)
-- Dependencies: 231
-- Data for Name: estoque_concessionaria; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.estoque_concessionaria (id, concessionaria_id, pelicula_id, quantidade, quantidade_minima, ultima_entrada, ultima_saida, ultima_atualizacao) VALUES (1, 1, 3, 10, 5, '2026-01-14', NULL, '2026-01-14 01:13:14.318');
INSERT INTO public.estoque_concessionaria (id, concessionaria_id, pelicula_id, quantidade, quantidade_minima, ultima_entrada, ultima_saida, ultima_atualizacao) VALUES (2, 1, 5, 10, 5, '2026-01-14', NULL, '2026-01-14 01:13:14.324');
INSERT INTO public.estoque_concessionaria (id, concessionaria_id, pelicula_id, quantidade, quantidade_minima, ultima_entrada, ultima_saida, ultima_atualizacao) VALUES (3, 3, 1, 30, 5, '2026-01-14', NULL, '2026-01-14 01:13:49.629');
INSERT INTO public.estoque_concessionaria (id, concessionaria_id, pelicula_id, quantidade, quantidade_minima, ultima_entrada, ultima_saida, ultima_atualizacao) VALUES (4, 3, 2, 20, 5, '2026-01-14', NULL, '2026-01-14 01:13:49.635');


--
-- TOC entry 3521 (class 0 OID 176245)
-- Dependencies: 237
-- Data for Name: estoque_movimentacoes; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) VALUES (1, 'central', 3, NULL, 3, 'saida', 10, 50, 40, 'Emissão de NF 266 - Pedido PED-2026-0002', 1, NULL, 2, NULL, NULL, NULL, 1, '2026-01-14 01:13:14.311');
INSERT INTO public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) VALUES (2, 'concessionaria', NULL, 1, 3, 'entrada', 10, 0, 10, 'Recebimento NF 266', 1, NULL, 2, NULL, NULL, NULL, 1, '2026-01-14 01:13:14.32');
INSERT INTO public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) VALUES (3, 'central', 5, NULL, 5, 'saida', 10, 50, 40, 'Emissão de NF 266 - Pedido PED-2026-0002', 1, NULL, 2, NULL, NULL, NULL, 1, '2026-01-14 01:13:14.322');
INSERT INTO public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) VALUES (4, 'concessionaria', NULL, 1, 5, 'entrada', 10, 0, 10, 'Recebimento NF 266', 1, NULL, 2, NULL, NULL, NULL, 1, '2026-01-14 01:13:14.325');
INSERT INTO public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) VALUES (5, 'central', 1, NULL, 1, 'saida', 30, 50, 20, 'Emissão de NF 261 - Pedido PED-2026-0001', 2, NULL, 1, NULL, NULL, NULL, 1, '2026-01-14 01:13:49.628');
INSERT INTO public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) VALUES (6, 'concessionaria', NULL, 3, 1, 'entrada', 30, 0, 30, 'Recebimento NF 261', 2, NULL, 1, NULL, NULL, NULL, 1, '2026-01-14 01:13:49.63');
INSERT INTO public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) VALUES (7, 'central', 2, NULL, 2, 'saida', 20, 50, 30, 'Emissão de NF 261 - Pedido PED-2026-0001', 2, NULL, 1, NULL, NULL, NULL, 1, '2026-01-14 01:13:49.633');
INSERT INTO public.estoque_movimentacoes (id, tipo_estoque, estoque_central_id, concessionaria_id, pelicula_id, tipo_movimentacao, quantidade, saldo_anterior, saldo_atual, motivo, nota_fiscal_id, os_id, pedido_id, lote, data_validade, observacao, usuario_id, created_at) VALUES (8, 'concessionaria', NULL, 3, 2, 'entrada', 20, 0, 20, 'Recebimento NF 261', 2, NULL, 1, NULL, NULL, NULL, 1, '2026-01-14 01:13:49.637');


--
-- TOC entry 3499 (class 0 OID 176126)
-- Dependencies: 215
-- Data for Name: logs_atividades; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 3513 (class 0 OID 176202)
-- Dependencies: 229
-- Data for Name: notas_fiscais; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.notas_fiscais (id, pedido_id, concessionaria_id, numero_nf, serie, data_emissao, valor_produtos, valor_desconto, valor_total, chave_acesso, xml_path, pdf_path, emitido_por, created_at) VALUES (1, 2, 1, '266', '1', '2026-01-14', 5000.00, 0.00, 5000.00, NULL, NULL, NULL, 1, '2026-01-14 01:13:14.278');
INSERT INTO public.notas_fiscais (id, pedido_id, concessionaria_id, numero_nf, serie, data_emissao, valor_produtos, valor_desconto, valor_total, chave_acesso, xml_path, pdf_path, emitido_por, created_at) VALUES (2, 1, 3, '261', '1', '2026-01-14', 7300.00, 0.00, 7300.00, NULL, NULL, NULL, 1, '2026-01-14 01:13:49.625');


--
-- TOC entry 3517 (class 0 OID 176223)
-- Dependencies: 233
-- Data for Name: ordens_servico; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.ordens_servico (id, concessionaria_id, tecnico_id, numero_os, data_agendamento, data_servico, hora_inicio, hora_fim, veiculo_marca, veiculo_modelo, veiculo_placa, veiculo_ano, veiculo_cor, cliente_nome, cliente_telefone, status, valor_servico, observacoes, fotos_antes, fotos_depois, criado_por, created_at, updated_at) VALUES (1, 3, 2, 'OS-2026-00001', NULL, '2026-01-14', NULL, NULL, 'TOYOTA', 'COROLLA', 'JTQ-5236', 2024, 'PRATA', 'Raimundo Souza', '91 98522-6369', 'agendada', NULL, NULL, NULL, NULL, 1, '2026-01-14 01:16:28.564', '2026-01-14 01:16:28.564');


--
-- TOC entry 3519 (class 0 OID 176235)
-- Dependencies: 235
-- Data for Name: ordens_servico_itens; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.ordens_servico_itens (id, os_id, pelicula_id, quantidade, area_aplicada, observacao, created_at) VALUES (1, 1, 1, 1, 'Vidros Laterais', NULL, '2026-01-14 01:16:28.564');


--
-- TOC entry 3509 (class 0 OID 176181)
-- Dependencies: 225
-- Data for Name: pedidos; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.pedidos (id, concessionaria_id, numero_pedido, data_pedido, data_entrega_prevista, status, valor_total, observacoes, criado_por, aprovado_por, created_at, updated_at) VALUES (2, 1, 'PED-2026-0002', '2026-01-14', '2026-01-12', 'faturado', 5000.00, '', 1, 1, '2026-01-14 01:12:08.985', '2026-01-14 01:13:14.326');
INSERT INTO public.pedidos (id, concessionaria_id, numero_pedido, data_pedido, data_entrega_prevista, status, valor_total, observacoes, criado_por, aprovado_por, created_at, updated_at) VALUES (1, 3, 'PED-2026-0001', '2026-01-14', '2026-01-13', 'faturado', 7300.00, '', 1, 1, '2026-01-14 01:11:00.853', '2026-01-14 01:13:49.638');


--
-- TOC entry 3511 (class 0 OID 176193)
-- Dependencies: 227
-- Data for Name: pedidos_itens; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.pedidos_itens (id, pedido_id, pelicula_id, quantidade, preco_unitario, desconto_percentual, subtotal, created_at) VALUES (1, 1, 1, 30, 150.00, 0.00, 4500.00, '2026-01-14 01:11:00.853');
INSERT INTO public.pedidos_itens (id, pedido_id, pelicula_id, quantidade, preco_unitario, desconto_percentual, subtotal, created_at) VALUES (2, 1, 2, 20, 140.00, 0.00, 2800.00, '2026-01-14 01:11:00.853');
INSERT INTO public.pedidos_itens (id, pedido_id, pelicula_id, quantidade, preco_unitario, desconto_percentual, subtotal, created_at) VALUES (3, 2, 3, 10, 220.00, 0.00, 2200.00, '2026-01-14 01:12:08.985');
INSERT INTO public.pedidos_itens (id, pedido_id, pelicula_id, quantidade, preco_unitario, desconto_percentual, subtotal, created_at) VALUES (4, 2, 5, 10, 280.00, 0.00, 2800.00, '2026-01-14 01:12:08.985');


--
-- TOC entry 3503 (class 0 OID 176148)
-- Dependencies: 219
-- Data for Name: peliculas; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.peliculas (id, nome, codigo, descricao, categoria, preco_unitario, preco_custo, ativo, criado_por, created_at, updated_at) VALUES (1, 'Professional G5', 'PROF-G5', 'Película profissional com 5% de transparência', 'profissional', 150.00, 80.00, true, 1, '2026-01-13 00:21:03.039', '2026-01-13 00:21:03.039');
INSERT INTO public.peliculas (id, nome, codigo, descricao, categoria, preco_unitario, preco_custo, ativo, criado_por, created_at, updated_at) VALUES (2, 'Professional G20', 'PROF-G20', 'Película profissional com 20% de transparência', 'profissional', 140.00, 75.00, true, 1, '2026-01-13 00:21:03.05', '2026-01-13 00:21:03.05');
INSERT INTO public.peliculas (id, nome, codigo, descricao, categoria, preco_unitario, preco_custo, ativo, criado_por, created_at, updated_at) VALUES (3, 'Nano Ceramic G5', 'NANO-G5', 'Película nano cerâmica com 5% de transparência', 'nano', 220.00, 120.00, true, 1, '2026-01-13 00:21:03.055', '2026-01-13 00:21:03.055');
INSERT INTO public.peliculas (id, nome, codigo, descricao, categoria, preco_unitario, preco_custo, ativo, criado_por, created_at, updated_at) VALUES (4, 'Nano Ceramic G20', 'NANO-G20', 'Película nano cerâmica com 20% de transparência', 'nano', 200.00, 110.00, true, 1, '2026-01-13 00:21:03.058', '2026-01-13 00:21:03.058');
INSERT INTO public.peliculas (id, nome, codigo, descricao, categoria, preco_unitario, preco_custo, ativo, criado_por, created_at, updated_at) VALUES (5, 'Carbon Premium', 'CARB-PREM', 'Película carbon premium de alta performance', 'carbon', 280.00, 150.00, true, 1, '2026-01-13 00:21:03.062', '2026-01-13 00:21:03.062');


--
-- TOC entry 3497 (class 0 OID 176116)
-- Dependencies: 213
-- Data for Name: sessoes; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 3507 (class 0 OID 176171)
-- Dependencies: 223
-- Data for Name: tecnicos; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.tecnicos (id, usuario_id, nome, cpf, telefone, email, especialidade, comissao_percentual, ativo, criado_por, created_at) VALUES (3, NULL, 'DIEGO', '333.333.333-33', '91 98333-3333', NULL, 'Aplicação de Peliculas', 5.00, true, 1, '2026-01-14 01:04:47.342');
INSERT INTO public.tecnicos (id, usuario_id, nome, cpf, telefone, email, especialidade, comissao_percentual, ativo, criado_por, created_at) VALUES (1, 5, 'Técnico', '111.111.111-11', '(11) 99999-9999', 'tecnico@sistema.com', 'Instalação de Películas', 10.00, true, 1, '2026-01-13 13:08:37.465');
INSERT INTO public.tecnicos (id, usuario_id, nome, cpf, telefone, email, especialidade, comissao_percentual, ativo, criado_por, created_at) VALUES (2, 6, 'EDINELSON', '222.222.222-22', '91 98222-2222', NULL, 'Aplicação de Peliculas', 5.00, true, 1, '2026-01-14 01:03:53.847');


--
-- TOC entry 3495 (class 0 OID 176103)
-- Dependencies: 211
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.usuarios (id, nome, email, senha_hash, cpf, telefone, tipo, ativo, ultimo_acesso, created_at, updated_at, reset_token, reset_token_expires) VALUES (3, 'Gerente', 'gerente@sistema.com', '$2a$10$IPDRkLfDN.miSSMLKeJv/ekWYTaWYBNB0X4X.DXQgDP1sdzpZz0iy', NULL, NULL, 'gerente', true, '2026-01-13 20:11:41.284', '2026-01-13 13:08:37.458', '2026-01-13 20:11:41.297', NULL, NULL);
INSERT INTO public.usuarios (id, nome, email, senha_hash, cpf, telefone, tipo, ativo, ultimo_acesso, created_at, updated_at, reset_token, reset_token_expires) VALUES (4, 'Operador', 'operador@sistema.com', '$2a$10$IPDRkLfDN.miSSMLKeJv/ekWYTaWYBNB0X4X.DXQgDP1sdzpZz0iy', NULL, NULL, 'operador', true, '2026-01-13 20:12:17.001', '2026-01-13 13:08:37.461', '2026-01-13 20:12:17.003', NULL, NULL);
INSERT INTO public.usuarios (id, nome, email, senha_hash, cpf, telefone, tipo, ativo, ultimo_acesso, created_at, updated_at, reset_token, reset_token_expires) VALUES (1, 'Administrador', 'admin@sistema.com', '$2a$10$IPDRkLfDN.miSSMLKeJv/ekWYTaWYBNB0X4X.DXQgDP1sdzpZz0iy', NULL, NULL, 'admin', true, '2026-01-14 02:23:33.084', '2026-01-13 00:21:03.012', '2026-01-14 02:23:33.086', NULL, NULL);
INSERT INTO public.usuarios (id, nome, email, senha_hash, cpf, telefone, tipo, ativo, ultimo_acesso, created_at, updated_at, reset_token, reset_token_expires) VALUES (5, 'Técnico', 'tecnico@sistema.com', '$2a$10$IPDRkLfDN.miSSMLKeJv/ekWYTaWYBNB0X4X.DXQgDP1sdzpZz0iy', NULL, NULL, 'tecnico', true, '2026-01-13 20:14:27.647', '2026-01-13 13:08:37.463', '2026-01-14 02:24:14.111', NULL, NULL);
INSERT INTO public.usuarios (id, nome, email, senha_hash, cpf, telefone, tipo, ativo, ultimo_acesso, created_at, updated_at, reset_token, reset_token_expires) VALUES (6, 'Edinelson', 'bigromao@gmail.com', '$2a$10$SrHUTG3WdsflYXcldDArdu1XnaIiG0Usrvau22rkNn71KPn5YzHz2', '859.632.658-96', '9198266-9589', 'tecnico', true, '2026-01-14 02:48:18.851', '2026-01-14 00:49:02.997', '2026-01-14 02:48:18.853', '4d144eee5da504245e3b770d308a29b95f83f3fe', '2026-01-14 01:53:06.636');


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


-- Completed on 2026-01-14 12:14:37

--
-- PostgreSQL database dump complete
--

