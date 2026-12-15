"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { emptyOnboardingProfile, type OnboardingProfileData, type StoredOnboardingProfile } from "@/lib/onboarding/profile";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  GraduationCap,
  School,
  Sparkles,
  Users,
  Moon,
  Sun,
  Monitor,
  Palette,
  Target,
  Languages,
  Eye,
} from "lucide-react";

type LearnerRole = "school" | "university" | "professional" | "self_learner" | "teacher";
type ThemeMode = "dark" | "light" | "system";
type Accent = "cyan" | "violet" | "blue" | "green" | "pink" | "orange";
type BackgroundStyle = "gradient" | "solid" | "wallpaper";

const roles: { id: LearnerRole; title: string; description: string; icon: typeof GraduationCap }[] = [
  { id: "school", title: "School student", description: "I'm studying at school", icon: School },
  { id: "university", title: "University learner", description: "College, university or higher education", icon: GraduationCap },
  { id: "professional", title: "Professional", description: "I'm developing skills for work", icon: BriefcaseBusiness },
  { id: "self_learner", title: "Self-learner", description: "I learn independently, at my own pace", icon: BookOpen },
  { id: "teacher", title: "Teacher or educator", description: "I teach, mentor or support learners", icon: Users },
];

const countries = [
  "India", "United States", "United Kingdom", "Canada", "Australia",
  "Germany", "France", "Lithuania", "Other",
];

const educationSystems = [
  "National curriculum", "CBSE", "ICSE", "IB", "Cambridge International",
  "State board", "University / higher education", "Other / not sure",
];

const grades = [
  "Primary school", "Middle school", "Class 9", "Class 10", "Class 11",
  "Class 12", "Undergraduate", "Postgraduate", "Doctoral", "Other",
];

const subjects = [
  "Mathematics", "Science", "English", "History", "Geography",
  "Computer science", "Languages", "Business", "Arts", "Other",
];

interface OnboardingWizardProps {
  initialProfile: StoredOnboardingProfile | null;
  persistenceEnabled: boolean;
}

