import React, { useState } from 'react';
import { EcoLoopProvider, useEcoLoop } from './context/EcoLoopContext';
import { SidebarLayout } from './components/SidebarLayout';
import { DashboardModule } from './components/DashboardModule';
import { ReportPlasticModule } from './components/ReportPlasticModule';
import { CollectionTrackingModule } from './components/CollectionTrackingModule';
import { RewardsTokensModule } from './components/RewardsTokensModule';
import { RecyclingStudioModule } from './components/RecyclingStudioModule';
import { MarketplaceModule } from './components/MarketplaceModule';
import { MyActivityModule } from './components/MyActivityModule';

const EcoLoopWorkspace: React.FC = () => {
  const { activeModule, setActiveModule } = useEcoLoop();
  const [cartOpen, setCartOpen] = useState(false);

  const handleOpenCart = () => {
    setActiveModule('marketplace');
    setCartOpen(true);
  };

  return (
    <SidebarLayout onOpenCart={handleOpenCart}>
      {activeModule === 'dashboard' && <DashboardModule />}
      {activeModule === 'report' && <ReportPlasticModule />}
      {activeModule === 'tracking' && <CollectionTrackingModule />}
      {activeModule === 'rewards' && <RewardsTokensModule />}
      {activeModule === 'studio' && <RecyclingStudioModule />}
      {activeModule === 'marketplace' && (
        <MarketplaceModule cartOpen={cartOpen} setCartOpen={setCartOpen} />
      )}
      {activeModule === 'activity' && <MyActivityModule />}
    </SidebarLayout>
  );
};

export default function App() {
  return (
    <EcoLoopProvider>
      <EcoLoopWorkspace />
    </EcoLoopProvider>
  );
}
