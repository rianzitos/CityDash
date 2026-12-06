// Chamando as variáveis do projeto

const statusEl = document.getElementById('status');
const climaEl = document.querySelector('.cardClima');
const resultadosEl = document.getElementById('resultados-cidade');
const inputCidade = document.getElementById('input-cidade');
const btnBuscar = document.querySelector('.butBuscar');
const horarioEl = document.querySelector('.cardHorario');
const inputAnotacao = document.querySelector('#inputAnotacao');
const butAnotacao = document.querySelector('#butAnotacao');
const colunaPendentesEl = document.querySelector('.colunaPendentes');
const colunaConcluidasEl = document.querySelector('.colunaConcluidas');
const miniLocal = document.querySelector('.miniLocal');
const miniTemp = document.querySelector('.miniTemp');
const miniDesc = document.querySelector('.miniDesc');
const miniIcone = document.querySelector('.imgMiniClima');

// Nome padrão que aparece na saudação do banner (cada pessoa pode trocar na página de Configurações)
const NOME_PADRAO = 'Usuário';

// Cidade carregada ao abrir o painel, caso o usuário ainda não tenha salvo outra nas Configurações
const CIDADE_PADRAO = { nome: 'São Paulo, SP', lat: -23.5475, lon: -46.63611 };

// Chaves usadas no localStorage
const CHAVE_TEMA = 'citydash:tema';
const CHAVE_CIDADE = 'citydash:cidade';
const CHAVE_ANOTACOES = 'citydash:anotacoes';
const CHAVE_NOME = 'citydash:nome';
const CHAVE_CLIMA = 'citydash:clima';

let nomeUsuario = localStorage.getItem(CHAVE_NOME) || NOME_PADRAO;

// Siglas dos estados brasileiros, para mostrar "São Paulo, SP" em vez de "São Paulo, Brasil"
const SIGLAS_ESTADOS = {
    'Acre': 'AC', 'Alagoas': 'AL', 'Amapá': 'AP', 'Amazonas': 'AM', 'Bahia': 'BA', 'Ceará': 'CE',
    'Distrito Federal': 'DF', 'Espírito Santo': 'ES', 'Goiás': 'GO', 'Maranhão': 'MA', 'Mato Grosso': 'MT',
    'Mato Grosso do Sul': 'MS', 'Minas Gerais': 'MG', 'Pará': 'PA', 'Paraíba': 'PB', 'Paraná': 'PR',
    'Pernambuco': 'PE', 'Piauí': 'PI', 'Rio de Janeiro': 'RJ', 'Rio Grande do Norte': 'RN',
    'Rio Grande do Sul': 'RS', 'Rondônia': 'RO', 'Roraima': 'RR', 'Santa Catarina': 'SC',
    'São Paulo': 'SP', 'Sergipe': 'SE', 'Tocantins': 'TO'
};

