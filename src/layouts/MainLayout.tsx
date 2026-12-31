import React from 'react';
import { Outlet } from 'react-router-dom';
import AppSidebar from '../components/common/AppSidebar';
import AppNavbar from '../components/common/AppNavbar';
import ManageTenantModal from '@/pages/tenants/ManageTenantModal';
import ManageRoleModal from '@/pages/Roles/ManageRoleModal';
import ProductsModal from '@/pages/products/ProductsModal';
import ManageEmailTemplateModal from '@/pages/emailTemplate/ManageEmailTemplateModal';
import EmailConfigurationsModal from '@/pages/emailConfigurations/EmailConfigurationsModal';
import usePushNotifications from '../hooks/usePushNotifications';
import ViewAsBanner from '@/components/workspace/ViewAsBanner';
import CallProvider from '@/components/chatSection/call/CallProvider';
import ManagePlateformPermission from '@/pages/plateformManagement/permissions/ManagePlateformPermission';
import ManagePlateformRole from '@/pages/plateformManagement/roles/ManagePlateformRole';


const MainLayout = () => {
  usePushNotifications();

  return (
    <CallProvider>
      <main className="app-shell flex h-screen bg-background text-foreground font-sans overflow-hidden transition-colors duration-300">

        <AppSidebar />

        <div className="flex-1 flex flex-col overflow-hidden">

          <ViewAsBanner />

          <AppNavbar />

          <main className="flex-1 overflow-x-hidden overflow-y-auto">
            <Outlet />
          </main>

        </div>

        <ManageTenantModal />
        <ManageRoleModal />
        <ProductsModal />
        <ManagePlateformRole />
        <ManagePlateformPermission />
        <ManageEmailTemplateModal />
        <EmailConfigurationsModal />

      </main>
    </CallProvider>
  );
};

export default MainLayout;