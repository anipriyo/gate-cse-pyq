# Theory of Computation

## Finite Automata

### Key ideas
- **DFA** $M=(Q,\Sigma,\delta,q_0,F)$ with $\delta: Q\times\Sigma\to Q$ (exactly one move per symbol). **NFA** allows sets of next states and $\varepsilon$-moves. DFA, NFA and $\varepsilon$-NFA accept exactly the regular languages.
- **Subset construction**: DFA states are sets of NFA states ($\varepsilon$-closures). Only reachable subsets need to be built.
- **Myhill–Nerode**: $x \equiv_L y$ iff for every $z$, $xz\in L \Leftrightarrow yz\in L$. $L$ is regular iff $\equiv_L$ has finitely many classes, and the **minimal DFA has exactly that many states**.
- GATE convention: "minimal DFA" means a **complete** DFA, so a dead (trap) state is counted if needed.

### Formulas and facts
- NFA with $n$ states gives an equivalent DFA with at most $2^n$ states. So the minimal DFA has $k$ states with $1\le k\le 2^n$; $k$ can be smaller than $n$ (the NFA need not be minimal), and the bound $2^n$ is reachable.
- Product construction: DFAs with $m$ and $n$ states give an $mn$-state DFA for $L_1\cap L_2$, $L_1\cup L_2$, $L_1-L_2$ (choose final states accordingly).
- Counting a symbol modulo $n$: $n$ states. Two independent mod conditions (mod $p$ on $a$'s, mod $q$ on $b$'s): $pq$ states. Two conditions on the same count: track the count mod $\mathrm{lcm}(p,q)$, then minimise.
- Binary value mod $n$ (read MSB first): state $r$ on bit $b$ goes to $(2r+b) \bmod n$; $n$ states before minimisation.
- Strings that contain a fixed substring $w$ (length $k$) or end with $w$: minimal DFA has $k+1$ states. "The $k$-th symbol from the end is 1": NFA $k+1$ states, minimal DFA $2^k$ states.
- Complement: swap final and non-final states of a **complete** DFA; same number of states.
- Mealy/Moore machine minimisation works the same way: start by grouping states with identical outputs, then refine.

### How to solve
1. "Minimum states" questions: list the distinct things the machine must remember (Myhill–Nerode classes), add a dead state if some prefix can never be completed, then check no two classes merge.
2. Minimisation: remove unreachable states, start with partition $\{F, Q-F\}$, split blocks whose members go to different blocks on some symbol, repeat until stable.
3. "Which DFA/regex accepts $L$": test short strings, especially $\varepsilon$, single symbols, and strings that should just fail.
4. Counting accepted strings of length $n$: dynamic programming over states (count of paths of length $n$ from start to each state).

### Common traps
- Forgetting the dead state, or counting unreachable states.
- Assuming the minimal DFA has at least as many states as the NFA.
- Swapping final states of an NFA (or incomplete DFA) does not give the complement.
- Is $\varepsilon$ in the language? (count 0 is divisible by every $n$.)
- Reading binary LSB-first versus MSB-first changes the transitions.

### Quick example
NFA for "second-last symbol is 1" over $\{0,1\}$: $q_0 \xrightarrow{0,1} q_0$, $q_0\xrightarrow{1} q_1$, $q_1\xrightarrow{0,1} q_2$, $F=\{q_2\}$. Subset construction gives reachable sets $\{q_0\},\{q_0,q_1\},\{q_0,q_2\},\{q_0,q_1,q_2\}$: 4 states $=2^2$, each remembering the last two symbols; the two sets containing $q_2$ are final.

## Context Free Language

### Key ideas
- A language is context-free (CFL) iff some CFG generates it iff some **nondeterministic** PDA accepts it.
- **DCFL**: accepted by a deterministic PDA (final-state acceptance). Regular $\subset$ DCFL $\subset$ CFL, both strict.
- Intuition: a single stack can check **one** nested (last-in first-out) matching at a time, e.g. counts that pair up in reverse order.

### Formulas and facts
| Operation | Regular | DCFL | CFL |
|---|---|---|---|
| Union | yes | no | yes |
| Intersection | yes | no | no |
| Intersection with regular | yes | yes | yes |
| Complement | yes | yes | no |
| Concatenation, Kleene star | yes | no | yes |
| Reversal | yes | no | yes |
| Homomorphism | yes | no | yes |
| Inverse homomorphism | yes | yes | yes |

- CFL $-$ regular $=$ CFL $\cap$ complement(regular), so it is CFL. Regular $-$ CFL need not be CFL.
- **Pumping lemma (CFL)**: if $L$ is CFL there is $p$ such that every $w\in L$, $|w|\ge p$, splits as $uvxyz$ with $|vxy|\le p$, $|vy|\ge 1$, and $uv^ixy^iz\in L$ for all $i\ge 0$. Used only to prove a language is **not** CFL.
- Standard facts: $\{a^nb^n\}$ DCFL; $\{wcw^R\}$ DCFL; $\{ww^R\}$ CFL but not DCFL (no way to know the middle deterministically); $\{a^nb^nc^n\}$ not CFL; $\{ww\}$ not CFL, but its complement is CFL; $\{a^ib^jc^k : i=j \text{ or } j=k\}$ CFL, inherently ambiguous, not DCFL.
- Every CFL over a one-letter alphabet is regular (Parikh), so e.g. $\{a^{n^2}\}$, $\{a^p : p \text{ prime}\}$ are not CFL.

