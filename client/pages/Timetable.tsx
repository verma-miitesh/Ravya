import { useState, useEffect } from "react";
import { DashboardHeader } from "@/components/DashboardHeader";
import { Card } from "@/components/Card";
import { Button } from "@/components/ui/button";
import { useUser } from "@/context/UserContext";
import { useNavigate, Link } from "react-router-dom";
import { firestore } from "@/firebase";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { Home, BookOpen, BarChart3, User, Loader } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PERIODS = Array.from({ length: 8 }, (_, i) => `Period ${i + 1}`);
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const CLASSES = Array.from({ length: 12 }, (_, i) => i + 1);
const SECTIONS = ["A", "B", "C", "D"];

interface TimeSlot {
  subject: string;
  teacher: string;
}

interface TimetableData {
  [day: string]: TimeSlot[];
}

export default function Timetable() {
  const { user } = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState<number>(1);
  const [selectedSection, setSelectedSection] = useState<string>("A");
  const [timetable, setTimetable] = useState<TimetableData>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user || user.userType !== "teacher") {
      navigate("/teacher-login");
    }
  }, [user, navigate]);

  // Initialize empty timetable
  useEffect(() => {
    const newTimetable: TimetableData = {};
    DAYS.forEach((day) => {
      newTimetable[day] = Array(PERIODS.length).fill(null).map(() => ({
        subject: "",
        teacher: "",
      }));
    });
    setTimetable(newTimetable);
  }, []);

  // Load timetable when class or section changes
  const handleLoadTimetable = async () => {
    setIsLoading(true);
    try {
      const docRef = doc(firestore, "timetables", `class_${selectedClass}_section_${selectedSection}`);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const loadedTimetable: TimetableData = {};
        DAYS.forEach((day) => {
          loadedTimetable[day] = data[day] || Array(PERIODS.length).fill(null).map(() => ({
            subject: "",
            teacher: "",
          }));
        });
        setTimetable(loadedTimetable);
        toast({
          title: "Success",
          description: `Timetable for Class ${selectedClass}-${selectedSection} loaded`,
        });
      } else {
        // Create empty timetable
        const newTimetable: TimetableData = {};
        DAYS.forEach((day) => {
          newTimetable[day] = Array(PERIODS.length).fill(null).map(() => ({
            subject: "",
            teacher: "",
          }));
        });
        setTimetable(newTimetable);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load timetable",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTimetable = async () => {
    setIsSaving(true);
    try {
      const docRef = doc(firestore, "timetables", `class_${selectedClass}_section_${selectedSection}`);
      await setDoc(docRef, {
        class: selectedClass,
        section: selectedSection,
        ...timetable,
        updatedAt: Timestamp.now(),
      });

      toast({
        title: "Success",
        description: `Timetable for Class ${selectedClass}-${selectedSection} saved`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save timetable",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCellChange = (day: string, periodIndex: number, field: "subject" | "teacher", value: string) => {
    setTimetable((prev) => ({
      ...prev,
      [day]: prev[day].map((slot, idx) =>
        idx === periodIndex
          ? { ...slot, [field]: value }
          : slot
      ),
    }));
  };

  if (!user || user.userType !== "teacher") return null;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold">Time Table</h1>
          <p className="text-muted-foreground font-light">
            Create and manage class timetables
          </p>
        </div>

        {/* Selection Cards */}
        <Card className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            {/* Class Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium">Select Class</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(parseInt(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              >
                {CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    Class {cls}
                  </option>
                ))}
              </select>
            </div>

            {/* Section Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium">Select Section</label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              >
                {SECTIONS.map((section) => (
                  <option key={section} value={section}>
                    Section {section}
                  </option>
                ))}
              </select>
            </div>

            {/* Load Button */}
            <Button
              onClick={handleLoadTimetable}
              variant="outline"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader className="h-4 w-4 mr-2 animate-spin" />
                  Loading...
                </>
              ) : (
                "Load Time Table"
              )}
            </Button>
          </div>
        </Card>

        {/* Timetable Grid */}
        <Card className="p-6 overflow-x-auto">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">
              Class {selectedClass} - Section {selectedSection}
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-full">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="border border-border px-4 py-2 text-left font-semibold text-sm">
                      Period
                    </th>
                    {DAYS.map((day) => (
                      <th
                        key={day}
                        className="border border-border px-4 py-2 text-left font-semibold text-sm"
                      >
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PERIODS.map((period, periodIndex) => (
                    <tr key={period} className="hover:bg-muted/30">
                      <td className="border border-border px-4 py-3 font-medium bg-muted/20">
                        {period}
                      </td>
                      {DAYS.map((day) => {
                        const slot = timetable[day]?.[periodIndex];
                        return (
                          <td
                            key={`${day}-${periodIndex}`}
                            className="border border-border px-2 py-2"
                          >
                            <div className="space-y-2">
                              <input
                                type="text"
                                placeholder="Subject"
                                value={slot?.subject || ""}
                                onChange={(e) =>
                                  handleCellChange(day, periodIndex, "subject", e.target.value)
                                }
                                className="w-full px-2 py-1 text-xs rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary/20"
                              />
                              <input
                                type="text"
                                placeholder="Teacher"
                                value={slot?.teacher || ""}
                                onChange={(e) =>
                                  handleCellChange(day, periodIndex, "teacher", e.target.value)
                                }
                                className="w-full px-2 py-1 text-xs rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary/20"
                              />
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleSaveTimetable}
                variant="gradient"
                size="lg"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Time Table"
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Info Card */}
        <Card className="p-6 bg-primary/5 border border-primary/20">
          <h3 className="font-semibold mb-2">📌 How to use</h3>
          <ul className="text-sm text-muted-foreground font-light space-y-1">
            <li>• Select the Class and Section you want to create a timetable for</li>
            <li>• Click "Load Time Table" to load an existing timetable or start fresh</li>
            <li>• Enter the subject name and teacher name in each cell</li>
            <li>• Click "Save Time Table" to save your changes</li>
            <li>• Students will see this timetable in their dashboard</li>
          </ul>
        </Card>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-around h-20">
          <NavItem icon={Home} label="Home" to="/teacher-dashboard" />
          <NavItem icon={BookOpen} label="Courses" to="/courses" active />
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
