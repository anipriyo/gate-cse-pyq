# Engineering Mathematics

## Probability and Statistics

### Key ideas
- Sample space $S$, events are subsets. For equally likely outcomes $P(A)=\frac{\lvert A\rvert}{\lvert S\rvert}$.
- A random variable (RV) maps outcomes to numbers. Discrete RVs have a pmf $p(x)$, continuous RVs a pdf $f(x)$ with $\int f = 1$ and $P(a\le X\le b)=\int_a^b f(x)\,dx$ (so $P(X=a)=0$).
- $A,B$ independent iff $P(A\cap B)=P(A)P(B)$. Mutually exclusive ($A\cap B=\emptyset$) is a different thing.

### Formulas and facts
- $P(A\cup B)=P(A)+P(B)-P(A\cap B)$; $P(A\mid B)=\frac{P(A\cap B)}{P(B)}$.
- Total probability: $P(B)=\sum_i P(B\mid A_i)P(A_i)$ for a partition $\{A_i\}$. Bayes: $P(A_i\mid B)=\frac{P(B\mid A_i)P(A_i)}{\sum_j P(B\mid A_j)P(A_j)}$.
- $E[aX+bY+c]=aE[X]+bE[Y]+c$ always (no independence needed). $\mathrm{Var}(X)=E[X^2]-(E[X])^2$, $\mathrm{Var}(aX+b)=a^2\mathrm{Var}(X)$.
- $\mathrm{Cov}(X,Y)=E[XY]-E[X]E[Y]$; $\mathrm{Var}(X+Y)=\mathrm{Var}X+\mathrm{Var}Y+2\mathrm{Cov}(X,Y)$. Independent implies $\mathrm{Cov}=0$, not conversely. $\mathrm{Cov}(X,Y)^2\le \mathrm{Var}X\cdot\mathrm{Var}Y$.

| Distribution | pmf / pdf | Mean | Variance |
|---|---|---|---|
| Binomial$(n,p)$ | $\binom{n}{k}p^k(1-p)^{n-k}$ | $np$ | $np(1-p)$ |
| Poisson$(\lambda)$ | $e^{-\lambda}\lambda^k/k!$ | $\lambda$ | $\lambda$ |
| Geometric (trials to 1st success) | $(1-p)^{k-1}p$ | $1/p$ | $(1-p)/p^2$ |
| Uniform$(a,b)$ | $\frac{1}{b-a}$ | $\frac{a+b}{2}$ | $\frac{(b-a)^2}{12}$ |
| Exponential (rate $\lambda$) | $\lambda e^{-\lambda x},\ x\ge0$ | $1/\lambda$ | $1/\lambda^2$ |
| Normal$(\mu,\sigma^2)$ | $\frac{1}{\sigma\sqrt{2\pi}}e^{-(x-\mu)^2/(2\sigma^2)}$ | $\mu$ | $\sigma^2$ |

- Exponential: $P(X>t)=e^{-\lambda t}$, memoryless $P(X>s+t\mid X>s)=P(X>t)$. Median $=\frac{\ln 2}{\lambda}$.
- Normal: symmetric, mean = median = mode $=\mu$; about 68/95/99.7% within $1\sigma/2\sigma/3\sigma$. $Z=(X-\mu)/\sigma$.
- Discrete uniform on $\{1..n\}$: mean $\frac{n+1}{2}$, variance $\frac{n^2-1}{12}$.
- Data: median = middle value after sorting (even count: average of the two middle); mode = most frequent; SD $=\sqrt{\text{variance}}$ (population divides by $n$, sample by $n-1$).

### How to solve
1. Write the sample space or tree; for sequential draws multiply conditional probabilities along branches.
2. "Given that ..." means restrict the sample space: use $P(A\mid B)$.
3. Unknown constant in a pdf: set total integral to 1 first.
4. Expected counts: write the count as a sum of indicators and use linearity.
5. Continuous uniform: probability = favourable length / total length; turn the condition (e.g. a discriminant $\ge0$) into an interval first.
6. "Play until someone wins / repeat on tie": use a geometric series or $p=a+tp\Rightarrow p=\frac{a}{1-t}$.

### Common traps
- "Exponential with parameter $\lambda$" usually means rate $\lambda$ (mean $1/\lambda$); read the question's convention.
- Reading $\sigma$ from a normal pdf: the exponent has $2\sigma^2$ in the denominator, not $\sigma^2$.
- Without replacement, draws are dependent; with replacement, independent.
- $P(A\mid B)\ne P(B\mid A)$; pairwise independence does not imply mutual independence.
- $\mathrm{Var}(X-Y)=\mathrm{Var}X+\mathrm{Var}Y-2\mathrm{Cov}$ (plus, not minus, for the variances).

