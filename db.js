/**
 * ImobiControl Database Engine (IndexedDB & LocalStorage Persisted Relational Store)
 */
class ImobiControlDB {
    constructor() {
        this.STORAGE_KEY = 'imobicontrol_db_v1';
        this.init();
        this.data.transactions = this.data.transactions || [];
        this.data.serviceCalls = this.data.serviceCalls || [];
        this.data.users = this.data.users || [];
        this.data.properties = this.data.properties || [];
        this.data.contracts = this.data.contracts || [];
        this.data.migrations = this.data.migrations || {};
        if (!this.data.migrations.catalogAndStaffCleanupDone) {
            this.data.properties = [];
            this.data.contracts = [];
            this.data.transactions = [];
            this.data.serviceCalls = [];
            this.data.users = this.data.users.filter(user => !['PROPRIETARIO', 'CORRETOR'].includes(user.role));
            this.data.migrations.catalogAndStaffCleanupDone = true;
        }
        this.data.transactions.forEach(transaction => {
            delete transaction.pixPaymentId;
            delete transaction.pixQrCode;
            delete transaction.pixPayload;
            delete transaction.pixExpirationDate;
        });
        delete this.data.visits;
        delete this.data.leads;
        delete this.data.contactLogs;
        delete this.data.portals;
        this.normalizePendingRentInstallments();
        // Credenciais demonstrativas para o protótipo local.
        const demoPasswords = { u1: 'admin123', u5: 'owner123', u6: 'usuario123' };
        this.data.users = (this.data.users || []).map(user => ({ ...user, password: user.password || demoPasswords[user.id] || '123456' }));
        if (!this.data.users.some(user => user.email.toLowerCase() === 'marcos.vini@gmail.com')) {
            this.data.users.push({ id: 'u7', name: 'Marcos Vinicius', email: 'marcos.vini@gmail.com', phone: '(11) 91100-8877', password: '123456', role: 'INTERESSADO', roleLabel: 'Interessado' });
        }
        // Conta administrativa fixa do protótipo: não pode ser criada pelo cadastro público.
        const fixedAdmin = { id: 'u1', name: 'Carlos Andrade', email: 'admin123@imobicontrol.com', phone: '(11) 99988-1122', password: 'admin123', role: 'ADMIN', roleLabel: 'Administrador' };
        this.data.users = this.data.users.filter(user => user.id === fixedAdmin.id || user.email.toLowerCase() !== fixedAdmin.email);
        const adminIndex = this.data.users.findIndex(user => user.id === fixedAdmin.id || user.email.toLowerCase() === fixedAdmin.email);
        if (adminIndex >= 0) this.data.users[adminIndex] = { ...this.data.users[adminIndex], ...fixedAdmin };
        else this.data.users.unshift(fixedAdmin);
        this.data.properties.forEach(property => {
            const owner = this.data.users.find(user => user.id === property.ownerId);
            const broker = this.data.users.find(user => user.id === property.brokerId);
            if (owner) property.ownerPhone = owner.phone || '';
            if (broker) property.brokerPhone = broker.phone || '';
        });
        this.seedDemoListings();
        this.addDemoListingImages();
        this.data.currentUser = null;
        this.save();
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
                email: "admin123@imobicontrol.com",
                role: "ADMIN",
                roleLabel: "Administrador",
                phone: "(11) 99988-1122"
            },
            users: [
                { id: "u1", name: "Carlos Andrade", email: "admin123@imobicontrol.com", role: "ADMIN", roleLabel: "Administrador", phone: "(11) 99988-1122" },
                { id: "u2", name: "Mariana Silva", email: "mariana.gestora@imobicontrol.com.br", role: "GESTOR", roleLabel: "Gestor Imobiliário", phone: "(11) 98877-2233" },
                { id: "u3", name: "Roberto Santos", email: "roberto.corretor@imobicontrol.com.br", role: "CORRETOR", roleLabel: "Corretor", phone: "(11) 97766-3344" },
                { id: "u4", name: "Fernanda Lima", email: "fernanda.corretora@imobicontrol.com.br", role: "CORRETOR", roleLabel: "Corretor", phone: "(11) 96655-4455" },
                { id: "u5", name: "João Pedro Proprietário", email: "joao.owner@gmail.com", role: "PROPRIETARIO", roleLabel: "Proprietário", phone: "(11) 95544-5566" },
                { id: "u6", name: "Camila Nogueira", email: "camila.interessada@hotmail.com", role: "INTERESSADO", roleLabel: "Interessado", phone: "(11) 94433-6677" },
                { id: "u7", name: "Marcos Vinicius", email: "marcos.vini@gmail.com", role: "INTERESSADO", roleLabel: "Interessado", phone: "(11) 91100-8877" }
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
            contracts: [
                {
                    id: "c1",
                    contractNumber: "LOC-2024-0089",
                    propertyId: "p3",
                    propertyTitle: "Studio Moderno Próximo ao Metrô Pinheiros",
                    ownerId: "u5",
                    ownerName: "João Pedro Proprietário",
                    tenantName: "Marcos Vinicius",
                    tenantDocument: "529.982.247-25",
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
        };
        this.save();
    }

    seedDemoListings() {
        if (this.data.migrations.demoListingsSeeded) return;
        const owner = {
            id: 'demo_owner', name: 'Ana Paula Proprietária', email: 'proprietaria.demo@imobicontrol.com',
            phone: '(11) 95555-0101', password: 'demo123', role: 'PROPRIETARIO', roleLabel: 'Proprietário'
        };
        const broker = {
            id: 'demo_broker', name: 'Lucas Almeida Corretor', email: 'corretor.demo@imobicontrol.com',
            phone: '(11) 96666-0202', password: 'demo123', role: 'CORRETOR', roleLabel: 'Corretor'
        };
        this.data.users.push(owner, broker);
        const createdAt = new Date().toISOString().split('T')[0];
        const demos = [
            {
                id: 'demo_property_1', title: 'Apartamento iluminado em Pinheiros',
                description: 'Apartamento bem conservado, com varanda e fácil acesso ao metrô.',
                type: 'APARTAMENTO', typeLabel: 'Apartamento', status: 'DISPONIVEL', statusLabel: 'Disponível',
                price: 3800, condoFee: 720, iptu: 180, areaSqM: 78, bedrooms: 2, bathrooms: 2, parkingSpots: 1,
                address: 'Rua dos Pinheiros, 640', city: 'São Paulo', neighborhood: 'Pinheiros', zipCode: '05422-001',
                features: ['Varanda', 'Próximo ao metrô', 'Portaria'], images: ['images/apartamento-pinheiros.png'], isFeatured: true
            },
            {
                id: 'demo_property_2', title: 'Casa familiar com quintal em Barueri',
                description: 'Casa espaçosa em rua tranquila, com quintal e área para receber amigos.',
                type: 'CASA', typeLabel: 'Casa', status: 'DISPONIVEL', statusLabel: 'Disponível',
                price: 5200, condoFee: 0, iptu: 240, areaSqM: 145, bedrooms: 3, bathrooms: 2, parkingSpots: 2,
                address: 'Rua das Acácias, 85', city: 'Barueri', neighborhood: 'Vila Boa Vista', zipCode: '06411-120',
                features: ['Quintal', 'Churrasqueira', 'Duas vagas'], images: ['images/casa-barueri.png'], isFeatured: false
            },
            {
                id: 'demo_property_3', title: 'Studio mobiliado perto da Paulista',
                description: 'Studio mobiliado, ideal para quem busca praticidade e localização central.',
                type: 'APARTAMENTO', typeLabel: 'Apartamento', status: 'DISPONIVEL', statusLabel: 'Disponível',
                price: 2900, condoFee: 540, iptu: 95, areaSqM: 38, bedrooms: 1, bathrooms: 1, parkingSpots: 0,
                address: 'Rua Bela Cintra, 410', city: 'São Paulo', neighborhood: 'Consolação', zipCode: '01415-000',
                features: ['Mobiliado', 'Academia', 'Próximo à Paulista'], images: ['images/studio-bela-vista.png'], isFeatured: false
            }
        ];
        this.data.properties.push(...demos.map(property => ({
            ...property,
            ownerId: owner.id,
            ownerName: owner.name,
            ownerPhone: owner.phone,
            brokerId: broker.id,
            brokerName: broker.name,
            brokerPhone: broker.phone,
            createdAt
        })));
        this.data.migrations.demoListingsSeeded = true;
    }

    addDemoListingImages() {
        const imageByPropertyId = {
            demo_property_1: 'images/apartamento-pinheiros.png',
            demo_property_2: 'images/casa-barueri.png',
            demo_property_3: 'images/studio-bela-vista.png'
        };
        this.data.properties.forEach(property => {
            const image = imageByPropertyId[property.id];
            if (image) property.images = [image];
        });
    }

    // AUTENTICAÇÃO DEMONSTRATIVA (em produção, validar no servidor e usar hash de senha).
    login(email, password) {
        const user = this.data.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password);
        if (!user) return null;
        this.data.currentUser = user;
        return user;
    }

