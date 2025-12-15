import { DashboardHeader } from "@/components/DashboardHeader";
import { Card } from "@/components/Card";
import { Button } from "@/components/ui/button";
import { useUser } from "@/context/UserContext";
import { useNavigate, Link } from "react-router-dom";
import { useEffect } from "react";
import {
  Calendar,
  Zap,
  Bell,
  Home,
  BookOpen,
  BarChart3,
  User,
  HelpCircle,
  Layers,
  PlusCircle,
} from "lucide-react";

export default function TeacherDashboard() {
  const { user } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.userType !== "teacher") {
      navigate("/teacher-login");
    }
  }, [user, navigate]);

  if (!user || user.userType !== "teacher") return null;

  const actions = [
    {
      id: 1,
      title: "Time Table",
      description: "Create and manage class timetables",
      icon: Calendar,
      link: "/timetable",
    },
    {
      id: 2,
      title: "Create Quiz",
      description: "Create quizzes for your students",
      icon: PlusCircle,
      link: "/create-quiz",
    },
    {
      id: 3,
      title: "Upload Study Material",
      description: "Share documents and resources",
      icon: BookOpen,
    },
    {
      id: 4,
      title: "Manage Courses",
      description: "Organize your courses and content",
      icon: Layers,
    },
    {
      id: 5,
      title: "Student Performance",
      description: "Track progress and analytics",
      icon: BarChart3,
    },
    {
      id: 6,
      title: "Announcements",
      description: "Communicate with students",
      icon: Bell,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Hero Banner */}
        <Card variant="gradient" className="p-8 md:p-12 text-white space-y-4">
          <div className="space-y-2">
            <h2 className="text-3xl md:text-4xl font-bold">Teaching Made Smarter</h2>
            <p className="text-lg font-light opacity-90">
              Use Ravya to streamline your teaching and enhance student learning
            </p>
          </div>
        </Card>

        {/* Quick Actions Grid */}
        <section className="space-y-4">
          <h3 className="text-2xl font-bold">Quick Actions</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {actions.map((action) => {
              const Icon = action.icon;
              const ActionCard = (
                <Card
                  key={action.id}
                  className="p-6 space-y-4 hover:shadow-lg transition-shadow cursor-pointer group h-full"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold">{action.title}</h4>
                    <p className="text-sm text-muted-foreground font-light">
                      {action.description}
                    </p>
                  </div>
                </Card>
              );

              return action.link ? (
                <Link key={action.id} to={action.link}>
                  {ActionCard}
                </Link>
              ) : (
                ActionCard
              );
            })}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="space-y-4">
          <h3 className="text-2xl font-bold">Recent Activity</h3>

          <Card className="p-6 space-y-4">
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between pb-3 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium">Class 10A - Mathematics</p>
                    <p className="text-sm text-muted-foreground font-light">
                      Timetable updated
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground font-light">
                    {i}h ago
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </section>

        {/* Statistics */}
        <section className="space-y-4">
          <h3 className="text-2xl font-bold">Statistics</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-8 text-center space-y-2">
              <div className="text-3xl font-bold text-primary">145</div>
              <p className="text-sm text-muted-foreground font-light">Total Students</p>
            </Card>
            <Card className="p-8 text-center space-y-2">
              <div className="text-3xl font-bold text-primary">28</div>
              <p className="text-sm text-muted-foreground font-light">Classes Taught</p>
            </Card>
            <Card className="p-8 text-center space-y-2">
              <div className="text-3xl font-bold text-primary">92%</div>
              <p className="text-sm text-muted-foreground font-light">Avg Attendance</p>
            </Card>
          </div>
        </section>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-around h-20">
          <NavItem icon={Home} label="Home" to="/teacher-dashboard" active />
          <NavItem icon={BookOpen} label="Courses" to="/courses" />
          <NavItem icon={BarChart3} label="Progress" to="/progress" />
          <NavItem icon={User} label="Profile" to="/profile" />
        </div>
      </nav>

      {/* Padding for fixed nav */}
      <div className="h-20" />
    </div>
  );
}

interface NavItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  to: string;
  active?: boolean;
}

function NavItem({ icon: Icon, label, to, active = false }: NavItemProps) {
  return (
    <Link
      to={to}
      className={`flex flex-col items-center gap-1 px-4 py-2 text-xs font-light transition-colors ${
        active
          ? "text-primary"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <Icon className="h-6 w-6" />
      <span>{label}</span>
    </Link>
  );
}
