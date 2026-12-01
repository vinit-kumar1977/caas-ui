import DynamicForm from '@/components/common/DynamicForm';
import tenantPasswordSchemas from '@/config/schemas/core-module/tenantPasswordSchemas';
import { tenantPasswordFormFields } from '@/config/formFields/core-module/tenantPasswordFormFields';
import Offcanvas from '@/components/common/Offcanvas';
import { useCreate } from '@/hooks/api';

const TenantPassword = ({ isOpen, onClose, data }) => {

  const tenantId = data?.id;
  const { mutateAsync: createTenantPassword, isPending: isCreating } = useCreate(
       `/tenants/${tenantId}/make-owner`, 'tenants', 'Tenant Password', 'Password Updated',
      // { enableCache: true, cacheListKey: 'tenants', responseItemKey: 'data.tenant', disableInvalidate: true }
  );
  const handleSubmit = async (formData) => {
    try {
      const payload = {
        password:formData.password,
        confirmPassword:formData.confirmPassword
      }
      await createTenantPassword({ body: payload })
      onClose()
    } catch (error) {
      console.error("Form Submission Error:", error);
    }
  };
  
  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title={data?.name || '-'}
      width='30%'
      subtitle={data?.email || '-'}
    >
      <>
        <DynamicForm
          schema={tenantPasswordSchemas}
          fields={tenantPasswordFormFields}
          // defaultValues={defaultFormValues}
          onSubmit={handleSubmit}
          submitText={"Update Password"}
          isPending={isCreating}
        />
      </>
    </Offcanvas>
  );
};

export default TenantPassword;