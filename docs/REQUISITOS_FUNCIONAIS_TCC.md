# Requisitos Funcionais — Sistur (Tour Explorer Hub)

Documento de requisitos funcionais do sistema para Trabalho de Conclusão de Curso (TCC).

---

## 1. Autenticação e Autorização

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF01 | Login e sessão | O sistema deve permitir autenticação de utilizadores e manutenção de sessão. |
| RF02 | Perfis de acesso | O sistema deve suportar três perfis: **Cliente**, **Agente** e **Administrador**, com permissões distintas. |
| RF03 | Troca de perfil (Role Switcher) | Utilizadores autorizados devem poder alternar entre perfis (ex.: admin visualizar como agente ou cliente) para testes ou suporte. |
| RF04 | Controlo de permissões por rota | O menu lateral e o acesso às páginas devem ser filtrados conforme as permissões do perfil atual (view_dashboard, view_customers, manage_inventory, etc.). |
| RF05 | Gestão de perfil do utilizador | O utilizador autenticado deve poder aceder à página "Meu Perfil" e gerir dados pessoais e preferências (manage_profile). |

---

## 2. Dashboard

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF06 | Visão geral do inventário | O dashboard deve exibir indicadores agregados: total de serviços, voos ativos, hotéis parceiros, taxa de ocupação. |
| RF07 | Tabela de produtos recentes | Deve ser possível visualizar uma tabela resumida dos produtos/serviços no dashboard. |
| RF08 | Ações rápidas | O dashboard deve oferecer atalhos (Quick Actions) para tarefas frequentes. |
| RF09 | Painel de integrações | Exibir estado/configuração de integrações no dashboard (IntegrationsPanel). |

---

## 3. Motor de Reservas (Bookings)

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF10 | Pesquisa de serviços | O utilizador deve poder pesquisar serviços turísticos por destino, datas (check-in/check-out), tipo de produto, preço (min/max), número de hóspedes e ordenação (preço, nome, disponibilidade). |
| RF11 | Filtros avançados | Disponibilizar painel de filtros avançados (SearchFiltersPanel): destino, datas, tipo, faixa de preço (slider), hóspedes, ordenação. |
| RF12 | Resultados de pesquisa | Após aplicar filtros, exibir lista de produtos disponíveis (ProductSearchResults) com opção de selecionar para reserva. |
| RF13 | Assistente de reserva (wizard) | Após seleção de um produto, o sistema deve guiar o utilizador por um fluxo em etapas: Seleção → Viajantes → Extras → Pagamento → Confirmação. |
| RF14 | Etapa de seleção | Na primeira etapa, o utilizador deve escolher variante do produto, datas de check-in/check-out e quantidade. |
| RF15 | Etapa de viajantes | O utilizador deve informar dados dos viajantes (nome, apelido, email, etc.) em quantidade igual à selecionada, com validação. |
| RF16 | Etapa de extras | O utilizador deve poder adicionar serviços extras opcionais à reserva. |
| RF17 | Etapa de pagamento | O utilizador deve confirmar o resumo e simular/concluir o pagamento (incluindo totais com extras). |
| RF18 | Confirmação da reserva | Após conclusão, exibir ecrã de confirmação com dados da reserva criada. |

---

## 4. Minhas Reservas

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF19 | Listagem de reservas do utilizador | O cliente/agente deve ver a lista das suas reservas (Minhas Reservas) com estado (confirmada, pendente, concluída, etc.). |
| RF20 | Detalhe da reserva | Deve ser possível abrir um diálogo com detalhes completos da reserva (BookingDetailsDialog). |
| RF21 | Documentos de viagem | Indicar disponibilidade de voucher, bilhetes e itinerário por reserva. |
| RF22 | Download de documentos | O utilizador deve poder descarregar documentos associados à reserva (quando disponíveis). |

---

## 5. Roteiro Pessoal (Trip Builder)

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF23 | Criação de viagem personalizada | O utilizador deve poder criar uma viagem personalizada com nome, datas, origem, destino e waypoints. |
| RF24 | Mapa da rota | Exibir no mapa (TripMap) a rota entre origem, waypoints e destino. |
| RF25 | Geocodificação de locais | Permitir introduzir locais (ex.: endereços) e obter coordenadas para exibir no mapa (geocoding). |
| RF26 | Construtor de itinerário | Permitir adicionar, editar, reordenar e remover itens do itinerário (ItineraryBuilder, ItineraryControls). |
| RF27 | Sugestões de serviços na rota | O sistema deve sugerir serviços de parceiros próximos à rota (ex.: raio de 5 km) usando dados geográficos (Turf.js). |
| RF28 | Adição de serviços ao itinerário | O utilizador deve poder adicionar serviços sugeridos ao itinerário com custo estimado e estado (reservado/não reservado). |
| RF29 | Persistência de viagens | As viagens criadas e os itinerários devem ser guardados e listados (CRUD de CustomTrip). |