    registerUser({ name, email, phone, password }) {
        const normalizedEmail = String(email || '').trim().toLowerCase();
        if (this.data.users.some(user => user.email.toLowerCase() === normalizedEmail)) {
            return { ok: false, message: 'Este e-mail já está cadastrado.' };
        }
        if (!name || !normalizedEmail || !phone || !password || password.length < 6) {
            return { ok: false, message: 'Preencha todos os campos e informe uma senha com pelo menos 6 caracteres.' };
        }
        const user = {
            id: `u${Date.now()}`,
            name: String(name).trim(),
            email: normalizedEmail,
            phone: String(phone).trim(),
            password,
            role: 'INTERESSADO',
            roleLabel: 'Usuário comum'
        };
        this.data.users.push(user);
        this.data.currentUser = user;
        this.save();
        return { ok: true, user };
    }

    getOwners() {
        return this.data.users.filter(user => user.role === 'PROPRIETARIO');
    }

    getBrokers() {
        return this.data.users.filter(user => user.role === 'CORRETOR');
    }

    createBroker({ name, email, phone, password }) {
        if (!this.data.currentUser || this.data.currentUser.role !== 'ADMIN') {
            return { ok: false, message: 'Somente o administrador pode cadastrar corretores.' };
        }
        const normalizedEmail = String(email || '').trim().toLowerCase();
        if (!name || !normalizedEmail || !phone || !password || password.length < 6) {
            return { ok: false, message: 'Preencha todos os campos e informe uma senha com pelo menos 6 caracteres.' };
        }
        if (this.data.users.some(user => user.email.toLowerCase() === normalizedEmail)) {
            return { ok: false, message: 'Este e-mail já está cadastrado.' };
        }
        const broker = {
            id: `broker_${Date.now()}`,
            name: String(name).trim(),
            email: normalizedEmail,
            phone: String(phone).trim(),
            password,
            role: 'CORRETOR',
            roleLabel: 'Corretor'
        };
        this.data.users.push(broker);
        this.save();
        return { ok: true, user: broker };
    }

