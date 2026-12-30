import { track, usePlan } from '../lib/progress'
import { owner } from '../lib/owner'
import { useState, useRef, useEffect, useCallback, type FormEvent } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  Plus,
  Trash2,
  Check,
  X,
  Target,
  BookOpen,
  Trophy,
  DollarSign,
  Microscope,
  ClipboardCheck,
} from 'lucide-react'
import { supabase, type Roadmap, type RoadmapTask } from '../lib/supabase'
import AiInsight from '../components/AiInsight'

type OutletContext = {
  addNotification: (title: string, message: string, type?: string, link?: string) => void
  userId: string
}

const categoryIcons: Record<string, React.ElementType> = {
  Academic: BookOpen,
  'Test Prep': ClipboardCheck,
  Extracurricular: Trophy,
  Application: Target,
  Financial: DollarSign,
  Research: Microscope,
}

const priorityColors: Record<string, string> = {
  Low: 'bg-neutral-100 text-neutral-600',
  Medium: 'bg-accent-100 text-accent-700',
  High: 'bg-error-100 text-error-700',
}

const aiTemplates = [
  {
    name: 'STEM-Focused Junior Year',
    description: 'A roadmap for STEM-interested juniors targeting top-20 universities.',
    grade: '11th Grade',
    focus: ['STEM', 'Research', 'Test Prep'],
    tasks: [
      { title: 'Take SAT/ACT diagnostic test', category: 'Test Prep', priority: 'High', xp: 20 },
      { title: 'Register for SAT/ACT spring test date', category: 'Test Prep', priority: 'High', xp: 15 },
      {
        title: 'Join a STEM club (Science Olympiad, Math Team, Robotics)',
        category: 'Extracurricular',
        priority: 'High',
        xp: 25,
      },
      {
        title: 'Apply to a summer research program (RSI, SSP, Simons)',
        category: 'Research',
        priority: 'High',
        xp: 30,
      },
      {
        title: 'Start an independent STEM project or research paper',
        category: 'Research',
        priority: 'Medium',
        xp: 25,
      },
      {
        title: 'Maintain A grades in AP Math and Science courses',
        category: 'Academic',
        priority: 'High',
        xp: 20,
      },
      {
        title: 'Begin building a college list (10-15 schools)',
        category: 'Application',
        priority: 'Medium',
        xp: 15,
      },
      { title: 'Attend a college fair or virtual info session', category: 'Application', priority: 'Low', xp: 10 },
    ],
  },
  {
    name: 'Balanced Sophomore Year',
    description: 'Well-rounded sophomore roadmap covering academics, activities, and early planning.',
    grade: '10th Grade',
    focus: ['Academic', 'Extracurricular', 'Test Prep'],
    tasks: [
      {
        title: 'Plan course schedule for junior year (include AP/IB classes)',
        category: 'Academic',
        priority: 'High',
        xp: 20,
      },
      {
        title: 'Join 2-3 meaningful extracurricular activities',
        category: 'Extracurricular',
        priority: 'High',
        xp: 25,
      },
      { title: 'Take PSAT/NMSQT for practice', category: 'Test Prep', priority: 'Medium', xp: 15 },
      {
        title: 'Start vocabulary building for SAT (10 words/week)',
        category: 'Test Prep',
        priority: 'Low',
        xp: 10,
      },
      {
        title: 'Begin community service with a sustained organization',
        category: 'Extracurricular',
        priority: 'Medium',
        xp: 15,
      },
      { title: 'Research potential career interests and majors', category: 'Academic', priority: 'Low', xp: 10 },
      {
        title: 'Build relationships with teachers for future recommendations',
        category: 'Academic',
        priority: 'Medium',
        xp: 15,
      },
      {
        title: 'Create a preliminary college savings/financial aid plan',
        category: 'Financial',
        priority: 'Low',
        xp: 10,
      },
    ],
  },
  {
    name: 'Senior Application Season',
    description: 'Crucial fall semester roadmap for seniors in the thick of application season.',
    grade: '12th Grade',
    focus: ['Application', 'Test Prep', 'Financial'],
    tasks: [
      {
        title: 'Finalize college list (6-12 schools: reach, match, safety)',
        category: 'Application',
        priority: 'High',
        xp: 25,
      },
      {
        title: 'Complete Common App profile and activities section',
        category: 'Application',
        priority: 'High',
        xp: 30,
      },
      {
        title: 'Write personal statement (draft, revise, get feedback)',
        category: 'Application',
        priority: 'High',
        xp: 30,
      },
      {
        title: 'Check and meet each college’s early application deadline',
        category: 'Application',
        priority: 'High',
        xp: 35,
      },
      {
        title: 'Request letters of recommendation (give 4+ weeks notice)',
        category: 'Application',
        priority: 'High',
        xp: 20,
      },
      { title: 'Take final SAT/ACT if needed', category: 'Test Prep', priority: 'Medium', xp: 20 },
      { title: 'Complete FAFSA and CSS Profile', category: 'Financial', priority: 'High', xp: 25 },
      { title: 'Apply to 5+ scholarships (ongoing)', category: 'Financial', priority: 'High', xp: 20 },
      { title: 'Write supplemental essays for each school', category: 'Application', priority: 'High', xp: 25 },
      {
        title: 'Submit each regular decision application by its own deadline',
        category: 'Application',
        priority: 'High',
        xp: 35,
      },
    ],
  },
  {
    name: 'Pre-Med Track Preparation',
    description: 'For students interested in medicine — research, volunteering, and science focus.',
    grade: '11th Grade',
    focus: ['STEM', 'Research', 'Extracurricular'],
    tasks: [
      {
        title: 'Volunteer at a local hospital or clinic (sustained commitment)',
        category: 'Extracurricular',
        priority: 'High',
        xp: 25,
      },
      {
        title: 'Shadow a physician (ask family/friends for connections)',
        category: 'Research',
        priority: 'Medium',
        xp: 20,
      },
      { title: 'Take AP Biology and AP Chemistry', category: 'Academic', priority: 'High', xp: 20 },
      { title: 'Apply to biomedical research summer programs', category: 'Research', priority: 'High', xp: 30 },
      {
        title: 'Join HOSA or start a pre-med club at school',
        category: 'Extracurricular',
        priority: 'Medium',
        xp: 20,
      },
      { title: 'Research BS/MD combined programs', category: 'Application', priority: 'Low', xp: 15 },
      {
        title: 'Prepare for SAT/ACT with focus on science reasoning',
        category: 'Test Prep',
        priority: 'High',
        xp: 20,
      },
      {
        title: 'Read medical ethics books and stay informed on healthcare',
        category: 'Academic',
        priority: 'Low',
        xp: 10,
      },
    ],
  },
  {
    name: 'Humanities & Liberal Arts Focus',
    description: 'For students passionate about literature, history, writing, and social sciences.',
    grade: '11th Grade',
    focus: ['Academic', 'Extracurricular', 'Application'],
    tasks: [
      {
        title: 'Join debate team, school newspaper, or literary magazine',
        category: 'Extracurricular',
        priority: 'High',
        xp: 25,
      },
      {
        title: 'Submit writing to Scholastic Art & Writing Awards',
        category: 'Extracurricular',
        priority: 'High',
        xp: 25,
      },
      { title: 'Take AP English, AP History, and AP Government', category: 'Academic', priority: 'High', xp: 20 },
      {
        title: 'Apply to TASS or other humanities summer programs',
        category: 'Research',
        priority: 'High',
        xp: 30,
      },
      {
        title: 'Start a blog or podcast on a humanities topic you love',
        category: 'Extracurricular',
        priority: 'Medium',
        xp: 20,
      },
      {
        title: 'Read broadly — classic and contemporary literature',
        category: 'Academic',
        priority: 'Medium',
        xp: 15,
      },
      {
        title: 'Visit college campuses with strong humanities programs',
        category: 'Application',
        priority: 'Low',
        xp: 10,
      },
      {
        title: 'Prepare for SAT with focus on reading and writing',
        category: 'Test Prep',
        priority: 'High',
        xp: 20,
      },
    ],
  },
]