export function OnboardingWizard({ initialProfile, persistenceEnabled }: OnboardingWizardProps) {
  const router = useRouter();
  const initialData = initialProfile?.data ?? emptyOnboardingProfile;
  const [step, setStep] = useState(initialProfile?.currentStep ?? 0);
  const [selectedRoles, setSelectedRoles] = useState<LearnerRole[]>(initialData.roles);
  const [country, setCountry] = useState(initialData.country);
  const [system, setSystem] = useState(initialData.system);
  const [grade, setGrade] = useState(initialData.grade);
  const [organisation, setOrganisation] = useState(initialData.organisation);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(initialData.subjects);
  const [otherSubject, setOtherSubject] = useState(initialData.otherSubject);
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialData.themeMode);
  const [accent, setAccent] = useState<Accent>(initialData.accent);
  const [backgroundStyle, setBackgroundStyle] = useState<BackgroundStyle>(initialData.backgroundStyle);
  const [language, setLanguage] = useState(initialData.language);
  const [learningGoals, setLearningGoals] = useState<OnboardingProfileData["learningGoals"]>(initialData.learningGoals);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const hasLearnerRole = selectedRoles.some((role) => role === "school" || role === "university");
  const totalSteps = 7;
  const progress = useMemo(() => Math.round(((step + 1) / totalSteps) * 100), [step]);

  function toggleRole(role: LearnerRole) {
    setSelectedRoles((current) =>
      current.includes(role) ? current.filter((item) => item !== role) : [...current, role],
    );
  }

  function toggleSubject(subject: string) {
    setSelectedSubjects((current) =>
      current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject],
    );
  }

  function toggleGoal(goal: OnboardingProfileData["learningGoals"][number]) {
    setLearningGoals((current) => current.includes(goal) ? current.filter((item) => item !== goal) : [...current, goal]);
  }

  const profileData: OnboardingProfileData = {
    roles: selectedRoles,
    country,
    system,
    grade,
    organisation: organisation.trim(),
    subjects: selectedSubjects,
    otherSubject: otherSubject.trim(),
    themeMode,
    accent,
    backgroundStyle,
    language,
    learningGoals,
  };

  async function saveProgress(currentStep: number, completed: boolean): Promise<boolean> {
    if (!persistenceEnabled) return true;
    setSaving(true);
    setSaveError("");
    try {
      const result = await fetch("/api/onboarding/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ currentStep, completed, data: profileData }),
      });
      if (!result.ok) {
        setSaveError(result.status === 401
          ? "Your session has expired. Please sign in again."
          : "We couldn't save your progress. Check your connection and try again.");
        return false;
      }
      window.dispatchEvent(new CustomEvent("velolearn:appearance-updated", { detail: profileData }));
      return true;
    } catch {
      setSaveError("We couldn't save your progress. Check your connection and try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function finish() {
    if (!(await saveProgress(6, true))) return;
    router.push("/dashboard");
    router.refresh();
  }

  async function skipOnboarding() {
    if (!(await saveProgress(0, true))) return;
    router.push("/dashboard");
    router.refresh();
  }

  async function continueOnboarding() {
    if (step < totalSteps - 1) {
      const nextStep = step + 1;
      if (!(await saveProgress(nextStep, false))) return;
      setStep(nextStep);
      return;
    }
    await finish();
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-[#05070b] px-4 py-8 text-white sm:px-6 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute -left-48 -top-48 h-[34rem] w-[34rem] rounded-full bg-cyan-400/[0.09] blur-[110px]" />
        <div className="absolute -bottom-56 -right-40 h-[38rem] w-[38rem] rounded-full bg-violet-500/[0.10] blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.045),transparent_48%)]" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-5xl flex-col">
        <header className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/20 bg-gradient-to-br from-cyan-300/15 to-violet-400/15 text-cyan-200">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">VeloLearn<span className="text-cyan-300">AI</span></span>
          </Link>
          <span className="text-xs font-medium text-white/40">Your learning space, your way</span>
        </header>

        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between text-xs text-white/45">
              <span>Getting started</span>
              <span>Step {step + 1} of {totalSteps}</span>
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="Onboarding progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 transition-all duration-300" style={{ width: progress + "%" }} />
            </div>
          </div>

          {step === 0 && (
            <section className="animate-in fade-in duration-300">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-3 py-1.5 text-xs font-medium text-cyan-100">
                <Sparkles className="h-3.5 w-3.5" /> A better way to learn starts here
              </div>
              <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
                Welcome to <span className="bg-gradient-to-r from-cyan-200 via-cyan-300 to-violet-300 bg-clip-text text-transparent">VeloLearn.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/55 sm:text-lg">
                Learn anything. Understand everything. Let’s set up a learning space that feels right for you.
              </p>
              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                {[
                  { title: "Learn your way", body: "A workspace shaped around your goals." },
                  { title: "Bring ideas together", body: "Make more of the things you want to learn." },
                  { title: "Grow over time", body: "Build understanding one step at a time." },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-2 text-sm leading-6 text-white/45">{item.body}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {step === 1 && (
            <section>
              <p className="text-sm font-medium text-cyan-200">A little about you</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">What best describes you?</h1>
              <p className="mt-3 text-sm leading-6 text-white/50">Choose all that apply. You can change these later.</p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {roles.map((role) => {
                  const Icon = role.icon;
                  const selected = selectedRoles.includes(role.id);
                  return (
                    <button
                      key={role.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleRole(role.id)}
                      className={`group flex min-h-24 items-center gap-4 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                        selected
                          ? "border-cyan-300/55 bg-cyan-300/[0.10]"
                          : "border-white/10 bg-white/[0.035] hover:border-white/25 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        selected ? "bg-cyan-300/15 text-cyan-100" : "bg-white/[0.06] text-white/65"
                      }`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-white">{role.title}</span>
                        <span className="mt-1 block text-xs leading-5 text-white/45">{role.description}</span>
                      </span>
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected ? "border-cyan-200 bg-cyan-200 text-slate-950" : "border-white/20 text-transparent"
                      }`}>
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 text-xs text-white/35">No single label defines you. Select more than one, or skip this step.</p>
            </section>
          )}

          {step === 2 && (
            <section>
              <p className="text-sm font-medium text-cyan-200">Your learning background</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Let’s set up your education profile.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
                This helps us make relevant learning and exam resources easier to find. Everything here is optional.
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                {(hasLearnerRole || selectedRoles.length === 0) && (
                  <>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-white/80">Country or region</span>
                      <select value={country} onChange={(event) => setCountry(event.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-[#11151d] px-3 text-sm text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15">
                        <option value="">Choose if you&apos;d like</option>
                        {countries.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-white/80">Education system or curriculum</span>
                      <select value={system} onChange={(event) => setSystem(event.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-[#11151d] px-3 text-sm text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15">
                        <option value="">Choose if you&apos;d like</option>
                        {educationSystems.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-2 block text-sm font-medium text-white/80">Grade, year or qualification</span>
                      <select value={grade} onChange={(event) => setGrade(event.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-[#11151d] px-3 text-sm text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15">
                        <option value="">Choose if you&apos;d like</option>
                        {grades.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </label>
                  </>
                )}
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium text-white/80">School, college or organisation <span className="font-normal text-white/35">(optional)</span></span>
                  <input value={organisation} onChange={(event) => setOrganisation(event.target.value)} maxLength={120} placeholder="You can leave this blank" className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-3 text-sm text-white outline-none placeholder:text-white/25 transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15" />
                </label>
                <fieldset className="sm:col-span-2">
                  <legend className="mb-3 text-sm font-medium text-white/80">Subjects or areas you&apos;re interested in <span className="font-normal text-white/35">(optional)</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {subjects.map((subject) => {
                      const selected = selectedSubjects.includes(subject);
                      return (
                        <button key={subject} type="button" aria-pressed={selected} onClick={() => toggleSubject(subject)} className={`rounded-full border px-3.5 py-2 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                          selected ? "border-cyan-300/50 bg-cyan-300/10 text-cyan-100" : "border-white/10 bg-white/[0.03] text-white/55 hover:border-white/25"
                        }`}>
                          {selected && <Check className="mr-1 inline h-3 w-3" />}{subject}
                        </button>
                      );
                    })}
                  </div>
                  {selectedSubjects.includes("Other") && (
                    <input value={otherSubject} onChange={(event) => setOtherSubject(event.target.value)} maxLength={80} placeholder="Tell us what you'd like to explore" className="mt-3 h-11 w-full rounded-xl border border-white/10 bg-white/[0.035] px-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-cyan-300/60" />
                  )}
                </fieldset>
              </div>
              <p className="mt-5 text-xs leading-5 text-white/35">{persistenceEnabled ? "Your progress is saved when you continue. You can resume setup later." : "This is a preview; account saving is unavailable until authentication is configured."} You don&apos;t need to share your school or organisation to use VeloLearn.</p>
            </section>
          )}


          {step === 3 && (
            <section>
              <p className="text-sm font-medium text-cyan-200">Make it yours</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Choose your appearance.</h1>
              <p className="mt-3 text-sm leading-6 text-white/50">Pick a look you enjoy. You can change it anytime, and every option is available to everyone.</p>
              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <fieldset>
                  <legend className="mb-3 text-sm font-medium text-white/80">Display mode</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {([{id:"dark",label:"Dark",Icon:Moon},{id:"light",label:"Light",Icon:Sun},{id:"system",label:"System",Icon:Monitor}] as const).map(({id,label,Icon}) => (
                      <button key={id} type="button" aria-pressed={themeMode===id} onClick={()=>setThemeMode(id)} className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${themeMode===id?"border-cyan-300/60 bg-cyan-300/10 text-cyan-100":"border-white/10 bg-white/[0.03] text-white/55"}`}>
                        <Icon className="h-5 w-5"/>{label}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="mb-3 text-sm font-medium text-white/80">Background</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {([{id:"gradient",label:"Gradient"},{id:"solid",label:"Solid"},{id:"wallpaper",label:"Wallpaper"}] as const).map(({id,label})=>(
                      <button key={id} type="button" aria-pressed={backgroundStyle===id} onClick={()=>setBackgroundStyle(id)} className={`rounded-xl border p-3 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${backgroundStyle===id?"border-cyan-300/60 bg-cyan-300/10 text-cyan-100":"border-white/10 bg-white/[0.03] text-white/55"}`}>{label}</button>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="sm:col-span-2">
                  <legend className="mb-3 flex items-center gap-2 text-sm font-medium text-white/80"><Palette className="h-4 w-4"/> Accent colour</legend>
                  <div className="flex flex-wrap gap-3">
                    {([{id:"cyan",label:"Cyan",color:"#67e8f9"},{id:"violet",label:"Violet",color:"#a78bfa"},{id:"blue",label:"Blue",color:"#60a5fa"},{id:"green",label:"Green",color:"#4ade80"},{id:"pink",label:"Pink",color:"#f472b6"},{id:"orange",label:"Orange",color:"#fb923c"}] as const).map(({id,label,color})=>(
                      <button key={id} type="button" aria-pressed={accent===id} onClick={()=>setAccent(id)} className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${accent===id?"border-white/50 bg-white/10 text-white":"border-white/10 text-white/55"}`}>
                        <span className="h-3.5 w-3.5 rounded-full" style={{backgroundColor:color}}/>{label}{accent===id&&<Check className="h-3 w-3"/>}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className={`sm:col-span-2 overflow-hidden rounded-2xl border p-4 ${themeMode==="light"?"border-slate-200 bg-slate-100 text-slate-900":"border-white/10 text-white"} ${backgroundStyle==="solid"?"bg-[#11151d]":backgroundStyle==="wallpaper"?"bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950":"bg-gradient-to-br from-[#101827] via-[#11151d] to-[#20203b]"}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4" style={{color:accent==="violet"?"#a78bfa":accent==="blue"?"#60a5fa":accent==="green"?"#4ade80":accent==="pink"?"#f472b6":accent==="orange"?"#fb923c":"#67e8f9"}}/> VeloLearn preview</div>
                    <span className="text-[10px] opacity-50">LIVE PREVIEW</span>
                  </div>
                  <div className="mt-4 grid grid-cols-[72px_1fr] gap-3">
                    <div className="rounded-lg bg-black/10 p-2 text-[9px] opacity-60"><div className="mb-3 h-2 w-10 rounded bg-current opacity-40"/><div className="space-y-2"><div className="h-1.5 rounded bg-current opacity-30"/><div className="h-1.5 rounded bg-current opacity-20"/><div className="h-1.5 rounded bg-current opacity-20"/></div></div>
                    <div className="space-y-2"><div className="rounded-lg bg-black/10 p-3"><p className="text-xs font-semibold">Your learning space</p><p className="mt-1 text-[10px] opacity-60">A little progress, every day.</p><div className="mt-3 h-1.5 rounded-full bg-black/10"><div className="h-1.5 w-2/3 rounded-full" style={{backgroundColor:accent==="violet"?"#a78bfa":accent==="blue"?"#60a5fa":accent==="green"?"#4ade80":accent==="pink"?"#f472b6":accent==="orange"?"#fb923c":"#67e8f9"}}/></div></div><div className="grid grid-cols-2 gap-2"><div className="h-9 rounded-lg bg-black/10"/><div className="h-9 rounded-lg bg-black/10"/></div></div>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-xs text-white/35">{persistenceEnabled ? "Your appearance choice is saved when you continue." : "This is an interactive preview; account saving is unavailable here."}</p>
            </section>
          )}

          {step === 4 && (
            <section>
              <p className="text-sm font-medium text-cyan-200">Your learning preferences</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">What do you like learning?</h1>
              <p className="mt-3 text-sm text-white/50">Choose topics that interest you. You can add or change these later.</p>
              <div className="mt-7">
                <label htmlFor="preferred-language" className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80"><Languages className="h-4 w-4"/> Preferred language</label>
                <select id="preferred-language" value={language} onChange={(event)=>setLanguage(event.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-[#11151d] px-3 text-sm text-white outline-none focus:border-cyan-300/60 sm:max-w-sm">
                  {["English","Hindi","Lithuanian","Spanish","French","German","Arabic","Portuguese","Other"].map((item)=><option key={item}>{item}</option>)}
                </select>
              </div>
              <fieldset className="mt-7">
                <legend className="mb-3 text-sm font-medium text-white/80">Topics and interests</legend>
                <div className="flex flex-wrap gap-2">{subjects.map((subject)=>(
                  <button key={subject} type="button" aria-pressed={selectedSubjects.includes(subject)} onClick={()=>toggleSubject(subject)} className={`rounded-full border px-3.5 py-2 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${selectedSubjects.includes(subject)?"border-cyan-300/50 bg-cyan-300/10 text-cyan-100":"border-white/10 bg-white/[0.03] text-white/55"}`}>{selectedSubjects.includes(subject)&&<Check className="mr-1 inline h-3 w-3"/>}{subject}</button>
                ))}</div>
              </fieldset>
              <p className="mt-5 text-xs text-white/35">You can skip this and explore anything in VeloLearn.</p>
            </section>
          )}

          {step === 5 && (
            <section>
              <p className="text-sm font-medium text-cyan-200">Your direction</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">What would you like to achieve?</h1>
              <p className="mt-3 text-sm text-white/50">Select as many goals as you like. This helps us organise your starting workspace.</p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {(["Prepare for an exam","Understand a subject deeply","Learn a professional skill","Research a topic","Teach or mentor others","Explore personal interests"] as const).map((goal)=>(
                  <button key={goal} type="button" aria-pressed={learningGoals.includes(goal)} onClick={()=>toggleGoal(goal)} className={`flex min-h-16 items-center gap-3 rounded-xl border p-4 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${learningGoals.includes(goal)?"border-cyan-300/50 bg-cyan-300/10 text-cyan-100":"border-white/10 bg-white/[0.03] text-white/65"}`}>
                    <Target className="h-4 w-4 shrink-0"/><span className="flex-1">{goal}</span>{learningGoals.includes(goal)&&<Check className="h-4 w-4"/>}
                  </button>
                ))}
              </div>
            </section>
          )}

          {step === 6 && (
            <section>
              <p className="text-sm font-medium text-cyan-200">Your workspace is taking shape</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A first look at your VeloLearn.</h1>
              <p className="mt-3 text-sm text-white/50">Here is a preview based on what you selected. You can change these details later.</p>
              <div className="mt-7 rounded-2xl border border-white/10 bg-gradient-to-br from-[#111827] to-[#17172a] p-5">
                <div className="flex items-center justify-between"><div className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-cyan-300"/> VeloLearn</div><Eye className="h-4 w-4 text-white/40"/></div>
                <h2 className="mt-6 text-xl font-semibold">Welcome to your learning space.</h2>
                <p className="mt-2 text-sm text-white/50">{selectedRoles.length?selectedRoles.map((role)=>roles.find((item)=>item.id===role)?.title).join(" · "):"Your personal learning workspace"}</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3"><p className="text-xs text-white/40">Your interests</p><p className="mt-2 text-sm">{selectedSubjects.length?selectedSubjects.join(", "):"Discover something new"}</p></div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3"><p className="text-xs text-white/40">Your goals</p><p className="mt-2 text-sm">{learningGoals.length?learningGoals.join(", "):"Choose your own direction"}</p></div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3"><p className="text-xs text-white/40">Appearance</p><p className="mt-2 text-sm capitalize">{themeMode} · {accent} · {backgroundStyle}</p></div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3"><p className="text-xs text-white/40">Language</p><p className="mt-2 text-sm">{language}</p></div>
                </div>
              </div>
              <p className="mt-4 text-xs text-white/35">{persistenceEnabled ? "Your profile is saved when you continue. You can update these choices later." : "This is a preview. Your choices are not saved to an account in this environment."}</p>
            </section>
          )}

          {saveError && <p role="alert" className="mt-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] px-3 py-2 text-sm text-rose-200">{saveError}</p>}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
            <button
              type="button"
              disabled={saving}
              onClick={() => step === 0 ? skipOnboarding() : setStep((current) => current - 1)}
              className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm text-white/55 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-wait disabled:opacity-50"
            >
              {step === 0 ? "Skip for now" : <><ArrowLeft className="h-4 w-4" /> Back</>}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={continueOnboarding}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/25 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070b] disabled:cursor-wait disabled:opacity-60"
            >
              {saving ? "Saving…" : step === totalSteps - 1 ? "Continue to VeloLearn" : "Save and continue"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <footer className="text-center text-xs text-white/25">
          You&apos;re in control. You can update your preferences anytime.
        </footer>
      </div>
    </main>
  );
}