    deleteBroker(id) {
        if (!this.data.currentUser || this.data.currentUser.role !== 'ADMIN') {
            return { ok: false, message: 'Somente o administrador pode excluir corretores.' };
        }
        if (this.data.properties.some(property => property.brokerId === id)) {
            return { ok: false, message: 'Reatribua os imóveis vinculados antes de excluir este corretor.' };
        }
        const index = this.data.users.findIndex(user => user.id === id && user.role === 'CORRETOR');
        if (index < 0) return { ok: false, message: 'Corretor não encontrado.' };
        this.data.users.splice(index, 1);
        this.save();
        return { ok: true };
    }

    createOwner({ name, email, phone, password }) {
        if (!this.data.currentUser || this.data.currentUser.role !== 'ADMIN') {
            return { ok: false, message: 'Somente o administrador pode cadastrar proprietários.' };
        }
        const normalizedEmail = String(email || '').trim().toLowerCase();
        if (!name || !normalizedEmail || !phone || !password || password.length < 6) {
            return { ok: false, message: 'Preencha todos os campos e informe uma senha com pelo menos 6 caracteres.' };
        }
        if (this.data.users.some(user => user.email.toLowerCase() === normalizedEmail)) {
            return { ok: false, message: 'Este e-mail já está cadastrado.' };
        }
        const owner = {
            id: `owner_${Date.now()}`,
            name: String(name).trim(),
            email: normalizedEmail,
            phone: String(phone).trim(),
            password,
            role: 'PROPRIETARIO',
            roleLabel: 'Proprietário'
        };
        this.data.users.push(owner);
        this.save();
        return { ok: true, user: owner };
    }

