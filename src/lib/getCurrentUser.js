export const getCurrentUser = () => {
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;

    const payloadBase64 = token.split('.')[1];
    const payloadJson = decodeURIComponent(
      atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'))
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    const payload = JSON.parse(payloadJson);

    // JWT payload mein user id field ka naam project-specific hota hai —
    // 'id', 'sub', 'userId' teeno try kar rahe hain taaki jo bhi ho pakad le.
    return {
      ...payload,
      id: payload.id || payload.sub || payload.userId,
    };
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};