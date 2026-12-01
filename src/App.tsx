import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Shell } from './components/Shell';
import { OverviewPage } from './pages/OverviewPage';
import { ClientsPage } from './pages/ClientsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { AgendaPage } from './pages/AgendaPage';
import { ContractsPixPage } from './pages/ContractsPixPage';
import { ChecklistsCatalogPage } from './pages/ChecklistsCatalogPage';
import { DisparosPage } from './pages/DisparosPage';
import { FluxoIaPage } from './pages/FluxoIaPage';
import { GuidePage } from './pages/GuidePage';
import { SettingsPage } from './pages/SettingsPage';

const PageRouter: React.FC = () => {
  const { route } = useApp();

  switch (route) {
    case 'visao-geral':
      return <OverviewPage />;
    case 'clientes':
      return <ClientsPage />;
    case 'orcamentos':
      return <BudgetsPage />;
    case 'agenda':
      return <AgendaPage />;
    case 'contratos-pix':
      return <ContractsPixPage />;
    case 'checklists-catalogo':
      return <ChecklistsCatalogPage />;
    case 'disparos':
      return <DisparosPage />;
    case 'fluxo-ia':
      return <FluxoIaPage />;
    case 'guia':
      return <GuidePage />;
    case 'configuracoes':
      return <SettingsPage />;
    default:
      return <OverviewPage />;
  }
};

export function App() {
  return (
    <AppProvider>
      <Shell>
        <PageRouter />
      </Shell>
    </AppProvider>
  );
}

export default App;
