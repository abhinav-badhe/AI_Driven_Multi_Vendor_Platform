import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { apiClient } from '../../api/client';
import { Button } from '../../components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Alert } from '../../components/ui/alert';
import { EmptyState, Skeleton } from '../../components/ui/empty';
import { KpiCard } from '../../components/ui/kpi';
import { Table, THead, TH, TD } from '../../components/ui/table';
import { cn } from '../../lib/utils';

interface AuditRecord {
  id: string;
  event: string;
  userId?: string | undefined;
  ip?: string;
  timestamp: string;
  severity: string;
}

export const AdminSecurity = () => {
  const { user } = useAuth();
  const [auditLog, setAuditLog] = useState<AuditRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAudit = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient<unknown>('/admin/audit-log');
      const list = Array.isArray(res)
        ? (res as AuditRecord[])
        : ((res as { records?: AuditRecord[] }).records ?? []);
      setAuditLog(list);
    } catch {
      setAuditLog([]);
      setError('Could not load security data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== 'ADMINISTRATOR') return;
    loadAudit();
  }, [user]);

  if (user?.role !== 'ADMINISTRATOR') return <Navigate to="/account" replace />;

  return (
    <div className="space-y-4 p-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Security governance &amp; audit log
          </h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Recent account activity and authentication attempts.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadAudit} disabled={isLoading}>
          <RefreshCw className={cn('mr-1.5 h-3.5 w-3.5', isLoading && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      {error && (
        <Alert tone="error" title="Could not load audit log">
          {error}
        </Alert>
      )}

      {!isLoading && !error && (
        <div className="grid gap-3 sm:grid-cols-3">
          <KpiCard label="Recent audit events" value={String(auditLog.length)} />
          <KpiCard
            label="Successful logins"
            value={String(auditLog.filter((row) => row.event === 'LOGIN_SUCCESS').length)}
          />
          <KpiCard
            label="Failed logins"
            value={String(auditLog.filter((row) => row.event === 'LOGIN_FAILURE').length)}
          />
        </div>
      )}
      {/* Audit Log Table Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Security audit log</CardTitle>
              <CardDescription>
                Immutable log of authentication and administrative actions
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2 py-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : auditLog.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No audit events"
              description="Security events will appear here as users authenticate."
            />
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Event Type</TH>
                  <TH>Actor / Identity</TH>
                  <TH>Severity</TH>
                  <TH className="text-right">Timestamp</TH>
                </tr>
              </THead>
              <tbody>
                {auditLog.map((a) => (
                  <tr key={a.id}>
                    <TD className="font-mono text-xs font-medium">{a.event}</TD>
                    <TD className="text-xs text-muted-foreground">{a.userId || 'System Daemon'}</TD>
                    <TD>
                      <Badge variant={a.severity === 'ERROR' ? 'destructive' : 'outline'}>
                        {a.severity}
                      </Badge>
                    </TD>
                    <TD className="text-right text-xs text-muted-foreground">
                      {new Date(a.timestamp).toLocaleString()}
                    </TD>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
