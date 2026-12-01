
const KEYS_TO_BACKUP = [
  'accessToken', 
  'refreshToken', 
  'user', 
  'activeTenantId', 
  'activeCompanyId', 
  'activeUserId',
  'productId'
];

export const startViewAs = (viewAsToken, viewAsUser) => {
  KEYS_TO_BACKUP.forEach(key => {
    const val = localStorage.getItem(key);
    if (val) {
      localStorage.setItem(`original_${key}`, val);
    }
  });
  localStorage.setItem('is_viewing_as', 'true');

  localStorage.setItem('accessToken', viewAsToken);
  localStorage.setItem('user', JSON.stringify(viewAsUser));
  
  localStorage.removeItem('refreshToken'); 
  
};

export const stopViewAs = () => {
  let originalUser = null;

  KEYS_TO_BACKUP.forEach(key => {
    const originalVal = localStorage.getItem(`original_${key}`);
    if (originalVal) {
      localStorage.setItem(key, originalVal);
      if (key === 'user') originalUser = JSON.parse(originalVal);
    } else {
      localStorage.removeItem(key);
    }
    localStorage.removeItem(`original_${key}`);
  });
  
  localStorage.removeItem('is_viewing_as');

  return originalUser; 
};