// Evita que textos digitados pelo usuário (ou vindos de APIs) virem HTML
function escaparHTML(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// Monta o nome exibido de um resultado da busca de cidades
function formatarNomeLocal(r) {
    if (r.country_code === 'BR' && SIGLAS_ESTADOS[r.admin1]) {
        return `${r.name}, ${SIGLAS_ESTADOS[r.admin1]}`;
    }
    return `${r.name}, ${r.country}`;
}

/* ===== SAUDAÇÃO DO BANNER ===== */

function atualizarSaudacao() {
    const hora = new Date().getHours();
    let saudacao = 'Boa noite';
    if (hora >= 5 && hora < 12) saudacao = 'Bom dia';
    else if (hora >= 12 && hora < 18) saudacao = 'Boa tarde';
    document.getElementById('saudacao').textContent = `${saudacao}, ${nomeUsuario}!`;
}

// Mostra o nome do usuário na saudação, no cabeçalho e na página de Configurações
function aplicarNome() {
    atualizarSaudacao();
    document.querySelector('.nomeUsuario').textContent = nomeUsuario;
    document.querySelectorAll('.avatar').forEach((a) => {
        a.textContent = nomeUsuario.charAt(0).toUpperCase();
    });
}

aplicarNome();
setInterval(atualizarSaudacao, 60 * 1000);

/* ===== ÍCONES DE CLIMA (SVG) ===== */

const CORES_ICONE = {
    sol: '#fbbf24', raio: '#fcd34d', nuvem: '#eef3fd', sombra: '#c3cee6',
    nuvemEscura: '#a3afc9', sombraEscura: '#7d89a6', chuva: '#4f9bff', neve: '#bfe3ff'
};

function svgSol(cx, cy, r) {
    const raios = Array.from({ length: 8 }, (_, i) => {
        const a = (Math.PI / 4) * i;
        const x1 = cx + Math.cos(a) * (r + 4), y1 = cy + Math.sin(a) * (r + 4);
        const x2 = cx + Math.cos(a) * (r + 9), y2 = cy + Math.sin(a) * (r + 9);
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    }).join('');
    return `<g stroke="${CORES_ICONE.raio}" stroke-width="3" stroke-linecap="round">${raios}</g>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="${CORES_ICONE.sol}"/>
            <circle cx="${cx - r * 0.3}" cy="${cy - r * 0.3}" r="${r * 0.45}" fill="#fde68a" opacity=".6"/>`;
}

// As cores da nuvem vêm de variáveis CSS, para se adaptarem ao tema claro/escuro
function svgNuvem(dx, dy, escura) {
    const cor = escura ? `var(--nuvem-escura, ${CORES_ICONE.nuvemEscura})` : `var(--nuvem, ${CORES_ICONE.nuvem})`;
    const sombra = escura ? `var(--nuvem-escura-sombra, ${CORES_ICONE.sombraEscura})` : `var(--nuvem-sombra, ${CORES_ICONE.sombra})`;
    return `<g transform="translate(${dx} ${dy})">
        <path d="M17 50h30a11 11 0 0 0 1-22 15 15 0 0 0-29-3 12.5 12.5 0 0 0-2 25z" style="fill:${sombra}" transform="translate(0 2.5)"/>
        <path d="M17 50h30a11 11 0 0 0 1-22 15 15 0 0 0-29-3 12.5 12.5 0 0 0-2 25z" style="fill:${cor}"/>
    </g>`;
}

function iconeClimaSVG(codigo) {
    let conteudo;
    const c = CORES_ICONE;

    if (codigo === 0 || codigo === 1) {
        conteudo = svgSol(32, 32, 13);
    } else if (codigo === 2) {
        conteudo = svgSol(24, 22, 10) + svgNuvem(4, 6, false);
    } else if (codigo === 3) {
        conteudo = svgNuvem(-4, -2, true) + svgNuvem(4, 6, false);
    } else if ([45, 48].includes(codigo)) {
        conteudo = svgNuvem(0, -6, false) +
            `<g style="stroke:var(--nuvem-sombra, ${c.sombra})" stroke-width="3.5" stroke-linecap="round"><line x1="12" y1="52" x2="52" y2="52"/><line x1="18" y1="59" x2="46" y2="59"/></g>`;
    } else if ([71, 73, 75, 77, 85, 86].includes(codigo)) {
        conteudo = svgNuvem(0, -8, false) +
            `<g fill="${c.neve}"><circle cx="22" cy="52" r="3"/><circle cx="32" cy="58" r="3"/><circle cx="42" cy="52" r="3"/></g>`;
    } else if ([95, 96, 99].includes(codigo)) {
        conteudo = svgNuvem(0, -8, true) +
            `<path d="M34 44l-8 11h7l-4 9 11-13h-7l4-7z" fill="${c.sol}"/>`;
    } else if (codigo >= 51) {
        conteudo = svgNuvem(0, -8, false) +
            `<g stroke="${c.chuva}" stroke-width="3.5" stroke-linecap="round"><line x1="22" y1="50" x2="19" y2="58"/><line x1="32" y1="50" x2="29" y2="58"/><line x1="42" y1="50" x2="39" y2="58"/></g>`;
    } else {
        conteudo = svgNuvem(0, 0, false);
    }

    return `<svg viewBox="0 0 64 64" aria-hidden="true">${conteudo}</svg>`;
}

/* ===== BUSCA DE CIDADES ===== */

// Os três eventos abaixo correspondem ao mecanismo de pesquisa da aplicação, para encontrar cidades e locais do mundo
btnBuscar.addEventListener('click', pesquisarCidade);

inputCidade.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') pesquisarCidade();
    if (e.key === 'Escape') esconderDropdown();
});

document.addEventListener('click', (e) => {
    if (!resultadosEl.contains(e.target) && e.target !== inputCidade && !btnBuscar.contains(e.target)) {
        esconderDropdown();
    }
});

// Tabela simplificada de weather_code (WMO) -> descrição em pt-BR
const WEATHER_CODES = {
    0: 'Céu limpo', 1: 'Predominante limpo', 2: 'Parcialmente nublado', 3: 'Nublado',
    45: 'Neblina', 48: 'Neblina com geada',
    51: 'Garoa leve', 53: 'Garoa moderada', 55: 'Garoa forte',
    56: 'Garoa congelante', 57: 'Garoa congelante forte',
    61: 'Chuva leve', 63: 'Chuva moderada', 65: 'Chuva forte',
    66: 'Chuva congelante', 67: 'Chuva congelante forte',
    71: 'Neve leve', 73: 'Neve moderada', 75: 'Neve forte', 77: 'Grãos de neve',
    80: 'Pancadas leves', 81: 'Pancadas moderadas', 82: 'Pancadas fortes',
    85: 'Pancadas de neve', 86: 'Pancadas de neve fortes',
    95: 'Tempestade', 96: 'Tempestade com granizo leve', 99: 'Tempestade com granizo forte'
};


// A função abaixo mostra como a aplicação busca as cidades e locais
async function pesquisarCidade() {
    // Remove os espaços do texto digitado
    const nome = inputCidade.value.trim();
    if (!nome) {
        inputCidade.focus();
        return;
    }

    mostrarDropdown('<div class="carregando">Buscando...</div>');

    try {
        const data = await buscarCidades(nome, 5);

        if (!data.results || data.results.length === 0) {
            mostrarDropdown('<div class="erro">Nenhuma cidade encontrada.</div>');
            return;
        }

        window._resultadosBusca = data.results;

        const html = data.results.map((r, i) => `
            <div class="itemResultado" onclick="selecionarCidade(${i})">
                <i class="bi bi-geo-alt"></i>
                <span>${escaparHTML(r.name)}${r.admin1 ? ', ' + escaparHTML(r.admin1) : ''}</span>
                <small>${escaparHTML(r.country ?? '')}</small>
            </div>
        `).join('');

        mostrarDropdown(html);

    } catch (e) {
        mostrarDropdown('<div class="erro">Erro ao buscar. Tente novamente.</div>');
    }
}

