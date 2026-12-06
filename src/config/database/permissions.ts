export const permissions = [
  { resource: 'role', action: 'create' },
  { resource: 'role', action: 'get-all' },
  { resource: 'role', action: 'get' },
  { resource: 'role', action: 'update' },
  { resource: 'role', action: 'delete' },
  { resource: 'role', action: 'assign-permission' },
  { resource: 'role', action: 'remove-permission' },

  { resource: 'permission', action: 'create' },
  { resource: 'permission', action: 'get-all' },
  { resource: 'permission', action: 'get' },
  { resource: 'permission', action: 'update' },
  { resource: 'permission', action: 'delete' },

  { resource: 'user', action: 'create' },
  { resource: 'user', action: 'get-all' },
  { resource: 'user', action: 'get' },
  { resource: 'user', action: 'update' },
  { resource: 'user', action: 'delete' },
  { resource: 'user', action: 'assign-role' },
  { resource: 'user', action: 'remove-role' },

  { resource: 'language', action: 'create' },
  { resource: 'language', action: 'get-all' },
  { resource: 'language', action: 'get' },
  { resource: 'language', action: 'update' },
  { resource: 'language', action: 'delete' },
];
