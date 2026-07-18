export const setAuthToken = (token: string) => {
  localStorage.setItem('token', token);
};

export const setRefreshToken = (refreshToken: string) => {
  localStorage.setItem('refreshToken', refreshToken);
};

export const setUserName = (username: string) => {
  localStorage.setItem('username', username);
}

export const setUserId = (userId: string) => {
  localStorage.setItem('userId', userId);
}

export const setUserRole = (role: string) => {
  localStorage.setItem('userRole', role);
}

export const setUserPermissions = (permissions: Record<string, boolean>) => {
  localStorage.setItem('userPermissions', JSON.stringify(permissions));
}

export const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const getRefreshToken = () => {
  return localStorage.getItem('refreshToken');
};

export const getUserName = () => {
  return localStorage.getItem('username');
}

export const getUserId = () => {
  return localStorage.getItem('userId');
}

export const getUserRole = (): string => {
  return localStorage.getItem('userRole') || 'admin';
}

export const getUserPermissions = (): Record<string, boolean> => {
  try {
    const stored = localStorage.getItem('userPermissions');
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export const isSuperAdmin = (): boolean => {
  return getUserRole() === 'superadmin';
}

export const removeAuthToken = () => {
  localStorage.removeItem('token');
};