// Consulta a API de geocoding do Open-Meteo
async function buscarCidades(nome, quantidade) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nome)}&count=${quantidade}&language=pt&format=json`;
    const res = await fetch(url);
    return res.json();
}

// Função para selecionar a cidade
function selecionarCidade(i) {
    const r = window._resultadosBusca[i];
    const nomeLocal = formatarNomeLocal(r);
    inputCidade.value = nomeLocal;
    esconderDropdown();
    irParaInicio();
    carregarClimaPorCoordenadas(r.latitude, r.longitude, nomeLocal);
}

// Função para mostrar as cidades no dropdown
function mostrarDropdown(html) {
    resultadosEl.innerHTML = html;
    resultadosEl.classList.add('ativo');
}

// Função para esconder o dropdown das cidades
function esconderDropdown() {
    resultadosEl.classList.remove('ativo');
}

// Função para os status (se está carregando ou se deu erro)
let statusTimeout;
function setStatus(msg, tipo) {
    clearTimeout(statusTimeout);
    if (!msg) { statusEl.innerHTML = ''; return; }
    const classe = tipo === 'erro' ? 'erro' : 'loading';
    const icone = tipo === 'erro' ? '<i class="bi bi-exclamation-triangle"></i>' : '';
    statusEl.innerHTML = `<div class="${classe}">${icone}${msg}</div>`;
    if (tipo === 'erro') statusTimeout = setTimeout(() => setStatus(''), 6000);
}

/* ===== CLIMA (Open-Meteo) ===== */

// Função para buscar o clima, pegando da API do OpenMeteo
async function buscarClima(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro ao buscar dados do clima.');
    return res.json();
}

// Função para renderizar o clima
function renderClima(dados, nomeLocal) {
    const c = dados.current;
    const desc = WEATHER_CODES[c.weather_code] ?? `Código ${c.weather_code}`;
    const temp = Math.round(c.temperature_2m);
    const icone = iconeClimaSVG(c.weather_code);
    const local = escaparHTML(nomeLocal);

    // As linhas abaixo definem os valores de local, clima e descrição no mini card da barra lateral
    miniLocal.textContent = nomeLocal;
    miniTemp.textContent = `${temp}°C`;
    miniDesc.textContent = desc;
    miniIcone.innerHTML = icone;

    // Adiciona o conteúdo do clima do local escolhido pelo usuário no card do clima
    climaEl.innerHTML = `
        <div class="climaInfo">
            <div class="imgClima">${icone}</div>

            <div class="climaEspec">
                <div class="climaLinhaTopo">
                    <span id="localInfo"><span class="nomeLocal">${local}</span><i class="iconeClima bi bi-geo-alt-fill"></i></span>
                    <button class="butEditar" onclick="inputCidade.focus()">Editar</button>
                </div>
                <p id="climaValor">${temp}°C</p>
                <span id="climaTipo">${desc}</span>
            </div>
        </div>

        <div class="climaExtra">
            <div class="cardExtra">
                <span class="extraTit">Sensação térmica</span>
                <span class="extraValor">${Math.round(c.apparent_temperature)}°C</span>
            </div>

            <div class="cardExtra">
                <span class="extraTit">Umidade</span>
                <span class="extraValor">${c.relative_humidity_2m}%</span>
            </div>

            <div class="cardExtra">
                <span class="extraTit">Vento</span>
                <span class="extraValor">${Math.round(c.wind_speed_10m)} km/h <i class="bi bi-wind"></i></span>
            </div>
        </div>
    `;
}

// Esqueleto exibido no card enquanto o clima carrega
function renderCarregandoClima() {
    climaEl.innerHTML = `
        <div class="climaInfo">
            <div class="imgClima esqueleto"></div>
            <div class="climaEspec">
                <div class="esqueleto esqLinha" style="margin-top:0;width:55%"></div>
                <div class="esqueleto" style="height:2.4rem;width:45%;margin-top:.6rem"></div>
                <div class="esqueleto esqLinha curta"></div>
            </div>
        </div>
    `;
}

// Desenha todos os cards que dependem do clima (clima, horário, mapa e previsão)
function mostrarDadosClima(registro) {
    const { lat, lon, nome, dados, atualizadoEm } = registro;
    renderClima(dados, nome);
    iniciarRelogio(dados.timezone, atualizadoEm);
    renderMapa(lat, lon, nome);
    renderPrevisao(dados.daily, nome, dados.timezone);
}

// Último local e clima exibidos ficam salvos no localStorage,
// assim os dados não somem ao recarregar a página
function lerClimaSalvo() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_CLIMA));
    } catch (e) {
        return null;
    }
}

// Carrega o clima do local pelas coordenadas
async function carregarClimaPorCoordenadas(lat, lon, nomeLocal) {
    const salvo = lerClimaSalvo();
    const mesmoLocal = salvo && salvo.lat === lat && salvo.lon === lon;

    setStatus('Carregando clima...');
    if (!mesmoLocal) renderCarregandoClima();

    try {
        const dados = await buscarClima(lat, lon);
        const registro = { lat, lon, nome: nomeLocal, dados, atualizadoEm: Date.now() };
        localStorage.setItem(CHAVE_CLIMA, JSON.stringify(registro));
        mostrarDadosClima(registro);
        setStatus('');
    } catch (e) {
        if (mesmoLocal) {
            // Sem internet ou API fora do ar: continua mostrando os dados salvos
            setStatus('Não foi possível atualizar. Mostrando os últimos dados salvos.', 'erro');
            return;
        }
        climaEl.innerHTML = `
            <div class="estadoVazio">
                <i class="bi bi-cloud-slash"></i>
                <p>Não foi possível carregar o clima agora. Tente novamente em instantes.</p>
            </div>`;
        setStatus(e.message, 'erro');
    }
}

// Função para buscar a latitude e longitude em tempo real do usuário utilizando o GeoLocation
function usarLocalizacaoAtual() {
    resultadosEl.innerHTML = '';
    esconderDropdown();
    if (!navigator.geolocation) {
        setStatus('Geolocalização não suportada neste navegador.', 'erro');
        return;
    }
    irParaInicio();
    setStatus('Obtendo localização...');
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            carregarClimaPorCoordenadas(latitude, longitude, 'Sua localização atual');
        },
        (error) => {
            setStatus('Não foi possível obter sua localização: ' + error.message, 'erro');
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

/* ===== HORÁRIO ===== */

// Guarda o intervalo do relógio, para poder reiniciar quando trocar de cidade
let horarioInterval = null;

// Renderiza a estrutura das horas no card de horário
function renderEstruturaHorario() {
    horarioEl.innerHTML = `
        <div class="contentHorario">
            <p id="titHorario">
                <i class="iconeRelogio bi bi-clock"></i>Horário atual
            </p>
            <p id="horario">--:--:--</p>
            <p id="descHorario">Carregando...</p>
            <div class="horarioExtra">
                <i class="iconeReload bi bi-arrow-repeat"></i>
                <span id="ultimaAtualizacao">Última atualização: --:--:--</span>
            </div>
        </div>
    `;
}

// Função para iniciar o relógio
function iniciarRelogio(timezone, atualizadoEm) {
    if (horarioInterval) clearInterval(horarioInterval);

    renderEstruturaHorario();

    const formatoHora = new Intl.DateTimeFormat('pt-BR', {
        timeZone: timezone,
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false
    });

    const formatoData = new Intl.DateTimeFormat('pt-BR', {
        timeZone: timezone,
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });

    // Horário em que os dados do clima foram buscados na API
    document.getElementById('ultimaAtualizacao').textContent =
        `Última atualização: ${formatoHora.format(new Date(atualizadoEm || Date.now()))}`;

    function atualizarRelogio() {
        const agora = new Date();
        document.getElementById('horario').textContent = formatoHora.format(agora);
        document.getElementById('descHorario').textContent = capitalizarPrimeira(formatoData.format(agora));
    }

    atualizarRelogio();
    horarioInterval = setInterval(atualizarRelogio, 1000);
}

function capitalizarPrimeira(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/* ===== MAPA (Leaflet + OpenStreetMap) ===== */

const localizacaoEl = document.querySelector('.cardLocalizacao');

let mapaInstancia = null;
let marcadorInstancia = null;

// Função para renderizar a estrutura do conteúdo do card de localização
function renderEstruturaLocalizacao() {
    localizacaoEl.innerHTML = `
        <p id="titLocalizacao"><i class="iconeLocal bi bi-geo-alt-fill"></i> Sua localização</p>
        <div class="mapaContainer">
            <div id="mapaMini"></div>
            <span id="labelLocalizacao" class="labelMapa"></span>
        </div>
        <a id="btnVerMapa" class="butVerMapa" href="#" target="_blank" rel="noopener">
            <i class="mapaIcone bi bi-map"></i> Ver no mapa
        </a>
    `;
}

// Função para renderizar o mapa, com a latitude, longitude e nome do local.
// Utiliza a API do OpenStreet Map
let ultimaPosicaoMapa = null;

// Centraliza o mapa no marcador (deslocado um pouco para não ficar atrás do rótulo)
function centralizarMapa() {
    if (!mapaInstancia || !ultimaPosicaoMapa) return;
    mapaInstancia.invalidateSize();
    mapaInstancia.setView(ultimaPosicaoMapa, 13, { animate: false });
    mapaInstancia.panBy([-40, 10], { animate: false });
}

function renderMapa(lat, lon, nomeLocal) {
    ultimaPosicaoMapa = [lat, lon];
    if (!mapaInstancia) {
        renderEstruturaLocalizacao();

        mapaInstancia = L.map('mapaMini', {
            zoomControl: false,
            attributionControl: false,
            dragging: false,
            scrollWheelZoom: false,
            doubleClickZoom: false,
            touchZoom: false,
            keyboard: false
        }).setView([lat, lon], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19
        }).addTo(mapaInstancia);

        // Marcador azul pulsante, desenhado em CSS
        const icone = L.divIcon({
            className: 'marcadorPulso',
            html: '<span></span>',
            iconSize: [18, 18],
            iconAnchor: [9, 9]
        });

        marcadorInstancia = L.marker([lat, lon], { icon: icone }).addTo(mapaInstancia);
    } else {
        mapaInstancia.setView([lat, lon], 13);
        marcadorInstancia.setLatLng([lat, lon]);
    }

    centralizarMapa();

    document.getElementById('labelLocalizacao').textContent = nomeLocal;
    document.getElementById('btnVerMapa').href =
        `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`;
}


/* ===== ANOTAÇÕES — ADICIONAR, ARRASTAR, CONCLUIR E DELETAR ===== */
//  Utiliza a API nativa do JavaScript do Drag and Drop, e salva tudo no localStorage

const salvoNavegadorEl = document.querySelector('.salvoNavegador');

butAnotacao.addEventListener('click', adicionarAnotacao);

inputAnotacao.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') adicionarAnotacao();
});

function adicionarAnotacao() {
    const texto = inputAnotacao.value.trim();
    if (!texto) {
        inputAnotacao.focus();
        return;
    }

    const id = 'anotacao-' + Date.now();
    inserirAnotacao(id, texto, 'pendente');

    inputAnotacao.value = '';
    inputAnotacao.focus();
    salvarAnotacoes();
}

// Cria o item na coluna certa e ativa seus eventos
function inserirAnotacao(id, texto, tipo) {
    const coluna = tipo === 'pendente' ? colunaPendentesEl : colunaConcluidasEl;
    coluna.insertAdjacentHTML('beforeend', criarItemAnotacaoHTML(id, texto, tipo));
    ativarItemAnotacao(document.getElementById(id));
}

// Função para criar a atividade pendente no seu respectivo card, e então levando para o card de concluidas
function criarItemAnotacaoHTML(id, texto, tipo) {
    const pendente = tipo === 'pendente';
    const classeItem = pendente ? 'atividadePendente' : 'atividadeConcluida';
    const classeTitulos = pendente ? 'titulosPendente' : 'titulosConcluida';
    const classeIcones = pendente ? 'iconesPendente' : 'iconesConcluido';
    const classeBox = pendente ? 'pendenteBox' : 'concluidoBox';

    return `
        <div id="${id}" class="${classeItem}" draggable="true">
            <div class="${classeTitulos}">
                <label class="checkbox-container" title="${pendente ? 'Marcar como concluída' : 'Voltar para pendentes'}">
                    <input type="checkbox" class="checkbox ${classeBox}" ${pendente ? '' : 'checked'}>
                    <span class="checkmark"><i class="iconeCorreto bi bi-check"></i></span>
                </label>
                <p title="${escaparHTML(texto)}">${escaparHTML(texto)}</p>
            </div>
            <div class="${classeIcones}">
                <i class="iconeMover bi bi-grip-vertical" title="Arrastar"></i>
                <i class="iconeLixeira bi bi-trash3" title="Excluir"></i>
            </div>
        </div>
    `;
}

function ativarItemAnotacao(itemEl) {
    itemEl.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', itemEl.id);
        itemEl.classList.add('arrastando');
        document.body.classList.add('modoArrastar');
    });

    itemEl.addEventListener('dragend', () => {
        itemEl.classList.remove('arrastando');
        document.body.classList.remove('modoArrastar');
    });

    // Marcar/desmarcar o checkbox move a anotação de coluna
    const checkbox = itemEl.querySelector('.checkbox');
    checkbox.addEventListener('change', () => {
        const destino = checkbox.checked ? 'concluida' : 'pendente';
        setTimeout(() => moverAnotacao(itemEl.id, destino), 180);
    });

    const lixeira = itemEl.querySelector('.iconeLixeira');
    lixeira.addEventListener('click', () => {
        itemEl.remove();
        salvarAnotacoes();
    });
}

// Move uma anotação para a coluna de destino
function moverAnotacao(id, tipo) {
    const itemEl = document.getElementById(id);
    if (!itemEl) return;

    const texto = itemEl.querySelector('p').textContent;
    itemEl.remove();
    inserirAnotacao(id, texto, tipo);
    salvarAnotacoes();
}

[colunaPendentesEl, colunaConcluidasEl].forEach((coluna) => {
    coluna.addEventListener('dragover', (e) => {
        e.preventDefault(); // obrigatório pra permitir o drop
        coluna.classList.add('arrastandoSobre');
    });

    coluna.addEventListener('dragleave', (e) => {
        if (!coluna.contains(e.relatedTarget)) coluna.classList.remove('arrastandoSobre');
    });

    coluna.addEventListener('drop', (e) => {
        e.preventDefault();
        coluna.classList.remove('arrastandoSobre');
        document.body.classList.remove('modoArrastar');

        const id = e.dataTransfer.getData('text/plain');
        const itemEl = document.getElementById(id);
        if (!itemEl) return;

        const tipo = coluna === colunaPendentesEl ? 'pendente' : 'concluida';
        moverAnotacao(id, tipo);
    });
});

// Atualiza os contadores e as mensagens de coluna vazia
function atualizarContadores() {
    const pendentes = colunaPendentesEl.querySelectorAll('.atividadePendente').length;
    const concluidas = colunaConcluidasEl.querySelectorAll('.atividadeConcluida').length;

    document.getElementById('contadorPendentes').textContent = `(${pendentes})`;
    document.getElementById('contadorConcluidas').textContent = `(${concluidas})`;
    document.getElementById('statPendentes').textContent = pendentes;
    document.getElementById('statConcluidas').textContent = concluidas;
    colunaPendentesEl.querySelector('.vazioColuna').classList.toggle('visivel', pendentes === 0);
    colunaConcluidasEl.querySelector('.vazioColuna').classList.toggle('visivel', concluidas === 0);
}

// Salva as anotações no localStorage (na ordem em que aparecem na tela)
let salvoTimeout;
function salvarAnotacoes() {
    const lista = [...document.querySelectorAll('.atividadePendente, .atividadeConcluida')].map((item) => ({
        id: item.id,
        texto: item.querySelector('p').textContent,
        tipo: item.classList.contains('atividadePendente') ? 'pendente' : 'concluida'
    }));

    localStorage.setItem(CHAVE_ANOTACOES, JSON.stringify(lista));
    atualizarContadores();

    salvoNavegadorEl.classList.add('salvando');
    salvoNavegadorEl.querySelector('span').textContent = 'Salvo agora';
    clearTimeout(salvoTimeout);
    salvoTimeout = setTimeout(() => {
        salvoNavegadorEl.classList.remove('salvando');
        salvoNavegadorEl.querySelector('span').textContent = 'Salvo no navegador';
    }, 1500);
}

// Carrega as anotações salvas
function carregarAnotacoes() {
    let lista = [];
    try {
        lista = JSON.parse(localStorage.getItem(CHAVE_ANOTACOES)) || [];
    } catch (e) {
        lista = [];
    }
    lista.forEach((a) => inserirAnotacao(a.id, a.texto, a.tipo));
    atualizarContadores();
}

carregarAnotacoes();


/* ===== NOTÍCIAS (TheNewsAPI) ===== */

const noticiasEl = document.querySelector('.noticias');

// Chave da API
const THENEWSAPI_TOKEN = '4ZICHV6xbR1G6THdhwfK5ytfMRFAbvh705v12Zik';

const IMAGEM_PADRAO_NOTICIA = 'assets/img/placeholder-noticia.svg';

// Tradução das categorias retornadas pela API
const CATEGORIAS_NOTICIA = {
    general: 'Geral', business: 'Negócios', tech: 'Tecnologia', science: 'Ciência',
    sports: 'Esportes', health: 'Saúde', entertainment: 'Entretenimento',
    politics: 'Política', food: 'Gastronomia', travel: 'Viagem'
};

async function carregarNoticia() {
    try {
        // API da TheNewsAPI
        const url = `https://api.thenewsapi.com/v1/news/top?api_token=${THENEWSAPI_TOKEN}&locale=br&language=pt&limit=1`;
        const res = await fetch(url);
        const data = await res.json();

        if (!data.data || data.data.length === 0) {
            renderErroNoticia('Nenhuma notícia disponível no momento.');
            return;
        }

        renderNoticia(data.data[0]);

    } catch (e) {
        renderErroNoticia('Erro ao carregar notícias.');
    }
}

