import React, { useEffect, useState } from 'react';
import { Plus, Filter } from 'lucide-react';
import DataTable from '@/components/common/DataTable';
import Modal from '@/components/common/Modal';
import DynamicForm from '@/components/common/DynamicForm';
import { useCommon } from '@/context/CommonContext';
import { HOME } from '@/routes/webRoutes';
import ActionButton from '@/components/common/ActionButton';

import testSchema from '@/config/schemas/testSchema';
import { testFormFields } from '@/config/formFields/testFormFields';
import { getTestColumns } from '@/config/columns/testColumns';

const TestModule = () => {
  const { setBreadcrumbs } = useCommon();
  
  useEffect(() => {
    setBreadcrumbs([
      { href: HOME, label: "Home" },
      { href: "#", label: "Dynamic Form Test" }
    ]);
  }, [setBreadcrumbs]);

  const dummyData = [
    {
      auto_number: "TST-001",
      sequence_field: "SEQ-9988",
      formula_field: "85.5",
      rollup_field: "12",
      text_field: "Navneet's Setup",
      email_field: "navneet@example.com",
      phone_field: "+91 9876543210",
      number_field: 25,
      currency_field: 150000,
      percentage_field: 95,
      counter_field: 3,
      rating_field: 5,
      boolean_field: true,
      checkbox_field: true,
      radio_field: "high",
      date_field: "2024-05-10",
      time_field: "14:30",
      duration_field: 125, 
      picklist_field: "A",
      multiselect_field: ["react", "node"],
      user_field: "USR-1",
      team_field: "TEAM-1",
      relationship_field: "INV-1",
      address_field: { street: "123 Dev Lane", city: "Jaipur", state: "Rajasthan", zip: "302001" },
      geolocation_field: { lat: "26.9124", lng: "75.7873" },
      qr_code_field: "https://github.com",
      rich_text_field: "<p>This is a <strong>rich text</strong> description!</p>",
      json_field: { theme: "dark", role: "admin" }
    }
  ];

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const meta = {
    pagination: {
      currentPage: 1, perPage: 10, totalRecord: 1, totalPage: 1, nextPage: false, prevPage: false,
    },
    onPageChange: () => {},
    onLimitChange: () => {},
  };

  const handleAction = (type, row) => {
    if (type === "edit") {
      setSelectedRecord(row);
      setIsAddModalOpen(true);
    } else if (type === "delete") {
      alert(`Delete record: ${row.auto_number}`);
    }
  };

  const handleAddSubmit = (data) => {
    console.log("🔥 Form Submitted Successfully. All Field Data:", data);
    alert("Form valid! Check console for full data object.");
    setIsAddModalOpen(false);
    setSelectedRecord(null);
  };

  return (
    <div className="max-w-full px-3 pt-2">
      <div className="flex flex-col xl:flex-row justify-end items-start xl:items-center mb-2 gap-3">
        <div className="flex items-center justify-end gap-3 w-full">
          <ActionButton onClick={() => {
            setSelectedRecord({
              auto_number: "TST-NEW-003",
              sequence_field: "SEQ-NEW",
              formula_field: "0.00",
              rollup_field: "0",
              json_field: { "hello": "world" }
            });
            setIsAddModalOpen(true);
          }}>
            <Plus size={16} /> Test Dynamic Form
          </ActionButton>

          <button className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-2.5 py-2 rounded-lg shadow-sm transition-all shrink-0">
            <Filter size={16} />
          </button>
        </div>
      </div>

      <div>
        <DataTable
          columns={getTestColumns(handleAction)}
          data={dummyData}
          meta={meta}
          isLoading={false}
          searchPlaceholder="Search Test Records..."
        />
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setSelectedRecord(null);
        }}
        title={selectedRecord?.text_field ? "Edit Test Record" : "Add Test Record"}
        subtitle="This modal contains every single field type available in the Dynamic Form."
        className="max-w-6xl"
      >
        <DynamicForm
          schema={testSchema}
          fields={testFormFields}
          defaultValues={selectedRecord}
          onSubmit={handleAddSubmit}
          submitText="Submit Test Data"
          isPending={false}
          gridClassName="relative pb-16 max-h-[75vh] p-4"
        />
      </Modal>
    </div>
  );
};

export default TestModule;