import DynamicForm from '@/components/common/DynamicForm';
import Offcanvas from '@/components/common/Offcanvas';
import { useFetch, useUpdate } from '@/hooks/api';
import tenantSettingFormFields from '@/config/formFields/core-module/tenantSettingFormFields';
import tenantSettingSchemas from '@/config/schemas/core-module/tenantSettingSchemas';
import { useMemo } from 'react';

const TenantSetting = ({ isOpen, onClose, data }) => {
    if(!data?.id) return
    const { data: fetchResponse } = useFetch(
        'tenants',
        `${data.id}/settings`,
        {},
        { staleTime: 0, refetchOnMount: 'always' }
      );
      const fetchedData = fetchResponse?.data || null;

    const defaultFormValues = useMemo(() => {
        const rows = Array.isArray(fetchedData?.settings) ? fetchedData.settings : [];
        const getValue = (key) => rows.find((r) => r.key === key)?.value;
        const legacy = getValue('general') ?? {};
        return {
          dateFormat: getValue('dateFormat') ?? legacy.dateFormat ?? '',
          timeFormat: getValue('timeFormat') ?? legacy.timeFormat ?? '',
        };
      }, [fetchedData]);
    
      const { mutateAsync: updateTenantSettings, isPending: isUpdating } = useUpdate({
        endpoint: `/tenants/${data.id}/settings`,
        queryKey: ['tenants', `${data.id}/settings`],
        moduleName: 'Tenant Settings',
      });

  const handleSubmit = async (formData) => {
    try {
      const payload = [{ key: "timeFormat", value: formData.timeFormat, enable: true },
      { key: "dateFormat", value: formData.dateFormat, enable: true },
      ];
      await updateTenantSettings({ body: payload });
      onClose();
    } catch (error) {
      console.error("Form Submission Error:", error);
    }
  };
  
  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={data?.name || '-'}
      subtitle={data?.email || '-'}
      width='25%'
    >
        <DynamicForm
          schema={tenantSettingSchemas}
          fields={tenantSettingFormFields}
          defaultValues={defaultFormValues}
          onSubmit={handleSubmit}
          submitText={"Update Setting"}
          isPending={isUpdating}
        />
    </Offcanvas>
  );
};

export default TenantSetting;