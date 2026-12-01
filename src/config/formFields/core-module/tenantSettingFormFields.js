import { dateFormatOptions } from "@/helpers/dateFormatOptions";
import { timeFormatOptions } from "@/helpers/timeFormatOptions";

export const tenantSettingFormFields = [
  {
    name: "dateFormat",
    label: "Date Format",
    type: "select",
    placeholder: "Select a date format",
    required: false,
    colSpan: "col-span-12 sm:col-span-12",
    options: dateFormatOptions,
    previewFieldType: "date",
    isPreview: true,
    fieldType:"date",
  },
  {
    name: "timeFormat",
    label: "Time Format",
    type: "select",
    placeholder: "Select a time format",
    required: false,
    options: timeFormatOptions,
    previewFieldType: "time",
    isPreview: true,
    colSpan: "col-span-12 sm:col-span-12",
    isMulti: false,
  },
];

export default tenantSettingFormFields