import { useEffect, useState } from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom'
import { Plus, Search, ChevronRight, ChevronDown, X, Check, Users, BookOpen, MessageSquare } from 'lucide-react'
import { supabase } from '../lib/supabase'

const inp = 'border border-black/8 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#192848]/20 focus:border-[#192848] w-full bg-white transition-all'
const TERMS = ['Trimestre 1', 'Trimestre 2', 'Trimestre 3']
const TERM_SHORT = { 'Trimestre 1': 'T1', 'Trimestre 2': 'T2', 'Trimestre 3': 'T3' }

function getCurrentTrimestre() {
  const m = new Date().getMonth() + 1
  if (m >= 9) return 'Trimestre 1'
  if (m <= 3) return 'Trimestre 2'
  return 'Trimestre 3'
}

function calcMoy(grades) {
  const valid = grades.filter(g => g.value != null)
  if (!valid.length) return null
  const totalCoeff = valid.reduce((s, g) => s + (g.coefficient ?? 1), 0)
  const totalPts = valid.reduce((s, g) => s + g.value * (g.coefficient ?? 1), 0)
  return totalCoeff > 0 ? totalPts / totalCoeff : null
}

function MoyBadge({ term, moy }) {
  const short = TERM_SHORT[term]
  if (moy === null) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-[#f4f2ee] text-[#c0b8b0]">
      <span className="opacity-70">{short}</span> —
    </span>
  )
  const style = moy >= 14
    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    : moy >= 10
    ? 'bg-blue-50 text-blue-700 ring-blue-200'
    : 'bg-red-50 text-red-600 ring-red-200'
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold ring-1 ${style}`}>
      <span className="opacity-60 font-semibold">{short}</span>
      {moy.toFixed(1)}
    </span>
  )
}

function ClassGroup({ label, students, navigate, notedIds, commentedIds, trimestre, moyennesMap }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="mb-2">
      <button onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-2 rounded-xl hover:bg-black/4 transition-colors text-left mb-1">
        <div className="flex items-center gap-2">
          {open ? <ChevronDown size={12} className="text-[#9a9080]" /> : <ChevronRight size={12} className="text-[#9a9080]" />}
          <span className="font-semibold text-[#4a3f32] text-xs uppercase tracking-wider">{label}</span>
        </div>
        <span className="text-[10px] text-[#b8b0a0] bg-white px-2 py-0.5 rounded-full border border-black/6">
          {students.length} élève{students.length > 1 ? 's' : ''}
        </span>
      </button>
      {open && (
        <div className="space-y-1">
          {students.map(s => {
            const hasNote = notedIds.has(s.id)
            const hasComment = commentedIds.has(s.id)
            const moys = moyennesMap[s.id] ?? {}
            return (
              <button key={s.id} onClick={() => navigate(`/eleves/${s.id}`)}
                className="w-full flex flex-col bg-white border border-black/5 rounded-xl px-4 py-3 hover:border-[#192848]/20 hover:shadow-sm transition-all text-left group">
                {/* Ligne 1 : avatar + nom + flèche */}
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${hasNote ? 'bg-emerald-50' : 'bg-[#192848]/8'}`}>
                      <span className={`font-semibold text-xs ${hasNote ? 'text-emerald-600' : 'text-[#192848]'}`}>
                        {s.first_name?.[0]}{s.last_name?.[0]}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1a1814] text-sm truncate">{s.last_name} {s.first_name}</p>
                      {s.schools?.name && <p className="text-[10px] text-[#9a9080] mt-0.5 truncate">{s.schools.name}</p>}
                    </div>
                  </div>
                  <ChevronRight size={14} className="text-[#d8d3c8] group-hover:text-[#192848] transition-colors flex-shrink-0 ml-2" />
                </div>

                {/* Ligne 2 : badges note/appréciation + moyennes */}
                <div className="flex items-center justify-between mt-2 w-full gap-2">
                  {/* Note / Appréciation */}
                  <div className="flex items-center gap-1 flex-wrap">
                    {hasNote
                      ? <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200"><BookOpen size={10} /> Note</span>
                      : <span className="text-[10px] text-[#c8c0b0] bg-[#f8f6f2] px-2 py-0.5 rounded-full border border-black/5">Sans note</span>
                    }
                    {hasComment
                      ? <span className="flex items-center gap-1 text-[10px] font-medium text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full border border-violet-200"><MessageSquare size={10} /> Appréciation</span>
                      : <span className="text-[10px] text-[#c8c0b0] bg-[#f8f6f2] px-2 py-0.5 rounded-full border border-black/5">Sans appréciation</span>
                    }
                  </div>
                  {/* Moyennes T1 / T2 / T3 */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {TERMS.map(t => (
                      <MoyBadge key={t} term={t} moy={moys[t] ?? null} />
                    ))}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function Students() {
  const { schoolId, schools } = useOutletContext()
  const navigate = useNavigate()
  const [students, setStudents] = useState([])
  const [notedIds, setNotedIds] = useState(new Set())
  const [commentedIds, setCommentedIds] = useState(new Set())
  const [moyennesMap, setMoyennesMap] = useState({}) // { studentId: { 'Trimestre 1': 12.5, ... } }
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ first_name: '', last_name: '', class: '', school_id: '' })
  const [saving, setSaving] = useState(false)
  const trimestre = getCurrentTrimestre()

  async function load() {
    setLoading(true)
    let q = supabase.from('students').select('*, schools(name)').order('last_name')
    if (schoolId) q = q.eq('school_id', schoolId)
    const { data } = await q
    setStudents(data ?? [])

    const ids = (data ?? []).map(s => s.id)
    if (ids.length) {
      const [{ data: grades }, { data: comments }, { data: allGrades }] = await Promise.all([
        supabase.from('grades').select('student_id').eq('term', trimestre).in('student_id', ids),
        supabase.from('comments').select('student_id').eq('term', trimestre).in('student_id', ids),
        // Toutes les notes pour calculer les moyennes T1/T2/T3
        supabase.from('grades').select('student_id, term, value, coefficient').in('student_id', ids),
      ])
      setNotedIds(new Set((grades ?? []).map(g => g.student_id)))
      setCommentedIds(new Set((comments ?? []).map(c => c.student_id)))

      // Calculer les moyennes par élève et par trimestre
      const map = {}
      ;(allGrades ?? []).forEach(g => {
        if (!map[g.student_id]) map[g.student_id] = {}
        if (!map[g.student_id][g.term]) map[g.student_id][g.term] = []
        map[g.student_id][g.term].push(g)
      })
      const moyMap = {}
      Object.entries(map).forEach(([sid, byTerm]) => {
        moyMap[sid] = {}
        TERMS.forEach(t => {
          moyMap[sid][t] = calcMoy(byTerm[t] ?? [])
        })
      })
      setMoyennesMap(moyMap)
    } else {
      setNotedIds(new Set())
      setCommentedIds(new Set())
      setMoyennesMap({})
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [schoolId])
  useEffect(() => {
    if (schools.length) setForm(f => ({ ...f, school_id: schoolId || schools[0].id }))
  }, [schoolId, schools])

  async function add() {
    if (!form.first_name || !form.last_name || !form.school_id) return
    setSaving(true)
    await supabase.from('students').insert({
      first_name: form.first_name, last_name: form.last_name,
      class: form.class || null, school_id: form.school_id,
    })
    setForm({ first_name: '', last_name: '', class: '', school_id: schoolId || schools[0]?.id || '' })
    setShowForm(false); setSaving(false); load()
  }

  const filtered = students.filter(s =>
    `${s.first_name} ${s.last_name}`.toLowerCase().includes(search.toLowerCase())
  )

  const groups = filtered.reduce((acc, s) => {
    const key = s.class || 'Sans classe'
    if (!acc[key]) acc[key] = []
    acc[key].push(s)
    return acc
  }, {})

  const sortedKeys = Object.keys(groups).sort((a, b) => {
    if (a === 'Sans classe') return 1
    if (b === 'Sans classe') return -1
    return a.localeCompare(b, 'fr')
  })

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1814] tracking-tight">Élèves</h1>
          <p className="text-sm text-[#8c8070] mt-0.5">{students.length} élève{students.length > 1 ? 's' : ''} enregistré{students.length > 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 bg-[#192848] text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-[#111c35] transition-colors shadow-sm">
          {showForm ? <X size={14} /> : <Plus size={14} />}
          {showForm ? 'Annuler' : 'Ajouter'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-black/5 rounded-2xl p-5 mb-4 shadow-sm">
          <h3 className="font-semibold text-[#1a1814] text-sm mb-4">Nouvel élève</h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs font-medium text-[#6b5f50] mb-1.5 block">Prénom *</label>
              <input className={inp} value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} placeholder="Marie" autoFocus />
            </div>
            <div>
              <label className="text-xs font-medium text-[#6b5f50] mb-1.5 block">Nom *</label>
              <input className={inp} value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} placeholder="Dupont" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-xs font-medium text-[#6b5f50] mb-1.5 block">Classe</label>
              <input className={inp} placeholder="CE2, 6ème…" value={form.class} onChange={e => setForm(f => ({ ...f, class: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-[#6b5f50] mb-1.5 block">Établissement *</label>
              <select className={inp} value={form.school_id} onChange={e => setForm(f => ({ ...f, school_id: e.target.value }))}>
                {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <button onClick={add} disabled={saving || !form.first_name || !form.last_name}
            className="flex items-center gap-1.5 bg-[#192848] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#111c35] disabled:opacity-50 transition-colors">
            <Check size={14} /> {saving ? 'Enregistrement…' : 'Ajouter'}
          </button>
        </div>
      )}

      <div className="relative mb-5">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b8b0a0]" />
        <input type="text" placeholder="Rechercher un élève…" value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-black/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#192848]/20 focus:border-[#192848] transition-all shadow-sm" />
      </div>

      {loading ? (
        <div className="py-16 text-center text-[#c8c0b0] text-sm">Chargement…</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center">
          <Users size={28} className="text-[#d8d3c8] mx-auto mb-3" />
          <p className="text-[#8c8070] text-sm">Aucun élève trouvé.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 mb-4 px-1">
            <div className="flex items-center gap-1.5 text-xs text-[#8c8070]">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Note ({notedIds.size})
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#8c8070]">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-400" /> Appréciation ({commentedIds.size})
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#8c8070]">
              <div className="w-2.5 h-2.5 rounded-full bg-[#d8d3c8]" /> Sans ({students.length - notedIds.size} / {students.length - commentedIds.size})
            </div>
            <span className="text-xs text-[#c9a53a] font-medium ml-auto">{trimestre}</span>
          </div>
          {sortedKeys.map(key => (
            <ClassGroup
              key={key} label={key} students={groups[key]}
              navigate={navigate} notedIds={notedIds} commentedIds={commentedIds}
              trimestre={trimestre} moyennesMap={moyennesMap}
            />
          ))}
        </>
      )}
    </div>
  )
}
