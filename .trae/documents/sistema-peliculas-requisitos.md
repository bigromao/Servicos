## 1. Visão Geral do Produto

Sistema completo de gestão de estoque e serviços para empresas de películas automotivas. Controla estoque central e por concessionárias, gerencia pedidos, emite notas fiscais e controla ordens de serviço com rastreabilidade total.

- Resolve o problema de controle duplo de estoque (central + concessionárias)
- Permite rastreabilidade completa de todas as operações
- Automatiza o fluxo de vendas e serviços

## 2. Funcionalidades Principais

### 2.1 Papéis de Usuário

| Papel | Método de Registro | Permissões Principais |
|-------|-------------------|----------------------|
| Administrador | Cadastro interno inicial | Acesso total a todas as funcionalidades |
| Gerente | Cadastro por administrador | Gerenciar concessionárias, pedidos, estoque |
| Operador | Cadastro por administrador/gerente | Criar pedidos, emitir notas, consultar estoque |
| Técnico | Cadastro vinculado a usuário | Visualizar ordens de serviço, registrar instalações |

### 2.2 Módulos de Funcionalidades

Nosso sistema de gestão de películas consiste nas seguintes páginas principais:

1. **Login**: autenticação de usuários com controle de sessão
2. **Dashboard**: métricas principais, alertas de estoque, resumo de atividades
3. **Gestão de Estoque Central**: controle de películas, quantidades, localização
4. **Gestão de Concessionárias**: cadastro e consulta de concessionárias
5. **Pedidos**: criação e acompanhamento de pedidos das concessionárias
6. **Notas Fiscais**: emissão e consulta de notas fiscais
7. **Ordens de Serviço**: criação e gestão de serviços de instalação
8. **Estoque por Concessionária**: consulta de estoque em cada concessionária
9. **Relatórios**: relatórios de vendas, estoque e serviços
10. **Cadastros**: gestão de usuários, técnicos e películas

### 2.3 Detalhamento das Páginas

| Página | Módulo | Descrição da Funcionalidade |
|--------|--------|----------------------------|
| Login | Formulário de autenticação | Validar credenciais, criar sessão, controlar expiração |
| Dashboard | Métricas principais | Exibir total de estoque central, pedidos pendentes, OS do dia |
| Dashboard | Alertas de estoque | Mostrar películas com estoque baixo ou crítico |
| Dashboard | Gráficos de vendas | Apresentar evolução de vendas por período |
| Estoque Central | Lista de películas | Visualizar todas as películas com quantidades e status |
| Estoque Central | Movimentações | Registrar entradas/saídas com motivo e responsável |
| Estoque Central | Ajustes de estoque | Corrigir quantidades com justificativa e aprovação |
| Concessionárias | Lista de concessionárias | Visualizar concessionárias ativas com contatos |
| Concessionárias | Estoque por concessionária | Consultar quantidades de cada película por concessionária |
| Pedidos | Novo pedido | Selecionar concessionária, películas e quantidades |
| Pedidos | Aprovação de pedidos | Revisar e aprovar pedidos com controle de status |
| Notas Fiscais | Emitir NF | Gerar nota fiscal vinculada a pedido aprovado |
| Notas Fiscais | Consultar NF | Buscar notas por número, período ou concessionária |
| Ordens de Serviço | Nova OS | Criar ordem com veículo, cliente, técnico e películas |
| Ordens de Serviço | Execução da OS | Registrar início/fim do serviço com fotos antes/depois |
| Relatórios | Vendas por período | Gerar relatório com filtros de data e concessionária |
| Relatórios | Movimentação de estoque | Listar todas as movimentações com saldos |
| Cadastros | Usuários | Gerenciar acesso e permissões por usuário |
| Cadastros | Técnicos | Cadastrar técnicos com especialidades e comissões |
| Cadastros | Películas | Gerenciar catálogo de produtos com preços e categorias |

## 3. Processos Principais

### Fluxo de Vendas Completo

O processo inicia quando uma concessionária precisa de películas. O operador cria um pedido com os produtos solicitados. O gerente revisa e aprova o pedido, alterando seu status. Após aprovação, o sistema permite emitir a nota fiscal, que automaticamente transfere as películas do estoque central para o estoque da concessionária. Todo o processo é registrado no log de atividades com o usuário responsável.

### Fluxo de Serviço de Instalação

Quando uma concessionária precisa instalar películas em veículos, cria-se uma ordem de serviço. O sistema verifica se há estoque disponível na concessionária antes de permitir a criação. O técnico responsável executa o serviço, registrando horários de início e término, fotos do antes e depois, e as películas utilizadas. Ao concluir a OS, o sistema automaticamente deduz as películas do estoque da concessionária.

### Controle de Estoque Dual

O estoque central pertence à empresa matriz e controla todas as películas disponíveis. Quando uma nota fiscal é emitida, ocorre uma transferência automática para o estoque da concessionária. O sistema mantém histórico completo de todas as movimentações, permitindo rastreabilidade total desde a entrada no estoque central até a instalação final no veículo do cliente.

```mermaid
graph TD
  A[Login] --> B[Dashboard]
  B --> C[Estoque Central]
  B --> D[Concessionárias]
  B --> E[Pedidos]
  C --> F[Movimentações]
  D --> G[Estoque Concessionária]
  E --> H[Aprovação Pedido]
  H --> I[Emitir Nota Fiscal]
  I --> G
  G --> J[Ordem de Serviço]
  J --> K[Executar OS]
  K --> L[Baixa Automática Estoque]
  B --> M[Relatórios]
  B --> N[Cadastros]
```

## 4. Design da Interface do Usuário

### 4.1 Estilo de Design

- **Cores principais**: Azul escuro (#1e40af) para header, cinza claro (#f3f4f6) para fundo
- **Cores secundárias**: Verde (#10b981) para sucesso, vermelho (#ef4444) para alertas
- **Botões**: Estilo arredondado com sombra sutil, hover com transição suave
- **Fonte**: Inter para textos, font-size 14px para tabelas, 16px para formulários
- **Layout**: Baseado em cards com sombra, navegação lateral fixa
- **Ícones**: Heroicons para consistência visual

### 4.2 Visão Geral das Páginas

| Página | Módulo | Elementos de UI |
|--------|--------|----------------|
| Dashboard | Cards de métricas | Cards com bordas arredondadas, ícones coloridos, números grandes |
| Dashboard | Tabelas | Tabelas zebra com hover, ações em dropdown, paginação |
| Estoque | Lista de produtos | Cards de produto com imagem, código, quantidade em destaque |
| Pedidos | Formulário | Steps visuais para progresso do pedido, validação em tempo real |
| Notas Fiscais | Visualização | Layout tipo documento fiscal, campos organizados em seções |
| OS | Formulário | Campos agrupados por seções (veículo, cliente, produtos) |

### 4.3 Responsividade

Design desktop-first com adaptação para tablets e smartphones. Menu lateral se transforma em hamburger no mobile. Tabelas ganham scroll horizontal em telas pequenas. Formulários empilham campos verticalmente no mobile. Botões aumentam tamanho para facilitar toque em dispositivos móveis.