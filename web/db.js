/**
 * ImobiControl Database Engine (IndexedDB & LocalStorage Persisted Relational Store)
 */
class ImobiControlDB {
    constructor() {
        this.STORAGE_KEY = 'imobicontrol_db_v1';
        this.init();
    }

    init() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                this.data = JSON.parse(stored);
                return;
            } catch (e) {
                console.error("Erro ao carregar banco local, reinicializando seed data:", e);
            }
        }
        this.resetToSeedData();
    }

    save() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    }

    resetToSeedData() {
        this.data = {
            currentUser: {
                id: "u1",
                name: "Carlos Andrade",
                email: "carlos.admin@imobicontrol.com.br",
                role: "ADMIN",
                roleLabel: "Administrador",
                phone: "(11) 99988-1122"
            },
            users: [
                { id: "u1", name: "Carlos Andrade", email: "carlos.admin@imobicontrol.com.br", role: "ADMIN", roleLabel: "Administrador", phone: "(11) 99988-1122" },
                { id: "u2", name: "Mariana Silva", email: "mariana.gestora@imobicontrol.com.br", role: "GESTOR", roleLabel: "Gestor Imobiliário", phone: "(11) 98877-2233" },
                { id: "u3", name: "Roberto Santos", email: "roberto.corretor@imobicontrol.com.br", role: "CORRETOR", roleLabel: "Corretor", phone: "(11) 97766-3344" },
                { id: "u4", name: "Fernanda Lima", email: "fernanda.corretora@imobicontrol.com.br", role: "CORRETOR", roleLabel: "Corretor", phone: "(11) 96655-4455" },
                { id: "u5", name: "João Pedro Proprietário", email: "joao.owner@gmail.com", role: "PROPRIETARIO", roleLabel: "Proprietário", phone: "(11) 95544-5566" },
                { id: "u6", name: "Camila Nogueira", email: "camila.interessada@hotmail.com", role: "INTERESSADO", roleLabel: "Interessado", phone: "(11) 94433-6677" }
            ],
            properties: [
                {
                    id: "p1",
                    title: "Apartamento de Luxo nos Jardins",
                    description: "Lindo apartamento reformado com acabamento de alto padrão, varanda gourmet envidraçada, suíte master com closet e vista panorâmica para o parque.",
                    type: "APARTAMENTO",
                    typeLabel: "Apartamento",
                    status: "DISPONIVEL",
                    statusLabel: "Disponível",
                    price: 4800.0,
                    condoFee: 1200.0,
                    iptu: 450.0,
                    areaSqM: 110.0,
                    bedrooms: 3,
                    bathrooms: 2,
                    parkingSpots: 2,
                    address: "Rua Oscar Freire, 1420",
                    city: "São Paulo",
                    neighborhood: "Jardins",
                    zipCode: "01426-001",
                    isFeatured: true,
                    ownerId: "u5",
                    ownerName: "João Pedro Proprietário",
                    brokerId: "u3",
                    brokerName: "Roberto Santos",
                    brokerPhone: "(11) 97766-3344",
                    features: ["Varanda Gourmet", "Ar Condicionado", "Portaria 24h", "Piscina", "Academia", "Pet Friendly"],
                    createdAt: "2025-01-10"
                },
                {
                    id: "p2",
                    title: "Casa Modernista com Piscina em Alphaville",
                    description: "Residência incrível em condomínio fechado com segurança 24h, 4 suítes, pé direito duplo, energia solar e ampla área de lazer privativa.",
                    type: "CASA",
                    typeLabel: "Casa",
                    status: "DISPONIVEL",
                    statusLabel: "Disponível",
                    price: 9500.0,
                    condoFee: 1800.0,
                    iptu: 780.0,
                    areaSqM: 350.0,
                    bedrooms: 4,
                    bathrooms: 5,
                    parkingSpots: 4,
                    address: "Alameda dos Ypês, 300",
                    city: "Barueri",
                    neighborhood: "Alphaville",
                    zipCode: "06472-000",
                    isFeatured: true,
                    ownerId: "u5",
                    ownerName: "João Pedro Proprietário",
                    brokerId: "u4",
                    brokerName: "Fernanda Lima",
                    brokerPhone: "(11) 96655-4455",
                    features: ["Piscina Privativa", "Churrasqueira", "Energia Solar", "Condomínio Fechado", "Segurança 24h"],
                    createdAt: "2025-01-12"
                },
                {
                    id: "p3",
                    title: "Studio Moderno Próximo ao Metrô Pinheiros",
                    description: "Ideal para executivos e estudantes. Totalmente mobiliado com móveis planejados, cooktop, geladeira inox, varanda e coworking no prédio.",
                    type: "APARTAMENTO",
                    typeLabel: "Apartamento",
                    status: "ALUGADO",
                    statusLabel: "Alugado",
                    price: 3200.0,
                    condoFee: 650.0,
                    iptu: 180.0,
                    areaSqM: 42.0,
                    bedrooms: 1,
                    bathrooms: 1,
                    parkingSpots: 1,
                    address: "Rua Fradique Coutinho, 850",
                    city: "São Paulo",
                    neighborhood: "Pinheiros",
                    zipCode: "05416-001",
                    isFeatured: false,
                    ownerId: "u5",
                    ownerName: "João Pedro Proprietário",
                    brokerId: "u3",
                    brokerName: "Roberto Santos",
                    brokerPhone: "(11) 97766-3344",
                    features: ["Mobiliado", "Próximo ao Metrô", "Coworking", "Lavanderia Compartilhada"],
                    createdAt: "2024-11-20"
                },
                {
                    id: "p4",
                    title: "Conjunto Comercial Corporate na Av. Paulista",
                    description: "Laje comercial pronta para uso com recepção, salas de reunião, piso elevado, ar condicionado central e 3 vagas de garagem.",
                    type: "SALA_COMERCIAL",
                    typeLabel: "Sala Comercial",
                    status: "DISPONIVEL",
                    statusLabel: "Disponível",
                    price: 7200.0,
                    condoFee: 2100.0,
                    iptu: 950.0,
                    areaSqM: 140.0,
                    bedrooms: 0,
                    bathrooms: 3,
                    parkingSpots: 3,
                    address: "Avenida Paulista, 1800",
                    city: "São Paulo",
                    neighborhood: "Bela Vista",
                    zipCode: "01310-200",
                    isFeatured: false,
                    ownerId: "u5",
                    ownerName: "João Pedro Proprietário",
                    brokerId: "u4",
                    brokerName: "Fernanda Lima",
                    brokerPhone: "(11) 96655-4455",
                    features: ["Piso Elevado", "Ar Central", "Auditório no Prédio", "Portaria Biométrica"],
                    createdAt: "2025-01-05"
                },
                {
                    id: "p5",
                    title: "Terreno Comercial em Avenida Principal de Moema",
                    description: "Excelente lote plano em localização estratégica para comércios, restaurantes, concessionárias ou clínicas.",
                    type: "TERRENO",
                    typeLabel: "Terreno",
                    status: "RESERVADO",
                    statusLabel: "Reservado",
                    price: 12000.0,
                    condoFee: 0.0,
                    iptu: 1400.0,
                    areaSqM: 500.0,
                    bedrooms: 0,
                    bathrooms: 0,
                    parkingSpots: 10,
                    address: "Avenida Ibirapuera, 2400",
                    city: "São Paulo",
                    neighborhood: "Moema",
                    zipCode: "04028-002",
                    isFeatured: false,
                    ownerId: "u5",
                    ownerName: "João Pedro Proprietário",
                    brokerId: "u3",
                    brokerName: "Roberto Santos",
                    brokerPhone: "(11) 97766-3344",
                    features: ["Terreno Plano", "Avenida Movimentada", "Documentação OK"],
                    createdAt: "2024-12-15"
                }
            ],
            leads: [
                {
                    id: "l1",
                    name: "Camila Nogueira",
                    email: "camila.interessada@hotmail.com",
                    phone: "(11) 94433-6677",
                    stage: "VISITA_AGENDADA",
                    stageLabel: "Visita Agendada",
                    interestedPropertyId: "p1",
                    interestedPropertyTitle: "Apartamento de Luxo nos Jardins",
                    assignedBrokerId: "u3",
                    assignedBrokerName: "Roberto Santos",
                    notes: "Interessada em locação familiar. Busca apartamento com 3 quartos.",
                    createdAt: "2025-01-15",
                    lastContactAt: "2025-01-18"
                },
                {
                    id: "l2",
                    name: "Lucas Martins",
                    email: "lucas.martins@techcorp.com",
                    phone: "(11) 93322-1100",
                    stage: "NEGOCIACAO",
                    stageLabel: "Em Negociação",
                    interestedPropertyId: "p2",
                    interestedPropertyTitle: "Casa Modernista com Piscina em Alphaville",
                    assignedBrokerId: "u4",
                    assignedBrokerName: "Fernanda Lima",
                    notes: "Enviou proposta para locação por 30 meses. Aguardando aprovação de fiador.",
                    createdAt: "2025-01-08",
                    lastContactAt: "2025-01-19"
                },
                {
                    id: "l3",
                    name: "Juliana Souza",
                    email: "juliana.souza@gmail.com",
                    phone: "(11) 92211-9988",
                    stage: "NOVO",
                    stageLabel: "Novo Lead",
                    interestedPropertyId: "p4",
                    interestedPropertyTitle: "Conjunto Comercial Corporate na Av. Paulista",
                    assignedBrokerId: "u4",
                    assignedBrokerName: "Fernanda Lima",
                    notes: "Solicitou informações de condomínio e disponibilidade de vagas extras.",
                    createdAt: "2025-01-20",
                    lastContactAt: "2025-01-20"
                },
                {
                    id: "l4",
                    name: "Marcos Vinicius",
                    email: "marcos.vini@gmail.com",
                    phone: "(11) 91100-8877",
                    stage: "FECHADO",
                    stageLabel: "Fechado (Alugado)",
                    interestedPropertyId: "p3",
                    interestedPropertyTitle: "Studio Moderno Próximo ao Metrô Pinheiros",
                    assignedBrokerId: "u3",
                    assignedBrokerName: "Roberto Santos",
                    notes: "Contrato assinado em Dezembro/2024. Inquilino ativo.",
                    createdAt: "2024-11-10",
                    lastContactAt: "2024-12-01"
                }
            ],
            contactLogs: [
                { id: "cl1", leadId: "l1", date: "2025-01-15 14:00", channel: "WhatsApp", description: "Apresentado o imóvel p1.", registeredBy: "Roberto Santos" },
                { id: "cl2", leadId: "l2", date: "2025-01-19 11:30", channel: "Telefone", description: "Proposta enviada pelo cliente.", registeredBy: "Fernanda Lima" }
            ],
            visits: [
                {
                    id: "v1",
                    propertyId: "p1",
                    propertyTitle: "Apartamento de Luxo nos Jardins",
                    clientName: "Camila Nogueira",
                    clientPhone: "(11) 94433-6677",
                    clientEmail: "camila.interessada@hotmail.com",
                    date: "2025-01-25",
                    timeSlot: "14:30",
                    status: "CONFIRMADO",
                    statusLabel: "Confirmado",
                    brokerNotes: "Confirmado com o proprietário. Chaves na portaria.",
                    brokerId: "u3",
                    createdAt: "2025-01-18"
                },
                {
                    id: "v2",
                    propertyId: "p4",
                    propertyTitle: "Conjunto Comercial Corporate na Av. Paulista",
                    clientName: "Juliana Souza",
                    clientPhone: "(11) 92211-9988",
                    clientEmail: "juliana.souza@gmail.com",
                    date: "2025-01-26",
                    timeSlot: "10:00",
                    status: "PENDENTE",
                    statusLabel: "Pendente",
                    brokerNotes: "",
                    brokerId: "u4",
                    createdAt: "2025-01-20"
                }
            ],
            contracts: [
                {
                    id: "c1",
                    contractNumber: "LOC-2024-0089",
                    propertyId: "p3",
                    propertyTitle: "Studio Moderno Próximo ao Metrô Pinheiros",
                    ownerId: "u5",
                    ownerName: "João Pedro Proprietário",
                    tenantName: "Marcos Vinicius",
                    tenantDocument: "345.678.901-22",
                    tenantEmail: "marcos.vini@gmail.com",
                    tenantPhone: "(11) 91100-8877",
                    startDate: "2024-12-01",
                    endDate: "2026-11-30",
                    monthlyRent: 3200.0,
                    condoFee: 650.0,
                    status: "ATIVO",
                    statusLabel: "Ativo",
                    createdAt: "2024-11-28"
                }
            ],
            transactions: [
                {
                    id: "t1",
                    contractId: "c1",
                    propertyId: "p3",
                    propertyTitle: "Studio Moderno Próximo ao Metrô Pinheiros",
                    type: "RECEITA",
                    typeLabel: "Receita",
                    category: "Aluguel",
                    description: "Mensalidade do Aluguel - Janeiro/2025",
                    amount: 3200.0,
                    dueDate: "2025-01-05",
                    paymentDate: "2025-01-04",
                    status: "PAGO",
                    statusLabel: "Pago"
                },
                {
                    id: "t2",
                    contractId: "c1",
                    propertyId: "p3",
                    propertyTitle: "Studio Moderno Próximo ao Metrô Pinheiros",
                    type: "RECEITA",
                    typeLabel: "Receita",
                    category: "Aluguel",
                    description: "Mensalidade do Aluguel - Fevereiro/2025",
                    amount: 3200.0,
                    dueDate: "2025-02-05",
                    paymentDate: null,
                    status: "PENDENTE",
                    statusLabel: "Pendente"
                },
                {
                    id: "t3",
                    contractId: "c1",
                    propertyId: "p3",
                    propertyTitle: "Studio Moderno Próximo ao Metrô Pinheiros",
                    type: "DESPESA",
                    typeLabel: "Despesa",
                    category: "Taxa de Administração",
                    description: "Comissão de Gestão Imobiliária (10%)",
                    amount: 320.0,
                    dueDate: "2025-01-10",
                    paymentDate: "2025-01-10",
                    status: "PAGO",
                    statusLabel: "Pago"
                }
            ],
            portals: [
                {
                    id: "port1",
                    portalName: "Zap Imóveis",
                    enabled: true,
                    autoSync: true,
                    apiEndpoint: "https://api.zapimoveis.com.br/v2/feed/imobicontrol",
                    apiKey: "zap_live_key_9988776655",
                    totalExportedProperties: 3,
                    lastSyncAt: "2025-01-20 08:00"
                },
                {
                    id: "port2",
                    portalName: "VivaReal",
                    enabled: true,
                    autoSync: true,
                    apiEndpoint: "https://api.vivareal.com.br/v1/integrations/imobicontrol",
                    apiKey: "vr_live_key_1122334455",
                    totalExportedProperties: 3,
                    lastSyncAt: "2025-01-20 08:00"
                },
                {
                    id: "port3",
                    portalName: "OLX Imóveis",
                    enabled: false,
                    autoSync: false,
                    apiEndpoint: "https://api.olx.com.br/v3/realestate/feed",
                    apiKey: "olx_sandbox_key_00000",
                    totalExportedProperties: 0,
                    lastSyncAt: "Nunca"
                }
            ]
        };
        this.save();
    }

    // ROLE SWITCHER
    switchUserRole(roleCode) {
        const found = this.data.users.find(u => u.role === roleCode);
        if (found) {
            this.data.currentUser = found;
        } else {
            this.data.currentUser.role = roleCode;
            this.data.currentUser.roleLabel = roleCode;
        }
        this.save();
        return this.data.currentUser;
    }

    // PROPERTY SEARCH & FILTERS
    searchProperties({ query = '', city = 'Todas', type = '', maxPrice = 25000, minBedrooms = 0, status = 'DISPONIVEL' }) {
        return this.data.properties.filter(p => {
            const matchesQuery = !query || p.title.toLowerCase().includes(query.toLowerCase()) ||
                p.address.toLowerCase().includes(query.toLowerCase()) ||
                p.neighborhood.toLowerCase().includes(query.toLowerCase());

            const matchesCity = city === 'Todas' || p.city.toLowerCase() === city.toLowerCase();
            const matchesType = !type || p.type === type;
            const matchesPrice = p.price <= maxPrice;
            const matchesBeds = p.bedrooms >= minBedrooms;
            const matchesStatus = !status || p.status === status;

            return matchesQuery && matchesCity && matchesType && matchesPrice && matchesBeds && matchesStatus;
        });
    }

    getPropertyById(id) {
        return this.data.properties.find(p => p.id === id);
    }

    saveProperty(prop) {
        const typeLabels = { APARTAMENTO: 'Apartamento', CASA: 'Casa', SALA_COMERCIAL: 'Sala Comercial', TERRENO: 'Terreno' };
        const statusLabels = { DISPONIVEL: 'Disponível', ALUGADO: 'Alugado', RESERVADO: 'Reservado', INATIVO: 'Inativo' };

        prop.typeLabel = typeLabels[prop.type] || prop.type;
        prop.status = prop.status || 'DISPONIVEL';
        prop.statusLabel = statusLabels[prop.status] || 'Disponível';

        if (!prop.id) {
            prop.id = "p_" + Date.now();
            prop.createdAt = new Date().toISOString().split('T')[0];
            prop.isFeatured = prop.isFeatured || false;
            prop.features = prop.features || ["Excelente Localização", "Pronto para Morar"];
            prop.ownerId = prop.ownerId || "u5";
            prop.brokerId = prop.brokerId || "u3";
            prop.brokerPhone = prop.brokerPhone || "(11) 97766-3344";
            this.data.properties.unshift(prop);
        } else {
            const idx = this.data.properties.findIndex(p => p.id === prop.id);
            if (idx !== -1) {
                this.data.properties[idx] = { ...this.data.properties[idx], ...prop };
            }
        }
        this.save();
    }

    deleteProperty(id) {
        this.data.properties = this.data.properties.filter(p => p.id !== id);
        this.save();
    }

    togglePropertyStatus(id, newStatus) {
        const labels = { DISPONIVEL: 'Disponível', ALUGADO: 'Alugado', RESERVADO: 'Reservado', INATIVO: 'Inativo' };
        const p = this.getPropertyById(id);
        if (p) {
            p.status = newStatus;
            p.statusLabel = labels[newStatus] || newStatus;
            this.save();
        }
    }

    // VISITS & CRM
    requestVisit(visit) {
        visit.id = "v_" + Date.now();
        visit.status = "PENDENTE";
        visit.statusLabel = "Pendente";
        visit.createdAt = new Date().toISOString().split('T')[0];
        this.data.visits.unshift(visit);

        // Auto-lead generation
        let lead = this.data.leads.find(l => l.email.toLowerCase() === visit.clientEmail.toLowerCase());
        if (!lead) {
            lead = {
                id: "l_" + Date.now(),
                name: visit.clientName,
                email: visit.clientEmail,
                phone: visit.clientPhone,
                stage: "VISITA_AGENDADA",
                stageLabel: "Visita Agendada",
                interestedPropertyId: visit.propertyId,
                interestedPropertyTitle: visit.propertyTitle,
                assignedBrokerName: "Roberto Santos",
                notes: "Gerado por solicitação de visita no portal Web",
                createdAt: visit.createdAt,
                lastContactAt: visit.createdAt
            };
            this.data.leads.unshift(lead);
        } else {
            lead.stage = "VISITA_AGENDADA";
            lead.stageLabel = "Visita Agendada";
        }

        this.save();
        return visit;
    }

    updateVisitStatus(id, status, notes = '') {
        const labels = { CONFIRMADO: 'Confirmado', RECUSADO: 'Recusado', REALIZADO: 'Realizado', CANCELADO: 'Cancelado' };
        const v = this.data.visits.find(item => item.id === id);
        if (v) {
            v.status = status;
            v.statusLabel = labels[status] || status;
            if (notes) v.brokerNotes = notes;
            this.save();
        }
    }

    updateLeadStage(id, stage) {
        const labels = { NOVO: 'Novo Lead', EM_CONTATO: 'Em Contato', VISITA_AGENDADA: 'Visita Agendada', NEGOCIACAO: 'Em Negociação', FECHADO: 'Fechado (Alugado)', PERDIDO: 'Perdido' };
        const l = this.data.leads.find(item => item.id === id);
        if (l) {
            l.stage = stage;
            l.stageLabel = labels[stage] || stage;
            this.save();
        }
    }

    addContactLog(log) {
        log.id = "cl_" + Date.now();
        log.date = new Date().toLocaleString();
        log.registeredBy = this.data.currentUser.name;
        this.data.contactLogs.unshift(log);
        this.save();
    }

    // CONTRACTS & FINANCIAL
    addContract(contract) {
        contract.id = "c_" + Date.now();
        contract.contractNumber = "LOC-2025-" + Math.floor(1000 + Math.random() * 9000);
        contract.status = "ATIVO";
        contract.statusLabel = "Ativo";
        contract.createdAt = new Date().toISOString().split('T')[0];
        this.data.contracts.unshift(contract);

        // Update Property Status
        this.togglePropertyStatus(contract.propertyId, 'ALUGADO');

        // Add Initial Transaction
        this.data.transactions.unshift({
            id: "t_" + Date.now(),
            contractId: contract.id,
            propertyId: contract.propertyId,
            propertyTitle: contract.propertyTitle,
            type: "RECEITA",
            typeLabel: "Receita",
            category: "Aluguel",
            description: "Mensalidade do Aluguel - Mês Inicial",
            amount: parseFloat(contract.monthlyRent),
            dueDate: contract.startDate,
            paymentDate: null,
            status: "PENDENTE",
            statusLabel: "Pendente"
        });

        this.save();
    }

    markTransactionAsPaid(id) {
        const tx = this.data.transactions.find(t => t.id === id);
        if (tx) {
            tx.status = "PAGO";
            tx.statusLabel = "Pago";
            tx.paymentDate = new Date().toISOString().split('T')[0];
            this.save();
        }
    }

    getDashboardMetrics() {
        const props = this.data.properties;
        const txs = this.data.transactions;
        const totalProperties = props.length;
        const availableProperties = props.filter(p => p.status === 'DISPONIVEL').length;
        const rentedProperties = props.filter(p => p.status === 'ALUGADO').length;
        const activeLeads = this.data.leads.filter(l => l.stage !== 'FECHADO' && l.stage !== 'PERDIDO').length;
        const pendingVisits = this.data.visits.filter(v => v.status === 'PENDENTE' || v.status === 'CONFIRMADO').length;
        const activeContracts = this.data.contracts.filter(c => c.status === 'ATIVO').length;

        const totalRevenuePaid = txs.filter(t => t.type === 'RECEITA' && t.status === 'PAGO').reduce((acc, t) => acc + t.amount, 0);
        const totalPendingRevenue = txs.filter(t => t.type === 'RECEITA' && t.status === 'PENDENTE').reduce((acc, t) => acc + t.amount, 0);
        const totalExpenses = txs.filter(t => t.type === 'DESPESA' && t.status === 'PAGO').reduce((acc, t) => acc + t.amount, 0);

        return {
            totalProperties,
            availableProperties,
            rentedProperties,
            activeLeads,
            pendingVisits,
            activeContracts,
            totalRevenuePaid,
            totalPendingRevenue,
            totalExpenses,
            netRevenue: totalRevenuePaid - totalExpenses,
            occupancyRate: totalProperties > 0 ? Math.round((rentedProperties / totalProperties) * 100) : 0
        };
    }

    togglePortal(id, enabled) {
        const p = this.data.portals.find(item => item.id === id);
        if (p) {
            p.enabled = enabled;
            if (enabled) p.lastSyncAt = new Date().toLocaleString();
            this.save();
        }
    }

    generatePortalFeedJson(portalName) {
        const available = this.data.properties.filter(p => p.status === 'DISPONIVEL');
        return JSON.stringify({
            portal: portalName,
            generatedAt: new Date().toISOString(),
            totalProperties: available.length,
            properties: available.map(p => ({
                propertyId: p.id,
                title: p.title,
                type: p.type,
                price: p.price,
                condoFee: p.condoFee,
                iptu: p.iptu,
                areaSqM: p.areaSqM,
                bedrooms: p.bedrooms,
                bathrooms: p.bathrooms,
                parkingSpots: p.parkingSpots,
                city: p.city,
                neighborhood: p.neighborhood,
                address: p.address
            }))
        }, null, 2);
    }
}

const db = new ImobiControlDB();
