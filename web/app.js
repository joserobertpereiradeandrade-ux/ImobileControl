/**
 * ImobiControl Web Application SPA Logic
 */

let currentView = 'public_catalog';

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    setupRoleSwitcher();
    setupNavigation();
    renderCurrentView();
}

function setupRoleSwitcher() {
    const selector = document.getElementById('roleSelector');
    if (!selector) return;

    selector.value = db.data.currentUser.role;
    selector.addEventListener('change', (e) => {
        const user = db.switchUserRole(e.target.value);
        showToast(`Papel alterado para: ${user.roleLabel}`);
        renderCurrentView();
    });
}

function setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.getAttribute('data-view');
            navigateTo(view);
        });
    });
}

function navigateTo(view) {
    currentView = view;
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.getAttribute('data-view') === view);
    });
    renderCurrentView();
}

function renderCurrentView() {
    const container = document.getElementById('viewContainer');
    if (!container) return;

    switch (currentView) {
        case 'public_catalog':
            renderPublicCatalog(container);
            break;
        case 'admin_dashboard':
            renderAdminDashboard(container);
            break;
        case 'admin_properties':
            renderAdminProperties(container);
            break;
        case 'admin_crm':
            renderAdminCrm(container);
            break;
        case 'admin_visits':
            renderAdminVisits(container);
            break;
        case 'admin_contracts':
            renderAdminContracts(container);
            break;
        case 'admin_financial':
            renderAdminFinancial(container);
            break;
        case 'admin_portals':
            renderAdminPortals(container);
            break;
        default:
            renderPublicCatalog(container);
    }
}

// -------------------------------------------------------------
// 1. PUBLIC CATALOG & DETAIL
// -------------------------------------------------------------
function renderPublicCatalog(container) {
    const properties = db.searchProperties({ status: 'DISPONIVEL' });

    container.innerHTML = `
        <div class="hero-banner">
            <h1>Encontre o imóvel ideal para alugar</h1>
            <p>Casas, apartamentos e salas comerciais nas melhores localizações de São Paulo e região.</p>
            <div class="search-box">
                <input type="text" id="publicSearchInput" placeholder="Busque por bairro, cidade, rua..." onkeyup="filterPublicCatalog()">
                <button class="btn btn-primary" onclick="filterPublicCatalog()">Buscar Imóveis</button>
            </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h2>Catálogo de Imóveis Disponíveis (${properties.length})</h2>
            <div style="display: flex; gap: 8px;">
                <select id="cityFilter" onchange="filterPublicCatalog()" style="padding: 8px; border-radius: 8px; border: 1px solid #ccc;">
                    <option value="Todas">Todas as Cidades</option>
                    <option value="São Paulo">São Paulo</option>
                    <option value="Barueri">Barueri</option>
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
}

function renderPropertyGridCards(properties) {
    if (properties.length === 0) {
        return `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #888;">Nenhum imóvel encontrado com esses filtros.</div>`;
    }

    return properties.map(p => `
        <div class="property-card">
            <div class="property-thumb">
                🏢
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
        <div style="background:#e3f2fd; padding:30px; text-align:center; font-size:4rem; border-radius:12px; margin-bottom:16px;">
            🏢
        </div>
        <p><strong>Localização:</strong> ${p.address} - ${p.neighborhood}, ${p.city}</p>
        <p style="margin: 8px 0; color:#555;">${p.description}</p>

        <div style="background:#f5f5f5; padding:12px; border-radius:8px; margin:16px 0; display:flex; justify-content:space-around; text-align:center;">
            <div><strong>Aluguel</strong><br>R$ ${p.price.toLocaleString('pt-BR')}</div>
            <div><strong>Condomínio</strong><br>R$ ${p.condoFee}</div>
            <div><strong>IPTU</strong><br>R$ ${p.iptu}</div>
        </div>

        <div style="margin:16px 0;">
            <strong>Corretor Responsável:</strong> ${p.brokerName} (${p.brokerPhone})
        </div>

        <div style="display:flex; gap:12px; margin-top:20px;">
            <a class="btn btn-outline" style="flex:1; text-align:center; text-decoration:none;" href="https://wa.me/55${p.brokerPhone.replace(/\D/g,'')}?text=Interesse%20no%20imovel%20${encodeURIComponent(p.title)}" target="_blank">📱 WhatsApp</a>
            <button class="btn btn-primary" style="flex:1;" onclick="openVisitModal('${p.id}', '${p.title}')">📅 Agendar Visita</button>
        </div>
    `);
}

