import { format } from 'date-fns';

const tenantSettings = JSON.parse(localStorage.getItem('tenantSettings')) || {};

export const formatDateTime = (datetime,fmt = "dd MMM, yyyy hh:mm a") => {
  try {
    if (!datetime) return "-";
    const dateFormat = tenantSettings?.dateFormat || "dd MMM, yyyy";
    const timeFormat = tenantSettings?.timeFormat || "hh:mm a";
    const finalFormat = `${dateFormat} ${timeFormat}` || fmt;
    return format(new Date(datetime), finalFormat);
  } catch {
    return "-";
  }
};

export const formatDate = (date, fmt="dd MMM, yyyy") => {
  if(tenantSettings?.dateFormat) {
    fmt = tenantSettings.dateFormat;
  }
  try {
    return format(new Date(date), fmt);
  } catch {
    return '-';
  }
}

export const formatTime = (time, fmt="hh:mm a") => {
  if(tenantSettings?.timeFormat) {
    fmt = tenantSettings.timeFormat;
  }
  try {
    return format(new Date(time), fmt);
  } catch {
    return '-';
  }
}