function renderErroNoticia(msg) {
    noticiasEl.innerHTML = `
        <div class="noticiaHeader">
            <p id="titNoticias"><i class="iconeNoticias bi bi-newspaper"></i> Notícias do dia</p>
        </div>
        <img class="imgNoticia" src="${IMAGEM_PADRAO_NOTICIA}" alt="">
        <p class="erroNoticia">${msg}</p>
    `;
}

// Função para renderizar a notícia, de acordo com a língua definida na url (&locale=br&language=pt&limit=1)
function renderNoticia(artigo) {
    const dataPub = new Date(artigo.published_at);
    const hoje = new Date();
    const mesmoDia = dataPub.toDateString() === hoje.toDateString();

    const dataFormatada = mesmoDia
        ? `Hoje, ${dataPub.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
        : dataPub.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

    const imagem = artigo.image_url || IMAGEM_PADRAO_NOTICIA;
    const categoria = CATEGORIAS_NOTICIA[(artigo.categories || [])[0]] || 'Destaque';

    noticiasEl.innerHTML = `
        <div class="noticiaHeader">
            <p id="titNoticias"><i class="iconeNoticias bi bi-newspaper"></i> Notícias do dia</p>
            <a class="verMais" href="${escaparHTML(artigo.url)}" target="_blank" rel="noopener">Ver mais</a>
        </div>

        <img class="imgNoticia" src="${escaparHTML(imagem)}" alt="Imagem da notícia" onerror="this.onerror=null;this.src='${IMAGEM_PADRAO_NOTICIA}'">

        <span class="tagCategoria">${categoria}</span>

        <h3 class="tituloNoticia">${escaparHTML(artigo.title)}</h3>
        <p class="descNoticia">${escaparHTML(artigo.description ?? artigo.snippet ?? '')}</p>

        <div class="rodapeNoticia">
            <span><i class="bi bi-clock"></i> ${dataFormatada}</span>
            <a href="${escaparHTML(artigo.url)}" target="_blank" rel="noopener" aria-label="Ler notícia"><i class="bi bi-arrow-right"></i></a>
        </div>
    `;
}

carregarNoticia();

/* ===== PREVISÃO DO TEMPO (ainda utilizando a API do OpenMeteo) ===== */

const previsaoEl = document.querySelector('.previsao');

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function renderPrevisao(diario, nomeLocal, timezone) {
    // Data de hoje (AAAA-MM-DD) no fuso da cidade; dias que já passaram não aparecem
    const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: timezone }).format(new Date());

    const dias = diario.time.map((dataStr, i) => {
        if (dataStr < hoje) return '';

        const label = dataStr === hoje
            ? 'Hoje'
            : DIAS_SEMANA[new Date(dataStr + 'T00:00:00Z').getUTCDay()];

        const max = Math.round(diario.temperature_2m_max[i]);
        const min = Math.round(diario.temperature_2m_min[i]);

        return `
            <div class="diaPrevisao" style="animation-delay:${i * 60}ms">
                <span class="labelDia">${label}</span>
                <span class="iconePrevisaoClima" title="${WEATHER_CODES[diario.weather_code[i]] ?? ''}">${iconeClimaSVG(diario.weather_code[i])}</span>
                <span class="tempMax">${max}°</span>
                <span class="tempMin">${min}°</span>
            </div>
        `;
    }).join('');

    const busca = encodeURIComponent(`previsão do tempo ${nomeLocal}`);

    previsaoEl.innerHTML = `
        <div class="previsaoHeader">
            <p id="titPrevisao"><i class="iconePrevisaoTit bi bi-calendar3"></i> Previsão do tempo</p>
            <a class="verMais" href="https://www.google.com/search?q=${busca}" target="_blank" rel="noopener">Ver mais</a>
        </div>
        <div class="listaPrevisao">
            ${dias}
        </div>
    `;
}

/* ===== FRASE DO DIA (API Ninjas) ===== */

const frase = document.querySelector('.textoFrase');
const autorFrase = document.querySelector('.autorFrase');

fetch('https://api.api-ninjas.com/v2/quoteoftheday', {
    headers: {
        'X-Api-Key': 'XFeKkmohnKAYsZ42udhzik9f7f2LcNrS4rAbdtXl'
    }
})
    .then(response => {
        if (!response.ok) {
            throw new Error(`Erro: ${response.status}`);
        }

        return response.json();
    })
    .then(data => {
        frase.textContent = data[0].quote;
        autorFrase.textContent = data[0].author ? `— ${data[0].author}` : '';
    })
    .catch(error => {
        console.error('Erro na requisição:', error);
        frase.textContent = 'Pequenos hábitos diários fazem grandes resultados.';
    });

/* ===== TEMA (claro / escuro / automático) ===== */

const botoesTema = document.querySelectorAll('.opcaoTema');
const butNoturno = document.querySelector('.butNoturno');
const midiaClaro = window.matchMedia('(prefers-color-scheme: light)');

function aplicarTema(preferencia) {
    localStorage.setItem(CHAVE_TEMA, preferencia);

    const tema = preferencia === 'automatico'
        ? (midiaClaro.matches ? 'claro' : 'escuro')
        : preferencia;

    document.documentElement.setAttribute('data-tema', tema);
    botoesTema.forEach((b) => b.classList.toggle('ativo', b.dataset.opcao === preferencia));
    butNoturno.innerHTML = tema === 'escuro'
        ? '<i class="bi bi-moon-stars"></i>'
        : '<i class="bi bi-sun"></i>';
}

botoesTema.forEach((b) => b.addEventListener('click', () => aplicarTema(b.dataset.opcao)));

butNoturno.addEventListener('click', () => {
    const atual = document.documentElement.getAttribute('data-tema');
    aplicarTema(atual === 'escuro' ? 'claro' : 'escuro');
});

midiaClaro.addEventListener('change', () => {
    if (localStorage.getItem(CHAVE_TEMA) === 'automatico') aplicarTema('automatico');
});

aplicarTema(localStorage.getItem(CHAVE_TEMA) || 'escuro');

/* ===== PÁGINA DE CONFIGURAÇÕES ===== */

const conteudoEl = document.querySelector('.conteudo');
const paginaConfigEl = document.getElementById('paginaConfig');
const inputNome = document.getElementById('inputNome');
const butSalvarNome = document.getElementById('butSalvarNome');
const inputCidadePadrao = document.getElementById('inputCidadePadrao');
const butSalvarCidade = document.getElementById('butSalvarCidade');
const cidadeAtualConfig = document.getElementById('cidadeAtualConfig');

// Troca entre o painel (#inicio) e a página de Configurações (#configuracoes)
function mostrarPagina() {
    const naConfig = location.hash === '#configuracoes';

    conteudoEl.hidden = naConfig;
    paginaConfigEl.hidden = !naConfig;
    document.title = naConfig ? 'Configurações · CityDash' : 'CityDash';

    document.querySelectorAll('.itemMenu').forEach((item) => {
        const href = item.querySelector('a').getAttribute('href');
        item.classList.toggle('ativo', naConfig ? href === '#configuracoes' : href === '#inicio');
    });

    document.querySelector('.areaPrincipal').scrollTo(0, 0);
    window.scrollTo(0, 0);

    if (naConfig) {
        inputNome.value = nomeUsuario;
        inputCidadePadrao.value = lerCidadeSalva().nome;
    } else {
        // o mapa estava escondido: precisa recalcular o tamanho
        setTimeout(centralizarMapa, 50);
    }
}

function irParaInicio() {
    if (location.hash === '#configuracoes') location.hash = '#inicio';
}

window.addEventListener('hashchange', mostrarPagina);

// Mostra "Salvo!" por um instante no botão
function confirmarSalvo(botao, texto) {
    botao.classList.add('sucesso');
    botao.innerHTML = '<i class="bi bi-check-lg"></i> Salvo!';
    setTimeout(() => {
        botao.classList.remove('sucesso');
        botao.textContent = texto;
    }, 1600);
}

/* --- Perfil --- */

function salvarNome() {
    const nome = inputNome.value.trim();
    if (!nome) {
        inputNome.focus();
        return;
    }
    nomeUsuario = nome;
    localStorage.setItem(CHAVE_NOME, nome);
    aplicarNome();
    confirmarSalvo(butSalvarNome, 'Salvar nome');
}

butSalvarNome.addEventListener('click', salvarNome);
inputNome.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') salvarNome();
});

/* --- Cidade padrão --- */

function lerCidadeSalva() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_CIDADE)) || CIDADE_PADRAO;
    } catch (e) {
        return CIDADE_PADRAO;
    }
}

document.querySelector('.limparCidade').addEventListener('click', () => {
    inputCidadePadrao.value = '';
    inputCidadePadrao.focus();
});

inputCidadePadrao.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') salvarCidadePadrao();
});

butSalvarCidade.addEventListener('click', salvarCidadePadrao);

async function salvarCidadePadrao() {
    const nome = inputCidadePadrao.value.trim();
    const salva = lerCidadeSalva();

    // Se o nome não mudou, não precisa buscar de novo
    if (!nome || nome === salva.nome) {
        confirmarSalvo(butSalvarCidade, 'Salvar cidade');
        return;
    }

    butSalvarCidade.textContent = 'Salvando...';
    try {
        const data = await buscarCidades(nome, 1);
        if (!data.results || data.results.length === 0) {
            butSalvarCidade.textContent = 'Salvar cidade';
            setStatus('Cidade não encontrada. Verifique o nome.', 'erro');
            return;
        }

        const r = data.results[0];
        const cidade = { nome: formatarNomeLocal(r), lat: r.latitude, lon: r.longitude };
        localStorage.setItem(CHAVE_CIDADE, JSON.stringify(cidade));
        inputCidadePadrao.value = cidade.nome;
        cidadeAtualConfig.textContent = cidade.nome;
        confirmarSalvo(butSalvarCidade, 'Salvar cidade');
        carregarClimaPorCoordenadas(cidade.lat, cidade.lon, cidade.nome);
    } catch (e) {
        butSalvarCidade.textContent = 'Salvar cidade';
        setStatus('Erro ao salvar a cidade. Tente novamente.', 'erro');
    }
}

/* --- Anotações --- */

document.getElementById('butLimparConcluidas').addEventListener('click', () => {
    colunaConcluidasEl.querySelectorAll('.atividadeConcluida').forEach((item) => item.remove());
    salvarAnotacoes();
});

document.getElementById('butApagarTudo').addEventListener('click', () => {
    const total = document.querySelectorAll('.atividadePendente, .atividadeConcluida').length;
    if (!total) return;
    if (!confirm(`Apagar todas as ${total} anotações? Essa ação não pode ser desfeita.`)) return;
    document.querySelectorAll('.atividadePendente, .atividadeConcluida').forEach((item) => item.remove());
    salvarAnotacoes();
});

/* ===== NOTIFICAÇÕES ===== */

const butNotifica = document.querySelector('.butNotifica');
const painelNotifica = document.querySelector('.painelNotifica');

butNotifica.addEventListener('click', (e) => {
    e.stopPropagation();
    painelNotifica.classList.toggle('ativo');
    const ponto = butNotifica.querySelector('.pontoNotifica');
    if (ponto) ponto.remove();
});

document.addEventListener('click', (e) => {
    if (!painelNotifica.contains(e.target)) painelNotifica.classList.remove('ativo');
});

/* ===== INÍCIO: carrega a cidade padrão ===== */

cidadeAtualConfig.textContent = lerCidadeSalva().nome;
mostrarPagina();

// Se já existe um local salvo, mostra os dados na hora e depois atualiza pela API.
// Senão, carrega a cidade padrão.
const climaSalvo = lerClimaSalvo();
if (climaSalvo && climaSalvo.dados) {
    mostrarDadosClima(climaSalvo);
    carregarClimaPorCoordenadas(climaSalvo.lat, climaSalvo.lon, climaSalvo.nome);
} else {
    const cidadeInicial = lerCidadeSalva();
    carregarClimaPorCoordenadas(cidadeInicial.lat, cidadeInicial.lon, cidadeInicial.nome);
}

// ESSA PARTE DE BAIXO AQUI É PARA O MAPA NÃO QUEBRAR EM CELULARES
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        if (mapaInstancia) mapaInstancia.invalidateSize();
    }, 250);
});
