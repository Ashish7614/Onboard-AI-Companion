import { AppLayout } from "@/components/layout/AppLayout";
import { useListAdminUsers, useGetAdminStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, CheckCircle, Clock, TrendingUp } from "lucide-react";
import { format } from "date-fns";

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: users, isLoading: usersLoading } = useListAdminUsers();

  const isLoading = statsLoading || usersLoading;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 space-y-6 max-w-7xl mx-auto">
          <Skeleton className="h-10 w-1/4" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-96 w-full mt-8" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 space-y-8 max-w-7xl mx-auto">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
          <p className="text-muted-foreground mt-2">Monitor new hire onboarding progress across the organization.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Hires</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Active in system</p>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.completedOnboarding || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">100% tasks done</p>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.inProgressOnboarding || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Still onboarding</p>
            </CardContent>
          </Card>
          <Card className="border-border bg-primary/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Math.round(stats?.averageProgress || 0)}%</div>
              <Progress value={stats?.averageProgress || 0} className="h-2 mt-2" />
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 border-border">
            <CardHeader>
              <CardTitle>New Hires</CardTitle>
              <CardDescription>Recent joiners and their current onboarding status.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead>Employee</TableHead>
                    <TableHead>Role & Dept</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead className="w-[150px]">Progress</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                        No users found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users?.map((user) => (
                      <TableRow key={user.id} className="border-border hover:bg-secondary/20">
                        <TableCell>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-xs text-muted-foreground">{user.email}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{user.jobRole || "Not set"}</div>
                          <div className="text-xs text-muted-foreground">{user.department || "Not set"}</div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {user.startDate ? format(new Date(user.startDate), "MMM d, yyyy") : "Not set"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={user.progressPercent} className="h-2 flex-1" />
                            <span className="text-xs font-medium w-8 text-right">{user.progressPercent}%</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle>By Department</CardTitle>
              <CardDescription>Average progress across teams.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {stats?.byDepartment && stats.byDepartment.length > 0 ? (
                  stats.byDepartment.map((dept) => (
                    <div key={dept.department} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{dept.department || "Unassigned"}</span>
                        <span className="text-muted-foreground">{dept.count} hires</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Progress value={dept.averageProgress} className="h-2 flex-1" />
                        <span className="text-sm font-medium w-9 text-right">{Math.round(dept.averageProgress)}%</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center p-4 text-sm text-muted-foreground border border-dashed border-border rounded-md">
                    No department data available.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
