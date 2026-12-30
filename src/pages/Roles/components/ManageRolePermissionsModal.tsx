import React from 'react';
import FullScreenModal from '@/components/common/FullScreenModal';
import { useCommon } from '@/context/CommonContext';
import RolePermissionsTab from './RolePermissionsTab';

const ManageRolePermissionsModal = () => {
  const { modalState, closeModal } = useCommon();
  
  const isOpen = modalState.isOpen && modalState.type === 'ROLE_PERMISSIONS';
  const roleData = modalState.data || {};

  return (
    <FullScreenModal
      isOpen={isOpen}
      onClose={closeModal}
      title={`Manage Permissions: ${roleData.name || 'Role'}`}
      subtitle="Configure access control and permissions for this role directly from the table."
    >
      <div className="mx-auto bg-slate-50/50 min-h-full">
        {isOpen && roleData.id && (
          <RolePermissionsTab 
            roleId={roleData.id} 
            onSuccess={closeModal} 
          />
        )}
      </div>
    </FullScreenModal>
  );
};

export default ManageRolePermissionsModal;