### Quick example
A disease has prevalence 1%. A test detects it with probability 0.9 and gives a false positive with probability 0.05. $P(D\mid +)=\frac{0.9\times0.01}{0.9\times0.01+0.05\times0.99}=\frac{0.009}{0.0585}\approx0.154$.

## Linear Algebra

### Key ideas
- Rank = number of linearly independent rows = columns = number of pivots in echelon form.
- For an $m\times n$ matrix: rank + nullity $=n$ (number of columns / unknowns).
- $\lambda$ is an eigenvalue of $A$ if $Av=\lambda v$ for some $v\ne0$, i.e. $\det(A-\lambda I)=0$. Every non-zero multiple of an eigenvector is an eigenvector.

### Formulas and facts
- $Ax=b$ is consistent iff $\mathrm{rank}(A)=\mathrm{rank}[A\mid b]$. Unique solution iff this rank $=n$; otherwise infinitely many (over $\mathbb{R}$, never "exactly 2").
- $Ax=0$ always has $x=0$; non-trivial solutions iff rank $<n$ (always when $m<n$).
- Square $A$: invertible $\iff \det A\ne0 \iff$ rank $n \iff$ 0 is not an eigenvalue.
- $\det(AB)=\det A\det B$, $\det A^T=\det A$, $\det A^{-1}=1/\det A$, $\det(kA)=k^n\det A$ for $n\times n$.
- Row operations: swap two rows flips the sign; scale a row by $k$ multiplies det by $k$; adding a multiple of one row to another leaves det unchanged.
- $\mathrm{rank}(AB)\le\min(\mathrm{rank}A,\mathrm{rank}B)$; $\mathrm{rank}(A+B)\le\mathrm{rank}A+\mathrm{rank}B$. If $A$ is $m\times n$, $B$ is $n\times m$ with $m>n$, then $AB$ ($m\times m$) is singular.
- $uv^T$ (non-zero $u,v$) has rank 1; its eigenvalues are $v^Tu$ and $0$ (repeated $n-1$ times).
- Sum of eigenvalues = trace; product = det (counted with algebraic multiplicity).
- If $A$ has eigenvalue $\lambda$: $A^k\to\lambda^k$, $A^{-1}\to1/\lambda$, $A+cI\to\lambda+c$, $p(A)\to p(\lambda)$, same eigenvector. $A^T$ has the same eigenvalues.
- Triangular/diagonal: eigenvalues are the diagonal entries.
- Real symmetric: real eigenvalues, eigenvectors of distinct eigenvalues orthogonal, always diagonalisable.
- $1\le$ geometric multiplicity $\le$ algebraic multiplicity. Diagonalisable iff they are equal for every eigenvalue; $n$ distinct eigenvalues suffices.
- Cayley–Hamilton: $A$ satisfies its characteristic polynomial. For $2\times2$: $A^2=(\mathrm{tr}A)A-(\det A)I$.
- Special: idempotent ($A^2=A$) eigenvalues in $\{0,1\}$; involutory ($A^2=I$) in $\{\pm1\}$; nilpotent all $0$; orthogonal $\lvert\lambda\rvert=1$, $\det=\pm1$. All-ones $n\times n$ matrix $J$: eigenvalues $n$ (once) and $0$ ($n-1$ times).
- Vandermonde determinant (rows $1,x_i,x_i^2,\dots$): $\prod_{i<j}(x_j-x_i)$.

