# 5. Sistema Integrado de Suporte ao Turismo (Sistur)

Este capítulo apresenta uma visão geral da solução desenvolvida no âmbito do projeto **Tour Explorer Hub**. O **Sistur** é uma plataforma integrada de gestão turística que visa apoiar a catalogação de serviços (pacotes, voos, hotéis, atividades e rent-a-car), o ciclo de **reservas**, a relação com **clientes** e **fornecedores**, a **gestão financeira** e os **relatórios**, com uma área pública (**portal**) para divulgação das ofertas.

O sistema é composto por uma **aplicação web** em React (interface administrativa e fluxos autenticados) e uma **API** em AdonisJS, com autenticação baseada em JWT e permissões por recurso.

---

## 5.1. Aplicação web

Este ponto descreve a aplicação desenvolvida e a forma como os processos de turismo são cobertos na interface.

### 5.1.1. Acesso ao sistema

Para o controlo de acesso ao Sistur adota-se uma abordagem alinhada com o modelo **AAA** (*Authentication, Authorization, Accounting/Auditing*):

- **Autenticação**: o utilizador identifica-se com **correio eletrónico** e **palavra-passe**; em caso de sucesso obtém um token de sessão (JWT) válido para chamadas à API.
- **Autorização**: o acesso a rotas e funcionalidades obedece a uma matriz de **permissões** associadas ao papel (*RBAC* — *Role-Based Access Control*). Os papéis previstos na solução incluem **administrador**, **agente** e **cliente**, cada um com um conjunto distinto de permissões (por exemplo: inventário, reservas, CRM, financeiro, utilizadores, relatórios).
- **Auditoria**: operações relevantes podem ser consultadas através dos **registos de auditoria** na área de gestão de utilizadores (sujeitos à permissão adequada), permitindo um melhor controlo do fluxo de informação.

Para aceder à área interna, o utilizador autentica-se na página dedicada; após sucesso é redirecionado para o destino pretendido (por exemplo o *dashboard*). Os itens do menu lateral só são apresentados quando o utilizador dispõe de pelo menos uma das permissões exigidas por cada entrada.

### 5.1.2. Administrador do sistema

É o perfil (**administrador**) com permissões mais amplas: gestão completa do inventário e preços, fornecedores, utilizadores e papéis, área financeira, relatórios e auditoria, além das capacidades comuns de reserva e perfil.

### 5.1.3. Página de login

Na rota de autenticação, o utilizador pode **iniciar sessão**, **criar conta** (registo) ou solicitar **recuperação de palavra-passe**. Após autenticação válida, o utilizador é encaminhado para a página principal ou para a rota que pretendia aceder antes do login.

*(Figura sugerida: Tela de login / registo — `/auth`.)*

### 5.1.4. Página inicial (*Dashboard*)

Após autenticação, a página inicial (`/`) corresponde ao *dashboard*: primeira interação operacional com indicadores (por exemplo reservas, receitas, produtos e clientes), destaques de catálogo e atalhos para áreas frequentes.

*(Figura sugerida: Página inicial do Sistur.)*

### 5.1.5. Registar utilizador

Na área **Utilizadores**, perfis com permissão de gestão podem **criar contas**, associar **papéis** e definir dados do utilizador. Esta funcionalidade complementa o autoregisto público (cliente) disponível na página de autenticação.

*(Figura sugerida: Adicionar utilizador.)*

### 5.1.6. Listagem do utilizador

Lista os utilizadores administrativos e operacionais (com filtros habituais), permitindo **ativar/desativar**, **editar**, **eliminar** e consultar **detalhes**. Na mesma área pode gerir-se **papéis**, **permissões** e **logs de auditoria**, conforme o nível de acesso.

*(Figura sugerida: Listagem de utilizadores.)*

### 5.1.7. Registar serviço turístico (*produto*)

O registo de um **serviço no catálogo** (produto) concentra-se num formulário estruturado por **separadores** (*tabs*), cobrindo de forma equivalente a um processo em várias etapas:

1. Dados gerais (nome, tipo, descrição, estado, fornecedor, capacidade de grupo).
2. **Tipo de serviço**: pacote, voo, hotel, atividade ou viatura — com campos específicos por tipo.
3. Preços base, variantes e regras de **preço sazonal** / **promocional**.
4. **Disponibilidade** e regras associadas.
5. **Localização** (*picker* com coordenadas e identificação do local).
6. Para **pacotes**: composição (atividades ligadas), **roteiro** por dias e modo de preço.
7. **Imagens** (capa e galeria, conforme configuração).

*(Figuras sugeridas: Dados do pacote; Localização e imagens.)*

### 5.1.8. Listar serviços

A listagem de **Todos os serviços** (`/products`) permite pesquisar e filtrar por tipo e estado, com opções para **ver detalhes**, **editar** e **remover** (sujeito a permissões).

*(Figura sugerida: Listagem do catálogo.)*

### 5.1.9. Detalhes do serviço

O ecrã de detalhes apresenta a informação consolidada do produto: identificação, tipo, preços, disponibilidade, localização, extras configurados e elementos específicos do tipo (por exemplo itinerário de pacote ou dados de hotel).

*(Figura sugerida: Detalhes do produto.)*

### 5.1.10. Geolocalização no catálogo e roteiros

