import { AppLayout } from "@/components/layout/AppLayout";
import { useGetMe, useListTasks, useCompleteTask, useUncompleteTask, getListTasksQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { CheckCircle2, Circle, ListTodo, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useGetMe();
  const { data: tasks, isLoading: tasksLoading } = useListTasks();
  const queryClient = useQueryClient();
  const completeTask = useCompleteTask();
  const uncompleteTask = useUncompleteTask();

  const handleToggleTask = (taskId: number, currentStatus: string) => {
    if (currentStatus === "completed") {
      uncompleteTask.mutate({ id: taskId }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
        }
      });
    } else {
      completeTask.mutate({ id: taskId }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
        }
      });
    }
  };

  if (userLoading || tasksLoading) {
    return (
      <AppLayout>
        <div className="p-6 space-y-6">
          <Skeleton className="h-10 w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
            <div>
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  const completedTasks = tasks?.filter(t => t.status === "completed").length || 0;
  const totalTasks = tasks?.length || 0;
  const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  // Group tasks by category
  const groupedTasks = tasks?.reduce((acc, task) => {
    if (!acc[task.category]) acc[task.category] = [];
    acc[task.category].push(task);
    return acc;
  }, {} as Record<string, typeof tasks>) || {};

  return (
    <AppLayout>
      <div className="p-6 space-y-8 max-w-6xl mx-auto">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {user?.name || "New Hire"}</h1>
          <p className="text-muted-foreground mt-2">Let's get you set up and ready to go.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card className="border-border">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <ListTodo className="h-5 w-5 text-primary" />
                  Onboarding Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between mb-2">
                  <div className="text-3xl font-bold">{progressPercent}%</div>
                  <div className="text-sm text-muted-foreground">{completedTasks} of {totalTasks} tasks complete</div>
                </div>
                <Progress value={progressPercent} className="h-3 bg-secondary" />
              </CardContent>
            </Card>

            <div className="space-y-6">
              {Object.entries(groupedTasks).map(([category, categoryTasks]) => (
                <Card key={category} className="border-border">
                  <CardHeader className="pb-3 bg-secondary/20 rounded-t-lg">
                    <CardTitle className="text-md capitalize">{category}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-border">
                      {categoryTasks.map(task => (
                        <div key={task.id} className="flex items-start gap-4 p-4 hover:bg-secondary/10 transition-colors">
                          <Checkbox 
                            id={`task-${task.id}`}
                            checked={task.status === "completed"}
                            onCheckedChange={() => handleToggleTask(task.id, task.status)}
                            className="mt-1"
                            data-testid={`checkbox-task-${task.id}`}
                          />
                          <div className="flex-1 space-y-1">
                            <label 
                              htmlFor={`task-${task.id}`}
                              className={`text-sm font-medium leading-none cursor-pointer ${task.status === "completed" ? "line-through text-muted-foreground" : ""}`}
                            >
                              {task.title}
                            </label>
                            {task.description && (
                              <p className="text-sm text-muted-foreground">{task.description}</p>
                            )}
                            {task.dueDate && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-2">
                                Due: {format(new Date(task.dueDate), "MMM d, yyyy")}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {totalTasks === 0 && (
                <div className="text-center p-8 border border-dashed rounded-lg border-border">
                  <p className="text-muted-foreground">No tasks assigned yet. Check back later.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Sparkles className="h-5 w-5 text-primary" />
                  AI Companion
                </CardTitle>
                <CardDescription>
                  Have questions about policies, IT setup, or where to find things?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full shadow-sm" asChild>
                  <Link href="/chat" data-testid="button-start-chat">Start Chat</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg">Your Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Role</div>
                  <div className="text-sm font-medium">{user?.jobRole || "Not set"}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Department</div>
                  <div className="text-sm font-medium">{user?.department || "Not set"}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Start Date</div>
                  <div className="text-sm font-medium">
                    {user?.startDate ? format(new Date(user?.startDate), "MMM d, yyyy") : "Not set"}
                  </div>
                </div>
                
                <Button variant="outline" className="w-full mt-4" asChild>
                  <Link href="/profile" data-testid="button-edit-profile">Edit Profile</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
