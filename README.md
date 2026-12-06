<p align="center">
  <img src="assets/img/logo.svg" alt="Logo CityDash" width="220">
</p>

<h1 align="center">CityDash</h1>

<p align="center">
  Um painel pessoal que reúne clima, horário, localização, notícias e anotações em um só lugar.
</p>

---

## 📋 Sobre o projeto

CityDash é um dashboard web pessoal construído com **HTML, CSS e JavaScript puro**, sem frameworks de front-end. A ideia central é oferecer, em uma única tela, as informações que alguém costuma checar separadamente ao longo do dia — clima da cidade, horário local, localização no mapa, principais notícias e uma lista de tarefas — tudo atualizado dinamicamente a partir de APIs públicas e gratuitas.

O projeto foi desenvolvido como exercício prático de integração com múltiplas APIs REST, manipulação de DOM, responsividade e organização de código em JavaScript puro.

## ⚙️ Funcionalidades

- 🔍 Busca de cidade com autocomplete (via geocoding)
- 📍 Detecção da localização atual do usuário
- 🌤️ Clima atual: temperatura, sensação térmica, umidade e vento
- 📅 Previsão do tempo para os próximos 5 dias
- 🕒 Relógio em tempo real, sincronizado com o fuso horário correto do local buscado
- 🗺️ Mapa interativo mostrando a localização selecionada
- 📰 Notícia em destaque do dia
- 💬 Frase motivacional diária
- ✅ Quadro de anotações (estilo kanban) com **drag and drop** entre "Pendentes" e "Concluídas"
- ⚙️ Página de Configurações separada do painel (tema, nome, cidade padrão, anotações e sobre o projeto)
- 🌗 Tema claro, escuro ou automático (segue o sistema), salvo no navegador
- 🏙️ Último local e dados de clima salvos no navegador: nada some ao recarregar a página
- 🙋 Nome do usuário configurável (aparece na saudação do painel)
- 🏙️ Cidade padrão configurável, usada quando nenhuma cidade foi escolhida ainda
- 💾 Anotações salvas no navegador (localStorage), com contadores e conclusão pelo checkbox
- 📱 Layout totalmente responsivo (desktop, tablet e celular)

## 🔌 APIs utilizadas

| API | Para quê | Por que essa escolha |
|---|---|---|
| **[Open-Meteo](https://open-meteo.com/)** (Forecast + Geocoding) | Clima atual, previsão de 5 dias e busca de cidades | Gratuita, sem necessidade de chave de API, e já retorna o timezone correto de cada local na mesma resposta |
| **Geolocation API** (nativa do navegador) | Localização atual do usuário | API nativa do navegador, sem dependência externa nem chave |
| **[Leaflet.js](https://leafletjs.com/) + OpenStreetMap** | Mapa interativo da localização | Biblioteca leve, gratuita e sem necessidade de chave de API (diferente do Google Maps) |
| **[TheNewsAPI](https://www.thenewsapi.com/)** | Notícia em destaque do dia | CORS liberado no plano gratuito, permitindo chamada direta do navegador sem backend/proxy |
| **[API Ninjas](https://api-ninjas.com/)** (Quote of the Day) | Frase motivacional diária | Endpoint simples e gratuito para frase do dia |
| **Drag and Drop API** (nativa do navegador) | Mover anotações entre as colunas "Pendentes" e "Concluídas" | API nativa do HTML5, sem necessidade de bibliotecas externas de drag and drop |

## 🛠️ Tecnologias

- HTML5
- CSS3 (Flexbox, Grid, Media Queries)
- JavaScript (ES6+, `fetch`, `async/await`)
- [Bootstrap Icons](https://icons.getbootstrap.com/)
- [Leaflet.js](https://leafletjs.com/)

## 📁 Estrutura de pastas

```
CityDash/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── assets/
    ├── img/
    └── icons/
```

## 🚀 Como rodar o projeto

1. Clone o repositório:
   ```bash
   git clone https://github.com/rianzitos/citydash.git
   ```
2. Gere suas próprias chaves gratuitas em [TheNewsAPI](https://www.thenewsapi.com/) e [API Ninjas](https://api-ninjas.com/), e substitua nos locais indicados em `js/script.js`
3. Abra o `index.html` diretamente no navegador, ou sirva com um servidor local, por exemplo:
   ```bash
   php -S localhost:8000
   ```

## ⚠️ Limitações e vulnerabilidades conhecidas

- **Chaves de API expostas no front-end:** as chaves da TheNewsAPI e da API Ninjas ficam escritas em `js/script.js`. Como o CityDash é um site estático (só HTML, CSS e JavaScript, sem servidor próprio), qualquer pessoa pode ver essas chaves pelo código-fonte da página ou pelas ferramentas do desenvolvedor do navegador e usá-las em outros lugares. Por isso, use apenas chaves de planos gratuitos, sem cartão de crédito vinculado. Para esconder as chaves de verdade, seria preciso um intermediário no servidor (por exemplo, Netlify Functions) que guardasse as chaves em variáveis de ambiente e fizesse as requisições no lugar do navegador
- As notícias e a frase do dia dependem dos limites de requisição gratuita das respectivas APIs. Esse limite é compartilhado entre todos os visitantes do site: cada visita gasta uma requisição de cada API
- O tema, o nome, a cidade, os dados de clima e as anotações ficam salvos apenas no navegador usado (localStorage), sem sincronização entre dispositivos

## 👤 Autor

Desenvolvido por **Rian**
GitHub: [@rianzitos](https://github.com/rianzitos)
Caso goste do projeto, considere dar uma estrela