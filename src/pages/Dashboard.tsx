import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Plus, Trash2, LogOut, Sparkles, Loader2, ListTodo, Pencil, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Habit {
  id: string;
  user_id: string;
  title: string;
  completed: boolean;
  created_at: string;
}

type Filter = "all" | "pending" | "completed";

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const startEdit = (habit: Habit) => {
    setEditingId(habit.id);
    setEditingTitle(habit.title);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  const saveEdit = async (habit: Habit) => {
    const newTitle = editingTitle.trim();
    if (!newTitle) {
      toast.error("Title cannot be empty");
      return;
    }
    if (newTitle === habit.title) {
      cancelEdit();
      return;
    }
    setSavingEdit(true);
    // Optimistic
    setHabits((prev) =>
      prev.map((h) => (h.id === habit.id ? { ...h, title: newTitle } : h))
    );
    const { error } = await supabase
      .from("habits")
      .update({ title: newTitle })
      .eq("id", habit.id);
    if (error) {
      toast.error(error.message);
      fetchHabits();
    } else {
      toast.success("Habit updated");
    }
    setSavingEdit(false);
    cancelEdit();
  };

  useEffect(() => {
    document.title = "Dashboard · Habits";
  }, []);

  const fetchHabits = async () => {
    const { data, error } = await supabase
      .from("habits")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error(error.message);
    } else {
      setHabits(data ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchHabits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !user) return;
    setAdding(true);
    const { error } = await supabase
      .from("habits")
      .insert({ title: title.trim(), user_id: user.id });
    if (error) toast.error(error.message);
    else {
      setTitle("");
      toast.success("Habit added");
      await fetchHabits();
    }
    setAdding(false);
  };

  const toggleHabit = async (habit: Habit) => {
    // Optimistic
    setHabits((prev) =>
      prev.map((h) => (h.id === habit.id ? { ...h, completed: !h.completed } : h))
    );
    const { error } = await supabase
      .from("habits")
      .update({ completed: !habit.completed })
      .eq("id", habit.id);
    if (error) {
      toast.error(error.message);
      fetchHabits();
    }
  };

  const deleteHabit = async (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    const { error } = await supabase.from("habits").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      fetchHabits();
    } else {
      toast.success("Habit deleted");
    }
  };

  const filtered = useMemo(() => {
    if (filter === "completed") return habits.filter((h) => h.completed);
    if (filter === "pending") return habits.filter((h) => !h.completed);
    return habits;
  }, [habits, filter]);

  const completedCount = habits.filter((h) => h.completed).length;

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 py-10 sm:py-16">
      <header className="mb-10 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl gradient-primary shadow-soft">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Your habits</h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={signOut} className="gap-2">
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </header>

      <Card className="gradient-card mb-6 border-border/50 p-5 shadow-soft">
        <form onSubmit={addHabit} className="flex gap-2">
          <Input
            placeholder="What habit do you want to build?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 border-border/60 bg-background/50"
          />
          <Button
            type="submit"
            disabled={adding || !title.trim()}
            className="gradient-primary text-primary-foreground shadow-soft transition-smooth hover:shadow-glow"
          >
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </Button>
        </form>
      </Card>

      {habits.length > 0 && (
        <div className="mb-4 flex items-center justify-between">
          <div className="flex gap-1 rounded-lg bg-muted p-1">
            {(["all", "pending", "completed"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-smooth",
                  filter === f
                    ? "bg-background text-foreground shadow-soft"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {completedCount} / {habits.length} done
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="gradient-card border-dashed border-border/60 p-12 text-center">
          <ListTodo className="mx-auto mb-3 h-10 w-10 text-muted-foreground/60" />
          <p className="font-medium">
            {habits.length === 0 ? "No habits yet" : `No ${filter} habits`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {habits.length === 0 ? "Add your first habit above to get started." : "Try a different filter."}
          </p>
        </Card>
      ) : (
        <ul className="space-y-2">
          {filtered.map((habit) => (
            <li key={habit.id}>
              <Card
                className={cn(
                  "group flex items-center gap-3 border-border/50 p-4 transition-smooth hover:shadow-soft",
                  habit.completed && "opacity-70"
                )}
              >
                <Checkbox
                  checked={habit.completed}
                  onCheckedChange={() => toggleHabit(habit)}
                  className="h-5 w-5"
                  disabled={editingId === habit.id}
                />
                <div className="min-w-0 flex-1">
                  {editingId === habit.id ? (
                    <Input
                      autoFocus
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(habit);
                        if (e.key === "Escape") cancelEdit();
                      }}
                      disabled={savingEdit}
                      className="h-8 border-border/60 bg-background/50"
                    />
                  ) : (
                    <>
                      <p
                        className={cn(
                          "truncate font-medium",
                          habit.completed && "text-muted-foreground line-through"
                        )}
                      >
                        {habit.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(habit.created_at).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </>
                  )}
                </div>
                {editingId === habit.id ? (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => saveEdit(habit)}
                      disabled={savingEdit}
                      className="h-8 w-8 text-primary hover:text-primary"
                    >
                      {savingEdit ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={cancelEdit}
                      disabled={savingEdit}
                      className="h-8 w-8 text-muted-foreground"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-1 opacity-0 transition-smooth group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => startEdit(habit)}
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteHabit(habit.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default Dashboard;