    logout() {
        this.data.currentUser = null;
    }

    getOwnerProperties() {
        const user = this.data.currentUser;
        return this.data.properties.filter(p => user && p.ownerId === user.id);
    }

    getBrokerProperties() {
        const user = this.data.currentUser;
        return this.data.properties.filter(p => user && p.brokerId === user.id);
    }

    getOwnerContracts() {
        const propertyIds = this.getOwnerProperties().map(p => p.id);
        return this.data.contracts.filter(c => propertyIds.includes(c.propertyId));
    }

    getOwnerTransactions() {
        const propertyIds = this.getOwnerProperties().map(p => p.id);
        return this.data.transactions.filter(t => propertyIds.includes(t.propertyId));
    }

    getMyPayments() {
        const user = this.data.currentUser;
        if (!user || user.role !== 'INTERESSADO') return [];
        const contracts = this.data.contracts.filter(contract => String(contract.tenantEmail || '').toLowerCase() === String(user.email || '').toLowerCase());
        const contractIds = new Set(contracts.map(contract => contract.id));
        return this.data.transactions.filter(transaction => contractIds.has(transaction.contractId));
    }

    getMyContracts() {
        const user = this.data.currentUser;
        if (!user || user.role !== 'INTERESSADO') return [];
        return this.data.contracts.filter(contract => String(contract.tenantEmail || '').toLowerCase() === String(user.email || '').toLowerCase());
    }

    getServiceCalls() {
        const user = this.data.currentUser;
        if (!user) return [];
        if (user.role === 'ADMIN') return this.data.serviceCalls;
        if (user.role === 'INTERESSADO') {
            const contractIds = new Set(this.getMyContracts().map(contract => contract.id));
            return this.data.serviceCalls.filter(call => contractIds.has(call.contractId));
        }
        if (user.role === 'PROPRIETARIO') {
            const propertyIds = new Set(this.getOwnerProperties().map(property => property.id));
            return this.data.serviceCalls.filter(call => propertyIds.has(call.propertyId));
        }
        return [];
    }

    createServiceCall({ contractId, type, description }) {
        const user = this.data.currentUser;
        if (!user || user.role !== 'INTERESSADO') return { ok: false, message: 'Somente o usuário comum pode abrir chamados.' };
        const contract = this.getMyContracts().find(item => item.id === contractId && item.status === 'ATIVO');
        const property = contract && this.getPropertyById(contract.propertyId);
        if (!contract || !property || property.ownerId !== contract.ownerId) return { ok: false, message: 'Selecione um imóvel com contrato ativo vinculado à sua conta.' };
        const callTypes = ['Rachaduras', 'Infiltração', 'Problema elétrico', 'Problema hidráulico', 'Portas ou janelas', 'Telhado ou calhas', 'Pisos ou revestimentos', 'Outro'];
        if (!callTypes.includes(type) || !String(description || '').trim()) return { ok: false, message: 'Selecione o tipo e descreva o problema.' };
        const call = {
            id: `call_${Date.now()}`,
            contractId: contract.id,
            propertyId: property.id,
            propertyTitle: property.title,
            ownerId: property.ownerId,
            ownerName: property.ownerName,
            tenantId: user.id,
            tenantName: user.name,
            type,
            description: String(description).trim(),
            tenantDone: false,
            ownerDone: false,
            status: 'ABERTO',
            statusLabel: 'Aberto',
            createdAt: new Date().toISOString().split('T')[0]
        };
        this.data.serviceCalls.unshift(call);
        this.save();
        return { ok: true, call };
    }

