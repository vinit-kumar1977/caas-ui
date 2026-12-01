import React, { useMemo } from "react";
import { CgImport } from "react-icons/cg";
import { useAccess } from "@/hooks/useAccess";
import { deriveExportColumns } from "@/services/exportService";
import SearchWithDropdown from "@/components/common/SearchWithDropdown";
import ColumnVisibilitySelector from "@/components/common/ColumnVisibilitySelector";
import ExportButton from "@/components/common/ExportButton";
import ImportButton from "@/components/common/ImportButton";

const DEFAULT_ACTIONS = ["search", "import", "columns", "export"];
const EMPTY_ARRAY = [];

const TableToolbar = ({
  resource,
  moduleName = "",
  formKey = "",
  actions = DEFAULT_ACTIONS,
  list = null,                 // useListQuery() se searching & setSearching
  searchFields = null,         // e.g. COMPANY_SEARCH_FIELDS
  tableColumns = null,         // useTableColumns() object
  staticColumns = null,        // optional override (warna tableColumns.staticColumns use hoga)
  exportData = null,           // table rows array
  exportExclude = EMPTY_ARRAY, // e.g. ['profilePicture']
  exportColumns = null,        // optional manual export columns override
  importProps = null,          // { onClick, title } ya ImportButton ke props { endpoint, queryKey }
  children = null,             // ClearFiltersButton, HelpPdfButton, ActionButton yahan aayenge
}) => {
  const { canModule } = useAccess();

  const canPerform = (permission) =>
    resource ? canModule(resource, permission) : true;

  const canSearch = actions.includes("search") && canPerform("search");
  const canImport = actions.includes("import") && canPerform("import");
  const canExport = actions.includes("export") && canPerform("export");

  const exportSourceColumns = staticColumns || tableColumns?.staticColumns;

  const finalExportColumns = useMemo(() => {
    if (!canExport) return EMPTY_ARRAY;
    if (exportColumns) return exportColumns;
    if (!exportSourceColumns) return EMPTY_ARRAY;
    return deriveExportColumns(exportSourceColumns, { exclude: exportExclude });
  }, [canExport, exportColumns, exportSourceColumns, exportExclude]);

  const rightActionMap = {
    import: {
      permission: canImport,
      render: () => {
        if (!importProps) return null;

        if (importProps.onClick) {
          return (
            <button
              type="button"
              title={importProps.title || `Import ${moduleName}`.trim()}
              onClick={importProps.onClick}
              className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-2 py-1 rounded shadow-sm transition-all shrink-0"
            >
              <CgImport size={14} />
            </button>
          );
        }

        return <ImportButton moduleName={moduleName} {...importProps} />;
      },
    },
    columns: {
      permission: Boolean(tableColumns),
      render: () => (
        <ColumnVisibilitySelector
          formKey={formKey}
          allColumns={tableColumns.allColumns}
          toggleColumn={tableColumns.toggleColumn}
          resetToDefault={tableColumns.resetToDefault}
          selectAll={tableColumns.selectAll}
          deselectAll={tableColumns.deselectAll}
          moveColumn={tableColumns.moveColumn}
          customFields={tableColumns.customFields}
          fieldActiveStatus={tableColumns.fieldActiveStatus}
          toggleFieldStatus={tableColumns.toggleFieldStatus}
        />
      ),
    },
    export: {
      permission: canExport && Boolean(exportData),
      render: () => (
        <ExportButton
          moduleName={moduleName}
          data={exportData}
          columns={finalExportColumns}
        />
      ),
    },
  };

  return (
    <div className="flex flex-row items-center justify-between mb-1 gap-2 w-full">
      {canSearch && searchFields && list && (
        <div className="flex-1 min-w-0 md:flex-none">
          <SearchWithDropdown
            searchableField={searchFields}
            searching={list.searching}
            setSearching={list.setSearching}
          />
        </div>
      )}

      <div className="flex items-center justify-end gap-1 shrink-0 ml-auto">
        {children}

        {actions.map((actionKey) => {
          const config = rightActionMap[actionKey];
          if (!config || !config.permission) return null;

          return (
            <React.Fragment key={actionKey}>
              {config.render()}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default TableToolbar;

// import React, { useMemo } from "react";
// import { CgImport } from "react-icons/cg";
// import { useAccess } from "@/hooks/useAccess";
// import { deriveExportColumns } from "@/services/exportService";
// import SearchWithDropdown from "@/components/common/SearchWithDropdown";
// import ClearFiltersButton from "@/components/common/ClearFiltersButton";
// import HelpPdfButton from "@/components/helpGuide/HelpPdfButton";
// import ColumnVisibilitySelector from "@/components/common/ColumnVisibilitySelector";
// import ExportButton from "@/components/common/ExportButton";
// import ImportButton from "@/components/common/ImportButton";

// const EMPTY_ARRAY = [];

// const TableToolbar = ({
//     resource,
//     moduleName = "",
//     formKey = "",
//     actions = ["search", "import", "columns", "export"],
//     list = null,
//     searchFields = null,
//     tableColumns = null,
//     staticColumns = null,
//     exportData = null,
//     exportExclude = c,
//     exportColumns = null,
//     importProps = null,
//     showClearFilters = true,
//     showHelpPdf = true,
//     children = null,
// }) => {
//     const { canModule } = useAccess();

//     const canPerform = (permission) =>
//         resource ? canModule(resource, permission) : true;

//     const canSearch = canPerform("search");
//     const canImport = canPerform("import");
//     const canExport = canPerform("export");

//     const finalExportColumns = useMemo(() => {
//         if (exportColumns) return exportColumns;
//         if (!staticColumns) return EMPTY_ARRAY;
//         return deriveExportColumns(staticColumns, { exclude: exportExclude });
//     }, [exportColumns, staticColumns, exportExclude]);

//     const { columns: _ignored, ...columnVisibilityProps } = tableColumns || {};

//     const rightActionMap = {
//         import: {
//             permission: canImport,
//             render: () => {
//                 if (!importProps) return null;

//                 if (importProps.onClick) {
//                     return (
//                         <button
//                             type="button"
//                             title={importProps.title || `Import ${moduleName}`.trim()}
//                             onClick={importProps.onClick}
//                             className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-2 py-1 rounded shadow-sm transition-all shrink-0"
//                         >
//                             <CgImport size={14} />
//                         </button>
//                     );
//                 }

//                 return <ImportButton moduleName={moduleName} {...importProps} />;
//             },
//         },
//         columns: {
//             permission: true,
//             render: () =>
//                 tableColumns ? (
//                     <ColumnVisibilitySelector
//                         formKey={formKey}
//                         {...columnVisibilityProps}
//                     />
//                 ) : null,
//         },
//         export: {
//             permission: canExport,
//             render: () =>
//                 exportData ? (
//                     <ExportButton
//                         moduleName={moduleName}
//                         data={exportData}
//                         columns={finalExportColumns}
//                     />
//                 ) : null,
//         },
//     };

//     return (
//         <div className="flex flex-row items-center justify-between mb-1 gap-2 w-full">
//             <div className="flex-1 min-w-0 md:flex-none">
//                 {actions.includes("search") && canSearch && searchFields && list && (
//                     <SearchWithDropdown
//                         searchableField={searchFields}
//                         searching={list.searching}
//                         setSearching={list.setSearching}
//                     />
//                 )}
//             </div>

//             <div className="flex items-center justify-end gap-1 shrink-0">
//                 {showClearFilters && list && (
//                     <ClearFiltersButton
//                         count={list.activeFilterCount}
//                         onClick={list.clearColumnFilters}
//                     />
//                 )}

//                 {showHelpPdf && <HelpPdfButton />}

//                 {children}

//                 {actions.map((actionKey) => {
//                     const config = rightActionMap[actionKey];
//                     if (!config || !config.permission) return null;

//                     return (
//                         <React.Fragment key={actionKey}>
//                             {config.render()}
//                         </React.Fragment>
//                     );
//                 })}
//             </div>
//         </div>
//     );
// };

// export default TableToolbar;