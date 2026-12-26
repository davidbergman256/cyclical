/-
An organization, written down precisely enough for a computer to check.

Three ideas only:
  record  something the organization keeps track of (an appointment, a claim)
  step    a piece of work: it needs some records and writes others
  holder  whoever does the step: a person, a piece of software or an agent

Work is the node, records are the wires, holders are a label on the work.
`R` is the type of records and `W` the type of holders; everything below holds for any choice of them.
No libraries: this file needs only Lean 4 itself.
-/
set_option linter.unusedSectionVars false

namespace Org

/-- What a step demands of whoever does it. -/
inductive Demand | none | hands | licence | owner
  deriving DecidableEq, Repr

structure Step (R W : Type) where
  name   : String
  who    : W
  /-- records that must exist before the step can start -/
  needs  : List R
  /-- records that also reach the step, but that it can start without -/
  sees   : List R := []
  writes : List R
  /-- the record that later shows whether the step was done right -/
  grade  : Option R
  demand : Demand := .none
  /-- replies whose absence this step would notice -/
  chases : List R := []

structure Org (R W : Type) where
  steps   : List (Step R W)
  /-- records the outside world writes: a payment, an insurer's answer -/
  arrives : List R
  /-- records the outside world is owed: a claim sent, a bill, a lab order -/
  leaves  : List R
  /-- (sent, reply): after sending the first, the organization waits for the second -/
  waits   : List (R × R)
  can     : W → Demand → Bool

variable {R W V : Type} [DecidableEq R] [DecidableEq W] [DecidableEq V]

/-- One round of work: every step whose needs are met adds what it writes. -/
def grow (steps : List (Step R W)) (have_ : List R) : List R :=
  have_ ++ (steps.flatMap fun s =>
    if s.needs.all (fun r => decide (r ∈ have_)) then s.writes else []).filter (fun r => !decide (r ∈ have_))

/-- Everything that can ever exist, starting from what the outside world supplies. -/
def reach (O : Org R W) : List R := Nat.repeat (grow O.steps) O.steps.length O.arrives

/-! ### Six rules about records. None of them mentions a holder. -/

/-- 1. Every step can start: what it needs can come into existence. -/
abbrev CanStart (O : Org R W) : Prop := ∀ s ∈ O.steps, ∀ r ∈ s.needs, r ∈ reach O
/-- 2. Everything owed to the outside world gets made. This list is the organization's purpose, as far as the checker knows it. -/
abbrev Owed (O : Org R W) : Prop := ∀ r ∈ O.leaves, r ∈ reach O
/-- 3. Nothing is written for nobody. -/
abbrev Used (O : Org R W) : Prop :=
  ∀ s ∈ O.steps, ∀ r ∈ s.writes, r ∈ O.leaves ∨ ∃ t ∈ O.steps, r ∈ t.needs ∨ r ∈ t.sees ∨ t.grade = some r
/-- 4. Every record has one writer. -/
abbrev OneWriter (O : Org R W) : Prop :=
  (O.arrives ++ O.steps.flatMap (·.writes)).Pairwise (· ≠ ·)
/-- 5. Every step has a grade, and the grade is a record that exists. -/
abbrev Graded (O : Org R W) : Prop :=
  ∀ s ∈ O.steps, ∃ r ∈ O.arrives ++ O.steps.flatMap (·.writes), s.grade = some r
/-- 6. Every wait for a reply has somebody who would notice that it never came. -/
abbrev Chased (O : Org R W) : Prop := ∀ w ∈ O.waits, ∃ s ∈ O.steps, w.2 ∈ s.chases

/-! ### Three rules about who does the work. -/

/-- 7. The grade reaches the holder it grades: some step of theirs reads or writes it. -/
abbrev Returns (O : Org R W) : Prop :=
  ∀ s ∈ O.steps, ∀ r ∈ s.grade.toList, ∃ t ∈ O.steps, t.who = s.who ∧ (r ∈ t.needs ∨ r ∈ t.sees ∨ r ∈ t.writes)
/-- 8. Nobody writes their own grade. -/
abbrev Independent (O : Org R W) : Prop :=
  ∀ s ∈ O.steps, ∀ r ∈ s.grade.toList, ∀ t ∈ O.steps, r ∈ t.writes → t.who ≠ s.who
/-- 9. The holder is able and allowed to do the step. -/
abbrev Able (O : Org R W) : Prop := ∀ s ∈ O.steps, O.can s.who s.demand = true

abbrev RecordRules (O : Org R W) : Prop := CanStart O ∧ Owed O ∧ Used O ∧ OneWriter O ∧ Graded O ∧ Chased O
abbrev Sound (O : Org R W) : Prop := RecordRules O ∧ Returns O ∧ Independent O ∧ Able O

/-! ### Theorem 1. Changing who does the work cannot break a record rule. -/

def Step.give (s : Step R W) (v : V) : Step R V :=
  { name := s.name, who := v, needs := s.needs, sees := s.sees, writes := s.writes,
    grade := s.grade, demand := s.demand, chases := s.chases }

/-- The same organization with every step handed to whoever `f` says. -/
def restaff (O : Org R W) (f : Step R W → V) (can : V → Demand → Bool) : Org R V :=
  { steps := O.steps.map (fun s => s.give (f s)), arrives := O.arrives, leaves := O.leaves,
    waits := O.waits, can := can }

theorem grow_restaff (l : List (Step R W)) (f : Step R W → V) (h : List R) :
    grow (l.map (fun s => s.give (f s))) h = grow l h := by
  simp [grow, List.flatMap_map, Step.give]

