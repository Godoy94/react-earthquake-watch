# Sismo Radar

Painel interativo de monitoramento sísmico global em tempo real desenvolvido em **React 19** e **TypeScript**, consumindo a API pública e sem chave **USGS Earthquake Hazards GeoJSON API**.

![Captura de tela do Sismo Radar](docs/screenshot.png)

## API pública consumida

- **USGS Earthquake Hazards Program (GeoJSON Feeds):**
  - Últimas 24 horas: `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson`
  - Últimos 7 dias: `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson`
- Nenhuma chave de API ou variável de ambiente é necessária para executar o projeto.

## Funcionalidades

- **Alternância de período:** consulte eventos sísmicos das últimas 24 horas ou dos últimos 7 dias, com botão de atualização manual e horário do feed.
- **Filtros combinados:** atalhos rápidos de magnitude mínima (`Todos`, `≥ 2.5`, `≥ 4.5`, `≥ 6.0`), controle deslizante de ajuste fino e busca textual por região sem distinção de acentos.
- **Indicadores (KPIs):** total de eventos filtrados, magnitude máxima registrada, contagem de alertas de tsunami e profundidade média do hipocentro.
- **Gráfico de distribuição acessível:** gráfico de barras em SVG categorizando os eventos por faixa de intensidade sísmica.
- **Lista ordenável e detalhamento:** ordenação por data, magnitude ou profundidade, paginação incremental e modal de detalhes com coordenadas, profundidade, nível PAGER, link para o mapa e relatório oficial na USGS.
- **Estados completos de interface:** tratamento dedicado para carregamento, erro com botão de nova tentativa e estado vazio com limpeza rápida de filtros.

## Stack

- **React 19.3.1** + **TypeScript** (modo estrito)
- **Vite 8** (build e servidor de desenvolvimento)
- **Vitest 5** + **Testing Library** + **jsdom** (32 testes unitários e de componentes com `fetch` mockado)
- **Oxlint** (análise estática e lint)
- **GitHub Actions** (CI automático em Node 22)

## Estrutura de pastas

```text
src/
├── components/
│   ├── EarthquakeList.tsx
│   ├── EarthquakeModal.tsx
│   ├── FilterBar.tsx
│   ├── Header.tsx
│   ├── KpiCards.tsx
│   ├── MagnitudeChart.tsx
│   └── StateBanner.tsx
├── hooks/
│   └── useEarthquakes.ts
├── services/
│   └── usgsApi.ts
├── test/
│   ├── fixtures.ts
│   └── setup.ts
├── types/
│   └── earthquake.ts
└── utils/
    └── earthquakeUtils.ts
```

## Como executar localmente

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Executar linter
npm run lint

# Executar testes unitários e de componente
npm test

# Gerar build de produção
npm run build
```