    markServiceCallDone(id) {
        const user = this.data.currentUser;
        const call = this.data.serviceCalls.find(item => item.id === id);
        if (!user || !call) return { ok: false, message: 'Chamado não encontrado.' };
        if (user.role === 'INTERESSADO' && call.tenantId === user.id) call.tenantDone = true;
        else if (user.role === 'PROPRIETARIO' && call.ownerId === user.id) call.ownerDone = true;
        else return { ok: false, message: 'Você não pode atualizar este chamado.' };
        call.tenantDoneAt = call.tenantDone ? (call.tenantDoneAt || new Date().toISOString()) : null;
        call.ownerDoneAt = call.ownerDone ? (call.ownerDoneAt || new Date().toISOString()) : null;
        if (call.tenantDone && call.ownerDone) {
            call.status = 'RESOLVIDO';
            call.statusLabel = 'Resolvido';
            call.resolvedAt = new Date().toISOString();
        } else if (call.tenantDone) {
            call.status = 'AGUARDANDO_PROPRIETARIO';
            call.statusLabel = 'Aguardando confirmação do proprietário';
        } else if (call.ownerDone) {
            call.status = 'AGUARDANDO_INQUILINO';
            call.statusLabel = 'Aguardando confirmação do inquilino';
        }
        this.save();
        return { ok: true, call };
    }