function openVisitModal(propertyId, title) {
    showModal(`
        <div class="modal-header">
            <h2>Agendar Visita ao Imóvel</h2>
            <button onclick="closeModal()" style="border:none; background:none; font-size:1.5rem; cursor:pointer;">&times;</button>
        </div>
        <p style="margin-bottom:16px; font-size:0.9rem; color:#666;">Imóvel: <strong>${title}</strong></p>
        <form onsubmit="submitVisitForm(event, '${propertyId}', '${title}')">
            <div class="form-group">
                <label>Seu Nome Completo</label>
                <input type="text" id="visitName" required placeholder="Ex: Camila Nogueira">
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Telefone / WhatsApp</label>
                    <input type="text" id="visitPhone" required placeholder="(11) 99999-8888">
                </div>
                <div class="form-group">
                    <label>E-mail</label>
                    <input type="email" id="visitEmail" required placeholder="camila@email.com">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Data Preferencial</label>
                    <input type="date" id="visitDate" required value="2025-01-28">
                </div>
                <div class="form-group">
                    <label>Horário</label>
                    <select id="visitTime">
                        <option value="09:00">09:00</option>
                        <option value="10:30">10:30</option>
                        <option value="14:00" selected>14:00</option>
                        <option value="15:30">15:30</option>
                    </select>
                </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; margin-top:12px;">Confirmar Agendamento</button>
        </form>
    `);
}

function submitVisitForm(e, propertyId, propertyTitle) {
    e.preventDefault();
    const name = document.getElementById('visitName').value;
    const phone = document.getElementById('visitPhone').value;
    const email = document.getElementById('visitEmail').value;
    const date = document.getElementById('visitDate').value;
    const timeSlot = document.getElementById('visitTime').value;

    db.requestVisit({
        propertyId,
        propertyTitle,
        clientName: name,
        clientPhone: phone,
        clientEmail: email,
        date,
        timeSlot
    });

    closeModal();
    showToast("Visita solicitada com sucesso! O corretor entrará em contato.");
    renderCurrentView();
}