theorem reach_restaff (O : Org R W) (f : Step R W → V) (c) : reach (restaff O f c) = reach O := by
  have h : grow (restaff O f c).steps = grow O.steps := funext (grow_restaff O.steps f)
  simp only [reach, h]
  simp [restaff]

theorem exists_give (l : List (Step R W)) (f : Step R W → V) (P : Step R V → Prop) :
    (∃ t ∈ l.map (fun s => s.give (f s)), P t) ↔ ∃ s ∈ l, P (s.give (f s)) := by
  constructor
  · rintro ⟨t, ht, hp⟩
    obtain ⟨s, hs, rfl⟩ := List.mem_map.1 ht
    exact ⟨s, hs, hp⟩
  · rintro ⟨s, hs, hp⟩
    exact ⟨_, List.mem_map.2 ⟨s, hs, rfl⟩, hp⟩

theorem staffing_preserves_record_rules (O : Org R W) (f : Step R W → V) (c) :
    RecordRules (restaff O f c) ↔ RecordRules O := by
  have hr := reach_restaff O f c
  unfold RecordRules CanStart Owed Used OneWriter Graded Chased
  rw [hr]
  simp only [restaff, exists_give, List.forall_mem_map, List.flatMap_map]
  simp only [Step.give]

/-! ### Theorem 2. Merging holders can only help rule 7, and can only hurt rule 8. -/

/-- Merge holders: `f` says which new holder each old one becomes. -/
abbrev merge (O : Org R W) (f : W → V) (c : V → Demand → Bool) : Org R V := restaff O (fun s => f s.who) c

theorem merging_never_breaks_returns (O : Org R W) (f : W → V) (c) (h : Returns O) :
    Returns (merge O f c) := by
  intro s' hs' r hr
  simp only [merge, restaff, List.mem_map] at hs' ⊢
  obtain ⟨s, hs, rfl⟩ := hs'
  obtain ⟨t, ht, hw, hrt⟩ := h s hs r hr
  exact ⟨_, ⟨t, ht, rfl⟩, congrArg f hw, hrt⟩

theorem merging_never_creates_independence (O : Org R W) (f : W → V) (c)
    (h : Independent (merge O f c)) : Independent O := by
  intro s hs r hr t ht hw e
  refine h (s.give (f s.who)) ?_ r hr (t.give (f t.who)) ?_ hw (congrArg f e)
  · exact List.mem_map.2 ⟨s, hs, rfl⟩
  · exact List.mem_map.2 ⟨t, ht, rfl⟩

/-- Exactly when a merge is safe: no holder is merged with whoever grades it. -/
theorem merge_independent_iff (O : Org R W) (f : W → V) (c) :
    Independent (merge O f c) ↔
      ∀ s ∈ O.steps, ∀ r ∈ s.grade.toList, ∀ t ∈ O.steps, r ∈ t.writes → f t.who ≠ f s.who := by
  constructor
  · intro h s hs r hr t ht hw
    exact h (s.give (f s.who)) (List.mem_map.2 ⟨s, hs, rfl⟩) r hr
      (t.give (f t.who)) (List.mem_map.2 ⟨t, ht, rfl⟩) hw
  · intro h s' hs' r hr t' ht' hw
    simp only [merge, restaff, List.mem_map] at hs' ht'
    obtain ⟨s, hs, rfl⟩ := hs'
    obtain ⟨t, ht, rfl⟩ := ht'
    exact h s hs r hr t ht hw

/-! ### Theorem 3. If the outside world does the grading, any staffing at all is independent. -/

theorem outside_grades_free_staffing (O : Org R W) (one : OneWriter O)
    (out : ∀ s ∈ O.steps, ∀ r ∈ s.grade.toList, r ∈ O.arrives) (f : Step R W → V) (c) :
    Independent (restaff O f c) := by
  intro s' hs' r hr t' ht' hw _
  simp only [restaff, List.mem_map] at hs' ht'
  obtain ⟨s, hs, rfl⟩ := hs'
  obtain ⟨t, ht, rfl⟩ := ht'
  have ha := out s hs r hr
  have hw' : r ∈ O.steps.flatMap (·.writes) := List.mem_flatMap.2 ⟨t, ht, hw⟩
  exact (List.pairwise_append.1 one).2.2 r ha r hw' rfl

/-! ### Theorem 4. More bad outcomes than the steps' own errors add up to means the map is missing a step. -/

theorem unexplained_outcomes {Case : Type} (log : List Case) (bad : Case → Bool)
    (stepWrong : List (Case → Bool)) :
    log.countP bad ≤ (stepWrong.map (fun e => log.countP e)).sum
      + log.countP (fun c => bad c && !(stepWrong.any (fun e => e c))) := by
  induction stepWrong with
  | nil => simp
  | cons e es ih =>
    have split : ∀ l : List Case,
        l.countP (fun c => bad c && !(es.any (fun e => e c))) ≤
          l.countP e + l.countP (fun c => bad c && !((e :: es).any (fun e => e c))) := by
      intro l
      induction l with
      | nil => simp
      | cons c l ihl =>
        simp only [List.countP_cons, List.any_cons] at ihl ⊢
        cases bad c <;> cases e c <;> cases (es.any fun e => e c) <;> simp at ihl ⊢ <;> omega
    have := split log
    simp only [List.map_cons, List.sum_cons] at ih ⊢
    omega

end Org
