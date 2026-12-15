"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
} from "lucide-react";

type LearnerRole = "school" | "university" | "professional" | "self_learner" | "teacher";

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

export function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selectedRoles, setSelectedRoles] = useState<LearnerRole[]>([]);
  const [country, setCountry] = useState("");
  const [system, setSystem] = useState("");
  const [grade, setGrade] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [otherSubject, setOtherSubject] = useState("");

  const hasLearnerRole = selectedRoles.some((role) => role === "school" || role === "university");
  const progress = useMemo(() => Math.round(((step + 1) / 3) * 100), [step]);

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

  function finish() {
    // This first UI milestone intentionally does not write profile data to a
    // database. Persistence will be added with the reviewed profile schema.
    router.push("/dashboard");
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
          <a href="/" className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/20 bg-gradient-to-br from-cyan-300/15 to-violet-400/15 text-cyan-200">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">VeloLearn<span className="text-cyan-300">AI</span></span>
          </a>
          <span className="text-xs font-medium text-white/40">Your learning space, your way</span>
        </header>

        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between text-xs text-white/45">
              <span>Getting started</span>
              <span>Step {step + 1} of 3</span>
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
                        <option value="">Choose if you'd like</option>
                        {countries.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-white/80">Education system or curriculum</span>
                      <select value={system} onChange={(event) => setSystem(event.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-[#11151d] px-3 text-sm text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15">
                        <option value="">Choose if you'd like</option>
                        {educationSystems.map((item) => <option key={item} value={item}>{item}</option>)}
                      </select>
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="mb-2 block text-sm font-medium text-white/80">Grade, year or qualification</span>
                      <select value={grade} onChange={(event) => setGrade(event.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-[#11151d] px-3 text-sm text-white outline-none transition focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15">
                        <option value="">Choose if you'd like</option>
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
                  <legend className="mb-3 text-sm font-medium text-white/80">Subjects or areas you're interested in <span className="font-normal text-white/35">(optional)</span></legend>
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
              <p className="mt-5 text-xs leading-5 text-white/35">This first version is a setup preview; these choices are not saved to your account yet. You don't need to share your school or organisation to use VeloLearn.</p>
            </section>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
            <button
              type="button"
              onClick={() => step === 0 ? router.push("/dashboard") : setStep((current) => current - 1)}
              className="inline-flex h-11 items-center gap-2 rounded-xl px-3 text-sm text-white/55 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              {step === 0 ? "Skip for now" : <><ArrowLeft className="h-4 w-4" /> Back</>}
            </button>
            <button
              type="button"
              onClick={() => step < 2 ? setStep((current) => current + 1) : finish()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/25 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070b]"
            >
              {step === 2 ? "Continue to VeloLearn" : "Continue"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <footer className="text-center text-xs text-white/25">
          You’re in control. You can update your preferences anytime.
        </footer>
      </div>
    </main>
  );
}
