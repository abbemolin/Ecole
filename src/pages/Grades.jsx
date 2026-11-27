import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { BookOpen, Pencil, Trash2, Check, X, ChevronDown, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'

const TERMS = ['Trimestre 1', 'Trimestre 2', 'Trimestre 3']
const TERM_SHORT = { 'Trimestre 1': 'T1', 'Trimestre 2': 'T2', 'Trimestre 3': 'T3' }

const inp = 'border border-black/8 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#192848]/20 focus:border-[#192848] w-full bg-white transition-all'

function moyenne(grades) {
  const valid = grades.filter(g => g.value != null)
  if (!valid.length) return null
  const totalCoeff = valid.reduce((s, g) => s + (g.coefficient ?? 1), 0)
  const totalPts = valid.reduce((s, g) => s + g.value * (g.coefficient ?? 1), 0)
  return totalCoeff > 0 ? totalPts / totalCoeff : null
}

function MoyBadge({ term, grades }) {
  const m = moyenne(grades)
  if (m === null) return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#f4f2ee] text-[#b8b0a0]">
      <span className="font-bold text-[10px] text-[#9a9080]">{TERM_SHORT[term]}</span>
      <span>—</span>
    </span>
  )
  const bg = m >= 14 ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
           : m >= 10 ? 'bg-blue-50 text-blue-700 ring-blue-200'
           : 'bg-red-50 text-red-600 ring-red-200'
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold ring-1 ${bg}`}>
      <span className="text-[10px] font-semibold opacity-70">{TERM_SHORT[term]}</span>
      {m.toFixed(2)}<span className="text-[10px] font-normal opacity-60">/20</span>
    </span>
  )
}

function StudentGrades({ student, allGrades, editing, setEditing, onSave, onDelete, saving }) {
  const [open, setOpen] = useState(true)

  // Regrouper par trimestre
  const byTerm = TERMS.reduce((acc, t) => {
    acc[t] = allGrades.filter(g => g.term === t)
    return acc
  }, {})

  const totalNotes = allGrades.length

  return (
    <div className="mb-4">
      {/* En-tête élève */}
      <button onClick={() => setOpen(v => !v)}
        className="flex items-center gap-3 px-3 py-2.5 mb-1 text-left w-full hover:bg-[#f8f6f2] rounded-xl transition-colors group">
        {open
          ? <ChevronDown size={14} className="text-[#9a9080] flex-shrink-0" />
          : <ChevronRight size={14} className="text-[#9a9080] flex-shrink-0" />}
        <div className="flex flex-col">
          <span className="font-semibold text-[#1a1814] text-sm leading-tight">
            {student.last_name} {student.first_name}
          </span>
          {student.class && (
            <span className="text-[10px] text-[#b8b0a0]">{student.class}</span>
          )}
        </div>
        {/* Badges T1 / T2 / T3 */}
        <div className="ml-auto flex items-center gap-2">
          {TERMS.map(t => (
            <MoyBadge key={t} term={t} grades={byTerm[t]} />
          ))}
        </div>
      </button>

      {open && totalNotes === 0 && (
        <div className="ml-4 py-3 text-xs text-[#b8b0a0] italic">Aucune note enregistrée.</div>
      )}

      {open && totalNotes > 0 && (
        <div className="ml-4 space-y-2">
          {TERMS.map(t => {
            const tGrades = byTerm[t]
            if (tGrades.length === 0) return null
            return (
              <div key={t} className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
                {/* Sous-header trimestre */}
                <div className="flex items-center justify-between px-5 py-2 border-b border-[#f0ece4] bg-[#faf9f7]">
                  <span className="text-[10px] font-semibold text-[#9a9080] uppercase tracking-wider">{t}</span>
                  <MoyBadge term={t} grades={tGrades} />
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#f4f2ee]">
                      <th className="text-left px-5 py-2 text-[10px] font-semibold text-[#9a9080] uppercase tracking-wider">Note</th>
                      <th className="text-left px-5 py-2 text-[10px] font-semibold text-[#9a9080] uppercase tracking-wider">Coeff.</th>
                      <th className="text-left px-5 py-2 text-[10px] font-semibold text-[#9a9080] uppercase tracking-wider">Date</th>
                      <th className="text-left px-5 py-2 text-[10px] font-semibold text-[#9a9080] uppercase tracking-wider">Commentaire</th>
                      <th className="px-4 py-2 w-16" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f8f6f2]">
                    {tGrades.map(g => editing?.id === g.id ? (
                      <tr key={g.id} className="bg-[#f8f7f4]">
                        <td className="px-3 py-2">
                          <input type="number" className={inp} min="0" max="20" step="0.5"
                            value={editing.value} onChange={e => setEditing(v => ({ ...v, value: e.target.value }))}
                            autoFocus style={{ width: 72 }} />
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" className={inp} min="0.5" step="0.5"
                            value={editing.coefficient} onChange={e => setEditing(v => ({ ...v, coefficient: e.target.value }))}
                            style={{ width: 72 }} />
                        </td>
                        <td className="px-3 py-2">
                          <input type="date" className={inp} value={editing.date ?? ''}
                            onChange={e => setEditing(v => ({ ...v, date: e.target.value }))} style={{ width: 140 }} />
                        </td>
                        <td className="px-3 py-2">
                          <input className={inp} value={editing.comment ?? ''}
                            onChange={e => setEditing(v => ({ ...v, comment: e.target.value }))} placeholder="Commentaire…" />
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex gap-1">
                            <button onClick={onSave} disabled={saving || !editing.value}
                              className="w-7 h-7 rounded-lg bg-[#192848] text-white flex items-center justify-center hover:bg-[#111c35] disabled:opacity-50 transition-colors">
                              <Check size={12} />
                            </button>
                            <button onClick={() => setEditing(null)}
                              className="w-7 h-7 rounded-lg bg-[#f0ece4] text-[#6b5f50] flex items-center justify-center hover:bg-[#e8e3da] transition-colors">
                              <X size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      <tr key={g.id} className="hover:bg-[#faf9f6] transition-colors group">
                        <td className="px-5 py-3">
                          <span className={`font-bold text-base ${g.value >= 10 ? 'text-emerald-600' : 'text-red-500'}`}>
                            {g.value}<span className="text-xs font-normal text-[#b8b0a0]">/20</span>
                          </span>
                        </td>
                        <td className="px-5 py-3 text-[#9a9080]">{g.coefficient ?? 1}</td>
                        <td className="px-5 py-3 text-[#9a9080]">{g.date ? new Date(g.date).toLocaleDateString('fr-FR') : '—'}</td>
                        <td className="px-5 py-3 text-[#9a9080] italic">{g.comment ?? '—'}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setEditing({ id: g.id, value: String(g.value), coefficient: String(g.coefficient ?? 1), date: g.date ?? '', comment: g.comment ?? '' })}
                              className="w-7 h-7 rounded-lg bg-[#f0ece4] text-[#6b5f50] flex items-center justify-center hover:bg-[#192848] hover:text-white transition-colors">
                              <Pencil size={12} />
                            </button>
                            <button onClick={() => onDelete(g.id)}
                              className="w-7 h-7 rounded-lg bg-[#f0ece4] text-[#6b5f50] flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function Grades() {
  const { schoolId } = useOutletContext()
  const [grades, setGrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  async function load() {
    setLoading(true)
    const { data } = await supabase
      .from('grades')
      .select('*, students(id, first_name, last_name, class, school_id)')
      .order('last_name', { referencedTable: 'students' })
      .order('term')
    const filtered = schoolId
      ? (data ?? []).filter(g => g.students?.school_id === schoolId)
      : (data ?? [])
    setGrades(filtered)
    setLoading(false)
  }

  useEffect(() => { setEditing(null); load() }, [schoolId])

  async function save() {
    if (!editing?.value) return
    setSaving(true)
    await supabase.from('grades').update({
      value: parseFloat(editing.value),
      coefficient: parseFloat(editing.coefficient) || 1,
      date: editing.date || null,
      comment: editing.comment || null,
    }).eq('id', editing.id)
    setEditing(null); setSaving(false); load()
  }

  async function del(id) {
    await supabase.from('grades').delete().eq('id', id)
    load()
  }

  // Grouper par élève
  const byStudent = grades.reduce((acc, g) => {
    const sid = g.students?.id
    if (!sid) return acc
    if (!acc[sid]) acc[sid] = { student: g.students, grades: [] }
    acc[sid].grades.push(g)
    return acc
  }, {})
  const groups = Object.values(byStudent)

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1a1814] tracking-tight">Notes</h1>
        <p className="text-sm text-[#8c8070] mt-0.5">
          {grades.length} note{grades.length > 1 ? 's' : ''} · {groups.length} élève{groups.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Légende des badges */}
      <div className="flex items-center gap-4 mb-5 px-1">
        <span className="text-[10px] text-[#9a9080] uppercase tracking-wider font-semibold">Moyennes :</span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">≥ 14</span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 ring-1 ring-blue-200">≥ 10</span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-red-50 text-red-600 ring-1 ring-red-200">&lt; 10</span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#f4f2ee] text-[#b8b0a0]">— sans note</span>
      </div>

      {loading ? (
        <div className="py-16 text-center text-[#c8c0b0] text-sm">Chargement…</div>
      ) : groups.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-black/5 shadow-sm">
          <BookOpen size={28} className="text-[#d8d3c8] mx-auto mb-3" />
          <p className="text-[#8c8070] text-sm">Aucune note enregistrée.</p>
        </div>
      ) : (
        groups.map(({ student, grades: sg }) => (
          <StudentGrades
            key={student.id}
            student={student}
            allGrades={sg}
            editing={editing}
            setEditing={setEditing}
            onSave={save}
            onDelete={del}
            saving={saving}
          />
        ))
      )}
    </div>
  )
}
