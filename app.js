/**
 * ImobiControl Web Application SPA Logic
 */

let currentView = 'public_catalog';
let selectedOwnerFilter = 'ALL';
let propertyFormImages = [];
let selectedFinancialMonth = '';

function renderPropertyImages(images, className = 'property-image') {
    return (images || []).map((image, index) => `<img class="${className}" src="${image}" alt="Foto ${index + 1} do imóvel" loading="lazy">`).join('');
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

const ROLE_LABELS = { ADMIN: 'Administrador', CORRETOR: 'Corretor', PROPRIETARIO: 'Proprietário', INTERESSADO: 'Usuário comum' };
const NAV_ITEMS = [
    { view: 'public_catalog', label: 'Catálogo Público', icon: '🌐', roles: ['ADMIN', 'CORRETOR', 'PROPRIETARIO', 'INTERESSADO'] },
    { view: 'my_contracts', label: 'Meus Contratos', icon: '📄', roles: ['INTERESSADO'] },
    { view: 'my_payments', label: 'Meus Pagamentos', icon: '💳', roles: ['INTERESSADO'] },
    { view: 'service_calls', label: 'Chamados', icon: '🛠️', roles: ['INTERESSADO', 'PROPRIETARIO', 'ADMIN'] },
    { view: 'admin_dashboard', label: 'Dashboard', icon: '📊', roles: ['ADMIN', 'CORRETOR', 'PROPRIETARIO'] },
    { view: 'admin_properties', label: 'Imóveis', icon: '🏢', roles: ['ADMIN', 'CORRETOR', 'PROPRIETARIO'] },
    { view: 'admin_contracts', label: 'Contratos', icon: '📄', roles: ['ADMIN', 'CORRETOR', 'PROPRIETARIO'] },
    { view: 'admin_payments', label: 'Pagamentos', icon: '💳', roles: ['ADMIN', 'CORRETOR', 'PROPRIETARIO'] },
    { view: 'admin_owners', label: 'Proprietários', icon: '👤', roles: ['ADMIN'] },
    { view: 'admin_brokers', label: 'Corretores', icon: '🤝', roles: ['ADMIN'] }
];

function initApp() {
    document.getElementById('application').hidden = true;
    document.getElementById('authScreen').hidden = true;
    document.getElementById('publicSite').hidden = false;
    renderPublicCatalog(document.getElementById('publicCatalogContainer'));
    setupNavigation();
}

function showAuthScreen(mode = 'login') {
    document.getElementById('publicSite').hidden = true;
    document.getElementById('application').hidden = true;
    document.getElementById('authScreen').hidden = false;
    document.getElementById('loginForm').hidden = mode !== 'login';
    document.getElementById('registerForm').hidden = mode !== 'register';
}

function showPublicCatalog() {
    document.getElementById('authScreen').hidden = true;
    document.getElementById('application').hidden = true;
    document.getElementById('publicSite').hidden = false;
    renderPublicCatalog(document.getElementById('publicCatalogContainer'));
}

document.addEventListener('DOMContentLoaded', initApp);

function handleLogin(event) {
    event.preventDefault();
    const user = db.login(document.getElementById('loginEmail').value, document.getElementById('loginPassword').value);
    if (!user) {
        document.getElementById('loginError').textContent = 'E-mail ou senha inválidos. Verifique os dados e tente novamente.';
        return;
    }
    document.getElementById('loginError').textContent = '';
    document.getElementById('authScreen').hidden = true;
    document.getElementById('publicSite').hidden = true;
    document.getElementById('application').hidden = false;
    document.getElementById('headerUserName').textContent = user.name;
    document.getElementById('headerUserRole').textContent = ROLE_LABELS[user.role] || user.roleLabel;
    buildNavigation();
    currentView = ['ADMIN', 'CORRETOR', 'PROPRIETARIO'].includes(user.role) ? 'admin_dashboard' : 'public_catalog';
    navigateTo(currentView);
}

function handleRegister(event) {
    event.preventDefault();
    const result = db.registerUser({
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        phone: document.getElementById('registerPhone').value,
        password: document.getElementById('registerPassword').value
    });
    if (!result.ok) {
        document.getElementById('registerError').textContent = result.message;
        return;
    }
    document.getElementById('registerError').textContent = '';
    document.getElementById('registerForm').reset();
    document.getElementById('authScreen').hidden = true;
    document.getElementById('publicSite').hidden = true;
    document.getElementById('application').hidden = false;
    document.getElementById('headerUserName').textContent = result.user.name;
    document.getElementById('headerUserRole').textContent = ROLE_LABELS[result.user.role];
    buildNavigation();
    currentView = 'public_catalog';
    navigateTo(currentView);
    showToast('Cadastro realizado com sucesso!');
}

function logout() {
    db.logout();
    document.getElementById('application').hidden = true;
    document.getElementById('authScreen').hidden = true;
    document.getElementById('publicSite').hidden = false;
    document.getElementById('loginPassword').value = '';
    document.getElementById('loginEmail').value = '';
    renderPublicCatalog(document.getElementById('publicCatalogContainer'));
    currentView = 'public_catalog';
}

function buildNavigation() {
    const role = db.data.currentUser.role;
    const allowed = NAV_ITEMS.filter(item => item.roles.includes(role));
    document.getElementById('sidebar').innerHTML = allowed.map(item =>
        `<a class="nav-item" data-view="${item.view}"><span>${item.icon}</span>${item.label}</a>`
    ).join('');
    setupNavigation();
}

function setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.onclick = event => { event.preventDefault(); navigateTo(item.dataset.view); };
    });
}

function canAccess(view) {
    const user = db.data.currentUser;
    return !!user && NAV_ITEMS.some(item => item.view === view && item.roles.includes(user.role));
}

function isAdmin() { return !!db.data.currentUser && ['ADMIN', 'CORRETOR'].includes(db.data.currentUser.role); }
function isRootAdmin() { return !!db.data.currentUser && db.data.currentUser.role === 'ADMIN'; }
function isOwner() { return !!db.data.currentUser && db.data.currentUser.role === 'PROPRIETARIO'; }
function canManageProperty(property) {
    const user = db.data.currentUser;
    if (!user || !property) return false;
    if (user.role === 'ADMIN') return true;
    if (user.role === 'PROPRIETARIO') return property.ownerId === user.id;
    if (user.role === 'CORRETOR') return property.brokerId === user.id;
    return false;
}

function navigateTo(view) {
    if (!canAccess(view)) {
        showToast('Acesso não autorizado para este perfil.');
        view = isAdmin() ? 'admin_dashboard' : isOwner() ? 'admin_properties' : 'public_catalog';
    }
    currentView = view;
    document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === view));
    renderCurrentView();
}

function renderCurrentView() {
    const container = document.getElementById('viewContainer');
    if (!container || !db.data.currentUser) return;
    if (!canAccess(currentView)) { navigateTo('public_catalog'); return; }
    switch (currentView) {
        case 'public_catalog': renderPublicCatalog(container); break;
        case 'my_contracts': renderMyContracts(container); break;
        case 'my_payments': renderMyPayments(container); break;
        case 'service_calls': renderServiceCalls(container); break;
        case 'admin_dashboard': renderAdminDashboard(container); break;
        case 'admin_properties': renderAdminProperties(container); break;
        case 'admin_contracts': renderAdminContracts(container); break;
        case 'admin_payments': renderAdminPayments(container); break;
        case 'admin_owners': renderAdminOwners(container); break;
        case 'admin_brokers': renderAdminBrokers(container); break;
        default: renderPublicCatalog(container);
    }
}