### How to solve
1. Write the condition as comparisons between blocks. If the comparisons pair blocks in nested order ($a^i b^j c^j d^i$, or $a^i b^i c^j d^j$ done one after another) it is CFL. Crossed pairs ($a^i b^j c^i d^j$) or three-way equality are not CFL.
2. A sum condition like $i+k=j+l$ may still be CFL: rewrite it as a push/pop sequence and see if one stack suffices.
3. For DCFL: does the machine need to guess (middle of a string, which of two conditions)? Guessing means usually not DCFL.
4. Closure questions: use the table; for "not necessarily" give a counterexample.

### Common traps
- $L_1\subseteq L_2$ says nothing: subsets of a CFL can be anything (even undecidable).
- Union of two DCFLs is CFL but may not be DCFL.
- "$x \ne y$" or "not of the form $ww$" style conditions are often CFL even though "equal" versions are not.
- Unbounded alphabet blocks with constraints like $|x|=|y|$ but free contents may hide a simple CFL.

### Quick example
$L=\{a^ib^jc^k : i=k\}$: push for each $a$, ignore $b$'s, pop for each $c$, accept on empty stack marker: DCFL. $L'=\{a^ib^jc^k: i=j=k\}$ needs two comparisons at once: not CFL (pump: $vxy$ touches at most two of the three blocks).

## Regular Language

### Key ideas
- Regular languages: accepted by DFA/NFA, described by regular expressions, generated by right-linear (or left-linear) grammars.
- Every finite language is regular. A regular language may contain non-regular (even undecidable) subsets: $\Sigma^*$ contains every language.

### Formulas and facts
- **Closed under**: union, intersection, complement, difference, concatenation, star, reversal, homomorphism, inverse homomorphism, quotient (by any language), prefix, suffix, substitution by regular languages, **finite** union/intersection.
- **Not closed under**: infinite union, infinite intersection, subset, superset.
- If $L_1, L_2$ regular and $L_3$ not regular: $L_1\cup L_3$, $L_1\cap L_3$, $L_1L_3$ may or may not be regular. But $\overline{L_3}$ is never regular, and $L_1 \triangle L_3$ (symmetric difference) is never regular.
- $L_1\cup L_2$ regular does **not** imply $L_1,L_2$ regular (e.g. $L$ and $\overline{L}$ give $\Sigma^*$).
- **Pumping lemma (regular)**: if $L$ is regular, there is $p\ge 1$ such that every $w\in L$ with $|w|\ge p$ splits $w=xyz$, $|xy|\le p$, $|y|\ge 1$, $xy^iz\in L$ for all $i\ge 0$ (including $i=0$).
- Any $p\ge$ (states of a DFA for $L$) is a pumping length; if $p$ works, every larger value works. For a finite language, (longest length $+1$) works vacuously.
- Minimal DFA of $L$ with $k$ states: $\overline{L}$ also has exactly $k$; $L^R$ can need up to $2^k$.

### How to solve
1. To prove non-regular: find infinitely many pairwise distinguishable prefixes (Myhill–Nerode), or pump; or use closure: intersect with a regular language (e.g. $a^*b^*$) to reach a known non-regular language.
2. To show regular: build a small DFA or regex; finite memory is the test.
3. Pumping-length questions: check whether every long enough string in $L$ can be pumped while staying in $L$, respecting $|xy|\le p$; the smallest valid $p$ is often larger than it looks because of short strings that cannot be pumped.
4. "Statement is always true" questions: try both $L=\emptyset$ / $\Sigma^*$ and a non-regular example.