O sistema associa **coordenadas e nome de local** aos serviços através do seletor de localização nos produtos. O **Roteiro pessoal** (`/trip-builder`) permite ao utilizador autenticado trabalhar com mapas e uma linha temporal de itinerário, apoiando a visualização geográfica da viagem planeada.

*(Figura sugerida: Mapa / localização no produto e no construtor de roteiro.)*

### 5.1.11. Registar reserva

No **Motor de reservas** (`/bookings`), o fluxo orienta a seleção de serviços, extras e confirmação — criando o pedido de reserva com a informação necessária ao processo comercial.

*(Figura sugerida: Assistente de reserva.)*

### 5.1.12. Tipos de serviço no catálogo

O catálogo organiza-se por **tipos de produto**: pacote, voo, hotel, atividade e carro. A listagem e os filtros refletem estas categorias, alinhando a oferta à estrutura operacional da agência ou operador.

### 5.1.13. Preços e políticas comerciais

Além do preço base, o sistema suporta **preços sazonais**, **preços promocionais** e **regras de disponibilidade**, configuráveis por produto, permitindo modelar políticas comerciais sem duplicar fichas de serviço.

### 5.1.14. Variantes de serviço

Para produtos que o permitam, podem definir-se **variantes** (por exemplo modalidades ou pacotes derivados) com ajustes de preço e lotação, mantendo uma única ficha principal.

### 5.1.15. Capacidade de grupo

Os produtos podem definir **ocupação mínima e máxima** de grupo, informação relevante para pacotes e atividades coletivas.

### 5.1.16. Registar fornecedor

Na área **Fornecedores** (`/suppliers`), perfis autorizados registem e mantêm entidades parceiras (fornecedores de serviços ligados ao catálogo e operações).

*(Figura sugerida: Formulário de fornecedor.)*

### 5.1.17. Listagem de fornecedores

Lista os fornecedores com possibilidade de consulta e gestão dos registos, em articulação com o inventário de produtos.

*(Figura sugerida: Listagem de fornecedores.)*

### 5.1.18. Registar elemento financeiro / movimento

A **Gestão financeira** (`/financial`) concentra movimentos, comissões, fluxos e documentação associada à atividade turística, para utilizadores com permissões financeiras.

*(Figura sugerida: Registo ou painel financeiro.)*

### 5.1.19. Listagens e analítica financeira

Na mesma área são disponibilizadas listagens e visualizações (por exemplo gráficos de fluxo e distribuição de despesas), suportando o acompanhamento da performance económica.

*(Figura sugerida: Quadro financeiro.)*

### 5.1.20. Configuração de papéis e permissões

Correspondência funcional à ideia de “estrutura administrativa” do sistema: na página de **Utilizadores**, o administrador define **papéis** e associa **permissões** granulares, garantindo o princípio do menor privilégio.

*(Figura sugerida: Edição de papel e permissões.)*

### 5.1.21. Listagem de papéis

Tabela de papéis existentes, com operações de manutenção conforme as permissões do utilizador.

*(Figura sugerida: Listagem de papéis.)*

### 5.1.22. Integração com o portal

O **Portal Sistur** (`/portal`) é a camada pública onde são divulgados os **produtos ativos** obtidos via endpoint público da API, permitindo explorar ofertas sem sessão obrigatória. A área interna complementa o portal com operações de back-office e de cliente autenticado.

### 5.1.23. Página inicial do portal

A **home** do portal apresenta a marca (“Sistur”, “Descubra Angola”), navegação para **explorar** ofertas por tipo, destaques e chamadas para ação que direcionam para autenticação quando necessário.

*(Figura sugerida: Home do portal.)*

### 5.1.24. Listagem de ofertas no portal

No modo **Explorar**, o visitante vê os serviços públicos com filtros por tipo e pesquisa textual (nome, descrição, localização).

*(Figura sugerida: Lista de pacotes e serviços no portal.)*

### 5.1.25. Autenticação a partir do portal

Os botões de entrada no portal encaminham para a **página de autenticação** (`/auth`), onde o utilizador inicia sessão ou cria conta — modelo de página única em vez de modal incorporada.

*(Figura sugerida: Fluxo portal → login.)*

### 5.1.26. Criação de conta

No mesmo ecrã `/auth`, o separador de **registo** permite criar conta com nome, correio e palavra-passe, habilitando o acesso às funcionalidades de cliente (reservas próprias, roteiro, avaliações, etc., segundo permissões).

*(Figura sugerida: Registo de novo utilizador.)*

### 5.1.27. Acompanhamento das reservas do cliente

Após autenticação, o cliente pode utilizar **Minhas reservas** (`/my-bookings`) para acompanhar o estado dos seus pedidos e documentação associada, em paralelo ao conceito de “fluxo de pedido” de sistemas sectoriais mais específicos.

*(Figura sugerida: Lista de reservas do utilizador.)*

### 5.1.28. Pedido de reserva após exploração no portal

O utilizador explora o catálogo público; para concretizar uma **nova reserva** utiliza o **Motor de reservas** na aplicação autenticada. Este fluxo fecha o ciclo entre divulgação (portal) e operação (back-office / cliente).

*(Figura sugerida: Confirmação de reserva.)*

---

## Nota sobre figuras

As referências a figuras ao longo do texto destinam-se a ser substituídas por capturas de ecrã reais na versão final do relatório ou documentação institucional (numerando-as de forma consistente com o capítulo).