// -------------------------------------------------------------
// 1. PUBLIC CATALOG & DETAIL
// -------------------------------------------------------------
function renderPublicCatalog(container) {
    const properties = db.searchProperties({ status: 'DISPONIVEL' });
    const cities = [...new Set(properties.map(property => property.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

    container.innerHTML = `
        <div class="hero-banner">
            <h1>Encontre o imóvel ideal para alugar</h1>
            <p>Casas, apartamentos e salas comerciais nas melhores localizações de São Paulo e região.</p>
            <div class="search-box">
                <input type="search" id="publicSearchInput" placeholder="Busque por bairro, cidade, rua..." aria-label="Buscar imóveis" oninput="filterPublicCatalog()" onkeydown="if(event.key==='Enter'){event.preventDefault();filterPublicCatalog();}">
                <button class="btn btn-primary" onclick="filterPublicCatalog()">Buscar Imóveis</button>
            </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h2 id="publicPropertyCount">Catálogo de Imóveis Disponíveis (${properties.length})</h2>
            <div style="display: flex; gap: 8px;">
                <select id="cityFilter" onchange="filterPublicCatalog()" style="padding: 8px; border-radius: 8px; border: 1px solid #ccc;">
                    <option value="Todas">Todas as Cidades</option>
                    ${cities.map(city => `<option value="${city}">${city}</option>`).join('')}
                </select>
                <select id="typeFilter" onchange="filterPublicCatalog()" style="padding: 8px; border-radius: 8px; border: 1px solid #ccc;">
                    <option value="">Todos os Tipos</option>
                    <option value="APARTAMENTO">Apartamento</option>
                    <option value="CASA">Casa</option>
                    <option value="SALA_COMERCIAL">Sala Comercial</option>
                    <option value="TERRENO">Terreno</option>
                </select>
            </div>
        </div>

        <div class="property-grid" id="publicPropertyGrid">
            ${renderPropertyGridCards(properties)}
        </div>
    `;
}

function filterPublicCatalog() {
    const query = document.getElementById('publicSearchInput')?.value || '';
    const city = document.getElementById('cityFilter')?.value || 'Todas';
    const type = document.getElementById('typeFilter')?.value || '';

    const filtered = db.searchProperties({ query, city, type, status: 'DISPONIVEL' });
    const grid = document.getElementById('publicPropertyGrid');
    if (grid) {
        grid.innerHTML = renderPropertyGridCards(filtered);
    }
    const count = document.getElementById('publicPropertyCount');
    if (count) count.textContent = `Catálogo de Imóveis Disponíveis (${filtered.length})`;
}

function renderPropertyGridCards(properties) {
    if (properties.length === 0) {
        return `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #888;">Nenhum imóvel encontrado com esses filtros.</div>`;
    }

    return properties.map(p => `
        <div class="property-card">
            <div class="property-thumb">
                ${p.images && p.images.length ? `<img class="property-card-image" src="${p.images[0]}" alt="Foto de ${p.title}" loading="lazy">` : '🏢'}
                <div class="property-badges">
                    <span class="badge badge-disponivel">${p.typeLabel}</span>
                    ${p.isFeatured ? '<span class="badge" style="background:#FFC107; color:black;">Destaque</span>' : ''}
                </div>
            </div>
            <div class="property-body">
                <h3>${p.title}</h3>
                <p style="font-size: 0.85rem; color: #666;">📍 ${p.address} - ${p.neighborhood}, ${p.city}</p>
                <div class="property-specs">
                    <span>📐 ${p.areaSqM} m²</span>
                    <span>🛏️ ${p.bedrooms} qts</span>
                    <span>🚿 ${p.bathrooms} banh</span>
                    <span>🚗 ${p.parkingSpots} vagas</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto; pt: 12px; border-top: 1px solid #eee;">
                    <div>
                        <div class="property-price">R$ ${p.price.toLocaleString('pt-BR')}/mês</div>
                        <span style="font-size: 0.75rem; color: #888;">Cond: R$ ${p.condoFee}</span>
                    </div>
                    <button class="btn btn-outline btn-sm" onclick="openPropertyDetailModal('${p.id}')">Ver Detalhes</button>
                </div>
            </div>
        </div>
    `).join('');
}

function openPropertyDetailModal(id) {
    const p = db.getPropertyById(id);
    if (!p) return;

    showModal(`
        <div class="modal-header">
            <h2>${p.title}</h2>
            <button onclick="closeModal()" style="border:none; background:none; font-size:1.5rem; cursor:pointer;">&times;</button>
        </div>
        <div class="property-gallery">${p.images && p.images.length ? renderPropertyImages(p.images) : '<div class="property-gallery-empty">🏢</div>'}</div>
        <p><strong>Localização:</strong> ${p.address} - ${p.neighborhood}, ${p.city}</p>
        <p style="margin: 8px 0; color:#555;">${p.description}</p>

        <div style="background:#f5f5f5; padding:12px; border-radius:8px; margin:16px 0; display:flex; justify-content:space-around; text-align:center;">
            <div><strong>Aluguel</strong><br>R$ ${p.price.toLocaleString('pt-BR')}</div>
            <div><strong>Condomínio</strong><br>R$ ${p.condoFee}</div>
            <div><strong>IPTU</strong><br>R$ ${p.iptu}</div>
        </div>

        <div style="margin:16px 0;">
            <strong>Corretor Responsável:</strong> ${p.brokerName ? `${p.brokerName} (${p.brokerPhone || 'Telefone não informado'})` : 'Não indicado'}<br>
            <strong>Proprietário:</strong> ${p.ownerName} (${p.ownerPhone || 'Telefone não informado'})
        </div>

        <div style="display:flex; gap:12px; margin-top:20px; flex-wrap:wrap;">
            ${p.brokerPhone ? `<button class="btn btn-outline" style="flex:1;" onclick="contactBroker('${p.id}')">📱 WhatsApp do corretor</button>` : ''}
            <button class="btn btn-outline" style="flex:1;" onclick="contactOwner('${p.id}')">📱 WhatsApp do proprietário</button>
        </div>
    `);
}

function requireLoginForAction() {
    if (db.data.currentUser) return true;
    showModal(`<div class="modal-header"><h2>Entre para continuar</h2><button onclick="closeModal()" style="border:none;background:none;font-size:1.5rem;cursor:pointer;">&times;</button></div><p>Para entrar em contato com o corretor, você precisa estar logado.</p><div style="display:flex;gap:10px;margin-top:20px;"><button class="btn btn-primary" onclick="closeModal();showAuthScreen('login')">Fazer login</button><button class="btn btn-outline" onclick="closeModal();showAuthScreen('register')">Criar conta</button></div>`);
    return false;
}

function contactBroker(propertyId) {
    if (!requireLoginForAction()) return;
    const p = db.getPropertyById(propertyId);
    if (!p) return;
    openPropertyWhatsApp(p, p.brokerPhone, 'corretor');
}

function contactOwner(propertyId) {
    if (!requireLoginForAction()) return;
    const p = db.getPropertyById(propertyId);
    if (!p) return;
    openPropertyWhatsApp(p, p.ownerPhone, 'proprietário');
}

function openPropertyWhatsApp(property, phone, contactLabel) {
    const number = String(phone || '').replace(/\D/g, '');
    if (number.length < 10) {
        showToast(`O telefone do ${contactLabel} não está disponível.`);
        return;
    }
    const url = `https://wa.me/55${number}?text=${encodeURIComponent('Tenho interesse no imóvel ' + property.title)}`;
    window.open(url, '_blank', 'noopener');
}

// -------------------------------------------------------------
// 2. ADMIN DASHBOARD
// -------------------------------------------------------------
function renderAdminDashboard(container) {
    if (!isAdmin() && !isOwner()) { showToast('Acesso restrito.'); navigateTo('public_catalog'); return; }
    const m = db.getDashboardMetrics();

    container.innerHTML = `
        <div style="margin-bottom: 24px;">
            <h1>Dashboard Executivo ImobiControl</h1>
            <p style="color: #666;">Visão geral da carteira imobiliária, desempenho operacional e financeiro</p>
        </div>

        <div class="kpi-grid">
            <div class="kpi-card" style="border-left-color: #1976D2;">
                <div class="kpi-title">Total de Imóveis</div>
                <div class="kpi-value">${m.totalProperties}</div>
                <div style="font-size: 0.8rem; color:#666;">${m.availableProperties} disponíveis | ${m.rentedProperties} alugados</div>
            </div>
            <div class="kpi-card" style="border-left-color: #2E7D32;">
                <div class="kpi-title">Contratos Ativos</div>
                <div class="kpi-value">${m.activeContracts}</div>
                <div style="font-size: 0.8rem; color:#666;">Locações vigentes</div>
            </div>
        </div>

        <div class="kpi-grid">
            <div class="kpi-card" style="border-left-color: #2E7D32; background: #E8F5E9;">
                <div class="kpi-title">Receita Recebida</div>
                <div class="kpi-value" style="color: #2E7D32;">R$ ${m.totalRevenuePaid.toLocaleString('pt-BR')}</div>
                <div style="font-size: 0.8rem; color:#666;">Aluguéis pagos este mês</div>
            </div>
            <div class="kpi-card" style="border-left-color: #EF6C00; background: #FFF3E0;">
                <div class="kpi-title">Aluguéis Pendentes</div>
                <div class="kpi-value" style="color: #EF6C00;">R$ ${m.totalPendingRevenue.toLocaleString('pt-BR')}</div>
                <div style="font-size: 0.8rem; color:#666;">A receber</div>
            </div>
        </div>

        <div style="background: white; padding: 20px; border-radius: 12px; box-shadow: var(--shadow); margin-top: 20px;">
            <h3>Taxa de Ocupação dos Imóveis</h3>
            <div style="background: #eee; height: 16px; border-radius: 8px; margin: 12px 0; overflow: hidden;">
                <div style="width: ${m.occupancyRate}%; background: #1976D2; height: 100%;"></div>
            </div>
            <p><strong>Taxa de Ocupação: ${m.occupancyRate}%</strong> (${m.rentedProperties} de ${m.totalProperties} imóveis alugados)</p>
        </div>
    `;
}

// -------------------------------------------------------------
// 3. PROPERTY MANAGEMENT
// -------------------------------------------------------------
function renderAdminProperties(container) {
    let props = isOwner() ? db.getOwnerProperties() : db.data.currentUser.role === 'CORRETOR' ? db.getBrokerProperties() : db.data.properties;
    if (isRootAdmin() && selectedOwnerFilter !== 'ALL') props = props.filter(p => p.ownerId === selectedOwnerFilter);
    const ownerGroups = isRootAdmin() && selectedOwnerFilter === 'ALL' ? groupRecordsByOwner(props, p => p.ownerId, p => p.ownerName) : null;

    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:20px;">
            <div>
                <h1>Gestão Interna de Imóveis</h1>
                <p style="color:#666;">${isOwner() ? 'Gerencie seus imóveis: cadastre, edite e exclua seus anúncios.' : db.data.currentUser.role === 'CORRETOR' ? 'Gerencie seus anúncios e contratos.' : 'Controle de acervo, disponibilidade e proprietários.'}</p>
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                ${isRootAdmin() ? renderOwnerFilterSelect() : ''}
                <button class="btn btn-primary" onclick="openPropertyFormModal()">+ ${isOwner() ? 'Adicionar meu imóvel' : 'Cadastrar Imóvel'}</button>
            </div>
        </div>
        ${isRootAdmin() && selectedOwnerFilter === 'ALL'
            ? renderOwnerGroupedTables(ownerGroups, group => propertyTableRows(group))
            : propertyTableRows(props)}
    `;
}

function propertyTableRows(group) {
    return `<div class="data-table-container"><table><thead><tr><th>Título do Imóvel</th><th>Tipo</th><th>Cidade / Bairro</th><th>Aluguel</th><th>Status</th><th>Ações</th></tr></thead><tbody>${group.length ? group.map(p => `<tr><td><strong>${p.title}</strong></td><td>${p.typeLabel}</td><td>${p.city} - ${p.neighborhood}</td><td>R$ ${p.price.toLocaleString('pt-BR')}</td><td><span class="badge badge-${p.status.toLowerCase()}">${p.statusLabel}</span></td><td><button class="btn btn-outline btn-sm" onclick="openPropertyFormModal('${p.id}')">Editar</button> <button class="btn btn-sm" style="background:#FFEBEE;color:#C62828" onclick="deleteProperty('${p.id}')">Excluir</button></td></tr>`).join('') : '<tr><td colspan="6">Nenhum registro.</td></tr>'}</tbody></table></div>`;
}

function openPropertyFormModal(id = null) {
    if (!isAdmin() && !isOwner()) { showToast('Operação não permitida.'); return; }
    const p = id ? db.getPropertyById(id) : null;
    if (id && (!p || !canManageProperty(p))) { showToast('Você só pode editar seus próprios imóveis.'); return; }
    propertyFormImages = [...(p?.images || [])];

    showModal(`
        <div class="modal-header">
            <h2>${p ? 'Editar Imóvel' : 'Cadastrar Novo Imóvel'}</h2>
            <button onclick="closeModal()" style="border:none; background:none; font-size:1.5rem; cursor:pointer;">&times;</button>
        </div>
        <form onsubmit="savePropertyForm(event, '${id || ''}')">
            <div class="form-group">
                <label>Título do Anúncio *</label>
                <input type="text" id="propTitle" required value="${p ? p.title : ''}" placeholder="Ex: Apartamento de Luxo nos Jardins">
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label>Tipo de Imóvel</label>
                    <select id="propType">
                        <option value="APARTAMENTO" ${p && p.type === 'APARTAMENTO' ? 'selected' : ''}>Apartamento</option>
                        <option value="CASA" ${p && p.type === 'CASA' ? 'selected' : ''}>Casa</option>
                        <option value="SALA_COMERCIAL" ${p && p.type === 'SALA_COMERCIAL' ? 'selected' : ''}>Sala Comercial</option>
                        <option value="TERRENO" ${p && p.type === 'TERRENO' ? 'selected' : ''}>Terreno</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Status</label>
                    <select id="propStatus">
                        <option value="DISPONIVEL" ${p && p.status === 'DISPONIVEL' ? 'selected' : ''}>Disponível</option>
                        <option value="ALUGADO" ${p && p.status === 'ALUGADO' ? 'selected' : ''}>Alugado</option>
                        <option value="RESERVADO" ${p && p.status === 'RESERVADO' ? 'selected' : ''}>Reservado</option>
                        <option value="INATIVO" ${p && p.status === 'INATIVO' ? 'selected' : ''}>Inativo</option>
                    </select>
                </div>
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label>Aluguel (R$) *</label>
                    <input type="number" id="propPrice" required value="${p ? p.price : '3500'}">
                </div>
                <div class="form-group">
                    <label>Condomínio (R$)</label>
                    <input type="number" id="propCondo" value="${p ? p.condoFee : '500'}">
                </div>
                <div class="form-group">
                    <label>IPTU (R$)</label>
                    <input type="number" id="propIptu" value="${p ? p.iptu : '150'}">
                </div>
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label>Área (m²)</label>
                    <input type="number" id="propArea" value="${p ? p.areaSqM : '80'}">
                </div>
                <div class="form-group">
                    <label>Quartos</label>
                    <input type="number" id="propBedrooms" value="${p ? p.bedrooms : '2'}">
                </div>
                <div class="form-group">
                    <label>Banheiros</label>
                    <input type="number" id="propBathrooms" value="${p ? p.bathrooms : '2'}">
                </div>
                <div class="form-group">
                    <label>Vagas</label>
                    <input type="number" id="propParking" value="${p ? p.parkingSpots : '1'}">
                </div>
            </div>

            <div class="form-group">
                <label>Endereço Completo</label>
                <input type="text" id="propAddress" required value="${p ? p.address : 'Rua Oscar Freire, 1420'}">
            </div>

            <div class="form-row">
                <div class="form-group">
                    <label>Bairro</label>
                    <input type="text" id="propNeigh" required value="${p ? p.neighborhood : 'Jardins'}">
                </div>
                <div class="form-group">
                    <label>Cidade</label>
                    <input type="text" id="propCity" required value="${p ? p.city : 'São Paulo'}">
                </div>
            </div>

            ${isRootAdmin() || db.data.currentUser.role === 'CORRETOR' ? `<div class="form-group"><label>Proprietário responsável *</label><select id="propOwnerId" required onchange="updatePropertyContactPhones()"><option value="">Selecione um proprietário</option>${db.getOwners().map(o => `<option value="${o.id}" ${p && p.ownerId === o.id ? 'selected' : ''}>${o.name}</option>`).join('')}</select></div>` : ''}
            <div class="form-row">
                <div class="form-group"><label for="propOwnerPhone">Telefone do proprietário *</label><input type="tel" id="propOwnerPhone" required readonly value="${p?.ownerPhone || (isOwner() ? db.data.currentUser.phone : db.getOwners().find(o => o.id === p?.ownerId)?.phone) || ''}"></div>
                ${isRootAdmin() || isOwner() ? `<div class="form-group"><label>Corretor responsável ${isOwner() ? '(opcional)' : '*'}</label><select id="propBrokerId" ${isOwner() ? '' : 'required'} onchange="updatePropertyContactPhones()"><option value="">${isOwner() ? 'Não indicar corretor' : 'Selecione um corretor'}</option>${db.getBrokers().map(b => `<option value="${b.id}" ${p && p.brokerId === b.id ? 'selected' : ''}>${b.name}</option>`).join('')}</select></div>` : ''}
            </div>
            <div class="form-group"><label for="propBrokerPhone">Telefone do corretor</label><input type="tel" id="propBrokerPhone" ${isOwner() ? '' : 'required'} readonly value="${p?.brokerPhone || (db.data.currentUser.role === 'CORRETOR' ? db.data.currentUser.phone : db.getBrokers().find(b => b.id === p?.brokerId)?.phone) || ''}"></div>

            <div class="form-group">
                <label>Descrição Detalhada</label>
                <textarea id="propDesc" rows="3" placeholder="Descreva os diferenciais e acabamento do imóvel...">${p ? p.description : 'Excelente imóvel reformado em ótima localização.'}</textarea>
            </div>

            <div class="form-group">
                <label>Diferenciais (separados por vírgula)</label>
                <input type="text" id="propFeatures" value="${p && p.features ? p.features.join(', ') : 'Varanda Gourmet, Ar Condicionado, Portaria 24h, Piscina'}" placeholder="Varanda, Piscina, Ar Condicionado">
            </div>

            <div class="form-group">
                <label for="propImages">Fotos do imóvel (até 5 imagens)</label>
                <input type="file" id="propImages" accept="image/jpeg,image/png,image/webp" multiple onchange="previewPropertyImages(event)">
                <small class="muted">JPG, PNG ou WebP. As imagens são reduzidas para caber no armazenamento local do protótipo.</small>
                <div id="propertyImagePreview" class="property-image-preview">${propertyFormImages.map((image, index) => `<div class="property-image-preview-item"><img src="${image}" alt="Foto ${index + 1}"><button type="button" aria-label="Remover foto ${index + 1}" onclick="removePropertyImage(${index})">&times;</button></div>`).join('')}</div>
            </div>

            <p id="propertyImageError" class="login-error" aria-live="polite"></p>
            <button type="submit" class="btn btn-primary" style="width:100%; margin-top:12px;">Salvar Imóvel</button>
        </form>
    `);
}

function renderPropertyImagePreview() {
    const preview = document.getElementById('propertyImagePreview');
    if (!preview) return;
    preview.innerHTML = propertyFormImages.map((image, index) => `<div class="property-image-preview-item"><img src="${image}" alt="Foto ${index + 1}"><button type="button" aria-label="Remover foto ${index + 1}" onclick="removePropertyImage(${index})">&times;</button></div>`).join('');
}

function removePropertyImage(index) {
    propertyFormImages.splice(index, 1);
    renderPropertyImagePreview();
}

async function previewPropertyImages(event) {
    const error = document.getElementById('propertyImageError');
    const files = [...event.target.files];
    event.target.value = '';
    if (propertyFormImages.length + files.length > 5) {
        error.textContent = 'Você pode anexar até 5 imagens por imóvel.';
        return;
    }
    if (files.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
        error.textContent = 'Selecione apenas imagens JPG, PNG ou WebP.';
        return;
    }
    if (files.some(file => file.size > 10 * 1024 * 1024)) {
        error.textContent = 'Cada imagem deve ter no máximo 10 MB.';
        return;
    }
    try {
        const optimized = await Promise.all(files.map(optimizePropertyImage));
        propertyFormImages.push(...optimized);
        error.textContent = '';
        renderPropertyImagePreview();
    } catch (_) {
        error.textContent = 'Não foi possível carregar uma das imagens. Tente outro arquivo.';
    }
}

function optimizePropertyImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
            const image = new Image();
            image.onerror = reject;
            image.onload = () => {
                const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);
                canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.76));
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

function updatePropertyContactPhones() {
    const currentUser = db.data.currentUser;
    const ownerId = isOwner() ? currentUser.id : document.getElementById('propOwnerId')?.value;
    const brokerId = currentUser.role === 'CORRETOR' ? currentUser.id : document.getElementById('propBrokerId')?.value;
    const owner = db.getOwners().find(user => user.id === ownerId);
    const broker = db.getBrokers().find(user => user.id === brokerId);
    const ownerPhone = document.getElementById('propOwnerPhone');
    const brokerPhone = document.getElementById('propBrokerPhone');
    if (ownerPhone) ownerPhone.value = owner?.phone || '';
    if (brokerPhone) brokerPhone.value = broker?.phone || '';
}

function savePropertyForm(e, id) {
    e.preventDefault();
    if (!isAdmin() && !isOwner()) { showToast('Operação não permitida.'); return; }
    if (id) {
        const existing = db.getPropertyById(id);
        if (!existing || !canManageProperty(existing)) { showToast('Você só pode editar seus próprios imóveis.'); return; }
    }

    const title = document.getElementById('propTitle').value;
    const type = document.getElementById('propType').value;
    const status = document.getElementById('propStatus').value;
    const price = parseFloat(document.getElementById('propPrice').value) || 0;
    const condoFee = parseFloat(document.getElementById('propCondo').value) || 0;
    const iptu = parseFloat(document.getElementById('propIptu').value) || 0;
    const areaSqM = parseFloat(document.getElementById('propArea').value) || 50;
    const bedrooms = parseInt(document.getElementById('propBedrooms').value) || 1;
    const bathrooms = parseInt(document.getElementById('propBathrooms').value) || 1;
    const parkingSpots = parseInt(document.getElementById('propParking').value) || 0;
    const address = document.getElementById('propAddress').value;
    const neighborhood = document.getElementById('propNeigh').value;
    const city = document.getElementById('propCity').value;
    const selectedOwner = isRootAdmin() || db.data.currentUser.role === 'CORRETOR' ? db.getOwners().find(u => u.id === document.getElementById('propOwnerId')?.value) : null;
    const ownerName = isOwner() ? db.data.currentUser.name : (selectedOwner?.name || 'Proprietário');
    const selectedBroker = isRootAdmin() || isOwner() ? db.getBrokers().find(b => b.id === document.getElementById('propBrokerId')?.value) : null;
    const assignedBroker = selectedBroker || (db.data.currentUser.role === 'CORRETOR' ? db.data.currentUser : null);
    const brokerName = assignedBroker?.name || (id ? db.getPropertyById(id)?.brokerName : '') || '';
    const description = document.getElementById('propDesc').value || 'Excelente imóvel para locação.';
    const featuresInput = document.getElementById('propFeatures').value;
    const features = featuresInput ? featuresInput.split(',').map(f => f.trim()).filter(f => f.length > 0) : ['Excelente Localização'];

    const saved = db.saveProperty({
        id: id || null,
        title,
        type,
        status,
        price,
        condoFee,
        iptu,
        areaSqM,
        bedrooms,
        bathrooms,
        parkingSpots,
        address,
        neighborhood,
        city,
        ownerName: isOwner() ? db.data.currentUser.name : ownerName,
        ownerId: isOwner() ? db.data.currentUser.id : (selectedOwner?.id || (id ? db.getPropertyById(id)?.ownerId : undefined)),
        ownerPhone: isOwner() ? db.data.currentUser.phone : (selectedOwner?.phone || (id ? db.getPropertyById(id)?.ownerPhone : '')),
        brokerName,
        brokerId: assignedBroker?.id || (isOwner() ? null : (id ? db.getPropertyById(id)?.brokerId : null)),
        brokerName: assignedBroker?.name || (isOwner() ? '' : (id ? db.getPropertyById(id)?.brokerName : '')),
        brokerPhone: assignedBroker?.phone || (isOwner() ? '' : (id ? db.getPropertyById(id)?.brokerPhone : '')),
        description,
        features,
        images: propertyFormImages
    });

    if (!saved) { showToast('Não foi possível salvar. Verifique o proprietário vinculado e suas permissões.'); return; }
    closeModal();
    showToast("Imóvel cadastrado/atualizado com sucesso!");
    renderCurrentView();
}

function deleteProperty(id) {
    const property = db.getPropertyById(id);
    if (!canManageProperty(property)) {
        showToast('Você só pode excluir seus próprios imóveis.');
        return;
    }
    if (confirm("Deseja realmente retirar este anúncio do catálogo? Os contratos e lançamentos financeiros históricos serão preservados.")) {
        if (!db.deleteProperty(id)) { showToast('Operação não autorizada.'); return; }
        showToast("Anúncio retirado do catálogo. Histórico preservado.");
        renderCurrentView();
    }
}

function renderMyContracts(container) {
    const contracts = db.getMyContracts();
    container.innerHTML = `<div style="margin-bottom:20px;"><h1>Meus Contratos</h1><p style="color:#666;">Consulte os contratos vinculados à sua conta.</p></div>${contracts.length ? `<div class="data-table-container"><table><thead><tr><th>Nº Contrato</th><th>Imóvel</th><th>Vigência</th><th>Aluguel mensal</th><th>Status</th></tr></thead><tbody>${contracts.map(contract => `<tr><td><strong>${contract.contractNumber}</strong></td><td>${contract.propertyTitle}</td><td>${contract.startDate} até ${contract.endDate}</td><td><strong>R$ ${Number(contract.monthlyRent).toLocaleString('pt-BR')}</strong></td><td><span class="badge badge-${String(contract.status).toLowerCase()}">${contract.statusLabel || contract.status}</span></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty-state" style="background:#fff;padding:32px;border-radius:12px;text-align:center;"><h3>Nenhum contrato vinculado</h3><p style="color:#666;margin-top:8px;">Os contratos cadastrados com o e-mail da sua conta aparecerão aqui.</p></div>`}`;
}

function renderMyPayments(container) {
    const payments = db.getMyPayments();
    container.innerHTML = `<div style="margin-bottom:20px;"><h1>Meus Pagamentos</h1><p style="color:#666;">Acompanhe as mensalidades dos seus contratos.</p></div>${payments.length ? `<div class="data-table-container"><table><thead><tr><th>Descrição</th><th>Imóvel</th><th>Vencimento</th><th>Valor</th><th>Status</th></tr></thead><tbody>${payments.map(payment => `<tr><td><strong>${payment.category}</strong><br><span class="muted">${payment.description}</span></td><td>${payment.propertyTitle}</td><td>${payment.dueDate}</td><td><strong>R$ ${Number(payment.amount).toLocaleString('pt-BR')}</strong></td><td><span class="badge badge-${String(payment.status).toLowerCase()}">${payment.statusLabel}</span></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty-state" style="background:#fff;padding:32px;border-radius:12px;text-align:center;"><h3>Nenhum pagamento vinculado</h3><p style="color:#666;margin-top:8px;">Quando um contrato for cadastrado com o seu e-mail, as mensalidades aparecerão aqui.</p></div>`}`;
}
// 4. CONTRACTS & PAYMENTS
// -------------------------------------------------------------
function renderAdminContracts(container) {
    let contracts = isOwner() ? db.getOwnerContracts() : db.data.contracts;
    if (isAdmin() && selectedOwnerFilter !== 'ALL') contracts = contracts.filter(c => (c.ownerId || db.getPropertyById(c.propertyId)?.ownerId) === selectedOwnerFilter);
    const contractGroups = isAdmin() && selectedOwnerFilter === 'ALL' ? groupRecordsByOwner(contracts, c => c.ownerId || db.getPropertyById(c.propertyId)?.ownerId, c => c.ownerName || db.getPropertyById(c.propertyId)?.ownerName) : null;

    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:20px;">
            <div><h1>Gestão de Contratos de Locação</h1><p style="color:#666;">Contratos vigentes, termos e locatários</p></div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                ${isAdmin() ? renderOwnerFilterSelect() : ''}
                ${isAdmin() ? '<button class="btn btn-primary" onclick="openContractFormModal()">+ Gerar Contrato</button>' : ''}
            </div>
        </div>
        ${isAdmin() && selectedOwnerFilter === 'ALL' ? renderOwnerGroupedTables(contractGroups, group => contractTableRows(group)) : contractTableRows(contracts)}
    `;
}

function contractTableRows(contracts) {
    return `<div class="data-table-container"><table><thead><tr><th>Nº Contrato</th><th>Imóvel</th><th>Inquilino</th><th>Vigência</th><th>Aluguel</th><th>Status</th></tr></thead><tbody>${contracts.length ? contracts.map(c => `<tr><td><strong>${c.contractNumber}</strong></td><td>${c.propertyTitle}</td><td>${c.tenantName}</td><td>${c.startDate} até ${c.endDate}</td><td><strong>R$ ${c.monthlyRent.toLocaleString('pt-BR')}</strong></td><td><span class="badge badge-${c.status.toLowerCase()}">${c.statusLabel}</span></td></tr>`).join('') : '<tr><td colspan="6">Nenhum contrato cadastrado.</td></tr>'}</tbody></table></div>`;
}

function openContractFormModal() {
    if (!isAdmin()) { showToast('Somente o administrador pode gerar contratos.'); return; }
    const props = db.data.properties.filter(p => p.status === 'DISPONIVEL');

    showModal(`
        <div class="modal-header">
            <h2>Gerar Novo Contrato de Locação</h2>
            <button onclick="closeModal()" style="border:none; background:none; font-size:1.5rem; cursor:pointer;">&times;</button>
        </div>
        <form onsubmit="submitContractForm(event)">
            <div class="form-group">
                <label>Selecione o Imóvel</label>
                <select id="contractPropId">
                    ${props.map(p => `<option value="${p.id}">${p.title} (R$ ${p.price})</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Nome do Inquilino</label>
                <input type="text" id="tenantName" required placeholder="Ex: Marcos Vinicius">
            </div>
            <div class="form-group">
                <label>E-mail da conta do inquilino *</label>
                <input type="email" id="tenantEmail" required placeholder="E-mail usado para entrar no sistema">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>CPF/CNPJ</label>
                    <input type="text" id="tenantDoc" required placeholder="123.456.789-00">
                </div>
                <div class="form-group">
                    <label>Valor Aluguel (R$)</label>
                    <input type="number" id="monthlyRent" required value="3200">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Data Início</label>
                    <input type="date" id="startDate" required value="2025-02-01">
                </div>
                <div class="form-group">
                    <label>Data Término</label>
                    <input type="date" id="endDate" required value="2027-01-31">
                </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; margin-top:12px;">Emitir Contrato</button>
        </form>
    `);
}

function submitContractForm(e) {
    e.preventDefault();
    if (!isAdmin()) { showToast('Operação não autorizada.'); return; }
    const propId = document.getElementById('contractPropId').value;
    const prop = db.getPropertyById(propId);

    db.addContract({
        propertyId: propId,
        propertyTitle: prop ? prop.title : "Imóvel",
        ownerName: prop ? prop.ownerName : "Proprietário",
        tenantName: document.getElementById('tenantName').value,
        tenantEmail: document.getElementById('tenantEmail').value,
        tenantDocument: document.getElementById('tenantDoc').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        monthlyRent: parseFloat(document.getElementById('monthlyRent').value)
    });

    closeModal();
    showToast("Contrato gerado com sucesso e imóvel vinculado como Alugado!");
    renderCurrentView();
}

function renderAdminPayments(container) {
    let txs = isOwner() ? db.getOwnerTransactions() : db.data.transactions;
    if (isAdmin() && selectedOwnerFilter !== 'ALL') txs = txs.filter(t => db.getPropertyById(t.propertyId)?.ownerId === selectedOwnerFilter);
    const transactionMonths = [...new Set(txs.map(t => String(t.dueDate || '').slice(0, 7)).filter(month => /^\d{4}-\d{2}$/.test(month)))].sort();
    const years = new Set([new Date().getFullYear(), ...transactionMonths.map(month => Number(month.slice(0, 4)))]);
    const months = [...years].sort().flatMap(year => Array.from({ length: 12 }, (_, index) => `${year}-${String(index + 1).padStart(2, '0')}`));
    if (!selectedFinancialMonth || (selectedFinancialMonth !== 'ALL' && !months.includes(selectedFinancialMonth))) {
        const currentMonth = new Date().toISOString().slice(0, 7);
        selectedFinancialMonth = transactionMonths.includes(currentMonth) ? currentMonth : (transactionMonths.at(-1) || currentMonth);
    }
    if (selectedFinancialMonth !== 'ALL') txs = txs.filter(t => String(t.dueDate || '').slice(0, 7) === selectedFinancialMonth);
    const paid = txs.filter(t => t.status === 'PAGO').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const pending = txs.filter(t => t.status === 'PENDENTE').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const transactionGroups = isAdmin() && selectedOwnerFilter === 'ALL' ? groupRecordsByOwner(txs, t => db.getPropertyById(t.propertyId)?.ownerId, t => db.getPropertyById(t.propertyId)?.ownerName) : null;

    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:20px;">
            <div><h1>Pagamentos</h1><p style="color:#666;">Acompanhe os pagamentos recebidos e pendentes por mês</p></div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <label class="owner-filter"><span>Mês:</span><select id="financialMonthSelect" onchange="changeFinancialMonth(this.value)"><option value="ALL" ${selectedFinancialMonth === 'ALL' ? 'selected' : ''}>Todos os meses</option>${months.map(month => `<option value="${month}" ${selectedFinancialMonth === month ? 'selected' : ''}>${new Date(`${month}-02T12:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</option>`).join('')}</select></label>
                ${isAdmin() ? renderOwnerFilterSelect() : ''}
            </div>
        </div>
        <div class="kpi-grid"><div class="kpi-card" style="border-left-color:#2E7D32"><div class="kpi-title">Pagamentos pagos</div><div class="kpi-value" style="color:#2E7D32">R$ ${paid.toLocaleString('pt-BR')}</div></div><div class="kpi-card" style="border-left-color:#EF6C00"><div class="kpi-title">Pagamentos pendentes</div><div class="kpi-value" style="color:#EF6C00">R$ ${pending.toLocaleString('pt-BR')}</div></div></div>
        ${isAdmin() && selectedOwnerFilter === 'ALL' ? renderOwnerGroupedTables(transactionGroups, group => financialTableRows(group, isRootAdmin() || isOwner())) : financialTableRows(txs, isRootAdmin() || isOwner())}
    `;
}


function changeFinancialMonth(month) {
    selectedFinancialMonth = month;
    renderCurrentView();
}

function financialTableRows(txs, admin) {
    return `<div class="data-table-container"><table><thead><tr><th>Categoria / Descrição</th><th>Imóvel</th><th>Tipo</th><th>Valor</th><th>Vencimento</th><th>Status</th>${admin ? '<th>Ações</th>' : ''}</tr></thead><tbody>${txs.length ? txs.map(t => `<tr><td><strong>${t.category}</strong><br><span style="font-size:0.75rem;color:#888;">${t.description}</span></td><td>${t.propertyTitle}</td><td><strong>${t.typeLabel}</strong></td><td><strong>R$ ${t.amount.toLocaleString('pt-BR')}</strong></td><td>${t.dueDate}</td><td><span class="badge badge-${t.status.toLowerCase()}">${t.statusLabel}</span></td>${admin ? `<td>${t.status !== 'PAGO' ? `<button class="btn btn-primary btn-sm" onclick="markPaid('${t.id}')">Dar Baixa</button>` : 'Pago'}</td>` : ''}</tr>`).join('') : `<tr><td colspan="${admin ? 7 : 6}">Nenhum lançamento financeiro.</td></tr>`}</tbody></table></div>`;
}

function markPaid(id) {
    if (!isRootAdmin() && !isOwner()) { showToast('Somente o administrador ou o proprietário do imóvel pode confirmar pagamentos.'); return; }
    if (!db.markTransactionAsPaid(id)) { showToast('Não foi possível registrar o pagamento.'); return; }
    showToast("Pagamento registrado com sucesso!");
    renderCurrentView();
}

function renderServiceCalls(container) {
    const calls = db.getServiceCalls();
    const activeContracts = db.data.currentUser.role === 'INTERESSADO'
        ? db.getMyContracts().filter(contract => contract.status === 'ATIVO')
        : [];
    container.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:20px;">
            <div><h1>Chamados</h1><p style="color:#666;">${isRootAdmin() ? 'Visualize os chamados registrados no sistema.' : 'Reporte reparos necessários no imóvel e acompanhe a confirmação do proprietário.'}</p></div>
            ${db.data.currentUser.role === 'INTERESSADO' && activeContracts.length ? '<button class="btn btn-primary" onclick="openServiceCallForm()">+ Abrir chamado</button>' : ''}
        </div>
        ${db.data.currentUser.role === 'INTERESSADO' && !activeContracts.length ? '<div class="empty-state" style="background:#fff;padding:24px;border-radius:12px;margin-bottom:20px;">Para abrir um chamado, você precisa ter um contrato ativo vinculado ao e-mail da sua conta.</div>' : ''}
        ${calls.length ? `<div class="service-call-list">${calls.map(renderServiceCallCard).join('')}</div>` : '<div class="empty-state" style="background:#fff;padding:24px;border-radius:12px;">Nenhum chamado registrado.</div>'}
    `;
}

function renderServiceCallCard(call) {
    const user = db.data.currentUser;
    const tenantSide = user.role === 'INTERESSADO';
    const canConfirm = tenantSide || user.role === 'PROPRIETARIO';
    const doneByMe = tenantSide ? call.tenantDone : user.role === 'PROPRIETARIO' ? call.ownerDone : false;
    const statusClass = call.status === 'RESOLVIDO' ? 'badge-ativo' : 'badge-pendente';
    const action = call.status === 'RESOLVIDO'
        ? '<strong class="service-call-resolved">Chamado resolvido pelas duas partes</strong>'
        : !canConfirm
            ? '<span class="muted">Visualização administrativa</span>'
            : doneByMe
                ? '<p class="muted">Você já confirmou que foi feito. Aguardando a outra parte.</p>'
                : `<button class="btn btn-outline btn-sm" onclick="markServiceCallDone('${call.id}')">Marcar como feito</button>`;
    return `<article class="service-call-card"><div class="service-call-heading"><div><span class="badge ${statusClass}">${escapeHtml(call.statusLabel)}</span><h3>${escapeHtml(call.type)} · ${escapeHtml(call.propertyTitle)}</h3></div><span class="muted">Aberto em ${escapeHtml(call.createdAt)}</span></div><p>${escapeHtml(call.description)}</p><div class="service-call-confirmations"><span>${call.tenantDone ? '✓' : '○'} Inquilino marcou como feito</span><span>${call.ownerDone ? '✓' : '○'} Proprietário marcou como feito</span></div>${action}</article>`;
}

function openServiceCallForm() {
    if (db.data.currentUser?.role !== 'INTERESSADO') { showToast('Somente o usuário comum pode abrir chamados.'); return; }
    const activeContracts = db.getMyContracts().filter(contract => contract.status === 'ATIVO');
    if (!activeContracts.length) { showToast('Não há contrato ativo vinculado à sua conta.'); return; }
    const types = ['Rachaduras', 'Infiltração', 'Problema elétrico', 'Problema hidráulico', 'Portas ou janelas', 'Telhado ou calhas', 'Pisos ou revestimentos', 'Outro'];
    showModal(`<div class="modal-header"><h2>Abrir chamado de reparo</h2><button onclick="closeModal()" style="border:none;background:none;font-size:1.5rem;cursor:pointer;">&times;</button></div><form onsubmit="submitServiceCall(event)"><div class="form-group"><label>Imóvel alugado *</label><select id="serviceCallContract" required>${activeContracts.map(contract => `<option value="${escapeHtml(contract.id)}">${escapeHtml(contract.propertyTitle)}</option>`).join('')}</select></div><div class="form-group"><label>Tipo do problema *</label><select id="serviceCallType" required><option value="">Selecione o tipo</option>${types.map(type => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join('')}</select></div><div class="form-group"><label>Descrição do problema *</label><textarea id="serviceCallDescription" rows="4" required maxlength="1200" placeholder="Descreva onde está o problema e quando percebeu..."></textarea></div><p id="serviceCallError" class="login-error" aria-live="polite"></p><button type="submit" class="btn btn-primary" style="width:100%;">Enviar chamado</button></form>`);
}

function submitServiceCall(event) {
    event.preventDefault();
    const result = db.createServiceCall({
        contractId: document.getElementById('serviceCallContract').value,
        type: document.getElementById('serviceCallType').value,
        description: document.getElementById('serviceCallDescription').value
    });
    if (!result.ok) { document.getElementById('serviceCallError').textContent = result.message; return; }
    closeModal();
    showToast('Chamado enviado ao proprietário.');
    renderCurrentView();
}

function markServiceCallDone(id) {
    const result = db.markServiceCallDone(id);
    if (!result.ok) { showToast(result.message); return; }
    showToast(result.call.status === 'RESOLVIDO' ? 'Chamado confirmado como resolvido por ambas as partes.' : 'Sua confirmação foi registrada.');
    renderCurrentView();
}

// -------------------------------------------------------------
// ADMIN: PROPRIETÁRIOS
// -------------------------------------------------------------
function renderAdminOwners(container) {
    if (!isRootAdmin()) { showToast('Acesso restrito ao administrador.'); navigateTo('public_catalog'); return; }
    const owners = db.getOwners();
    container.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;"><div><h1>Proprietários</h1><p style="color:#666;">Cadastre e gerencie as contas dos proprietários da plataforma.</p></div><button class="btn btn-primary" onclick="openOwnerFormModal()">+ Adicionar proprietário</button></div><div class="data-table-container"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Imóveis vinculados</th></tr></thead><tbody>${owners.map(o => `<tr><td><strong>${o.name}</strong></td><td>${o.email}</td><td>${o.phone || '—'}</td><td>${db.data.properties.filter(p => p.ownerId === o.id).length}</td></tr>`).join('')}</tbody></table></div>`;
}

function openOwnerFormModal() {
    if (!isRootAdmin()) { showToast('Somente o administrador pode cadastrar proprietários.'); return; }
    showModal(`<div class="modal-header"><h2>Adicionar proprietário</h2><button onclick="closeModal()" style="border:none;background:none;font-size:1.5rem;cursor:pointer;">&times;</button></div><form onsubmit="submitOwnerForm(event)"><div class="form-group"><label>Nome completo *</label><input id="ownerName" required></div><div class="form-group"><label>E-mail *</label><input id="ownerEmail" type="email" required></div><div class="form-group"><label>Telefone *</label><input id="ownerPhone" required></div><div class="form-group"><label>Senha inicial *</label><input id="ownerPassword" type="password" minlength="6" required></div><p id="ownerFormError" class="login-error"></p><button class="btn btn-primary" style="width:100%;margin-top:12px;">Criar conta de proprietário</button></form>`);
}

function submitOwnerForm(event) {
    event.preventDefault();
    if (!isRootAdmin()) return;
    const result = db.createOwner({ name: document.getElementById('ownerName').value, email: document.getElementById('ownerEmail').value, phone: document.getElementById('ownerPhone').value, password: document.getElementById('ownerPassword').value });
    if (!result.ok) { document.getElementById('ownerFormError').textContent = result.message; return; }
    closeModal(); showToast('Proprietário cadastrado com sucesso.'); renderAdminOwners(document.getElementById('viewContainer'));
}

// -------------------------------------------------------------
// ADMIN: CORRETORES
// -------------------------------------------------------------
function renderAdminBrokers(container) {
    if (!isRootAdmin()) { showToast('Acesso restrito ao administrador.'); navigateTo('public_catalog'); return; }
    const brokers = db.getBrokers();
    container.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:20px;"><div><h1>Corretores</h1><p style="color:#666;">Cadastre e gerencie os corretores responsáveis pelos anúncios.</p></div><button class="btn btn-primary" onclick="openBrokerFormModal()">+ Adicionar corretor</button></div><div class="data-table-container"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Telefone</th><th>Imóveis vinculados</th><th>Ações</th></tr></thead><tbody>${brokers.length ? brokers.map(b => { const count = db.data.properties.filter(p => p.brokerId === b.id).length; return `<tr><td><strong>${b.name}</strong></td><td>${b.email}</td><td>${b.phone || '—'}</td><td>${count}</td><td><button class="btn btn-sm" style="background:#FFEBEE;color:#C62828" onclick="deleteBroker('${b.id}')" ${count ? 'disabled title="Reatribua os imóveis antes de excluir"' : ''}>Excluir</button></td></tr>`; }).join('') : '<tr><td colspan="5">Nenhum corretor cadastrado.</td></tr>'}</tbody></table></div>`;
}

function openBrokerFormModal() {
    if (!isRootAdmin()) { showToast('Somente o administrador pode cadastrar corretores.'); return; }
    showModal(`<div class="modal-header"><h2>Adicionar corretor</h2><button onclick="closeModal()" style="border:none;background:none;font-size:1.5rem;cursor:pointer;">&times;</button></div><form onsubmit="submitBrokerForm(event)"><div class="form-group"><label>Nome completo *</label><input id="brokerName" required></div><div class="form-group"><label>E-mail *</label><input id="brokerEmail" type="email" required></div><div class="form-group"><label>Telefone *</label><input id="brokerPhone" required></div><div class="form-group"><label>Senha inicial *</label><input id="brokerPassword" type="password" minlength="6" required></div><p id="brokerFormError" class="login-error" aria-live="polite"></p><button class="btn btn-primary" style="width:100%;margin-top:12px;">Criar conta de corretor</button></form>`);
}

function submitBrokerForm(event) {
    event.preventDefault();
    if (!isRootAdmin()) return;
    const result = db.createBroker({ name: document.getElementById('brokerName').value, email: document.getElementById('brokerEmail').value, phone: document.getElementById('brokerPhone').value, password: document.getElementById('brokerPassword').value });
    if (!result.ok) { document.getElementById('brokerFormError').textContent = result.message; return; }
    closeModal(); showToast('Corretor cadastrado com sucesso.'); renderAdminBrokers(document.getElementById('viewContainer'));
}

function deleteBroker(id) {
    if (!isRootAdmin()) return;
    const result = db.deleteBroker(id);
    if (!result.ok) { showToast(result.message); return; }
    showToast('Corretor excluído com sucesso.'); renderAdminBrokers(document.getElementById('viewContainer'));
}

function renderOwnerFilterSelect() {
    const owners = db.getOwners();
    return `<label class="owner-filter"><span>Proprietário:</span><select id="ownerFilterSelect" onchange="changeOwnerFilter(this.value)"><option value="ALL" ${selectedOwnerFilter === 'ALL' ? 'selected' : ''}>Todos os proprietários</option>${owners.map(owner => `<option value="${owner.id}" ${selectedOwnerFilter === owner.id ? 'selected' : ''}>${owner.name}</option>`).join('')}</select></label>`;
}

function changeOwnerFilter(ownerId) {
    selectedOwnerFilter = ownerId || 'ALL';
    renderCurrentView();
}

function groupRecordsByOwner(records, ownerIdGetter, ownerNameGetter) {
    const groups = new Map();
    records.forEach(record => {
        const id = ownerIdGetter(record) || 'sem-proprietario';
        const name = ownerNameGetter(record) || 'Proprietário não identificado';
        if (!groups.has(id)) groups.set(id, { id, name, records: [] });
        groups.get(id).records.push(record);
    });
    return [...groups.values()].sort((a,b) => a.name.localeCompare(b.name, 'pt-BR'));
}

function renderOwnerGroupedTables(groups, renderTable) {
    if (!groups?.length) return '<p class="muted" style="padding:18px;">Nenhum registro encontrado.</p>';
    return groups.map(group => `<section class="owner-group"><h2>${group.name} <span class="muted" style="font-size:.85rem;font-weight:400;">(${group.records.length})</span></h2>${renderTable(group.records)}</section>`).join('');
}

// UTILS
function showModal(contentHtml) {
    closeModal();
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'activeModal';
    modal.innerHTML = `<div class="modal-card">${contentHtml}</div>`;
    document.body.appendChild(modal);
}

function closeModal() {
    const modal = document.getElementById('activeModal');
    if (modal) modal.remove();
}

function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}