    normalizePendingRentInstallments() {
        const pendingByContract = new Map();
        this.data.transactions.forEach(transaction => {
            if (transaction.category !== 'Aluguel' || transaction.status !== 'PENDENTE') return;
            if (!pendingByContract.has(transaction.contractId)) pendingByContract.set(transaction.contractId, []);
            pendingByContract.get(transaction.contractId).push(transaction);
        });
        const obsoleteIds = new Set();
        pendingByContract.forEach(installments => {
            installments.sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)));
            installments.slice(1).forEach(transaction => obsoleteIds.add(transaction.id));
        });
        this.data.transactions = this.data.transactions.filter(transaction => !obsoleteIds.has(transaction.id));
    }

    // PROPERTY SEARCH & FILTERS
    searchProperties({ query = '', city = 'Todas', type = '', maxPrice = 25000, minBedrooms = 0, status = 'DISPONIVEL' }) {
        const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
        const queryTerms = normalize(query).split(/\s+/).filter(Boolean);
        const normalizedCity = normalize(city);
        return this.data.properties.filter(p => {
            const searchableText = normalize([
                p.title, p.address, p.neighborhood, p.city, p.zipCode, p.typeLabel,
                ...(Array.isArray(p.features) ? p.features : [])
            ].filter(Boolean).join(' '));
            const matchesQuery = queryTerms.every(term => searchableText.includes(term));

            const matchesCity = !normalizedCity || normalizedCity === 'todas' || normalize(p.city) === normalizedCity;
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
        const actor = this.data.currentUser;
        if (!actor || !['ADMIN', 'PROPRIETARIO', 'CORRETOR'].includes(actor.role)) return false;
        const existingProperty = prop.id ? this.getPropertyById(prop.id) : null;
        if (prop.id && !existingProperty) return false;
        if (existingProperty && actor.role === 'PROPRIETARIO' && existingProperty.ownerId !== actor.id) return false;
        if (existingProperty && actor.role === 'CORRETOR' && existingProperty.brokerId !== actor.id) return false;
        if (actor.role === 'PROPRIETARIO') {
            prop.ownerId = actor.id;
            prop.ownerName = actor.name;
            prop.ownerPhone = actor.phone || '';
            if (prop.brokerId) {
                const assignedBroker = this.getBrokers().find(broker => broker.id === prop.brokerId);
                if (!assignedBroker) return false;
                prop.brokerId = assignedBroker.id;
                prop.brokerName = assignedBroker.name;
                prop.brokerPhone = assignedBroker.phone || '';
            } else {
                prop.brokerId = null;
                prop.brokerName = '';
                prop.brokerPhone = '';
            }
        } else if (actor.role === 'CORRETOR') {
            const assignedOwner = this.getOwners().find(owner => owner.id === prop.ownerId);
            if (!assignedOwner) return false;
            prop.ownerName = assignedOwner.name;
            prop.ownerPhone = assignedOwner.phone || '';
            prop.brokerId = actor.id;
            prop.brokerName = actor.name;
            prop.brokerPhone = actor.phone || '';
        } else {
            const assignedOwner = this.getOwners().find(owner => owner.id === prop.ownerId);
            if (!assignedOwner) return false;
            prop.ownerName = assignedOwner.name;
            prop.ownerPhone = assignedOwner.phone || '';
            if (!prop.brokerId) return false;
            const assignedBroker = this.getBrokers().find(broker => broker.id === prop.brokerId);
            if (!assignedBroker) return false;
            prop.brokerName = assignedBroker.name;
            prop.brokerPhone = assignedBroker.phone || '';
        }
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
            if (prop.brokerId === undefined) prop.brokerId = null;
            this.data.properties.unshift(prop);
        } else {
            const idx = this.data.properties.findIndex(p => p.id === prop.id);
            if (idx !== -1) {
                this.data.properties[idx] = { ...this.data.properties[idx], ...prop };
            }
        }
        this.save();
        return true;
    }

    deleteProperty(id) {
        const actor = this.data.currentUser;
        const property = this.getPropertyById(id);
        if (!actor || !property) return false;
        if (actor.role !== 'ADMIN' && !(actor.role === 'PROPRIETARIO' && property.ownerId === actor.id) && !(actor.role === 'CORRETOR' && property.brokerId === actor.id)) return false;
        // Exclusão lógica: mantém o vínculo histórico com contratos e lançamentos financeiros.
        property.status = 'INATIVO';
        property.statusLabel = 'Inativo';
        property.isFeatured = false;
        property.deletedAt = new Date().toISOString();
        this.save();
        return true;
    }

    togglePropertyStatus(id, newStatus) {
        const labels = { DISPONIVEL: 'Disponível', ALUGADO: 'Alugado', RESERVADO: 'Reservado', INATIVO: 'Inativo' };
        const p = this.getPropertyById(id);
        const actor = this.data.currentUser;
        if (p && actor && (actor.role === 'ADMIN' || (actor.role === 'CORRETOR' && p.brokerId === actor.id) || (actor.role === 'PROPRIETARIO' && p.ownerId === actor.id))) {
            p.status = newStatus;
            p.statusLabel = labels[newStatus] || newStatus;
            this.save();
        }
    }

    // CONTRACTS & PAYMENTS
    addContract(contract) {
        if (!this.data.currentUser || !['ADMIN', 'CORRETOR'].includes(this.data.currentUser.role)) return false;
        const linkedProperty = this.getPropertyById(contract.propertyId);
        if (linkedProperty) {
            contract.ownerId = linkedProperty.ownerId;
            contract.ownerName = linkedProperty.ownerName;
        }
        contract.id = "c_" + Date.now();
        contract.contractNumber = "LOC-2025-" + Math.floor(1000 + Math.random() * 9000);
        contract.status = "ATIVO";
        contract.statusLabel = "Ativo";
        contract.createdAt = new Date().toISOString().split('T')[0];
        this.data.contracts.unshift(contract);

        // Update Property Status
        this.togglePropertyStatus(contract.propertyId, 'ALUGADO');

        // Cria a primeira mensalidade; a próxima só surge após a baixa manual.
        this.createRentInstallment(contract, new Date(`${contract.startDate}T12:00:00`));

        this.save();
    }

    createRentInstallment(contract, dueDate) {
        if (!contract || !dueDate || Number.isNaN(dueDate.getTime())) return false;
        const contractEnd = new Date(`${contract.endDate}T23:59:59`);
        if (dueDate > contractEnd) return false;
        const isoDate = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}-${String(dueDate.getDate()).padStart(2, '0')}`;
        if (this.data.transactions.some(tx => tx.contractId === contract.id && tx.category === 'Aluguel' && tx.dueDate === isoDate)) return false;
        const monthLabel = dueDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        this.data.transactions.unshift({
            id: `t_${contract.id}_${dueDate.getFullYear()}_${dueDate.getMonth() + 1}`,
            contractId: contract.id,
            propertyId: contract.propertyId,
            propertyTitle: contract.propertyTitle,
            type: 'RECEITA',
            typeLabel: 'Receita',
            category: 'Aluguel',
            description: `Mensalidade do Aluguel - ${monthLabel}`,
            amount: parseFloat(contract.monthlyRent),
            dueDate: isoDate,
            paymentDate: null,
            status: 'PENDENTE',
            statusLabel: 'Pendente'
        });
        return true;
    }

    createNextRentInstallment(transaction) {
        if (!transaction || transaction.type !== 'RECEITA' || transaction.category !== 'Aluguel') return false;
        const contract = this.data.contracts.find(item => item.id === transaction.contractId);
        if (!contract || !transaction.dueDate) return false;
        const currentDueDate = new Date(`${transaction.dueDate}T12:00:00`);
        const nextMonth = new Date(currentDueDate.getFullYear(), currentDueDate.getMonth() + 1, 1, 12);
        const day = Math.min(currentDueDate.getDate(), new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0, 12).getDate());
        nextMonth.setDate(day);
        return this.createRentInstallment(contract, nextMonth);
    }

    markTransactionAsPaid(id) {
        const user = this.data.currentUser;
        if (!user || !['ADMIN', 'PROPRIETARIO'].includes(user.role)) return false;
        const tx = this.data.transactions.find(t => t.id === id);
        if (!tx || tx.status === 'PAGO') return false;
        if (user.role === 'PROPRIETARIO' && this.getPropertyById(tx.propertyId)?.ownerId !== user.id) return false;
        {
            tx.status = "PAGO";
            tx.statusLabel = "Pago";
            tx.paymentDate = new Date().toISOString().split('T')[0];
            this.createNextRentInstallment(tx);
            this.save();
            return true;
        }
    }

    getDashboardMetrics() {
        const actor = this.data.currentUser;
        const props = actor?.role === 'PROPRIETARIO'
            ? this.getOwnerProperties()
            : actor?.role === 'CORRETOR'
                ? this.getBrokerProperties()
                : this.data.properties;
        const propertyIds = new Set(props.map(property => property.id));
        const txs = this.data.transactions.filter(transaction => propertyIds.has(transaction.propertyId));
        const totalProperties = props.length;
        const availableProperties = props.filter(p => p.status === 'DISPONIVEL').length;
        const rentedProperties = props.filter(p => p.status === 'ALUGADO').length;
        const activeContracts = this.data.contracts.filter(c => c.status === 'ATIVO' && propertyIds.has(c.propertyId)).length;

        const totalRevenuePaid = txs.filter(t => t.type === 'RECEITA' && t.status === 'PAGO').reduce((acc, t) => acc + t.amount, 0);
        const totalPendingRevenue = txs.filter(t => t.type === 'RECEITA' && t.status === 'PENDENTE').reduce((acc, t) => acc + t.amount, 0);
        const totalExpenses = txs.filter(t => t.type === 'DESPESA' && t.status === 'PAGO').reduce((acc, t) => acc + t.amount, 0);

        return {
            totalProperties,
            availableProperties,
            rentedProperties,
            activeContracts,
            totalRevenuePaid,
            totalPendingRevenue,
            totalExpenses,
            netRevenue: totalRevenuePaid - totalExpenses,
            occupancyRate: totalProperties > 0 ? Math.round((rentedProperties / totalProperties) * 100) : 0
        };
    }

}

const db = new ImobiControlDB();