// -------------------------------------------------------------
// 2. ADMIN DASHBOARD
// -------------------------------------------------------------
function renderAdminDashboard(container) {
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
            <div class="kpi-card" style="border-left-color: #9C27B0;">
                <div class="kpi-title">Leads no CRM</div>
                <div class="kpi-value">${m.activeLeads}</div>
                <div style="font-size: 0.8rem; color:#666;">Interessados em atendimento</div>
            </div>
            <div class="kpi-card" style="border-left-color: #EF6C00;">
                <div class="kpi-title">Visitas Solicitadas</div>
                <div class="kpi-value">${m.pendingVisits}</div>
                <div style="font-size: 0.8rem; color:#666;">Agendamentos pendentes</div>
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
    const props = db.data.properties;

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
            <div>
                <h1>Gestão Interna de Imóveis</h1>
                <p style="color:#666;">Controle de acervo, disponibilidade e proprietários</p>
            </div>
            <button class="btn btn-primary" onclick="openPropertyFormModal()">+ Cadastrar Imóvel</button>
        </div>

        <div class="data-table-container">
            <table>
                <thead>
                    <tr>
                        <th>Título do Imóvel</th>
                        <th>Tipo</th>
                        <th>Cidade / Bairro</th>
                        <th>Aluguel</th>
                        <th>Status</th>
                        <th>Proprietário</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${props.map(p => `
                        <tr>
                            <td><strong>${p.title}</strong></td>
                            <td>${p.typeLabel}</td>
                            <td>${p.city} - ${p.neighborhood}</td>
                            <td>R$ ${p.price.toLocaleString('pt-BR')}</td>
                            <td><span class="badge badge-${p.status.toLowerCase()}">${p.statusLabel}</span></td>
                            <td>${p.ownerName}</td>
                            <td>
                                <button class="btn btn-outline btn-sm" onclick="openPropertyFormModal('${p.id}')">Editar</button>
                                <button class="btn btn-sm" style="background:#FFEBEE; color:#C62828;" onclick="deleteProperty('${p.id}')">Excluir</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function openPropertyFormModal(id = null) {
    const p = id ? db.getPropertyById(id) : null;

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

            <div class="form-row">
                <div class="form-group">
                    <label>Proprietário</label>
                    <input type="text" id="propOwner" value="${p ? p.ownerName : 'João Pedro Proprietário'}">
                </div>
                <div class="form-group">
                    <label>Corretor Responsável</label>
                    <input type="text" id="propBroker" value="${p ? p.brokerName : 'Roberto Santos'}">
                </div>
            </div>

            <div class="form-group">
                <label>Descrição Detalhada</label>
                <textarea id="propDesc" rows="3" placeholder="Descreva os diferenciais e acabamento do imóvel...">${p ? p.description : 'Excelente imóvel reformado em ótima localização.'}</textarea>
            </div>

            <div class="form-group">
                <label>Diferenciais (separados por vírgula)</label>
                <input type="text" id="propFeatures" value="${p && p.features ? p.features.join(', ') : 'Varanda Gourmet, Ar Condicionado, Portaria 24h, Piscina'}" placeholder="Varanda, Piscina, Ar Condicionado">
            </div>

            <button type="submit" class="btn btn-primary" style="width:100%; margin-top:12px;">Salvar Imóvel</button>
        </form>
    `);
}

function savePropertyForm(e, id) {
    e.preventDefault();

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
    const ownerName = document.getElementById('propOwner').value || 'João Pedro Proprietário';
    const brokerName = document.getElementById('propBroker').value || 'Roberto Santos';
    const description = document.getElementById('propDesc').value || 'Excelente imóvel para locação.';
    const featuresInput = document.getElementById('propFeatures').value;
    const features = featuresInput ? featuresInput.split(',').map(f => f.trim()).filter(f => f.length > 0) : ['Excelente Localização'];

    db.saveProperty({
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
        ownerName,
        brokerName,
        description,
        features
    });

    closeModal();
    showToast("Imóvel cadastrado/atualizado com sucesso!");
    renderCurrentView();
}

function deleteProperty(id) {
    if (confirm("Deseja realmente excluir este imóvel?")) {
        db.deleteProperty(id);
        showToast("Imóvel excluído.");
        renderCurrentView();
    }
}

// -------------------------------------------------------------
// 4. CRM LEADS
// -------------------------------------------------------------
function renderAdminCrm(container) {
    const leads = db.data.leads;

    container.innerHTML = `
        <div style="margin-bottom:20px;">
            <h1>CRM Imobiliário & Gestão de Leads</h1>
            <p style="color:#666;">Pipeline de negociação e clientes interessados</p>
        </div>

        <div class="data-table-container">
            <table>
                <thead>
                    <tr>
                        <th>Nome do Cliente</th>
                        <th>Contato</th>
                        <th>Imóvel de Interesse</th>
                        <th>Estágio do Funil</th>
                        <th>Corretor</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${leads.map(l => `
                        <tr>
                            <td><strong>${l.name}</strong></td>
                            <td>${l.phone}<br><span style="font-size:0.75rem; color:#888;">${l.email}</span></td>
                            <td>${l.interestedPropertyTitle || 'Geral'}</td>
                            <td>
                                <select onchange="updateLeadStage('${l.id}', this.value)" style="padding:4px 8px; border-radius:6px; font-weight:bold;">
                                    <option value="NOVO" ${l.stage === 'NOVO' ? 'selected' : ''}>Novo Lead</option>
                                    <option value="EM_CONTATO" ${l.stage === 'EM_CONTATO' ? 'selected' : ''}>Em Contato</option>
                                    <option value="VISITA_AGENDADA" ${l.stage === 'VISITA_AGENDADA' ? 'selected' : ''}>Visita Agendada</option>
                                    <option value="NEGOCIACAO" ${l.stage === 'NEGOCIACAO' ? 'selected' : ''}>Em Negociação</option>
                                    <option value="FECHADO" ${l.stage === 'FECHADO' ? 'selected' : ''}>Fechado (Alugado)</option>
                                    <option value="PERDIDO" ${l.stage === 'PERDIDO' ? 'selected' : ''}>Perdido</option>
                                </select>
                            </td>
                            <td>${l.assignedBrokerName}</td>
                            <td>
                                <button class="btn btn-outline btn-sm" onclick="openContactLogModal('${l.id}', '${l.name}')">Atendimento</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function updateLeadStage(id, newStage) {
    db.updateLeadStage(id, newStage);
    showToast("Estágio do lead atualizado!");
}

function openContactLogModal(leadId, clientName) {
    showModal(`
        <div class="modal-header">
            <h2>Registrar Atendimento - ${clientName}</h2>
            <button onclick="closeModal()" style="border:none; background:none; font-size:1.5rem; cursor:pointer;">&times;</button>
        </div>
        <form onsubmit="submitContactLog(event, '${leadId}')">
            <div class="form-group">
                <label>Canal</label>
                <select id="logChannel">
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Telefone">Telefone</option>
                    <option value="E-mail">E-mail</option>
                    <option value="Presencial">Presencial</option>
                </select>
            </div>
            <div class="form-group">
                <label>Detalhes do Contato / Proposta</label>
                <textarea id="logDesc" rows="3" required placeholder="Descreva os detalhes da conversa..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;">Salvar Histórico</button>
        </form>
    `);
}

function submitContactLog(e, leadId) {
    e.preventDefault();
    db.addContactLog({
        leadId,
        channel: document.getElementById('logChannel').value,
        description: document.getElementById('logDesc').value
    });
    closeModal();
    showToast("Histórico registrado no CRM!");
}

// -------------------------------------------------------------
// 5. VISITS MANAGEMENT
// -------------------------------------------------------------
function renderAdminVisits(container) {
    const visits = db.data.visits;

    container.innerHTML = `
        <div style="margin-bottom:20px;">
            <h1>Agendamento de Visitas</h1>
            <p style="color:#666;">Gerenciamento de solicitações de visita aos imóveis</p>
        </div>

        <div class="data-table-container">
            <table>
                <thead>
                    <tr>
                        <th>Data / Horário</th>
                        <th>Cliente</th>
                        <th>Imóvel</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${visits.map(v => `
                        <tr>
                            <td><strong>${v.date} às ${v.timeSlot}</strong></td>
                            <td>${v.clientName}<br><span style="font-size:0.75rem; color:#888;">${v.clientPhone}</span></td>
                            <td>${v.propertyTitle}</td>
                            <td><span class="badge badge-${v.status.toLowerCase()}">${v.statusLabel}</span></td>
                            <td>
                                ${v.status === 'PENDENTE' ? `
                                    <button class="btn btn-primary btn-sm" onclick="changeVisitStatus('${v.id}', 'CONFIRMADO')">Confirmar</button>
                                    <button class="btn btn-sm" style="background:#FFEBEE; color:#C62828;" onclick="changeVisitStatus('${v.id}', 'RECUSADO')">Recusar</button>
                                ` : `
                                    <span style="font-size:0.8rem; color:#888;">Nenhuma ação necessária</span>
                                `}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function changeVisitStatus(id, status) {
    db.updateVisitStatus(id, status);
    showToast(`Status da visita alterado para: ${status}`);
    renderCurrentView();
}

// -------------------------------------------------------------
// 6. CONTRACTS & FINANCIAL
// -------------------------------------------------------------
function renderAdminContracts(container) {
    const contracts = db.data.contracts;

    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
            <div>
                <h1>Gestão de Contratos de Locação</h1>
                <p style="color:#666;">Contratos vigentes, termos e locatários</p>
            </div>
            <button class="btn btn-primary" onclick="openContractFormModal()">+ Gerar Contrato</button>
        </div>

        <div class="data-table-container">
            <table>
                <thead>
                    <tr>
                        <th>Nº Contrato</th>
                        <th>Imóvel</th>
                        <th>Inquilino</th>
                        <th>Vigência</th>
                        <th>Aluguel</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${contracts.map(c => `
                        <tr>
                            <td><strong>${c.contractNumber}</strong></td>
                            <td>${c.propertyTitle}</td>
                            <td>${c.tenantName}</td>
                            <td>${c.startDate} até ${c.endDate}</td>
                            <td><strong>R$ ${c.monthlyRent.toLocaleString('pt-BR')}</strong></td>
                            <td><span class="badge badge-${c.status.toLowerCase()}">${c.statusLabel}</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function openContractFormModal() {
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
    const propId = document.getElementById('contractPropId').value;
    const prop = db.getPropertyById(propId);

    db.addContract({
        propertyId: propId,
        propertyTitle: prop ? prop.title : "Imóvel",
        ownerName: prop ? prop.ownerName : "Proprietário",
        tenantName: document.getElementById('tenantName').value,
        tenantDocument: document.getElementById('tenantDoc').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        monthlyRent: parseFloat(document.getElementById('monthlyRent').value)
    });

    closeModal();
    showToast("Contrato gerado com sucesso e imóvel vinculado como Alugado!");
    renderCurrentView();
}

function renderAdminFinancial(container) {
    const txs = db.data.transactions;

    container.innerHTML = `
        <div style="margin-bottom:20px;">
            <h1>Gestão Financeira de Aluguéis</h1>
            <p style="color:#666;">Controle de receitas, despesas e baixas de pagamentos</p>
        </div>

        <div class="data-table-container">
            <table>
                <thead>
                    <tr>
                        <th>Categoria / Descrição</th>
                        <th>Imóvel</th>
                        <th>Tipo</th>
                        <th>Valor</th>
                        <th>Vencimento</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${txs.map(t => `
                        <tr>
                            <td><strong>${t.category}</strong><br><span style="font-size:0.75rem; color:#888;">${t.description}</span></td>
                            <td>${t.propertyTitle}</td>
                            <td><span style="font-weight:bold; color: ${t.type === 'RECEITA' ? '#2E7D32' : '#C62828'};">${t.typeLabel}</span></td>
                            <td><strong>R$ ${t.amount.toLocaleString('pt-BR')}</strong></td>
                            <td>${t.dueDate}</td>
                            <td><span class="badge badge-${t.status.toLowerCase()}">${t.statusLabel}</span></td>
                            <td>
                                ${t.status !== 'PAGO' ? `
                                    <button class="btn btn-primary btn-sm" onclick="markPaid('${t.id}')">Dar Baixa</button>
                                ` : `<span style="font-size:0.8rem; color:#888;">Pago</span>`}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function markPaid(id) {
    db.markTransactionAsPaid(id);
    showToast("Pagamento registrado com sucesso!");
    renderCurrentView();
}

// -------------------------------------------------------------
// 7. PORTAL INTEGRATIONS
// -------------------------------------------------------------
function renderAdminPortals(container) {
    const portals = db.data.portals;

    container.innerHTML = `
        <div style="margin-bottom:20px;">
            <h1>Integração com Portais Imobiliários</h1>
            <p style="color:#666;">Exportação automática de acervo para Zap Imóveis, VivaReal e OLX</p>
        </div>

        <div style="background:#E3F2FD; border:1px solid #BBDEFB; padding:16px; border-radius:12px; margin-bottom:20px;">
            <strong>ℹ️ Arquitetura Preparada para APIs Externas:</strong>
            <p style="font-size:0.85rem; color:#0D47A1; margin-top:4px;">
                A estrutura de exportação de dados foi padronizada em JSON. Habilite o portal e visualize o payload dinâmico para integrações.
            </p>
        </div>

        <div class="data-table-container">
            <table>
                <thead>
                    <tr>
                        <th>Portal Imobiliário</th>
                        <th>Status</th>
                        <th>Endpoint da API</th>
                        <th>Imóveis Exportados</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    ${portals.map(p => `
                        <tr>
                            <td><strong>${p.portalName}</strong></td>
                            <td>
                                <input type="checkbox" ${p.enabled ? 'checked' : ''} onchange="togglePortal('${p.id}', this.checked)"> ${p.enabled ? 'Ativo' : 'Inativo'}
                            </td>
                            <td style="font-family:monospace; font-size:0.8rem;">${p.apiEndpoint}</td>
                            <td>${p.totalExportedProperties} imóveis</td>
                            <td>
                                <button class="btn btn-outline btn-sm" onclick="openPortalFeedModal('${p.portalName}')">Ver Feed JSON</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function togglePortal(id, enabled) {
    db.togglePortal(id, enabled);
    showToast("Status da integração atualizado.");
}

function openPortalFeedModal(portalName) {
    const json = db.generatePortalFeedJson(portalName);

    showModal(`
        <div class="modal-header">
            <h2>Feed JSON - ${portalName}</h2>
            <button onclick="closeModal()" style="border:none; background:none; font-size:1.5rem; cursor:pointer;">&times;</button>
        </div>
        <textarea readonly style="width:100%; height:250px; font-family:monospace; font-size:0.8rem; padding:12px; border-radius:8px;">${json}</textarea>
    `);
}

// UTILS
function showModal(contentHtml) {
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
