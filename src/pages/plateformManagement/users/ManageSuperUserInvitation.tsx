import DynamicForm from "@/components/common/DynamicForm";
import Offcanvas from "@/components/common/Offcanvas";
import { superUserInvitationFormFields } from "@/config/formFields/superUserInvitationFormFields";
import { superUserInvitationSchema } from "@/config/schemas/superUserInvitationSchema";
import { useCreate } from "@/hooks/api";

const ManageSuperUserInvitation = ({ isOpen, onClose }) => {
  const { mutate, isPending } = useCreate(
    "/platform/super-user-invitations",
    "platform/super-user-invitations",
    "Superuser invitation",
    "Invitation sent",
    {
      disableInvalidate: true,
      onSuccess: onClose,
    },
  );

  return (
    <Offcanvas
      open={isOpen}
      onClose={onClose}
      title="Invite superuser"
      subtitle="Send an invitation to create a superuser account."
      width="40%"
    >
      {isOpen && (
        <DynamicForm
          key="superuser-invitation"
          schema={superUserInvitationSchema}
          fields={superUserInvitationFormFields}
          defaultValues={{ name: "", email: "" }}
          onSubmit={(values) => mutate({ body: { ...values, email: values.email.trim().toLowerCase() } })}
          submitText="Send invitation"
          isPending={isPending}
        />
      )}
    </Offcanvas>
  );
};

export default ManageSuperUserInvitation;
