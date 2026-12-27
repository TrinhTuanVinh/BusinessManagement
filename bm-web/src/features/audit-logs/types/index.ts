export interface AuditLog {
  id: number;
  userId: number;
  userName: string;
  action: string; // create | update | delete | sell | ...
  entity: string;
  entityId: number | null;
  oldValue: unknown;
  newValue: unknown;
  ip: string;
  requestId: string;
  createdAt: string;
}