---

## 6. Avaliações (Reviews)

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF30 | Listagem de viagens concluídas | O utilizador deve ver viagens/serviços já concluídos elegíveis para avaliação. |
| RF31 | Submissão de avaliação | O utilizador deve poder classificar (estrelas) e escrever comentário para cada viagem concluída (submit_feedback). |
| RF32 | Visualização de avaliações já feitas | Exibir avaliações já submetidas com data e conteúdo. |

---

## 7. Catálogo de Serviços (Products)

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF33 | Listagem de produtos | Listar todos os serviços (voos, hotéis, carros, atividades, pacotes) com pesquisa, filtro por tipo e por estado. |
| RF34 | Criação de produto | O utilizador com permissão (manage_inventory) deve poder criar novo produto com dados gerais e específicos do tipo. |
| RF35 | Edição de produto | Deve ser possível editar um produto existente. |
| RF36 | Eliminação de produto | Deve ser possível eliminar um produto (com confirmação via DeleteProductDialog). |
| RF37 | Visualização de detalhes | Abrir diálogo com detalhes completos do produto (ProductDetailsDialog). |
| RF38 | Tipos de produto | Suportar tipos: pacote (package), voo (flight), hotel, carro (car), atividade (activity). |
| RF39 | Variantes e preços | Produtos podem ter variantes com modificador de preço, preço por adulto/criança e disponibilidade. |
| RF40 | Localização no mapa | Produtos podem ter localização (lat/lng, nome, endereço) para exibição em mapa. |
| RF41 | Preços sazonais | Suportar preços sazonais (SeasonalPricingTab) com datas e modificador. |
| RF42 | Preços promocionais | Suportar campanhas promocionais (PromotionalPricingTab) com código, tipo de desconto (percentagem/fixo) e limites. |
| RF43 | Regras de disponibilidade | Suportar regras de disponibilidade (AvailabilityRulesTab): blackout, estadia mínima/máxima, antecedência, last minute. |
| RF44 | Itinerário de pacotes | Pacotes podem ter itinerário por dia com atividades (PackageActivitiesTab). |
| RF45 | Campos específicos por tipo | Campos específicos para voo (aeroportos, companhia, duração), hotel, carro, atividade (TypeSpecificFields). |

---

## 8. Clientes (CRM)

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF46 | Listagem de clientes | Listar clientes com pesquisa, filtro por segmento e ordenação (nome, recente, reservas, valor gasto, rating). |
| RF47 | Criação de cliente | Criar novo cliente com dados pessoais e de contacto (manage_customers). |
| RF48 | Edição de cliente | Editar dados de um cliente existente. |
| RF49 | Visualização de detalhes | Abrir diálogo com detalhes do cliente, histórico de interações e feedback (CustomerDetailsDialog). |
| RF50 | Segmentação | Clientes devem ter segmento (ex.: VIP, regular) com estatísticas por segmento (SegmentStatsCard). |
| RF51 | Estatísticas de satisfação | Exibir indicadores de satisfação e feedback (FeedbackStatsCard, getSatisfactionStats). |
| RF52 | Registo de interações | Registo de interações com o cliente (addInteraction, getCustomerInteractions). |
| RF53 | Gestão de feedback | Possibilidade de responder a feedback do cliente (respondToFeedback, getCustomerFeedback). |
| RF54 | Contacto com cliente | Funcionalidade de registar/gerir contacto com o cliente (ContactDialog). |

---

## 9. Gestão Financeira

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF55 | Resumo financeiro | Exibir cartões de resumo (receitas, despesas, saldo, etc.) — FinancialSummaryCards. |
| RF56 | Faturas | Listar faturas e permitir marcar como paga e atualizar estado (InvoicesTable, markInvoiceAsPaid, updateInvoiceStatus). |
| RF57 | Comissões | Listar comissões e permitir aprovar e pagar (CommissionsTable, approveCommission, payCommission). |
| RF58 | Movimentos/transações | Listar movimentos financeiros (TransactionsTable). |
| RF59 | Fluxo de caixa | Gráfico de fluxo de caixa (CashFlowChart). |
| RF60 | Despesas por categoria | Gráfico de despesas por categoria (ExpensesPieChart, getExpensesByCategory). |
| RF61 | Detalhe de fatura e comissão | Diálogos para ver detalhes de fatura (InvoiceDetailsDialog) e comissão (CommissionDetailsDialog). |

---