type Plan = Roadmap & { roadmap_tasks: RoadmapTask[] }
export default function Roadmaps() {
  const { userId, addNotification } = useOutletContext<OutletContext>()
  const [plans, setPlans] = useState<Plan[]>([])
  const [selected, setSelected] = useState('')
  const [mode, setMode] = useState<'custom' | 'templates' | 'delete' | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [changing, setChanging] = useState<string[]>([])
  const [add, setAdd] = useState(false)
  const version = useRef(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const { progress } = usePlan(userId)
  const active = plans.find((p) => p.id === selected) ?? plans[0]
  const tasks = active?.roadmap_tasks ?? []
  const completed = tasks.filter((t) => t.completed).length
  const total = tasks.length
  const percent = total ? Math.round((completed * 100) / total) : 0
  const points = tasks.reduce((sum, t) => sum + (t.completed ? t.xp_reward : 0), 0)
  const next = tasks.find((t) => !t.completed)

  const load = useCallback(async () => {
    const seq = ++version.current
    const { data, error } = await supabase
      .from('roadmaps')
      .select('*,roadmap_tasks(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .abortSignal(AbortSignal.timeout(14000))
    if (seq !== version.current) return
    setLoadError(Boolean(error))
    if (data)
      setPlans(
        (data as Plan[]).map((p) => ({
          ...p,
          roadmap_tasks: [...(p.roadmap_tasks || [])].sort((a, b) => a.sort_order - b.sort_order),
        })),
      )
    setLoading(false)
  }, [userId])
  useEffect(() => {
    void load()
    return () => {
      version.current++
    }
  }, [load])
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden && !busy && !changing.length && !mode && !add) void load()
    }
    window.addEventListener('online', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [load, mode, busy, changing.length, add])
  useEffect(() => {
    if (!mode) return
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [mode])
  function open(next: typeof mode) {
    if (busy) return
    setMessage('')
    setMode(next)
  }
  function choose(id: string) {
    setSelected(id)
    setAdd(false)
    setMessage('')
  }
  function updateTasks(id: string, change: (tasks: RoadmapTask[]) => RoadmapTask[]) {
    setPlans((all) => all.map((p) => (p.id === id ? { ...p, roadmap_tasks: change(p.roadmap_tasks) } : p)))
  }
  async function create(template?: (typeof aiTemplates)[number], form?: FormData) {
    if (busy) return
    const title = template?.name || String(form?.get('title') || '').trim()
    if (!title) return setMessage('Enter a title for your roadmap.')
    setBusy(true)
    setMessage('')
    version.current++
    try {
      const { data, error } = await supabase
        .from('roadmaps')
        .insert({
          ...owner(userId),
          title,
          description: template?.description || String(form?.get('description') || '').trim() || null,
          target_grade: template?.grade || form?.get('grade') || null,
          focus_areas: template?.focus || [],
          ai_generated: false,
        })
        .select()
        .single()
      if (error || !data) {
        setMessage('We couldn’t save the roadmap. Check your connection and try again.')
        return
      }
      const plan: Plan = { ...data, roadmap_tasks: [] }
      if (template) {
        const batch = template.tasks.map((t, i) => ({
          user_id: userId,
          roadmap_id: plan.id,
          title: t.title,
          category: t.category,
          priority: t.priority,
          xp_reward: t.xp,
          sort_order: i,
        }))
        const result = await supabase.from('roadmap_tasks').insert(batch).select()
        if (result.error || !result.data) {
          // A lost response can still mean a committed insert. Never delete student data on retry.
          await load()
          choose(plan.id)
          setMode(null)
          setMessage('Roadmap created. Check the tasks below before adding more.')
          void track(userId, { kind: 'roadmap' })
          return
        }
        plan.roadmap_tasks = result.data.sort((a, b) => a.sort_order - b.sort_order)
      }
      setPlans((prev) => [plan, ...prev])
      choose(plan.id)
      setAdd(!template)
      setMode(null)
      void track(userId, { kind: 'roadmap' })
      void addNotification('Roadmap created', title, 'success', '/roadmaps')
    } finally {
      setBusy(false)
    }
  }
  async function addTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!active || busy) return
    const fields = new FormData(e.currentTarget)
    const title = String(fields.get('title') || '').trim()
    if (!title) return setMessage('Enter a task name.')
    setBusy(true)
    version.current++
    setMessage('')
    try {
      const { data, error } = await supabase
        .from('roadmap_tasks')
        .insert({
          user_id: userId,
          roadmap_id: active.id,
          title,
          category: fields.get('category'),
          priority: fields.get('priority'),
          deadline: fields.get('deadline') || null,
          xp_reward: 10,
          sort_order: tasks.length,
        })
        .select()
        .single()
      if (error || !data) return setMessage('Task wasn’t saved. Your text is still here. Please retry.')
      updateTasks(active.id, (list) => [...list, data])
      setAdd(false)
    } finally {
      setBusy(false)
    }
  }
  async function toggle(t: RoadmapTask) {
    if (changing.includes(t.id)) return
    version.current++
    setMessage('')
    setChanging((ids) => [...ids, t.id])
    const patch = { completed: !t.completed, completed_at: t.completed ? null : new Date().toISOString() }
    const replace = (next: RoadmapTask) =>
      updateTasks(t.roadmap_id, (list) => list.map((item) => (item.id === t.id ? next : item)))
    replace({ ...t, ...patch })
    try {
      const { data, error } = await supabase
        .from('roadmap_tasks')
        .update(patch)
        .eq('id', t.id)
        .eq('roadmap_id', t.roadmap_id)
        .eq('user_id', userId)
        .eq('completed', t.completed)
        .select('id')
        .maybeSingle()
      if (error || !data) {
        replace(t)
        setMessage(
          error
            ? 'Couldn’t save this checkmark. Please try again.'
            : 'This task was changed on another device. Reloading the latest version.',
        )
        if (!error) void load()
        return
      }
      void track(userId, { kind: 'reconcile' })
      if (!t.completed && tasks.every((item) => item.id === t.id || item.completed))
        void addNotification('Roadmap completed', active.title, 'success', '/roadmaps')
    } finally {
      setChanging((ids) => ids.filter((id) => id !== t.id))
    }
  }
  async function remove() {
    if (!active || busy) return
    setBusy(true)
    setMessage('')
    version.current++
    try {
      const { error } = await supabase
        .from('roadmaps')
        .delete()
        .eq('id', active.id)
        .eq('user_id', userId)
        .select('id')
        .single()
      if (error) return setMessage('Couldn’t delete this roadmap. Please retry.')
      setPlans((prev) => prev.filter((p) => p.id !== active.id))
      choose('')
      setMode(null)
      void track(userId, { kind: 'reconcile' })
    } finally {
      setBusy(false)
    }
  }
  const alert = message && (
    <p role="alert" className="bg-amber-50 border border-amber-200 text-amber-900 text-sm p-3 rounded-xl my-3">
      {message}
    </p>
  )
  return (
    <div className="planner max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="kicker">Application planning</p>
          <h1>Roadmaps</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary text-sm" onClick={() => open('templates')} disabled={loading || busy}>
            Starter templates
          </button>
          <button
            className="btn-primary text-sm inline-flex items-center gap-1"
            onClick={() => open('custom')}
            disabled={loading || busy}
          >
            <Plus size={17} />
            New roadmap
          </button>
        </div>
      </div>
      {mode && (
        <dialog
          className="w-[calc(100%-2rem)] max-w-xl m-auto max-h-[88dvh] overflow-auto p-5 sm:p-7 rounded-2xl backdrop:bg-slate-950/50"
          ref={dialog}
          aria-labelledby="roadmap-dialog"
          onCancel={(e) => {
            e.preventDefault()
            open(null)
          }}
        >
          <div className="flex justify-between items-center gap-3 mb-5">
            <h2 id="roadmap-dialog" className="font-serif text-3xl">
              {mode === 'delete' ? 'Delete roadmap?' : mode === 'custom' ? 'New roadmap' : 'Starter templates'}
            </h2>
            <button
              className="p-2 rounded-full hover:bg-slate-100"
              aria-label="Close"
              disabled={busy}
              onClick={() => open(null)}
            >
              <X size={20} />
            </button>
          </div>
          {alert}
          {mode === 'custom' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void create(undefined, new FormData(e.currentTarget))
              }}
            >
              <fieldset disabled={busy} className="space-y-4 text-sm">
                <label className="block">
                  Roadmap title
                  <input
                    name="title"
                    required
                    maxLength={110}
                    className="input-field mt-1"
                    placeholder="My university applications"
                  />
                </label>
                <label className="block">
                  Goal (optional)
                  <textarea maxLength={600} name="description" rows={2} className="input-field mt-1" />
                </label>
                <label className="block">
                  School year
                  <select name="grade" className="input-field mt-1">
                    <option value="">Any year</option>
                    {['9th', '10th', '11th', '12th'].map((g) => (
                      <option key={g}>{g} Grade</option>
                    ))}
                  </select>
                </label>
                <button className="btn-primary w-full">{busy ? 'Saving…' : 'Create roadmap'}</button>
              </fieldset>
            </form>
          ) : mode === 'templates' ? (
            <div className="space-y-3">
              {aiTemplates.map((t) => (
                <button
                  key={t.name}
                  className="w-full p-4 rounded-xl border text-left hover:border-blue-500 hover:bg-blue-50 disabled:opacity-60"
                  disabled={busy}
                  onClick={() => void create(t)}
                >
                  <span className="text-xs text-blue-700 font-semibold">
                    {t.grade} · {t.tasks.length} tasks · {t.tasks.reduce((a, b) => a + b.xp, 0)} XP
                  </span>
                  <span className="block font-semibold mt-1">{t.name}</span>
                  <span className="text-slate-600 text-sm block mt-1">{t.description}</span>
                </button>
              ))}
            </div>
          ) : (
            <>
              <p className="break-words">
                Delete “{active?.title}” and all its tasks? Completed tasks and their XP will be removed from your
                totals. Earned badges stay on your profile.
              </p>
              <div className="flex justify-end gap-3 mt-5">
                <button disabled={busy} className="btn-secondary" onClick={() => open(null)}>
                  Cancel
                </button>
                <button className="btn-primary !bg-red-700" disabled={busy} onClick={remove}>
                  Delete roadmap
                </button>
              </div>
            </>
          )}
        </dialog>
      )}
      {!mode && alert}
      {loadError && (
        <p role="alert" className="p-4 rounded-xl bg-amber-50 mb-4">
          We couldn’t refresh your roadmaps.{' '}
          <button className="underline" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {loading ? (
        <div className="h-52 rounded-2xl shimmer-bg" role="status" aria-label="Loading roadmaps" />
      ) : !active ? (
        !loadError && (
          <>
            <div className="study-hero mb-6">
              <p className="kicker text-blue-100">Start with a goal</p>
              <h2 className="font-serif text-4xl mt-4">What’s your next step?</h2>
              <p className="text-blue-100 mt-3 max-w-lg">
                Choose a plan below, or make your own. Complete tasks to earn XP and unlock badges on your
                dashboard.
              </p>
              <button className="btn-secondary mt-6" onClick={() => open('custom')}>
                Build my own plan
              </button>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {aiTemplates.map((t) => (
                <button
                  key={t.name}
                  onClick={() => void create(t)}
                  disabled={busy}
                  className="card-hover p-5 text-left flex flex-col items-start gap-3 disabled:opacity-60"
                >
                  <span className="text-sm text-blue-700">
                    {t.grade} · {t.tasks.length} tasks
                  </span>
                  <strong className="text-lg">{t.name}</strong>
                  <span className="text-sm text-slate-600">{t.description}</span>
                  <span className="mt-auto text-blue-700 font-semibold text-sm">Use template →</span>
                </button>
              ))}
            </div>
          </>
        )
      ) : (
        <>
          {plans.length > 1 && (
            <label className="block mb-4 text-sm font-medium">
              Current roadmap
              <select
                className="input-field mt-1"
                value={active.id}
                onChange={(e) => choose(e.target.value)}
                disabled={busy}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <section className="study-hero break-words">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <p className="kicker text-blue-100">{active.target_grade || 'My roadmap'}</p>
                <h2 className="font-serif text-3xl sm:text-4xl mt-2">{active.title}</h2>
              </div>
              <button
                aria-label="Delete roadmap"
                className="self-start p-3 rounded-full hover:bg-white/15"
                onClick={() => open('delete')}
                disabled={busy || changing.length > 0}
              >
                <Trash2 size={19} />
              </button>
            </div>
            {active.description && <p className="text-blue-100 text-sm mt-2">{active.description}</p>}
            <div className="flex flex-wrap justify-between gap-2 mt-7 text-sm">
              <span>
                {completed} of {total} complete · {percent}%
              </span>
              <span>{points} task XP</span>
            </div>
            <div className="rounded-full bg-white/20 mt-3 h-2 overflow-hidden">
              <div className="bg-cyan-200 h-full transition-all" style={{ width: percent + '%' }} />
            </div>
            <p className="mt-5 text-sm">
              {next
                ? 'Up next · ' + next.title
                : total
                  ? 'All tasks complete. Review your achievements on the dashboard.'
                  : 'Add a task below to get started.'}
            </p>
          </section>
          <div className="flex items-center flex-wrap justify-between my-5 gap-3">
            <h2 className="font-semibold text-xl">Tasks</h2>
            <div className="flex items-center gap-4">
              {progress && (
                <Link className="text-sm text-blue-700" to="/">
                  {progress.xp} XP overall
                </Link>
              )}
              <button onClick={() => setAdd(!add)} className="btn-secondary text-sm" aria-expanded={add}>
                {add ? 'Cancel' : '+ Add task'}
              </button>
            </div>
          </div>
          {add && (
            <form className="card p-4 sm:p-5 mb-4" onSubmit={addTask}>
              <fieldset className="grid sm:grid-cols-3 gap-4 text-sm" disabled={busy}>
                <label className="sm:col-span-3">
                  Task name
                  <input
                    required
                    name="title"
                    maxLength={200}
                    className="input-field mt-1"
                    placeholder="Request a recommendation letter"
                  />
                </label>
                <label>
                  Category
                  <select name="category" className="input-field mt-1">
                    {Object.keys(categoryIcons).map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Priority
                  <select defaultValue="Medium" name="priority" className="input-field mt-1">
                    {Object.keys(priorityColors).map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label className="min-w-0">
                  Due date (optional)
                  <input type="date" name="deadline" className="input-field mt-1 min-w-0" />
                </label>
                <button type="submit" className="btn-primary">
                  {busy ? 'Saving…' : 'Save task'}
                </button>
              </fieldset>
            </form>
          )}
          <div className="card divide-y overflow-hidden">
            {tasks.map((task) => {
              const Icon = categoryIcons[task.category || ''] || BookOpen
              return (
                <button
                  key={task.id}
                  className={
                    'flex w-full items-center text-left gap-3 p-4 sm:p-5 hover:bg-blue-50 disabled:opacity-60 ' +
                    (task.completed ? 'bg-emerald-50' : 'bg-white')
                  }
                  aria-pressed={task.completed}
                  aria-label={task.title}
                  disabled={changing.includes(task.id)}
                  onClick={() => void toggle(task)}
                >
                  <span
                    className={
                      'w-6 h-6 shrink-0 grid place-items-center rounded-full border ' +
                      (task.completed ? 'bg-emerald-700 text-white' : 'border-slate-400')
                    }
                  >
                    {task.completed && <Check size={16} />}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span
                      className={
                        'font-medium text-sm break-words ' + (task.completed ? 'text-slate-500 line-through' : '')
                      }
                    >
                      {task.title}
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-2 items-center text-xs text-slate-600">
                      <Icon size={14} />
                      {task.category}
                      <span className={'badge ' + (priorityColors[task.priority] || '')}>{task.priority}</span>
                      {task.deadline && <span>Due {task.deadline}</span>}
                    </span>
                  </span>
                  <span className="text-sm font-semibold text-blue-700">{task.xp_reward} XP</span>
                </button>
              )
            })}
          </div>
        </>
      )}
      <div className="mt-6">
        <AiInsight
          type="roadmap_suggestions"
          title="AI Roadmap Suggestions"
          contextData={
            active
              ? {
                  existing_roadmap: {
                    title: active.title,
                    tasks: tasks.map(({ title, completed }) => ({ title, completed })),
                  },
                }
              : undefined
          }
        />
      </div>
    </div>
  )
}
