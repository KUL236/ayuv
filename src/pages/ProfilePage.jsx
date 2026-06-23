import { useState } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import SectionHeader from "../components/SectionHeader";
import EditableField from "../components/EditableField";
import { updateProfile } from "../lib/api/profileApi";

const GOAL_LABELS = { lose: "Lose Weight", gain: "Gain Weight", maintain: "Maintain Weight" };
const ACTIVITY_OPTIONS = [
  { value: "sedentary", label: "Sedentary" },
  { value: "light", label: "Lightly Active" },
  { value: "moderate", label: "Moderately Active" },
  { value: "active", label: "Active" },
  { value: "very_active", label: "Very Active" },
];
const GOAL_OPTIONS = [
  { value: "lose", label: "Lose Weight" },
  { value: "gain", label: "Gain Weight" },
  { value: "maintain", label: "Maintain Weight" },
];

export default function ProfilePage() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const save = async (updates) => {
    await updateProfile(user.id, updates);
    await refreshProfile();
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  const bmi =
    profile?.current_weight_kg && profile?.height_cm
      ? (profile.current_weight_kg / Math.pow(profile.height_cm / 100, 2)).toFixed(1)
      : null;

  const initials = profile?.avatar_initials || (profile?.full_name || user?.email || "?").slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>

      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-400 to-violet-500 flex items-center justify-center text-white text-2xl font-bold shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-slate-900">{profile?.full_name || "Your Name"}</h2>
            <p className="text-sm text-slate-400 truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="text-xs bg-sky-50 text-sky-600 border border-sky-100 px-2.5 py-1 rounded-full font-medium">
                {GOAL_LABELS[profile?.goal_type] || "No goal set"}
              </span>
              {profile?.created_at && (
                <span className="text-xs text-slate-400">
                  Member since {new Date(profile.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="sm:ml-auto flex items-center justify-center gap-2 text-sm border border-slate-200 text-slate-600 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors shrink-0 disabled:opacity-60"
          >
            {signingOut ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />}
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl">
          <div className="text-center">
            <p className="text-lg font-bold text-slate-900">{profile?.age ?? "—"}</p>
            <p className="text-xs text-slate-400">Age</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-slate-900">{profile?.height_cm ? `${profile.height_cm} cm` : "—"}</p>
            <p className="text-xs text-slate-400">Height</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-slate-900">{profile?.current_weight_kg ? `${profile.current_weight_kg} kg` : "—"}</p>
            <p className="text-xs text-slate-400">Weight</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-slate-900">{bmi ?? "—"}</p>
            <p className="text-xs text-slate-400">BMI</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Personal Details" subtitle="Tap any value to edit" />
          <EditableField label="Full name" value={profile?.full_name} type="text" onSave={(v) => save({ fullName: v })} />
          <EditableField label="Age" value={profile?.age} onSave={(v) => save({ age: v })} />
          <EditableField label="Height (cm)" value={profile?.height_cm} unit="cm" onSave={(v) => save({ heightCm: v })} />
          <EditableField label="Current weight" value={profile?.current_weight_kg} unit="kg" onSave={(v) => save({ currentWeightKg: v })} />
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <SectionHeader title="Goals & Activity" subtitle="Tap any value to edit" />
          <EditableField label="Goal" value={profile?.goal_type} onSave={(v) => save({ goalType: v })} options={GOAL_OPTIONS} />
          <EditableField label="Goal weight" value={profile?.goal_weight_kg} unit="kg" onSave={(v) => save({ goalWeightKg: v })} />
          <EditableField label="Activity level" value={profile?.activity_level} onSave={(v) => save({ activityLevel: v })} options={ACTIVITY_OPTIONS} />
        </div>
      </div>

      <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4">
        <p className="text-xs text-sky-700 leading-relaxed">
          All your data — weight logs, workouts, meals, and heart rate readings — is stored securely in your own
          private Supabase database, protected by row-level security so only you can read or write it.
        </p>
      </div>
    </div>
  );
}