### LU decomposition
$A=LU$, $L$ lower, $U$ upper triangular. Doolittle convention: $L$ has 1s on the diagonal and the Gaussian-elimination multipliers $l_{ij}$ below it; $U$ is the echelon form. (Crout puts the 1s on $U$'s diagonal instead.) Solve $Ax=b$ as $Ly=b$ (forward substitution), then $Ux=y$ (back substitution). For invertible $A$, exists without pivoting iff no zero pivot appears.

### How to solve
1. Eigenvalue questions: try trace/det/triangular/rank-1 shortcuts before expanding $\det(A-\lambda I)$.
2. To test a candidate eigenvector, just compute $Av$ and check it is a multiple of $v$.
3. Parameter questions ("for which $a$ no / infinitely many solutions"): find where $\det=0$, then compare ranks of $A$ and $[A\mid b]$ at those values.
4. Large powers: diagonalise, or use Cayley–Hamilton to reduce.

### Common traps
- Rank–nullity uses the number of columns, not rows.
- A repeated eigenvalue does not mean "not diagonalisable"; check the eigenvectors.
- $\det(A+B)\ne\det A+\det B$; $\det(2A)=2^n\det A$, not $2\det A$.
- Swapping/permuting columns of a matrix may change the sign of det; count the transpositions.

### Quick example
$A=\begin{pmatrix}2&1&1\\4&3&3\\8&7&9\end{pmatrix}$. Multipliers $l_{21}=2$, $l_{31}=4$ give rows $(0,1,1)$, $(0,3,5)$; then $l_{32}=3$ gives $(0,0,2)$. So $L=\begin{pmatrix}1&0&0\\2&1&0\\4&3&1\end{pmatrix}$, $U=\begin{pmatrix}2&1&1\\0&1&1\\0&0&2\end{pmatrix}$, and $\det A=2\cdot1\cdot2=4$.

## Graph Theory

### Key ideas
- Simple graph: no loops, no multi-edges. $n$ vertices, $m$ edges. Degree $\deg(v)$; $\Delta$ = max degree, $\delta$ = min degree.
- Tree: connected, acyclic, $m=n-1$. Forest with $k$ components: $m=n-k$ (so a DFS/BFS forest with $e$ edges on $n$ vertices has $n-e$ components).
- Bipartite $\iff$ no odd cycle $\iff$ 2-colourable (if it has an edge).

### Formulas and facts
- Handshake: $\sum\deg(v)=2m$; number of odd-degree vertices is even.
- Max edges: simple graph $\binom{n}{2}$; disconnected $\binom{n-1}{2}$; with $k$ components $\binom{n-k+1}{2}$. Connected needs $\ge n-1$.
- Labelled counts: simple graphs on $n$ vertices $2^{\binom n2}$; labelled trees $n^{n-2}$ (Cayley).
- Euler's formula (connected planar): $n-m+f=2$ (outer face counted). With $k$ components: $n-m+f=k+1$.
- Simple planar, $n\ge3$: $m\le3n-6$; if also no triangles: $m\le2n-4$. $K_5$ and $K_{3,3}$ are non-planar (Kuratowski: planar iff no subdivision of either). Every simple planar graph has a vertex of degree $\le5$.
- Euler circuit: connected (ignoring isolated vertices) and all degrees even. Euler path (not circuit): connected and exactly 2 odd vertices.
- Distinct Hamiltonian cycles in $K_n$ ($n\ge3$): $\frac{(n-1)!}{2}$. Dirac: $\delta\ge n/2$ ($n\ge3$) implies Hamiltonian.
- Colouring: $\omega\le\chi\le\Delta+1$; Brooks (connected $G$): $\chi\le\Delta$ unless the graph is complete or an odd cycle. $\chi\ge n/\alpha$. $\chi(K_n)=n$, even cycle 2, odd cycle 3, planar $\le4$, $K_{m,n}$ is 2. A vertex adjacent to all others needs its own colour: $\chi(G+\text{universal vertex})=\chi(G)+1$.
- Independence/cover (Gallai): $\alpha+\beta=n$ ($\beta$ = min vertex cover). Complement of a vertex cover is an independent set.
- Matching: König, bipartite: max matching = min vertex cover. Perfect matchings in $K_{2k}$: $(2k-1)!!=\frac{(2k)!}{2^k k!}$. Hall: bipartite $X$-saturating matching iff $\lvert N(S)\rvert\ge\lvert S\rvert$ for all $S\subseteq X$. When counting "matchings" in general, the empty matching usually counts too.
- Connectivity: $\kappa\le\lambda\le\delta$ (vertex $\le$ edge connectivity $\le$ min degree).
- Adjacency matrix $A$ (simple undirected): symmetric, zero diagonal, real eigenvalues summing to 0. $(A^k)_{ij}$ = number of walks of length $k$ from $i$ to $j$. $\mathrm{tr}(A^2)=2m$, $\mathrm{tr}(A^3)=6\times$(number of triangles).

### How to solve
1. Count/structure questions: handshake + Euler formula + the edge bounds usually suffice.
2. Chromatic number: find a clique or odd cycle for the lower bound, then exhibit a colouring for the upper bound.
3. Planarity: check $m\le3n-6$ (or $2n-4$ if bipartite/triangle-free); a violation proves non-planar, but satisfying it proves nothing.
4. Counting matchings/structures on paths or cycles: set up a recurrence on the last vertex.

### Common traps
- $m\le3n-6$ is necessary, not sufficient ($K_{3,3}$ satisfies it but is non-planar).
- Hamiltonian cycles: decide if rotations and reversals count as the same (standard answer divides by $2n$).
- Walks in $A^k$ may repeat vertices; they are not paths.
- Euler's formula needs the graph connected; otherwise use $k+1$.
- Isolated vertices do not break an Euler circuit condition.

### Quick example
A connected planar graph has 12 vertices, all of degree 3. Then $m=\frac{36}{2}=18$ and $f=2-n+m=8$.

## Calculus

### Key ideas
- $\lim_{x\to a}f(x)=L$ exists iff left and right limits both equal $L$.
- Continuous at $a$: limit exists and equals $f(a)$. Differentiable at $a$: left and right derivatives exist (finite) and are equal. Differentiable implies continuous, not conversely ($\lvert x\rvert$ at 0).
- Definite integral = signed area; the Fundamental Theorem links it to antiderivatives.

### Formulas and facts
- Standard limits ($x\to0$): $\frac{\sin x}{x}\to1$, $\frac{e^x-1}{x}\to1$, $\frac{a^x-1}{x}\to\ln a$, $\frac{\ln(1+x)}{x}\to1$, $(1+x)^{1/x}\to e$, $\frac{1-\cos x}{x^2}\to\frac12$.
- L'Hôpital: for $\frac00$ or $\frac{\infty}{\infty}$, $\lim\frac fg=\lim\frac{f'}{g'}$ (if the latter exists).
- Series: $e^x=\sum\frac{x^n}{n!}$, $\sin x=x-\frac{x^3}{6}+\dots$, $\cos x=1-\frac{x^2}{2}+\dots$, $\ln(1+x)=x-\frac{x^2}{2}+\dots$, $\frac1{1-x}=\sum x^n$ ($\lvert x\rvert<1$).
- Rolle: $f$ continuous on $[a,b]$, differentiable on $(a,b)$, $f(a)=f(b)$ gives $c\in(a,b)$ with $f'(c)=0$. MVT: $f'(c)=\frac{f(b)-f(a)}{b-a}$.
- Extrema: critical points $f'(x)=0$ (or undefined). $f''<0$ local max, $f''>0$ local min. On a closed interval also check the endpoints. Inflection: $f''$ changes sign.
- Increasing where $f'>0$. Convex where $f''\ge0$.
- Integration: by parts $\int u\,dv=uv-\int v\,du$; substitution. $\int_{-a}^{a}f=0$ for odd $f$, $=2\int_0^a f$ for even $f$. $\int_0^a f(x)dx=\int_0^a f(a-x)dx$.
- Leibniz: $\frac{d}{dx}\int_{a}^{g(x)}f(t)\,dt=f(g(x))\,g'(x)$.
- Multiple integrals over boxes with separable integrands factor: $\iiint g(x)h(y)k(z)=\int g\int h\int k$.

### How to solve
1. Limits: substitute first; if indeterminate, factor, rationalise (multiply by the conjugate), use standard limits/series, then L'Hôpital.
2. Continuity/differentiability of piecewise or $\lvert x\rvert$-type functions: rewrite piecewise, then match values (continuity) and one-sided derivatives (differentiability) at the joints; this gives equations for unknown constants.
3. Max/min: find critical points, classify with $f''$ or sign of $f'$, compare with endpoint values.
4. Integrals over symmetric limits: split into odd and even parts first.

### Common traps
- $\sqrt{x^2}=\lvert x\rvert$; one-sided limits at 0 with $\sqrt x$ or $\lvert x\rvert$.
- A local max is not necessarily the global max on an interval.
- $f'(c)=0$ does not guarantee an extremum ($x^3$ at 0).
- Trig in calculus uses radians.
- Rolle/MVT need both continuity on the closed and differentiability on the open interval.

### Quick example
$\lim_{x\to0}\frac{e^{3x}-1}{\sin 2x}=\lim\frac{3x}{2x}=\frac32$. And $\int_0^1 xe^x\,dx=[xe^x]_0^1-\int_0^1e^x\,dx=e-(e-1)=1$.

## Propositional Logic

### Key ideas
- Tautology: true under every assignment (valid). Contradiction: always false. Satisfiable: true under some assignment. $\varphi$ is valid iff $\neg\varphi$ is unsatisfiable.
- $p\to q$ is false only when $p=T,q=F$. $p\to q\equiv\neg p\lor q$.
- First-order (predicate) logic adds variables, predicates and quantifiers $\forall,\exists$ over a domain.

### Formulas and facts
- Contrapositive $\neg q\to\neg p$ is equivalent to $p\to q$; converse $q\to p$ and inverse $\neg p\to\neg q$ are equivalent to each other, not to $p\to q$.
- English: "$p$ only if $q$" = $p\to q$; "$p$ if $q$" = $q\to p$; "$q$ is necessary for $p$" = $p\to q$; "$p$ unless $q$" = $\neg q\to p\equiv p\lor q$.
- Useful equivalences: $(p\land q)\to r\equiv p\to(q\to r)$; $(p\to q)\land(p\to r)\equiv p\to(q\land r)$; $(p\to r)\land(q\to r)\equiv(p\lor q)\to r$; $p\leftrightarrow q\equiv(p\to q)\land(q\to p)$; absorption $p\lor(p\land q)\equiv p$.
- Inference: modus ponens, modus tollens, hypothetical syllogism, disjunctive syllogism ($p\lor q,\neg p\vdash q$), resolution ($p\lor q,\neg p\lor r\vdash q\lor r$).
- Functionally complete: $\{\text{NAND}\}$, $\{\text{NOR}\}$, $\{\neg,\land\}$, $\{\neg,\lor\}$, $\{\neg,\to\}$, $\{\to,F\}$. Not complete: $\{\land,\lor\}$, $\{\to\}$, $\{\land,\lor,\to,\leftrightarrow\}$ (none can produce F from all-T inputs).

### First-order logic
- $\neg\forall x\,P(x)\equiv\exists x\,\neg P(x)$; $\neg\exists x\,P(x)\equiv\forall x\,\neg P(x)$.
- $\forall$ distributes over $\land$; $\exists$ distributes over $\lor$. Only one direction holds for the other pairs: $\forall xP\lor\forall xQ\Rightarrow\forall x(P\lor Q)$; $\exists x(P\land Q)\Rightarrow\exists xP\land\exists xQ$.
- $\exists x\forall y\,P(x,y)\Rightarrow\forall y\exists x\,P(x,y)$ is valid; the converse is not.
- If $W$ has no free $x$: $\forall x(W\to P(x))\equiv W\to\forall xP(x)$; $\forall x(P(x)\to W)\equiv\exists xP(x)\to W$; $\exists x(P(x)\to W)\equiv\forall xP(x)\to W$.
- Translation: "all $A$ are $B$" $\forall x(A(x)\to B(x))$; "some $A$ is $B$" $\exists x(A(x)\land B(x))$. "Exactly one $x$ with $P$": $\exists x\,(P(x)\land\forall y(P(y)\to y=x))$.

### How to solve
1. To test a tautology, try to make it false: set the main implication's antecedent T and consequent F and look for a consistent assignment.
2. For equivalence options, convert everything to $\neg,\land,\lor$ and simplify.
3. FOL validity: look for a small counter-model (domain of 2 elements usually enough) to kill invalid options.
4. Translations: check each option on a concrete situation where the English sentence is true and one where it is false.

### Common traps
- $\exists x(A\to B)$ is almost always true (any $x$ with $\neg A$); "some $A$ is $B$" needs $\land$.
- $\forall x(A\land B)$ for "all $A$ are $B$" wrongly claims everything is $A$.
- Quantifier order matters: $\forall x\exists y$ vs $\exists y\forall x$.
- $p\to q$ is true when $p$ is false (vacuous truth).
- Negating $p\to q$ gives $p\land\neg q$, not $\neg p\to\neg q$.

### Quick example
Is $((p\to q)\land(q\to r))\to(p\to r)$ a tautology? To falsify it we need $p=T$, $r=F$; then $p\to q$ forces $q=T$, and $q\to r$ becomes $F$. No falsifying assignment, so it is a tautology.

## Group Theory

### Key ideas
- Group $(G,*)$: closure, associativity, identity, inverses. Abelian if also commutative. Semigroup: closure + associativity; monoid: semigroup + identity.
- Order of $G$ = $\lvert G\rvert$; order of element $a$ = least $k\ge1$ with $a^k=e$.
- Cyclic group: generated by one element; $\mathbb{Z}_n$ under addition mod $n$ is the model.

### Formulas and facts
- Identity and inverses are unique; $(ab)^{-1}=b^{-1}a^{-1}$; cancellation laws hold.
- Lagrange: for a subgroup $H$ of finite $G$, $\lvert H\rvert$ divides $\lvert G\rvert$; order of every element divides $\lvert G\rvert$. So a proper subgroup has index $\ge2$, in fact $\lvert H\rvert\le\lvert G\rvert/p$ with $p$ the smallest prime dividing $\lvert G\rvert$ (achieved, e.g., in cyclic groups).
- Converse of Lagrange fails in general, but Cauchy holds: every prime $p$ dividing $\lvert G\rvert$ has an element of order $p$.
- Groups of prime order are cyclic (hence abelian). Groups of order $\le5$ are abelian. Order 6: $\mathbb{Z}_6$ or $S_3$ (non-abelian).
- In $\mathbb{Z}_n$: generators are $k$ with $\gcd(k,n)=1$, so $\varphi(n)$ of them; order of $k$ is $n/\gcd(k,n)$; exactly one subgroup for each divisor $d$ of $n$, with $\varphi(d)$ elements of order $d$.
- Every subgroup of a cyclic group is cyclic. Every cyclic group is abelian.
- If $a^2=e$ for all $a$, then $G$ is abelian.
- Subgroup test: $H\ne\emptyset$ and $ab^{-1}\in H$ for $a,b\in H$ (for finite $H$, closure alone suffices). Intersection of subgroups is a subgroup; union is a subgroup only if one contains the other.

### How to solve
1. Custom operation questions: check closure, then associativity by expanding $a*(b*c)$ and $(a*b)*c$, then solve $a*e=a$ for the identity, then $a*a'=e$ for the inverse and check it stays in the set.
2. Subgroup sizes: list divisors of $\lvert G\rvert$; Lagrange rules out the rest.
3. Element orders in $\mathbb{Z}_n$: use $n/\gcd(k,n)$ and $\varphi$.
4. Sets of functions under composition: only bijections have inverses.

### Common traps
- Identity must work on both sides; for non-commutative operations check $e*a$ and $a*e$.
- Naturals/positive integers often lack an identity or inverses (e.g. under $+$ on positive integers).
- A divisor of $\lvert G\rvert$ need not be the order of a subgroup in a non-cyclic group.
- Associativity fails for operations like $a-b$ or $a+2b$; test it, don't assume.

### Quick example
On $\mathbb{Z}$ define $a*b=a+b+1$. Associative: both groupings give $a+b+c+2$. Identity $e$: $a+e+1=a\Rightarrow e=-1$. Inverse: $a+a'+1=-1\Rightarrow a'=-a-2$. It is an abelian group.

## Combinatorics

### Key ideas
- Sum rule (either/or) and product rule (step by step). Order matters: permutations; order irrelevant: combinations.
- Inclusion–exclusion counts "at least one"/"none" conditions.
- Recurrences and generating functions encode sequences.

### Formulas and facts
- $P(n,r)=\frac{n!}{(n-r)!}$, $\binom nr=\frac{n!}{r!(n-r)!}$. Multiset permutations: $\frac{n!}{n_1!n_2!\cdots}$.
- Distributing $n$ objects into $k$ boxes:

| Objects | Boxes | Any | Each box non-empty |
|---|---|---|---|
| identical | distinct | $\binom{n+k-1}{k-1}$ | $\binom{n-1}{k-1}$ |
| distinct | distinct | $k^n$ | $\sum_{i=0}^{k}(-1)^i\binom ki(k-i)^n=k!\,S(n,k)$ |
| distinct | identical | $\sum_{j\le k}S(n,j)$ | $S(n,k)$ (Stirling 2nd kind) |
| identical | identical | partitions of $n$ into $\le k$ parts | partitions into exactly $k$ parts |

- Derangements: $D_n=n!\sum_{i=0}^n\frac{(-1)^i}{i!}$, $D_n=(n-1)(D_{n-1}+D_{n-2})$; $D_1..D_5=0,1,2,9,44$. With repeated items, use inclusion–exclusion on positions directly.
- Catalan $C_n=\frac{1}{n+1}\binom{2n}{n}$: 1, 1, 2, 5, 14, 42 (BSTs on $n$ keys, balanced parentheses).
- Pigeonhole: $N$ items in $k$ boxes force a box with $\ge\lceil N/k\rceil$.
- Linear homogeneous recurrence $a_n=c_1a_{n-1}+c_2a_{n-2}$: roots of $r^2=c_1r+c_2$. Distinct roots: $A r_1^n+Br_2^n$; repeated root $r$: $(A+Bn)r^n$. Non-homogeneous: add a particular solution (try the form of the forcing term; multiply by $n$ if it clashes with a root).
- Generating functions: $\frac1{1-x}=\sum x^n$, $\frac1{1-ax}=\sum a^nx^n$, $\frac{1}{(1-x)^2}=\sum(n+1)x^n$, $\frac{x}{(1-x)^2}=\sum nx^n$, $\frac1{(1-x)^k}=\sum\binom{n+k-1}{k-1}x^n$.

### How to solve
1. Decide: distinct or identical objects, distinct or identical boxes, empty allowed or not; then use the table.
2. "At least one of each"/"none in original place": inclusion–exclusion over the bad events.
3. Recurrence questions: compute the first few terms by hand; they often reveal the pattern or kill options.
4. Generating function of $a_n=\alpha n+\beta$: $\alpha\frac{x}{(1-x)^2}+\beta\frac{1}{1-x}$, then combine.

### Common traps
- Identical boxes: don't divide $k^n$ by $k!$ (wrong when boxes can be empty or contents coincide).
- Check whether the sequence index starts at 0 or 1 before matching a generating function.
- Stars and bars counts non-negative solutions; shift variables for lower bounds.
- Inclusion–exclusion signs alternate; don't stop after the first correction term.

### Quick example
$a_n=5a_{n-1}-6a_{n-2}$, $a_0=0,a_1=1$. Roots 2 and 3: $a_n=A2^n+B3^n$, $A+B=0$, $2A+3B=1\Rightarrow B=1,A=-1$, so $a_n=3^n-2^n$. Generating function of $a_n=3n+1$: $\frac{3x}{(1-x)^2}+\frac1{1-x}=\frac{1+2x}{(1-x)^2}$.

## Set Theory

### Key ideas
- Set operations: $\cup,\cap$, difference $A-B$, complement, symmetric difference $A\Delta B=(A-B)\cup(B-A)$.
- Power set $2^X$ has $2^{\lvert X\rvert}$ elements. Cartesian product $\lvert A\times B\rvert=\lvert A\rvert\lvert B\rvert$.
- Countable = finite or in bijection with $\mathbb{N}$; otherwise uncountable.

### Formulas and facts
- $\lvert A\cup B\rvert=\lvert A\rvert+\lvert B\rvert-\lvert A\cap B\rvert$; three sets add back $\lvert A\cap B\cap C\rvert$.
- De Morgan: $\overline{A\cup B}=\bar A\cap\bar B$. Distributive laws hold both ways.
- $\Delta$ is commutative and associative, $A\Delta\emptyset=A$, $A\Delta A=\emptyset$, and $\cap$ distributes over $\Delta$.
- Countable: $\mathbb{N},\mathbb{Z},\mathbb{Q}$, $\mathbb{N}^k$ for finite $k$, finite subsets of $\mathbb{N}$, finite strings over a finite (or countable) alphabet, programs/Turing machines, a countable union of countable sets.
- Uncountable: $\mathbb{R}$, any interval $(a,b)$, $2^{\mathbb{N}}$, functions $\mathbb{N}\to\{0,1\}$ (infinite binary sequences), irrationals. Cantor: $\lvert 2^X\rvert>\lvert X\rvert$ for every $X$.
- Subset of a countable set is countable; a set containing an uncountable subset is uncountable.

### How to solve
1. Counting tuples of subsets: decide independently for each element which "state" it is in, then raise the number of states to the power $n$.
2. Double counting: count pairs (element, set) by fixing the element first.
3. Countability: build an injection into $\mathbb{N}$ (or a known countable set), or a surjection from it; for uncountability, embed $2^{\mathbb{N}}$ or $\mathbb{R}$.
4. Algebraic-structure questions on $2^X$: check identity and inverse of the operation (for $\cup$ the identity $\emptyset$ exists but inverses don't).

### Common traps
- $\emptyset\ne\{\emptyset\}$; $\lvert2^{\emptyset}\rvert=1$.
- "Infinite" does not mean uncountable; $\mathbb{Q}$ is dense yet countable.
- Functions from a finite set into $\mathbb{N}$ are countable; functions from $\mathbb{N}$ into a set with $\ge2$ elements are not.
- Ordered pairs vs unordered pairs of subsets differ by about a factor of 2 (and the diagonal).

### Quick example
Number of chains $A\subseteq B\subseteq C\subseteq S$ with $\lvert S\rvert=n$: each element lies in $A$, or in $B-A$, or in $C-B$, or outside $C$, so 4 states and $4^n$ chains.

## Function

### Key ideas
- $f:A\to B$ assigns each $a\in A$ exactly one $f(a)\in B$.
- Injective (one-one): $f(a_1)=f(a_2)\Rightarrow a_1=a_2$. Surjective (onto): range $=B$. Bijective: both; exactly then $f^{-1}$ exists.
- Composition $(g\circ f)(x)=g(f(x))$ for $f:A\to B$, $g:B\to C$.

### Formulas and facts
With $\lvert A\rvert=m$, $\lvert B\rvert=n$:

| Kind | Count |
|---|---|
| all functions | $n^m$ |
| injective ($m\le n$) | $\frac{n!}{(n-m)!}$ |
| bijective ($m=n$) | $n!$ |
| surjective ($m\ge n$) | $\sum_{i=0}^{n}(-1)^i\binom ni(n-i)^m$ |
| binary relations on $A$ | $2^{m^2}$ |
| partial functions $A\to B$ | $(n+1)^m$ |

- $g\circ f$ injective $\Rightarrow f$ injective; $g\circ f$ surjective $\Rightarrow g$ surjective. Composition of injections is injective; of surjections is surjective.
- Finite $A,B$ with $\lvert A\rvert=\lvert B\rvert$: injective $\iff$ surjective $\iff$ bijective. Injections both ways imply equal size (Schröder–Bernstein, also for infinite sets).
- Kernel relation $a\sim b\iff f(a)=f(b)$ is always an equivalence relation; its classes correspond one-to-one to elements of the image $f(A)$.
- Real functions: even $f(-x)=f(x)$, odd $f(-x)=-f(x)$. $\max\{f,g\}=\frac{f+g+\lvert f-g\rvert}{2}$ is continuous if $f,g$ are.

### How to solve
1. Counting: identify domain and codomain sizes carefully (a matrix with $n^2$ entries from a 3-set is a function from an $n^2$-set to a 3-set).
2. Composition properties: test options with tiny counterexamples (2–3 element sets).
3. Piecewise real functions like $\max$: split the real line where the pieces cross, then examine each piece.

### Common traps
- $g\circ f$ injective does not force $g$ injective; $g\circ f$ surjective does not force $f$ surjective.
- Surjections count needs inclusion–exclusion, not $\binom{m}{n}\cdot$ something.
- Domain direction: functions from $A$ to $B$ number $\lvert B\rvert^{\lvert A\rvert}$, not the other way round.
- On infinite sets, injective does not imply surjective ($n\mapsto 2n$ on $\mathbb{N}$).

### Quick example
Onto functions from a 5-set to a 3-set: $3^5-\binom31 2^5+\binom32 1^5=243-96+3=150$.

## Relation

### Key ideas
- A relation on $A$ is a subset of $A\times A$.
- Reflexive (all $(a,a)$), irreflexive (no $(a,a)$), symmetric, antisymmetric ($aRb\land bRa\Rightarrow a=b$), asymmetric (never both $aRb$ and $bRa$), transitive.
- Equivalence = reflexive + symmetric + transitive; its classes partition $A$. Partial order = reflexive + antisymmetric + transitive (poset).

### Formulas and facts
On an $n$-element set:

| Relations that are | Count |
|---|---|
| any | $2^{n^2}$ |
| reflexive (or irreflexive) | $2^{n^2-n}$ |
| symmetric | $2^{n(n+1)/2}$ |
| reflexive and symmetric | $2^{n(n-1)/2}$ |
| antisymmetric | $2^n\,3^{n(n-1)/2}$ |
| asymmetric | $3^{n(n-1)/2}$ |
| equivalence relations | Bell $B_n$: 1, 2, 5, 15, 52 for $n=1..5$ |

- Closures: reflexive $R\cup I$; symmetric $R\cup R^{-1}$; transitive $R^+=\bigcup_k R^k$ (Warshall). Composition of symmetric relations need not be symmetric.
- Poset terms: maximal/minimal (nothing strictly above/below), greatest/least (above/below everything, unique if exists), upper bound, lub (join $\lor$), glb (meet $\land$).
- Lattice: every pair has a join and a meet. Finite lattices are bounded (have 0 and 1).
- Distributive lattice: complements are unique when they exist. Non-distributive iff it contains the diamond $M_3$ or pentagon $N_5$ as a sublattice.
- Complemented: every $a$ has $a'$ with $a\lor a'=1$, $a\land a'=0$. Boolean algebra = complemented + distributive (e.g. $(2^X,\subseteq)$).
- Divisor lattice $D_n$ (divisibility): meet = gcd, join = lcm; always distributive; Boolean iff $n$ is square-free; $a$ has a complement iff $\gcd(a,n/a)=1$ (then it is $n/a$).
- Every total order (chain) is a distributive lattice; a chain with $\ge3$ elements is not complemented.

### How to solve
1. Property checks: try to find a counterexample pair/triple; for transitivity look at every $(a,b),(b,c)$ pair.
2. Hasse diagram questions: draw it; join of $x,y$ is the lowest element above both, if unique.
3. Lattice tests: look for two elements with two incomparable minimal upper bounds (then not a lattice); look for $M_3$/$N_5$ (then not distributive).
4. Counting relations with properties: split pairs into diagonal and off-diagonal unordered pairs $\{a,b\}$, count choices per pair, multiply.

### Common traps
- Antisymmetric is not "not symmetric"; the empty relation and the identity are both symmetric and antisymmetric.
- Irreflexive is not "not reflexive".
- Empty relation on a non-empty set is symmetric and transitive but not reflexive.
- Maximal is not maximum; a poset can have many maximal elements and no greatest one.

### Quick example
$D_{30}$ ($30=2\cdot3\cdot5$, square-free) is a Boolean lattice with 8 elements; the complement of 6 is 5. In $D_{12}$, 2 has no complement since $\gcd(2,6)=2\ne1$.

## Other discrete maths

### Key ideas
- $a\equiv b\pmod m$ iff $m\mid(a-b)$. Congruences respect $+,-,\times$ and powers, so reduce the base first.
- $a$ has an inverse mod $m$ iff $\gcd(a,m)=1$.

### Formulas and facts
- Fermat: $p$ prime, $p\nmid a\Rightarrow a^{p-1}\equiv1\pmod p$ (and $a^p\equiv a$ for all $a$).
- Euler: $\gcd(a,n)=1\Rightarrow a^{\varphi(n)}\equiv1\pmod n$.
- Totient: $\varphi(n)=n\prod_{p\mid n}\left(1-\frac1p\right)$; $\varphi(p^k)=p^k-p^{k-1}$; multiplicative for coprime factors. $\varphi(1)=1$.
- Wilson: $(p-1)!\equiv-1\pmod p$ for prime $p$. $\gcd(a,b)\cdot\mathrm{lcm}(a,b)=ab$.

### How to solve
1. Reduce the base mod $m$ (use negatives: $16\equiv-1\pmod{17}$).
2. Reduce the exponent mod $p-1$ (Fermat) or $\varphi(m)$ (Euler), or find the cycle length of the powers directly.
3. Multiply out the remaining small power.

### Common traps
- Fermat/Euler need $\gcd(a,m)=1$.
- The exponent is reduced mod $\varphi(m)$, not mod $m$.
- Answer range: give the least non-negative residue (0 to $m-1$).

### Quick example
$2^{100}\bmod 7$: $2^3=8\equiv1$, and $100=3\cdot33+1$, so $2^{100}\equiv2$.