### Common traps
- Languages that look like counting but are regular: $\{a^mb^n : m+n \text{ even}\}$, $\{w : \#_a(w) - \#_b(w) \equiv 0 \pmod 3\}$.
- Star can fix non-regularity: $\{a^p : p \text{ prime}\}$ is not regular, but its star is $\{a^n : n\ne 1\}$, which is regular.
- For languages with free parts like $\{x\,y\,x\}$, check whether choosing the shortest possible $x$ makes the condition trivial or finite-memory; often it does not, so reason carefully.
- Pumping lemma is necessary, not sufficient: some non-regular languages satisfy it.
- Comparing $|w|$ bounds: a language restricted to length $\le n$ is finite, hence regular.

### Quick example
$L=\{a^mb^n : m\ne n\}$. If $L$ were regular, $\overline{L}\cap a^*b^* = \{a^nb^n\}$ would be regular; it is not. So $L$ is not regular (it is CFL).

## Context Free Grammar

### Key ideas
- CFG $G=(V,T,P,S)$ with productions $A\to\alpha$, $\alpha\in(V\cup T)^*$.
- **Ambiguous**: some string has two parse trees (equivalently two leftmost, or two rightmost, derivations). A CFL is **inherently ambiguous** if every grammar for it is ambiguous.
- **CNF**: every rule is $A\to BC$ or $A\to a$ (plus $S\to\varepsilon$ if needed). **GNF**: $A\to a\alpha$ with $\alpha\in V^*$.

### Formulas and facts
- CNF: a string of length $n\ge 1$ is derived in exactly $2n-1$ steps ($n-1$ uses of $A\to BC$, $n$ uses of $A\to a$). The parse tree has $2n-1$ internal nodes.
- GNF: a string of length $n$ takes exactly $n$ steps.
- CNF parse trees are binary: if the longest root-to-leaf path has $h$ variables, the yield has at most $2^{h-1}$ terminals. Hence with $k$ variables, $p=2^{k}$ is a valid CFL pumping length.
- Remove left recursion: $A\to A\alpha \mid \beta$ becomes $A\to\beta A'$, $A'\to\alpha A' \mid \varepsilon$.
- Left factoring: $A\to\alpha\beta_1 \mid \alpha\beta_2$ becomes $A\to\alpha A'$, $A'\to\beta_1\mid\beta_2$.
- Simplification order: remove $\varepsilon$-productions, then unit productions, then useless symbols (non-generating first, then unreachable).
- Classic ambiguous grammars: $E\to E+E \mid E*E \mid id$; dangling else $S\to \text{if } E \text{ then } S \mid \text{if } E \text{ then } S \text{ else } S$; $S\to SS \mid \ldots$.

### How to solve
1. "What language does $G$ generate": derive a few short strings, look for invariants (e.g. relation between $\#_a$ and $\#_b$ preserved by every rule), then prove both directions roughly.
2. Ambiguity: find one string with two different trees; try strings where two rules overlap, or rules like $S\to SS$ / $S\to aS \mid aSbS$.
3. Count by structure: each rule application adds known numbers of symbols; set up equations.
4. Parser-construction questions on a grammar: see the Parsing note (FIRST/FOLLOW, items).

### Common traps
- Ambiguity of the grammar vs. of the language: an ambiguous grammar may generate a language that has an unambiguous grammar.
- Checking ambiguity is undecidable in general; for MCQs you only need one witness string.
- CNF step count is $2n-1$, not $2n$ or $n$.
- Removing left recursion does not remove ambiguity.

### Quick example
$S\to AB$, $A\to a$, $B\to BC \mid b$, $C\to c$ is in CNF. The string $abc$ ($n=3$): $S\Rightarrow AB\Rightarrow aB\Rightarrow aBC\Rightarrow abC\Rightarrow abc$: $5=2\cdot 3-1$ steps.

## Regular Expression

### Key ideas
- Built from $\emptyset$, $\varepsilon$, symbols, union ($+$), concatenation, star. Precedence: star > concatenation > union.
- Regex, finite automata and regular grammars are equivalent (Kleene's theorem). DFA to regex: state elimination or Arden's lemma.

### Formulas and facts
- $\emptyset^* = \varepsilon$, $\varepsilon^*=\varepsilon$, $r\emptyset=\emptyset$, $r+\emptyset=r$, $r\varepsilon=r$.
- $(r^*)^* = r^*$, $r^*r^*=r^*$, $(r+\varepsilon)^*=r^*$, $rr^* = r^*r = r^+$, $r^*=\varepsilon + r^+$.
- $(a+b)^* = (a^*b^*)^* = (a^*+b^*)^* = (a^*b)^*a^* = a^*(ba^*)^*$.
- $(ab)^*a = a(ba)^*$ (shifting rule). But $(a+b)^* \ne a^*+b^*$ and $(ab)^*\ne a^*b^*$.
- **Arden's lemma**: if $\varepsilon\notin L(P)$, the equation $R = Q + RP$ has the unique solution $R=QP^*$.
- Counting strings of length $n$: $0^*+1^*$ has 2 strings of each length $n\ge 1$; if two regexes overlap, use inclusion–exclusion.

### How to solve
1. Regex for a DFA: write one equation per state ($q = \sum$ (incoming state) $\cdot$ symbol, plus $\varepsilon$ for the start state), solve with Arden, union the final states. Or eliminate non-start, non-final states one by one.
2. Matching a DFA to an option: test $\varepsilon$, the shortest accepted strings, and a string that should be rejected. Eliminate options with one counterexample each.
3. For "all strings with property X" options, check both that every option string has X (soundness) and every X string is generated (completeness, try tricky ones like leading zeros or $\varepsilon$).

### Common traps
- Forgetting whether $\varepsilon$ belongs to the language.
- Assuming $(r+s)^* = r^*+s^*$.
- Extended regex notation (lexers): `?` means zero or one, `[A-Z]` a character class, `+` one or more.
- With $\varepsilon$-NFAs, compute $\varepsilon$-closures before reading off strings.

### Quick example
DFA: $A$ (start) $\xrightarrow{a} B$, $A\xrightarrow{b}A$, $B\xrightarrow{a}B$, $B\xrightarrow{b}A$, final $B$. Equations: $A=\varepsilon + Ab + Bb$, $B = Aa + Ba$. From the second, $B = Aa\,a^*$. Substitute: $A = \varepsilon + A(b + aa^*b)$, so $A=(b+a^+b)^*$ and $B=(b+a^+b)^*a^+$: strings ending in $a$, i.e. $(a+b)^*a$.

## Turing Machine

### Key ideas
- TM: finite control + infinite tape, can read/write and move L/R. On an input it accepts, rejects, or loops.
- $M$ **recognises** $L$ if it accepts exactly the strings of $L$ (may loop on others). $M$ **decides** $L$ if additionally it halts on every input (accepts $w\in L$, rejects $w\notin L$).
- Church–Turing thesis: TMs capture all effective computation.

### Formulas and facts
- Equivalent in power to a basic TM: multi-tape, multi-track, two-way infinite tape, nondeterministic TM, TM with stay option, PDA with two stacks, queue automaton, 2-counter machine.
- PDA with one stack $<$ TM. LBA (tape bounded by input length) accepts exactly the context-sensitive languages.
- Unrestricted (type 0) grammars generate exactly the RE languages; membership for them is undecidable.
- The set of all TMs is countable, so there are languages that are not RE.
- Simulating $M$ for a fixed number $k$ of steps always terminates, so "does $M$ halt/accept $w$ within $k$ steps" is decidable. In $k$ steps the head can read at most the first $k$ input cells.
- Simple Mealy/Moore FSM questions sometimes appear here: minimise by output-equivalence partitioning.

### How to solve
1. Decide which category the question asks: machine **behaviour on bounded steps** (decidable), **syntactic property of the encoding** like number of states (decidable), or **property of $L(M)$** (Rice's theorem, see Undecidability).
2. For RE vs not RE: can you confirm a "yes" instance by finite evidence (simulate and wait for acceptance, dovetailing over inputs)? Then RE.
3. For "TM decides $L$" restatements: it means halts on all inputs and accepts exactly $L$.

### Common traps
- Nondeterminism adds no power to TMs (unlike PDAs).
- "Halts within 100 steps" is decidable; "halts eventually" is not.
- "$M$ has at most 10 states" is a property of $M$, not $L(M)$: decidable.
- A recogniser for $L$ does not give one for $\overline{L}$.

### Quick example
$L_A=\{\langle M\rangle : M \text{ accepts some string of length} \le 5 \text{ within } 50 \text{ steps}\}$: finite simulation, decidable. $L_B=\{\langle M\rangle : M \text{ accepts some string}\}$: RE (dovetail all inputs), not recursive.

## Recursive Language

### Key ideas
- **Recursive (REC, decidable)**: some TM halts on every input and decides membership.
- **Recursively enumerable (RE)**: some TM accepts exactly $L$ (may loop on strings outside $L$). Equivalently, some TM enumerates $L$.
- **co-RE**: complement is RE.

### Formulas and facts
- $L$ is REC iff $L$ and $\overline{L}$ are both RE. So if $L$ is RE but not REC, $\overline{L}$ is not RE.
- Chomsky hierarchy:

| Type | Grammar | Machine | Language class |
|---|---|---|---|
| 0 | Unrestricted | Turing machine | RE |
| 1 | Context-sensitive | Linear bounded automaton | CSL |
| 2 | Context-free | Nondeterministic PDA | CFL |
| 3 | Regular (right/left linear) | Finite automaton | Regular |

- Strict chain: Regular $\subset$ DCFL $\subset$ CFL $\subset$ CSL $\subset$ REC $\subset$ RE $\subset$ all languages.
- REC closed under: union, intersection, complement, difference, concatenation, star, reversal, inverse homomorphism. Not closed under arbitrary homomorphism.
- RE closed under: union, intersection, concatenation, star, reversal, homomorphism, inverse homomorphism. **Not** under complement or difference.
- Countability: $\Sigma^*$, the set of TMs, the set of RE languages, the set of REC languages, the set of C programs are countably infinite; the set of all languages over $\Sigma$ ($2^{\Sigma^*}$) is uncountable.

### How to solve
1. Place each language in the hierarchy using the strongest machine needed.
2. For closure statements, separate REC from RE (complement is the key difference).
3. For "$\langle M\rangle$-languages" (encodings), use Rice's theorem or the RE/co-RE test (see Undecidability).
4. For countability questions, ask: can its members be listed as finite strings? Then countable.

### Common traps
- Every CSL is recursive, but not every recursive language is CSL.
- A language and its complement can both be non-RE.
- "Recursive" means decidable, not "defined by recursion".
- Uncountable sets are never RE classes; "the set of RE languages is uncountable" is false.

### Quick example
If $L$ is RE and $\overline{L}$ is RE, run both recognisers in parallel on $w$: exactly one accepts, so the combined machine always halts. Hence $L$ is recursive.

## Push-down Automata

### Key ideas
- PDA = NFA + one stack. A move depends on (state, input symbol or $\varepsilon$, top of stack), and replaces the top with a string.
- Notation $a, X\to\gamma$: read $a$, pop $X$, push $\gamma$ (leftmost symbol of $\gamma$ becomes the new top, by the usual convention; check the question's convention).
- NPDA accepts exactly the CFLs; DPDA accepts exactly the DCFLs.

### Formulas and facts
- For NPDA, acceptance by final state and by empty stack are equivalent in power.
- For DPDA, empty-stack acceptance gives only the prefix-free DCFLs; final-state acceptance gives all DCFLs. GATE "DPDA" means final-state acceptance unless stated.
- DPDA: for each (state, input, top) at most one move, and if an $\varepsilon$-move exists for (state, top) there is no input move for that pair.
- NPDA strictly more powerful than DPDA. PDA with two stacks equals a TM.
- Every regular language is a DCFL (a DFA is a DPDA that ignores its stack).

### How to solve
1. Trace the PDA on short inputs; write down what is pushed per input symbol and what must be popped. This usually reveals the count relation (e.g. one push per $a$, one pop per $b$).
2. Check the acceptance condition: final state only, empty stack, or both.
3. For "which language has a DPDA": a language needs nondeterminism if the machine must guess a midpoint (like $ww^R$) or which of two conditions to verify. Deterministic languages have a marker or a fixed checking order.

### Common traps
- Mixing up push order: pushing $AB$ puts $A$ on top (convention).
- Forgetting the bottom marker: some machines accept only when they see it again.
- Assuming $\varepsilon$-moves make a PDA nondeterministic: they are allowed in a DPDA if no input move competes.
- A language that is a union of two DCFLs may still be a DCFL; check directly.

### Quick example
$\{a^nb^{2n} : n\ge 0\}$: on $a$ push $AA$ (the first $a$ leaves the start state for a non-final $a$-reading state); on $b$ with top $A$ pop one $A$ (moving to a $b$-reading state); in that state, on $\varepsilon$ with bottom marker $\perp$ on top go to the final state; the start state is also final (for $n=0$), but no $a$ leads back to it, so $a$, $aa$, ... are not accepted. Deterministic, so it is a DCFL.

## Undecidability

### Key ideas
- A problem is decidable if some TM halts on every instance with the right yes/no answer.
- **Halting problem** $HALT=\{\langle M,w\rangle : M \text{ halts on } w\}$ is RE but not recursive; its complement is not RE. Same for $A_{TM}$ (accepts).
- Reduction: if $A\le_m B$ and $A$ is undecidable, then $B$ is undecidable; if $A$ is not RE, $B$ is not RE.

### Formulas and facts
- **Rice's theorem**: let $P$ be a set of RE languages that is **non-trivial** (some RE language is in $P$, some is not). Then $\{\langle M\rangle : L(M)\in P\}$ is undecidable. It applies only to properties of the **language** $L(M)$, not of the machine (states, steps, tape usage).
- Rice–Shapiro (for RE): if $\{\langle M\rangle : L(M)\in P\}$ is RE, then $P$ is monotone (if $L\in P$ and $L\subseteq L'$ then $L'\in P$). So "$L(M)=\emptyset$", "$L(M)$ finite", "$L(M)$ regular" are not RE; "$L(M)\ne\emptyset$", "$L(M)$ contains $w$" are RE.

| Problem | Regular | DCFL | CFL | CSL | REC | RE |
|---|---|---|---|---|---|---|
| Membership $w\in L$ | D | D | D | D | D | U |
| Emptiness $L=\emptyset$ | D | D | D | U | U | U |
| Finiteness | D | D | D | U | U | U |
| Equivalence $L_1=L_2$ | D | D | U | U | U | U |
| Containment $L_1\subseteq L_2$ | D | U | U | U | U | U |
| Universality $L=\Sigma^*$ | D | D | U | U | U | U |
| Disjointness $L_1\cap L_2=\emptyset$ | D | U | U | U | U | U |
| Is $L$ regular? | D | D | U | U | U | U |

(D = decidable, U = undecidable. DCFL equivalence is decidable by Sénizergues' theorem; many textbooks predating it mark it open.)
- Also undecidable: ambiguity of a CFG, Post Correspondence Problem, whether a CFG's complement is CFL, whether $L(G_1)\cap L(G_2)$ is CFL.
- Decidable for CFG: whether $L(G)$ is empty, finite, contains $w$ (CYK, $O(n^3)$).

### How to solve
1. Is the question about $L(M)$ only? Then Rice: non-trivial means undecidable.
2. About the machine's code or a bounded number of steps? Usually decidable.
3. RE or not: can a "yes" be confirmed in finite time? Then RE. Can a "no" be confirmed? Then co-RE. Both means decidable.
4. Grammar/automaton problems: look the class up in the table.

### Common traps
- Applying Rice to "M has 5 states" or "M halts in 10 steps" (not language properties).
- Trivial properties ("$L(M)$ is RE") are decidable (answer always yes).
- Equivalence is decidable for regular but not for CFL; emptiness is decidable for CFL but not for CSL.
- An undecidable problem can still be RE.

### Quick example
$\{\langle M\rangle : L(M) \text{ is infinite}\}$: non-trivial language property, so undecidable (in fact neither RE nor co-RE). $\{\langle M\rangle : M \text{ halts on } \varepsilon \text{ within } 100 \text{ steps}\}$: simulate 100 steps, decidable.

# Compiler Design

## Parsing

### Key ideas
- **Top-down** (recursive descent, predictive, LL(1)): builds a leftmost derivation. **Bottom-up** (shift-reduce, operator precedence, LR(0), SLR, LALR, CLR): builds a **rightmost derivation in reverse**.
- A **handle** is the right side of a production whose reduction is the next step of the reversed rightmost derivation.
- Ambiguous grammars are never LL(k) or LR(k).

### Formulas and facts
- **FIRST($\alpha$)**: terminals that can begin a string derived from $\alpha$, plus $\varepsilon$ if $\alpha\Rightarrow^*\varepsilon$.
- **FOLLOW($A$)**: terminals that can appear right after $A$ in a sentential form; put `$` in FOLLOW(start). For $B\to\alpha A\beta$: add FIRST($\beta$) $-\{\varepsilon\}$; if $\beta\Rightarrow^*\varepsilon$ (or $\beta$ empty), add FOLLOW($B$). FOLLOW never contains $\varepsilon$.
- **LL(1) table**: for $A\to\alpha$, put it in $M[A,a]$ for each $a\in$ FIRST($\alpha$); if $\varepsilon\in$ FIRST($\alpha$), also in $M[A,b]$ for each $b\in$ FOLLOW($A$) (including `$`). LL(1) iff no cell has two entries.
- LL(1) condition for $A\to\alpha\mid\beta$: FIRST($\alpha$) $\cap$ FIRST($\beta$) $=\emptyset$; at most one derives $\varepsilon$; if $\beta\Rightarrow^*\varepsilon$ then FIRST($\alpha$) $\cap$ FOLLOW($A$) $=\emptyset$. Left recursion or common prefixes break LL(1).
- **LR items**: LR(0) item $A\to\alpha\cdot\beta$. SLR reduces $A\to\alpha\cdot$ on FOLLOW($A$); CLR uses per-item lookaheads; LALR merges CLR states with identical cores.
- Conflicts: shift-reduce (a complete item and an item with a terminal after the dot in one state), reduce-reduce (two complete items with overlapping lookahead).
- Merging into LALR can create **reduce-reduce** conflicts but never a new shift-reduce conflict.
- States: LR(0) $=$ SLR $=$ LALR $\le$ CLR. Power: LR(0) $\subset$ SLR(1) $\subset$ LALR(1) $\subset$ CLR(1); LL(1) $\subset$ LR(1); LL(1) and LALR(1)/SLR(1) are incomparable.
- In a bottom-up parse, number of reductions $=$ number of production applications in the derivation $=$ internal nodes of the parse tree.
- Operator grammar: no $\varepsilon$-rule, no two adjacent non-terminals on a right side. Operator precedence parsing can work with some ambiguous grammars.
- Precedence/associativity from a grammar or tree: operators deeper (lower) in the tree bind tighter; a left-recursive rule $E\to E\,op\,T$ means left-associative.

### How to solve
1. Compute FIRST bottom-up from terminals, then FOLLOW iteratively until nothing changes.
2. Build the canonical LR(0) collection: closure of $S'\to\cdot S$, then GOTO on each symbol. Count states, look for complete items sharing a state with shift items.
3. For SLR conflicts, compare FOLLOW of the reduced non-terminal with the shift terminals. For CLR/LALR, track lookaheads.
4. For "number of reductions/shifts": shifts $=$ length of input; reductions $=$ steps of the derivation.

### Common traps
- Forgetting `$` in FOLLOW sets or $\varepsilon$ propagation through nullable symbols.
- Unambiguous does not mean LL(1) or SLR(1).
- LALR has the same number of states as SLR, not CLR.
- LR parsers trace a **rightmost** derivation (in reverse), not leftmost.

### Quick example
$E\to T E'$, $E'\to +TE' \mid \varepsilon$, $T\to id$. FIRST($E$) $=$ FIRST($T$) $=\{id\}$, FIRST($E'$) $=\{+,\varepsilon\}$. FOLLOW($E$) $=$ FOLLOW($E'$) $=$ {`$`}, FOLLOW($T$) $=\{+\}\cup$ {`$`}. Table: row $E'$ has $E'\to +TE'$ under $+$ and $E'\to\varepsilon$ under `$`; rows $E$ and $T$ have one entry each under $id$. No cell has two entries, so the grammar is LL(1).

## Syntax-directed Translation

### Key ideas
- SDD: a grammar plus attributes and semantic rules. SDT: semantic actions embedded in right sides.
- **Synthesized** attribute of $A$ (at node $A$ for production $A\to\alpha$) depends on children and $A$'s own attributes. **Inherited** attribute of a child depends on the parent and siblings.
- Terminals have only synthesized attributes (from the lexer).

### Formulas and facts
- **S-attributed**: only synthesized attributes. Evaluated in post-order (bottom-up); fits LR parsing (actions at reduce time).
- **L-attributed**: each inherited attribute of $X_j$ in $A\to X_1\ldots X_n$ depends only on inherited attributes of $A$ and attributes of $X_1,\ldots,X_{j-1}$ (left siblings), plus $X_j$'s own attributes without cycles. Evaluated in one depth-first left-to-right pass; fits LL parsing.
- Every S-attributed SDD is L-attributed. A rule using a **right** sibling (or the parent's synthesized attribute for a child's inherited one) is not L-attributed.
- Any acyclic dependency graph can be evaluated in a topological order; a cycle means no valid order.
- Actions at the end of a production run on reduction; an SDT printing operators after operands produces postfix.

### How to solve
1. For each rule, mark each assigned attribute as synthesized (left side gets it) or inherited (a right-side symbol gets it).
2. Check L-attributed rules: does any inherited attribute use something to its right or the parent's synthesized value?
3. For evaluation: draw the parse tree, compute attributes bottom-up (S) or left-to-right depth-first (L). For embedded actions, the output order is the order in which actions are reached in a depth-first left-to-right walk.
4. For "value computed": evaluate small subtrees first and note the operator each rule really applies (questions often redefine symbols like # or & to mean something unusual).

### Common traps
- Taking an operator's usual meaning instead of the semantic rule's meaning.
- Precedence and associativity come from the grammar's structure, not from the symbol.
- Inherited attribute that depends on a right sibling: not L-attributed, even if acyclic.
- Assuming any SDD with inherited attributes cannot be evaluated bottom-up: L-attributed ones can, with marker non-terminals.

### Quick example
$N\to N_1B$ {$N.v=2N_1.v+B.v$}, $N\to B$ {$N.v=B.v$}, $B\to 0$ {$B.v=0$}, $B\to 1$ {$B.v=1$}. For $101$: $1 \to 2\cdot1+0=2 \to 2\cdot2+1=5$. Only synthesized attributes, so S-attributed.

## Intermediate Code Generation

### Key ideas
- **Three-address code (TAC)**: at most one operator on the right, e.g. `t1 = b * c`, `if x < y goto L`.
- Representations: **quadruples** (op, arg1, arg2, result), **triples** (op, arg1, arg2; results named by position), **indirect triples** (list of pointers to triples, so code can be reordered). Others: syntax tree, DAG, postfix, SSA, CFG. (Tokens, parse table, symbol table are not IRs of the program.)
- **SSA**: each variable assigned exactly once; $\phi$ functions merge versions at join points.

### Formulas and facts
- **Leaders**: (1) the first instruction; (2) any target of a jump (conditional or not); (3) any instruction immediately after a jump. A **basic block** runs from a leader up to the next leader. Number of blocks $=$ number of leaders.
- **CFG**: edge $B_i\to B_j$ if $B_j$ can follow $B_i$ (fall-through or jump).
- **DAG** for a block: one node per distinct value; common sub-expressions share a node. Node count $=$ distinct leaves (initial values) + distinct operations.
- **Liveness** (backward, union): $\text{IN}[B]=\text{USE}[B]\cup(\text{OUT}[B]-\text{DEF}[B])$, $\text{OUT}[B]=\bigcup_{S\in succ(B)}\text{IN}[S]$. USE $=$ used before any definition in $B$.
- **Reaching definitions** (forward, union): $\text{OUT}=\text{GEN}\cup(\text{IN}-\text{KILL})$. **Available expressions** (forward, intersection) drive global CSE.
- Liveness is used for dead-code elimination and register allocation (interference graph).
- Local optimisations: constant folding and propagation, copy propagation, CSE, dead-code elimination, strength reduction ($x*2\to x+x$, multiplication in loops to addition), algebraic simplification. Loop optimisations: code motion of loop-invariant expressions, induction-variable elimination.
- Backpatching generates jumps for Boolean expressions and flow-of-control in one pass by filling targets later.

### How to solve
1. Basic blocks: mark leaders by the three rules, then count.
2. CSE: an expression $x\,op\,y$ is redundant at a point if it is computed on every path before it and neither $x$ nor $y$ is redefined in between.
3. Liveness: iterate backwards over blocks until IN/OUT stop changing; inside a block go statement by statement from the bottom.
4. Triples/quadruples: write TAC first, then fill the format; triples refer to earlier results by index.
5. SSA variable count: one new name per assignment (plus $\phi$ results).

### Common traps
- The instruction after a conditional jump is a leader too.
- An expression is not common if an operand is reassigned between the two computations.
- Liveness flows backwards; reaching definitions and available expressions flow forwards.
- A variable used and then defined in the same block is in USE; one defined then used is not.

### Quick example
`a = b*c; d = b*c + a; b = 4; e = b*c;` The second `b*c` reuses the first (DAG node shared); the third is not common because `b` changed. TAC: `t1=b*c; a=t1; t2=t1+a; d=t2; b=4; t3=b*c; e=t3`.

## Runtime Environment

### Key ideas
- Memory layout: code, static data (globals, `static` locals), stack (activation records), heap (dynamic allocation, `malloc`/`new`).
- **Activation record** (frame) fields: return value, actual parameters, control (dynamic) link to caller's frame, access (static) link for non-local names, saved machine status (return address, registers), local data, temporaries.
- **Activation tree**: one node per call; children in call order.

### Formulas and facts
- Sequence of calls = **preorder** traversal of the activation tree; sequence of returns = **postorder**. The stack at any moment holds the path from root to the current activation.
- Recursion requires a stack (one frame per live call); heap is not required for recursion.
- **Static (lexical) scoping**: a free name refers to the binding in the textually enclosing block (access links / displays). **Dynamic scoping**: the most recent active binding in the call chain (control links).
- Parameter passing:
  - **Value**: copy in; changes to formal do not affect actual.
  - **Reference**: formal aliases the actual's location.
  - **Value-result (copy-restore)**: copy in, work on local copy, copy back on return (order of copy-back matters when two formals alias one actual).
  - **Name**: textual substitution, re-evaluated at each use (like a thunk); differs from reference when the actual is an expression such as `a[i]` and `i` changes.
- Liveness questions also appear under this topic: $\text{IN}=\text{USE}\cup(\text{OUT}-\text{DEF})$, $\text{OUT}=\bigcup \text{IN}(\text{successors})$ (see Intermediate Code Generation).

### How to solve
1. For scoping, draw the nesting (static) and the call chain (dynamic) and resolve each free variable.
2. For parameter passing, trace with a table of memory locations; for value-result, record the copy-back order.
3. For activation trees, read call order from the code; preorder gives calls, postorder gives returns.

### Common traps
- Local variables of a recursive function live on the stack, not the heap; pointers returned by `malloc` point into the heap, while the pointer variable itself may be on the stack.
- Static scoping resolves by program text, not by who called the function.
- Call-by-name re-evaluates the argument at every use.
- Value-result and reference agree unless there is aliasing.

### Quick example
`void f(int x, int y){ x = x + 1; y = y + x; }` with `a = 2; f(a, a);`. By value: `a = 2`. By reference: `x=x+1` makes `a=3`, then `y=y+x` gives `a=6`. Value-result (copy back x then y): local x=3, y=5, final `a = 5`. By name: same as reference here, `a = 6`.

## Lexical Analysis

### Key ideas
- The lexer reads characters and emits **tokens** (token name + attribute, e.g. pointer to the symbol-table entry). It strips whitespace and comments and tracks line numbers.
- Token patterns are regular expressions; the lexer is a DFA built from them (e.g. by lex/flex).
- **Lexeme**: the actual character sequence matched.

### Formulas and facts
- **Longest match (maximal munch)**: take the longest prefix that matches any pattern. If two patterns match the same longest prefix, the one listed **first** wins (keywords are listed before identifiers).
- Token counting in C: each keyword, identifier, constant, operator, punctuation symbol is one token; a whole string literal `"..."` is one token; comments and whitespace produce none; `++`, `+=`, `->`, `<=` are single tokens.
- Lexical errors: characters not in the alphabet, an unterminated string or comment, malformed numbers. Misspelled keywords used as identifiers are not lexical errors (they are valid identifiers).
- The symbol table is created and used by all phases (lexer inserts names, semantic analysis adds types, code generation adds addresses), not only lexing and parsing. Common implementation: hash table.

### How to solve
1. Tokenise the input from left to right, always taking the longest possible match, and break ties by rule order.
2. For pattern-based questions, at each step check every pattern's longest match and record which token wins.
3. For error-classification, ask whether the character stream itself is invalid (lexical) or only the token order (syntax).

### Common traps
- `a+++b` is `a ++ + b`, not `a + ++ b`.
- A string literal containing spaces or semicolons is still one token.
- Comment text is not tokenised.
- Longest match can make the lexer reject an input that a different split would accept.

### Quick example
`int x = a+++b; // done` gives `int`, `x`, `=`, `a`, `++`, `+`, `b`, `;`: 8 tokens; the comment gives none.

## Compiler Phases (mixed)

### Key ideas
- Phases in order: lexical analysis $\to$ syntax analysis $\to$ semantic analysis $\to$ intermediate code generation $\to$ (machine-independent) code optimisation $\to$ code generation $\to$ (machine-dependent) optimisation. Symbol table and error handler interact with all phases.
- **Front end** (analysis, machine-independent): lexical, syntax, semantic, IR generation. **Back end** (synthesis, target-dependent): code generation and target-specific optimisation.

### Formulas and facts
| Phase | Input to output | Detects |
|---|---|---|
| Lexical | characters to tokens | illegal characters, unterminated strings/comments |
| Syntax | tokens to parse tree / AST | wrong token order: missing `;`, unbalanced brackets, keyword misuse |
| Semantic | AST to annotated AST | undeclared names, type mismatch, wrong argument count, redeclaration |
| IR generation | annotated AST to TAC/IR | (none usually) |
| Optimisation | IR to better IR | (none) |
| Code generation | IR to target code | (none) |

- Runtime errors (division by zero, null dereference, out-of-bounds) are not caught at compile time in general.
- Linker errors (undefined function body) are not compiler-phase errors.

### How to solve
1. Ask what the earliest phase is that sees the problem: invalid character stream (lexical), invalid structure by the grammar (syntax), valid structure but meaningless (semantic).
2. Remember C's grammar treats any identifier as an identifier; whether it is a declared type or variable is checked later.

### Common traps
- Type errors are semantic, not syntax.
- Matching phase to output: lexer gives tokens, parser gives the syntax tree, semantic gives the annotated tree, IR gen gives TAC.
- Code optimisation is optional; code generation is not.

### Quick example
`int x = 5 @ 3;` is lexical (`@` is not a C token). `int x = 5 3;` is syntax (two constants in a row). `int x = y;` with `y` undeclared is semantic.