## 10. Fornecedores (Suppliers)

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF62 | Listagem de fornecedores | Listar fornecedores com pesquisa, filtro por tipo e estado. |
| RF63 | Criação de fornecedor | Criar novo fornecedor (manage_suppliers). |
| RF64 | Edição de fornecedor | Editar dados do fornecedor. |
| RF65 | Eliminação de fornecedor | Eliminar fornecedor (com confirmação). |
| RF66 | Ativar/desativar fornecedor | Alternar estado ativo/inativo (toggleSupplierStatus). |
| RF67 | Detalhes do fornecedor | Diálogo com detalhes, contratos e pagamentos (SupplierDetailsDialog). |
| RF68 | Contratos | Associar contratos ao fornecedor (ContractFormDialog, addContract, getContractsBySupplier). |
| RF69 | Pagamentos a fornecedores | Registo de pagamentos (PaymentFormDialog, addPayment, markPaymentAsPaid, getPaymentsBySupplier). |
| RF70 | Estatísticas de fornecedores | Cartões de estatísticas (SupplierStatsCards, stats). |

---

## 11. Utilizadores e Roles (Gestão)

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF71 | Listagem de utilizadores | Listar utilizadores com pesquisa e filtros por estado e role (view_users). |
| RF72 | Criação de utilizador | Criar novo utilizador (manage_users). |
| RF73 | Edição de utilizador | Editar utilizador. |
| RF74 | Alteração de estado | Ativar/desativar utilizador (changeUserStatus). |
| RF75 | Eliminação de utilizador | Eliminar utilizador com confirmação. |
| RF76 | Detalhes do utilizador | Diálogo com detalhes (UserDetailsDialog). |
| RF77 | Gestão de roles | CRUD de perfis/roles (RolesTable, RoleFormDialog, addRole, updateRole, deleteRole). |
| RF78 | Permissões por role | Cada role tem um conjunto de permissões (getPermissionsByRole, getRoleById). |
| RF79 | Log de auditoria | Listar registos de auditoria por módulo e utilizador (AuditLogsTable, view_audit_logs). |
| RF80 | Estatísticas de utilizadores | Cartões de estatísticas (UserStatsCards, getStats). |

---

## 12. Relatórios

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF81 | Filtro por período | Seleção de período para relatórios (semana, mês, trimestre, ano). |
| RF82 | Dashboard de KPIs | Painel de indicadores-chave (KPIDashboard, filteredKPIs). |
| RF83 | Relatório de vendas | Gráfico e dados de vendas (SalesChart, salesReport). |
| RF84 | Relatório de inventário | Dados por categoria (CategoryPieChart, inventoryReport). |
| RF85 | Relatório de clientes | Estatísticas e tabela de maiores gastadores (CustomerStatsCards, TopSpendersTable, customerReport). |
| RF86 | Relatório de campanhas | Desempenho de campanhas (CampaignPerformanceChart, campaignReport). |
| RF87 | Tabela de top produtos | Tabela de produtos mais vendidos (TopProductsTable). |
| RF88 | Exportação de relatórios | Exportar relatórios em PDF e Excel (ReportExportButtons, exportSalesReport, exportInventoryReport, exportCustomerReport, exportCampaignReport) — export_reports. |

---

## 13. Perfil do Utilizador

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF89 | Dados pessoais | Visualizar e editar nome, email, telefone, morada, data de nascimento, nacionalidade, passaporte. |
| RF90 | Preferências | Configurar notificações (email, SMS, marketing), idioma e moeda. |
| RF91 | Guardar alterações | Persistir alterações de perfil e preferências com feedback (toast). |

---

## 14. Requisitos Transversais

| ID | Requisito | Descrição |
|----|-----------|-----------|
| RF92 | Navegação por menu | Menu lateral (Sidebar) com itens organizados por secção e visibilidade conforme permissões. |
| RF93 | Cabeçalho | Cabeçalho (Header) com contexto da aplicação e possivelmente troca de perfil. |
| RF94 | Moeda | Valores monetários exibidos em moeda configurável (ex.: AOA — Kwanzas), com formatação (formatCurrency). |
| RF95 | Datas e idioma | Datas formatadas (ex.: date-fns com locale pt). |
| RF96 | Feedback ao utilizador | Uso de toasts/notificações para sucesso e erro (sonner, useToast). |
| RF97 | Validação de formulários | Validação de formulários (react-hook-form, zod) em fluxos de reserva, perfil, clientes, produtos, etc. |
| RF98 | Tratamento de rotas inexistentes | Página 404 (NotFound) para rotas não definidas. |

---

## Resumo por Módulo

| Módulo | Quantidade de RFs |
|--------|-------------------|
| Autenticação e Autorização | 5 |
| Dashboard | 4 |
| Motor de Reservas | 9 |
| Minhas Reservas | 4 |
| Roteiro Pessoal (Trip Builder) | 7 |
| Avaliações | 3 |
| Catálogo de Serviços | 13 |
| Clientes (CRM) | 9 |
| Gestão Financeira | 7 |
| Fornecedores | 9 |
| Utilizadores e Roles | 10 |
| Relatórios | 8 |
| Perfil | 3 |
| Transversais | 7 |
| **Total** | **98** |

---

*Documento gerado com base na análise do código-fonte do projeto Tour Explorer Hub (Sistur).*
