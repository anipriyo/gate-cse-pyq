# Programming and Data Structures

## C: Functions and Recursion

### Key ideas
- C passes **every argument by value**. A function gets copies; to change a caller's variable you pass its address (`int *p`) and write through `*p`. Swapping two *pointer parameters* inside a function changes nothing in the caller.
- **Storage classes:** an `auto` local is created fresh on each call (garbage if uninitialised). A `static` local is initialised **once** (default 0), keeps its value across calls and is shared by all recursive activations. Globals also default to 0.
- **Scope:** an inner declaration hides an outer one with the same name (block scope > function scope > global). `{ int i = 0; ... }` inside a loop creates a new `i` that hides the parameter `i`.
- Recursion: each call has its own copies of parameters and auto locals; code *after* the recursive call runs while the stack unwinds (prints come out reversed).

### Formulas and facts
- Number of calls $C(n)$ follows the code: for `f(n-1)+f(n-2)` with base cases returning at once, $C(n) = C(n-1) + C(n-2) + 1$.
- Max recursion depth = longest chain of nested calls (stack space), not the number of calls.
- Parameter passing (pseudo-code questions): **by reference** means the callee's name is an alias of the caller's variable; **value-result** copies in, then copies back at return. **Static scoping** resolves a free variable in the textual enclosing block; **dynamic scoping** uses the most recent active binding on the call stack.
- The order in which a function's arguments (or the two operands of `+`) are evaluated is unspecified in C unless a question fixes it.

### How to solve
1. Draw the call tree; write each call's parameter values and the value of any `static` variable when the call starts.
2. For output questions, mark which `printf` is before and which is after the recursive call (pre-order vs post-order printing).
3. For "value returned", solve bottom-up: tabulate $f(0), f(1), f(2), \dots$ instead of expanding the tree.
4. For "how many times is X printed/called", set up a recurrence for the count.

### Common traps
- `static int s = 0;` runs once: it is **not** reset on every call.
- `int x = 1;` inside `main` hides the global `x`; a function using `x` still sees the global.
- `f(n--)` passes the old value of `n`; `f(--n)` passes the new one, and `n` stays changed in the caller's frame.
- A function that never reaches a base case (for example a parameter that never changes) recurses until stack overflow.
- A recursive function returning a value used in a loop (`x = x + f(k) * f(n-k)`) is easiest to solve by tabulating small values, not by expanding calls.

### Quick example
```c
void p(int n) {
    if (n == 0) return;
    printf("%d", n);
    p(n - 1);
    printf("%d", n);
}
int g(int n) {
    static int s = 0;
    s += n;
    if (n <= 1) return s;
    int r = g(n - 1);
    return r + s;
}
```
`p(3)` prints `321123`. For `g(3)`: `s` becomes 3, then 5, then 6; `g(1)` returns 6, `g(2)` returns 6 + 6 = 12, `g(3)` returns 12 + 6 = 18 (all frames see the same `s = 6`).

## C: Arrays and Pointers

### Key ideas
- `a[i]` is defined as `*(a + i)` (so `i[a]` also works). An array name in an expression decays to a pointer to its first element, except in `sizeof a` and `&a`.
- Pointer arithmetic is scaled: `p + k` moves `k * sizeof(*p)` bytes. `q - p` (same array) gives the number of **elements** between them, not bytes.
- An array parameter `int a[]` is really `int *a`; `sizeof(a)` inside the function is the pointer size.
- Strings: `char s[] = "GATE";` is a modifiable array of 5 chars (`'\0'` included). `char *t = "GATE";` points to a string literal that must not be modified. `strlen` excludes `'\0'`; `printf("%s", p)` prints from `p` up to the first `'\0'`.

### Formulas and facts
- 2-D array `int m[R][C]`: `m + 1` skips one whole row (`C * sizeof(int)` bytes); `*(m + i)` is row `i` (decays to `&m[i][0]`); `*(*(m + i) + j)` is `m[i][j]`.
- `&a` has type "pointer to whole array": `&a + 1` skips the whole array; `a + 1` skips one element. Same address value, different type.
- `*p++` is `*(p++)`: use the value, then move the pointer. `(*p)++` increments the pointee. `*++p` moves first then reads. `++*p` increments the pointee then reads.
- `strlen` returns `size_t` (unsigned): `strlen(s) - strlen(t) > 0` is true whenever the lengths differ, even if `s` is shorter.
- Partially initialised arrays: remaining elements are 0 (`int a[5] = {1, 2};`).

### How to solve
1. Draw the array with indices (and byte addresses if given) and track each pointer as an index.
2. Rewrite every expression into `*(base + offset)` form before evaluating.
3. For arrays of pointers (`int *p[]`), draw a second row of boxes pointing into the first array.
4. For string code, write the characters in boxes including `'\0'` and walk the loop.

### Common traps
- Pointer difference in elements: with 8-byte doubles, `(q - p)` for adjacent elements is 1, while `(char*)q - (char*)p` is 8.
- Assigning to a pointer parameter inside a function changes only the local copy.
- `sizeof` of a struct or array is computed at compile time and does not evaluate its operand.
- Writing past an array's end or modifying a string literal is undefined behaviour; GATE options sometimes include "compile error" vs "runtime error" for this.
- Address printing questions: add `k * element_size` to the given base address.

### Quick example
```c
int a[] = {10, 20, 30, 40, 50};
int *p = a + 1;
int x = *p++;     /* x = 20, p -> a[2] */
int y = *++p;     /* p -> a[3], y = 40 */
int z = ++*p;     /* a[3] = 41, z = 41 */
long d = p - a;   /* 3 */
```
For `int m[3][4]` starting at address 1000 with 4-byte ints, `m + 2` is 1032 and `*(m + 2) + 1` is 1036, i.e. `&m[2][1]`.

## Heap Tree

### Key ideas
- A binary heap is a **complete binary tree** (all levels full except possibly the last, filled left to right) with the heap order: in a max-heap every parent is $\ge$ its children (min-heap: $\le$).
- Stored in an array in level order. Only the root is guaranteed extreme; siblings and levels are not sorted.

### Formulas and facts
| | 1-based (A[1..n]) | 0-based (A[0..n-1]) |
|---|---|---|
| Left child of i | $2i$ | $2i+1$ |
| Right child of i | $2i+1$ | $2i+2$ |
| Parent of i | $\lfloor i/2 \rfloor$ | $\lfloor (i-1)/2 \rfloor$ |
| Leaves | $\lfloor n/2 \rfloor + 1 \dots n$ | $\lfloor n/2 \rfloor \dots n-1$ |

- Height (edges) of an $n$-node heap $= \lfloor \log_2 n \rfloor$. Number of leaves $= \lceil n/2 \rceil$.
- Insert: put at the end, sift up: $O(\log n)$. Delete-max/min: move the last element to the root, sift down (swap with the larger child in a max-heap): $O(\log n)$. Delete at index $i$ or change a key: $O(\log n)$.
- **Build-heap** (heapify from index $\lfloor n/2 \rfloor$ down to 1): $O(n)$. Inserting $n$ keys one by one: $O(n \log n)$ worst case, and may give a different array.
- Heapify at a root whose two subtrees are already heaps: $O(\log n)$.
- Search for an arbitrary key in a heap: $\Theta(n)$ (heap order says nothing about left vs right). The largest key of a min-heap must be at a leaf.
- In a max-heap: the minimum is at a leaf; the 2nd largest is a child of the root; the $k$-th largest is at depth $\le k-1$.
- **Number of heaps** on $n$ distinct keys: $H(n) = \binom{n-1}{L} H(L)\, H(R)$, where $L$ and $R$ are the sizes of the root's left and right subtrees (fixed by completeness), $H(0) = H(1) = 1$.

### How to solve
1. Draw the tree from the array level by level before doing anything.
2. For "is this a heap", check every $i \le \lfloor n/2 \rfloor$ against its children.
3. For build-heap, process indices from $\lfloor n/2 \rfloor$ down to 1, sifting each down fully; count swaps if asked.
4. For counting heaps, compute subtree sizes from the shape, then recurse.

### Common traps
- Confusing build-heap (bottom-up, $O(n)$) with repeated insertion: results and swap counts differ.
- Mixing 0-based and 1-based formulas; read which one the question uses.
- In delete, sift down with the **larger** child (max-heap); swapping with the wrong child breaks the order.
- "Height" may be in edges or nodes; check the question's note.

### Quick example
Max-heap (1-based) `[9, 7, 5, 3, 6]`. Insert 8: goes to index 6, parent index 3 holds 5, swap; parent index 1 holds 9, stop: `[9, 7, 8, 3, 6, 5]`. Delete-max: move 5 to the root, larger child is 8, swap: `[8, 7, 5, 3, 6]`. Number of heaps on 5 distinct keys: $L = 3$, $R = 1$, so $\binom{4}{3} \cdot H(3) \cdot H(1) = 4 \cdot 2 \cdot 1 = 8$.

## Binary Search Tree

### Key ideas
- For every node, all keys in the left subtree are smaller and all in the right subtree are larger (distinct keys). **Inorder traversal gives the keys in sorted order**, and only a sorted sequence can be a BST's inorder.
- Search, insert, delete, min, max, successor, predecessor all cost $O(h)$, where $h$ is the height: $O(\log n)$ if balanced, $O(n)$ worst case (skewed tree from sorted input).

### Formulas and facts
- Height (edges) of an $n$-node BST: minimum $\lceil \log_2(n+1) \rceil - 1$, maximum $n - 1$.
- Number of distinct BSTs on $n$ distinct keys $=$ Catalan number $C_n = \frac{1}{n+1}\binom{2n}{n}$ (1, 1, 2, 5, 14, 42, 132, ...).
- An insertion order gives a **chain** (height $n-1$) exactly when every key, at the moment it is inserted, is the minimum or maximum of the keys not yet inserted.
- Delete: leaf, remove it; one child, splice the child up; two children, replace the key with its **inorder successor** (min of right subtree) or predecessor (max of left subtree), as the question specifies.
- Range query (report all $k$ keys in $[a, b]$): $O(h + k)$.
- Preorder (or postorder) alone determines a BST uniquely, because sorting it gives the inorder.

### How to solve
1. Insertion sequence given: insert one by one, drawing the tree; the first key is the root.
2. Preorder given, postorder asked: root = first element; the following smaller keys form the left subtree, larger ones the right; recurse.
3. Checking whether a sequence can be a search path: each key narrows an interval $(lo, hi)$; every later key must lie inside it.
4. Counting questions: think in terms of choosing the root and multiplying left/right counts.

### Common traps
- Duplicate-key conventions (left or right) change insertion results; follow the question.
- A complete BST stored in heap-array form: the inorder rank of index $i$ depends on its subtree sizes, not on $i$ alone.
- Height conventions: a single node has height 0 (edges) unless the question says otherwise.
- Worst-case complexities are $O(n)$ for a plain BST, not $O(\log n)$.

### Quick example
Preorder of a BST: 30, 20, 10, 25, 40, 35, 50. Root 30; left subtree keys (less than 30) in preorder: 20, 10, 25; right: 40, 35, 50. So 20 has children 10 and 25; 40 has 35 and 50. Postorder: 10, 25, 20, 35, 50, 40, 30. Height = 2.

## Binary Tree

### Key ideas
- Each node has at most 2 children. Height = edges on the longest root-to-leaf path (root alone: 0). **Full/strict** binary tree: every node has 0 or 2 children. **Complete**: every level full except possibly the last, filled left to right. **Perfect**: all levels full.
- Traversals: preorder (Root L R), inorder (L Root R), postorder (L R Root), level order (BFS, uses a queue). All are $O(n)$.

### Formulas and facts
- Let $n_0, n_1, n_2$ be the counts of nodes with 0, 1, 2 children. Then $n_0 = n_2 + 1$ for every non-empty binary tree.
- Edges $= n - 1$. Null pointers in a linked representation $= n + 1$.
- Height $h$ (edges): at least $h + 1$ nodes, at most $2^{h+1} - 1$ nodes. With $n$ nodes: $\lceil \log_2(n+1) \rceil - 1 \le h \le n - 1$.
- Full binary tree with $n$ nodes ($n$ odd): $(n+1)/2$ leaves, $(n-1)/2$ internal nodes, maximum height $(n-1)/2$.
- Perfect tree of height $h$: $2^h$ leaves; depth of any leaf is $h$.
- Number of **unlabelled** binary tree shapes with $n$ nodes $= C_n = \frac{1}{n+1}\binom{2n}{n}$; labelled trees $= n!\, C_n$.
- Reconstruction is unique from **inorder + any one of preorder / postorder / level order**. Preorder + postorder is unique only if the tree is full.

### How to solve
1. Reconstruction: take the root from preorder (first) or postorder (last), split the inorder at the root, recurse on each side with the matching segment.
2. Counting leaves/nodes: use $n_0 = n_2 + 1$ and $n = n_0 + n_1 + n_2$.
3. Recursive functions on trees (`foo(p)` returning sums or heights): evaluate bottom-up from the leaves.
4. Custom traversal orders: write the rule as a recursive definition and apply it literally.

### Common traps
- "Full binary tree" sometimes means perfect in a question's own note; follow the definition given.
- Height in nodes vs edges shifts all formulas by 1.
- $n_0 = n_2 + 1$ ignores $n_1$: the number of 1-child nodes is free.
- The reverse of a preorder sequence is the postorder of the **mirror** tree, not the postorder of the same tree.

### Quick example
Inorder D B E A C F, preorder A B D E C F. Root A; inorder left part {D, B, E}, right part {C, F}. Preorder of the left is B D E: root B, D left, E right. Right side: C then F, and F is after C in inorder, so F is C's right child. Postorder: D E B F C A; height 2.

## Link List

### Key ideas
- A singly linked list node holds data and `next`; a doubly linked node also has `prev`. A circular list's last node points back to the first.
- Access by position is $O(n)$; insertion or deletion is $O(1)$ **once you have a pointer to the right place** (the predecessor for a singly linked list).

### Formulas and facts
| Operation | Singly | Doubly |
|---|---|---|
| Insert at head | $O(1)$ | $O(1)$ |
| Insert at tail (with tail pointer) | $O(1)$ | $O(1)$ |
| Delete a given node (pointer to it) | $O(n)$ (find predecessor) | $O(1)$ |
| Delete last node | $O(n)$ | $O(1)$ with tail pointer |
| Search / k-th element | $O(n)$ | $O(n)$ |

- Keeping a list sorted while inserting $n$ elements: $\Theta(n^2)$ worst case (each insert scans).
- Sorted list, decrease-key with a pointer: in a doubly linked list the node may need to move left, which can take $O(n)$ scans.
- Reversing a singly linked list in place: $O(n)$ time, $O(1)$ space with three pointers.
- Merging two sorted lists: $O(m + n)$. Detecting a cycle: Floyd's slow/fast pointers, $O(n)$.

### How to solve
1. Draw boxes and arrows; update arrows in exactly the order the code does.
2. In loops like `while (p->next != NULL)`, check the empty-list and one-node cases.
3. For complexity questions, ask: does the operation need the predecessor? Is there a tail pointer?
4. For code-completion blanks, test the candidate on a 2- or 3-node list.

### Common traps
- `p = p->next` after `free(p)` is a use-after-free.
- Losing the rest of the list: save `next` before overwriting `cur->next`.
- `p->next->next` dereferences NULL when `p` is the last node.
- With a circular list and only a pointer to the **rear**, both front (`rear->next`) and rear are reachable in $O(1)$.

### Quick example
```c
struct node *reverse(struct node *head) {
    struct node *prev = NULL, *cur = head, *next;
    while (cur != NULL) {
        next = cur->next;   /* save the rest */
        cur->next = prev;   /* flip the arrow */
        prev = cur;
        cur = next;
    }
    return prev;            /* new head */
}
```
For 1 -> 2 -> 3 it returns 3 -> 2 -> 1; an empty list returns NULL.

## Stack

### Key ideas
- LIFO: `push` and `pop` at the top, both $O(1)$ with an array or a linked list (push/pop at the head).
- Uses: function calls and recursion, expression conversion/evaluation, balanced parentheses, DFS, undo.

### Formulas and facts
- **Postfix evaluation:** scan left to right; push operands; on an operator pop `b` (top) then `a`, push `a op b`. Operand order matters for `-`, `/`, `^`.
- **Infix to postfix:** output operands directly; for an operator, pop while the stack top has higher precedence, or equal precedence and the incoming operator is left-associative; then push. `(` is pushed, `)` pops until `(`. Right-associative (like `^`): equal precedence does **not** pop.
- Number of different output permutations of $1, 2, \dots, n$ pushed in order (pop any time) $= C_n$ (Catalan). For $n = 3$: 5 (only 3 1 2 is impossible).
- Queue from two stacks: amortised $O(1)$ per operation; a single dequeue can cost $O(n)$.
- Array stack overflow when `top == size - 1` (0-based, `top = -1` when empty).

### How to solve
1. Simulate with a written stack column; record each pop.
2. For "is this pop sequence possible", push in order until the wanted element is on top; if it is buried, the sequence is impossible.
3. For expression questions with an unusual precedence/associativity table, build the parse tree from the table first, then evaluate.

### Common traps
- `a b -` means `a - b`, not `b - a`.
- Precedence tables in a question can differ from C's; use the question's.
- Stack depth (max size) vs number of operations are different quantities.
- Recursion depth of a call tree equals the maximum stack size, not the total calls.

### Quick example
Postfix `6 2 3 + * 4 -`: push 6, 2, 3; `+` gives 5; `*` gives 30; push 4; `-` gives 26. Infix `a + b * c - d` becomes `a b c * + d -`; `a ^ b ^ c` (right-associative) becomes `a b c ^ ^`.

## C: Loops

### Key ideas
- `for (init; cond; step) body` = `init; while (cond) { body; step; }` (except that `continue` still runs `step` in a `for`).
- `do { } while (c);` runs the body at least once. `break` leaves the innermost loop or `switch`; `continue` skips to the next iteration of the innermost loop.
- Many GATE loop questions are really "what does this compute" (GCD by subtraction, division by repeated subtraction, fast exponentiation, digit reversal, max of an array): find the **loop invariant**.

### Formulas and facts
- `for (i = 1; i < n; i *= 2)` runs $\lceil \log_2 n \rceil$ times ($n \ge 1$); `i <= n` runs $\lfloor \log_2 n \rfloor + 1$ times.
- `for (i = n; i > 1; i /= 2)` runs about $\log_2 n$ times; `i = sqrt(i)` style halving of the exponent runs $\Theta(\log \log n)$ times.
- `for (j = 1; j <= n; j += i)` inside `for i = 1..n` gives $\sum n/i = \Theta(n \log n)$ (harmonic series).
- Nested loops `i < j < k` over $1..n$: $\binom{n}{3}$ iterations; `j` from `i` to `n`: $\frac{n(n+1)}{2}$.
- Fast exponentiation invariant: `res * a^b == X^Y` holds before every iteration.
- Repeated subtraction division invariant: `x == q*y + r`; it terminates only if `y > 0`.

### How to solve
1. Trace the first 3 to 4 iterations in a table (one column per variable).
2. Spot the pattern or invariant; jump to the end.
3. For counting statements, convert loops to sums and evaluate exactly when an exact number is asked.
4. For fill-in-the-blank loop conditions, test every option on a tiny input, including the boundary.

### Common traps
- `for (...);` with a stray semicolon has an empty body.
- Unsigned counters: `for (unsigned i = n; i >= 0; i--)` never ends.
- Off-by-one between `<` and `<=`.
- Integer overflow in loop products (`x = x + x + y` grows exponentially).
- A loop that modifies its own bound (`n`) inside the body.

### Quick example
```c
int x = 2, s = 0;
switch (x) {
    case 1: s += 1;
    case 2: s += 2;
    case 3: s += 3; break;
    default: s += 10;
}
for (int i = 1; i < 20; i *= 3) s++;
```
`case 2` falls through into `case 3`: `s = 5`. The loop runs for `i` = 1, 3, 9 (27 fails), so `s = 8`.

## Array

### Key ideas
- Contiguous elements of one type; element address computed in $O(1)$. Multi-dimensional arrays are linearised in **row-major** (C) or **column-major** (Fortran) order.
- Classic array algorithms in GATE: binary search, finding min and max together, searching in bitonic/rotated arrays, first-occurrence search, prefix sums.

### Formulas and facts
For `A[l1..u1][l2..u2]`, base address $B$, element size $w$, columns $N_c = u_2 - l_2 + 1$, rows $N_r = u_1 - l_1 + 1$:
$$\text{Row-major: } \&A[i][j] = B + \big((i - l_1) N_c + (j - l_2)\big) w$$
$$\text{Column-major: } \&A[i][j] = B + \big((j - l_2) N_r + (i - l_1)\big) w$$
- 3-D row-major `A[d1][d2][d3]` (0-based): offset $= (i\, d_2 d_3 + j\, d_3 + k)\, w$.
- Lower-triangular matrix stored row-wise (1-based, $i \ge j$): index $= \frac{i(i-1)}{2} + j$.
- Binary search on $n$ sorted elements: at most $\lfloor \log_2 n \rfloor + 1$ probes; $\Theta(\log n)$.
- Bitonic or rotated sorted array: find the peak/pivot by binary search in $O(\log n)$.
- Minimum and maximum together: $\lceil 3n/2 \rceil - 2$ comparisons (pairwise method).

### How to solve
1. Write down the bounds and whether indexing starts at 0 or 1.
2. Count how many whole rows (row-major) or columns (column-major) come before the element, then add the offset within the row/column.
3. Multiply by element size last; add the base.
4. For search questions, check whether binary search applies (monotone property) before thinking linear.

### Common traps
- Forgetting to subtract the lower bound when indices start at 1 or a negative number.
- Using the number of rows instead of columns in row-major.
- Word-addressable vs byte-addressable memory changes the multiplier.
- Accessing a 2-D array column-wise in C has poor locality (matters in cache questions).

### Quick example
`A[1..10][1..20]` of 4-byte ints, base 1000. Row-major `&A[5][7]` $= 1000 + ((5-1)\cdot 20 + (7-1)) \cdot 4 = 1000 + 86 \cdot 4 = 1344$. Column-major: $1000 + ((7-1)\cdot 10 + (5-1)) \cdot 4 = 1000 + 64 \cdot 4 = 1256$.

## Queue

### Key ideas
- FIFO: enqueue at the rear, dequeue at the front. Variants: circular queue, deque (both ends), priority queue (usually a heap).
- With a singly linked list: enqueue at the **tail**, dequeue at the **head**; both $O(1)$ with head and tail pointers. (Dequeuing at the tail would be $O(n)$.)

### Formulas and facts
- Circular array of size $n$ with `front` (first element) and `rear` (next free slot): empty when `front == rear`, full when `(rear + 1) % n == front`, so it holds at most $n - 1$ items; count $= (rear - front + n) \bmod n$. Other conventions (a size counter) can use all $n$ slots.
- Circular linked list with a single pointer to the **last** node: front is `last->next`; enqueue and dequeue are both $O(1)$.
- Queue using two stacks: amortised $O(1)$. Stack using two queues: one operation becomes $O(n)$.
- BFS uses a queue; level-order traversal of a tree uses a queue.

### How to solve
1. Simulate with a written list, front on the left.
2. For implementation questions, ask which end each operation touches and whether that end's predecessor is needed.
3. For mixed stack/queue puzzles, track both structures step by step; note when an element moves from one to the other (its relative order reverses through a stack, stays through a queue).

### Common traps
- Full and empty conditions look alike in a circular buffer: one slot is sacrificed in the standard convention.
- Updating `rear` without `% n`.
- In linked queues, when the last element is dequeued the tail pointer must also become NULL.
- Reversing a queue needs a stack (or recursion).

### Quick example
Circular array of size 5, `front = 3`, `rear = 1` (indices 0 to 4). Items occupy slots 3, 4, 0: count $= (1 - 3 + 5) \bmod 5 = 3$. One more enqueue writes slot 1 and makes `rear = 2`; now `(2 + 1) % 5 == 3 == front`, so the queue is full with 4 items.

## C: Operators and Expressions

### Key ideas
- Evaluate by **precedence**, then **associativity**. Most binary operators are left-to-right; unary operators, `?:` and assignments are right-to-left.
- `&&`, `||`, `?:` and `,` have sequence points: `&&` skips its right side if the left is 0; `||` skips it if the left is non-zero (short-circuit).
- Integer arithmetic stays integer: `7 / 2 == 3`. Mixing with a `double` converts the other operand first.

### Formulas and facts
Precedence, high to low:
1. `()` `[]` `->` `.` postfix `++ --`
2. unary `++ -- + - ! ~ * & sizeof (type)` (right to left)
3. `* / %`
4. `+ -`
5. `<< >>`
6. `< <= > >=`
7. `== !=`
8. `&`, then `^`, then `|`
9. `&&`, then `||`
10. `?:` (right to left)
11. `= += -= ...` (right to left)
12. `,`

- Integer division truncates toward zero: `-7 / 2 == -3`, `-7 % 2 == -1`, `7 % -2 == 1` (sign of `%` follows the dividend; C99).
- `i++` yields the old value, `++i` the new value. Modifying a variable twice in one expression without a sequence point (`i = i++ + ++i`) is undefined.
- Relational results are `int` 0 or 1. Any non-zero value is true.
- `char` is promoted to `int` in arithmetic: `'a' + 2 == 'c'`; upper- and lower-case ASCII letters differ only in bit 5 (value 32).
- Unsigned arithmetic wraps modulo $2^{w}$; comparing signed with unsigned converts the signed value to unsigned.

### How to solve
1. Fully parenthesise the expression using the table, then evaluate inner to outer.
2. Track each variable's value after every statement in a table.
3. For float/int mixes, mark where each conversion happens (`5 / 2 * 1.0` is `2 * 1.0 = 2.0`, not 2.5).
4. For overflow questions, check which intermediate product can exceed the type's range, and whether divisions stay exact.

### Common traps
- `x & 1 == 0` means `x & (1 == 0)`.
- `a = b, c;` assigns `b` (assignment binds tighter than comma).
- `if (x = 5)` is an assignment, always true.
- `*p++` increments the pointer, not the value.
- A short-circuited `++y` in `0 && ++y` never runs.

### Quick example
```c
int i = 3, j = 2, k, x = 0, y = 5;
k = i++ * 2 + --j;      /* 3*2 + 1 = 7; i = 4, j = 1 */
if (x && ++y) ;         /* ++y skipped: y stays 5 */
double d = 7 / 2 * 2.0; /* 7/2 = 3 (int), then 6.0 */
```

## AVL Tree

### Key ideas
- A BST in which every node's balance factor (height of left subtree minus height of right) is $-1$, $0$ or $+1$.
- After an insert or delete, walk up and fix the first unbalanced node with a rotation: **LL** (single right rotation), **RR** (single left), **LR** (left at child then right), **RL** (right at child then left).

### Formulas and facts
- Minimum nodes in an AVL tree of height $h$ (edges): $N(h) = N(h-1) + N(h-2) + 1$, $N(0) = 1$, $N(1) = 2$: 1, 2, 4, 7, 12, 20, 33, ... (with height counted in nodes, shift the index by 1).
- Maximum nodes at height $h$: $2^{h+1} - 1$.
- Height $\le \approx 1.44 \log_2 n$, so search, insert, delete are $O(\log n)$ worst case.
- Insert: at most **one** (single or double) rotation restores balance. Delete: may need rotations at $O(\log n)$ ancestors.
- Inserting $m$ keys into an AVL tree of $n$ keys: $O(m \log(n + m))$. Range report of $k$ keys: $O(\log n + k)$. Sorted output (inorder): $O(n)$.

### How to solve
1. Insert as in a BST, then recompute heights on the path back to the root.
2. At the lowest unbalanced node, look at the direction of the inserted key twice (child, then grandchild) to name the case.
3. Apply the rotation and re-check.
4. For "max height with $n$ nodes", find the largest $h$ with $N(h) \le n$.

### Common traps
- Balancing at the wrong node: fix the **lowest** unbalanced ancestor.
- Using single rotation in a zig-zag (LR/RL) case leaves the tree unbalanced.
- Height convention (edges vs nodes) shifts $N(h)$.
- "Balanced BST" complexity questions often want the output-size term ($+k$ or $+m$).

### Quick example
Insert 10, 20, 30: node 10 has balance $-2$, RR case, rotate left: root 20 with children 10, 30. Insert 25, then 28: node 30 has balance $+2$ with left child 25 right-heavy, LR case; result: 20 with children 10 and 28, and 28 with children 25 and 30. Largest possible height with 12 nodes: $N(4) = 12$, so height 4.

## C: Conditionals

### Key ideas
- `if (expr)`: any non-zero value is true. `else` binds to the **nearest unmatched** `if` (dangling else), regardless of indentation.
- `switch (int-expr)`: jumps to the matching `case` label and **falls through** to following labels until `break`. `default` can be anywhere; it runs only if no case matches (or if fallen into).
- `c ? a : b` evaluates only one of `a`, `b`; it is right-associative: `a ? b : c ? d : e` = `a ? b : (c ? d : e)`.

### Formulas and facts
- Short-circuit: in `if (p != NULL && p->x > 0)` the second test is safe. Side effects in the skipped part do not happen.
- Case labels must be integer constants; duplicate labels are compile errors.
- A variable declared `static` inside a function used in a `switch` keeps its value between calls.
- Conditions mixing `%` with negative numbers: `-3 % 2 == -1`, so `j % 2 == 1` is false for negative odd `j`.

### How to solve
1. Rewrite nested `if/else` with explicit braces according to the nearest-if rule.
2. For each loop iteration, evaluate the condition left to right, stopping at the first deciding operand.
3. For `switch`, find the entry label, then run straight down until `break` or the end.

### Common traps
- `if (x = 0)` assigns 0 and is false.
- Missing `break` (fall-through) is intended in GATE code; read it literally.
- `if (a < b < c)` evaluates `(a < b)` to 0 or 1 first.
- Negative values with `%` in parity checks.

### Quick example
```c
int a = 0, b = 1, j = -3;
if (a) if (b) printf("X"); else printf("Y");
if (j % 2 == 1) printf("odd"); else printf("not1");
```
The `else` belongs to `if (b)`, so the first line prints nothing. `-3 % 2` is `-1`, so the second line prints `not1`.

# Algorithms

## Minimum Spanning Tree

### Key ideas
- A spanning tree of a connected undirected graph with $V$ vertices has exactly $V - 1$ edges. An MST minimises total edge weight.
- **Kruskal:** sort edges, add the lightest edge that does not form a cycle (union-find). **Prim:** grow one tree from a start vertex, always adding the lightest edge leaving the tree.

### Formulas and facts
- **Cut property:** for any cut, a lightest crossing edge belongs to some MST; if it is the unique lightest, it belongs to every MST.
- **Cycle property:** if an edge is the unique heaviest on some cycle, it is in no MST.
- **Distinct weights imply a unique MST.** The converse is false (equal weights can still give a unique MST).
- With distinct weights, the lightest edge is in the MST; the heaviest edge is in the MST only if it is a bridge.
- Adding a constant $c$ to every edge (or applying any strictly increasing function) leaves the set of MST edges unchanged; the weight rises by $c(V-1)$. (Shortest paths, in contrast, can change.)
- The MST path between $u$ and $v$ minimises the maximum edge weight (bottleneck path); it need not be the shortest path.
- Running time: Kruskal $O(E \log E)$; Prim $O(E \log V)$ with a binary heap, $O(V^2)$ with an adjacency matrix/array, $O(E + V \log V)$ with a Fibonacci heap.
- Number of spanning trees of $K_n$: $n^{n-2}$ (Cayley). In general use Kirchhoff's matrix-tree theorem or count by hand on small graphs.
- Adding a new edge $(u, v)$ to a graph with known MST $T$: add it to $T$, find the cycle, drop the heaviest edge on that cycle: $O(V)$.

### How to solve
1. List edges by weight; run Kruskal mentally, marking rejected (cycle) edges.
2. For "number of MSTs", group edges of equal weight: in each group count the ways to pick edges that connect the same components, then multiply.
3. For "edge e in every MST / some MST / no MST", look for a cut where e is lightest or a cycle where e is heaviest.
4. For a parameter $x$ on an edge, find the range where the edge is strictly lighter than the alternative on its cycle.

### Common traps
- Prim's order of edges depends on the start vertex; the final MST (distinct weights) does not.
- Kruskal and Prim can return different MSTs when weights tie.
- MST is for undirected graphs; directed versions (arborescences) need other algorithms.
- "Lightest edge on a cycle" says nothing; "heaviest on a cycle" excludes.

### Quick example
A 4-cycle a-b-c-d-a with all weights 1 plus a diagonal a-c of weight 2. The diagonal is the heaviest on cycle a-b-c-a, so it is in no MST. Any 3 of the 4 cycle edges form an MST: 4 MSTs, each of weight 3.

## Asymptotic Notation

### Key ideas
- $f = O(g)$: $\exists\, c > 0, n_0$ with $f(n) \le c\, g(n)$ for all $n \ge n_0$ (upper bound).
- $f = \Omega(g)$: $f(n) \ge c\, g(n)$ eventually (lower bound). $f = \Theta(g)$: both.
- $f = o(g)$: $\lim f/g = 0$ (strictly smaller). $f = \omega(g)$: $\lim f/g = \infty$.

### Formulas and facts
- Growth order: $1 < \log\log n < \log n < (\log n)^k < n^{\epsilon} < n < n\log n < n^2 < n^k < n^{\log n} < 2^n < n! < n^n$ (for constants $k > 1$, $0 < \epsilon < 1$).
- $\log(n!) = \Theta(n \log n)$; $2^{\log_2 n} = n$; $\log_a n = \Theta(\log_b n)$ for constants $a, b > 1$; but $2^n \ne \Theta(3^n)$, and $2^{2n} = 4^n \neq O(2^n)$.
- $\sum_{i=1}^{n} i^k = \Theta(n^{k+1})$; $\sum_{i=1}^n 1/i = \Theta(\log n)$; geometric $\sum r^i$ is $\Theta$ of its largest term.
- $f + g = \Theta(\max(f, g))$. Transitivity holds for all five notations; reflexivity for $O, \Omega, \Theta$ only.
- $f = O(g)$ does **not** imply $2^f = O(2^g)$.
- Some pairs are incomparable (neither $O$ nor $\Omega$), e.g. when one function oscillates.

### How to solve
1. To compare $f$ and $g$, compare $\log f$ and $\log g$ (write $a^b = 2^{b \log a}$). If the logs differ by more than a constant, the functions are far apart; if the logs differ by a constant, compare the functions directly.
2. For code, convert loops into sums; recognise multiplying/dividing loop variables ($\log n$), square-root steps ($\log\log n$), and harmonic patterns ($n\log n$).
3. For statements "for all positive $f$", test small counterexamples such as $f = 1/n$, $f = 2^n$, $f = n$.

### Common traps
- $\Theta$ claims fail if either side fails: check both bounds.
- Lower-order terms can be dropped in sums but not in exponents: $2^{n + \log n} = n \cdot 2^n \neq \Theta(2^n)$.
- Worst-case $O(\cdot)$ of an algorithm is not the same as its $\Theta$ on every input.
- Base of a logarithm does not matter inside $O(\cdot)$, but it does in an exponent: $2^{\log_2 n} = n$ while $2^{\log_4 n} = \sqrt n$.

### Quick example
Compare $(\log n)^{\log n}$ with $n^2$: logs are $\log n \cdot \log\log n$ and $2\log n$. Since $\log\log n \to \infty$, $(\log n)^{\log n} = \omega(n^2)$. Compare $n^{\log n}$ with $2^n$: logs are $(\log n)^2$ and $n$, so $n^{\log n} = o(2^n)$.

## Recurrence Relation

### Key ideas
- Recurrences describe the running time of recursive algorithms. Tools: **Master theorem** (for $aT(n/b) + f(n)$), **recursion tree**, **substitution** (guess and prove by induction), **change of variables**, and **characteristic equations** for linear recurrences.

### Formulas and facts
**Master theorem.** $T(n) = a\,T(n/b) + f(n)$ with constants $a \ge 1$, $b > 1$. Compare $f(n)$ with $n^{\log_b a}$:
1. If $f(n) = O(n^{\log_b a - \epsilon})$ for some $\epsilon > 0$: $T(n) = \Theta(n^{\log_b a})$.
2. If $f(n) = \Theta(n^{\log_b a})$: $T(n) = \Theta(n^{\log_b a} \log n)$.
3. If $f(n) = \Omega(n^{\log_b a + \epsilon})$ for some $\epsilon > 0$ **and** $a f(n/b) \le c f(n)$ for some $c < 1$ and large $n$ (regularity): $T(n) = \Theta(f(n))$.

Extended case 2: if $f(n) = \Theta(n^{\log_b a} \log^k n)$ with $k \ge 0$, then $T(n) = \Theta(n^{\log_b a} \log^{k+1} n)$ (for $k = -1$: $\Theta(n^{\log_b a} \log\log n)$; for $k < -1$: $\Theta(n^{\log_b a})$).

- $T(n) = T(\alpha n) + T(\beta n) + \Theta(n)$: $\Theta(n)$ if $\alpha + \beta < 1$; $\Theta(n \log n)$ if $\alpha + \beta = 1$.
- $T(n) = T(n-1) + n = \Theta(n^2)$; $T(n) = 2T(n-1) + 1 = \Theta(2^n)$; $T(n) = T(n/2) + 1 = \Theta(\log n)$; $T(n) = T(\sqrt n) + 1 = \Theta(\log\log n)$.
- Linear homogeneous: $T(n) = c_1 T(n-1) + c_2 T(n-2)$: roots $r_1 \neq r_2$ of $x^2 = c_1 x + c_2$ give $T(n) = A r_1^n + B r_2^n$; a repeated root $r$ gives $(A + Bn) r^n$. Fix $A, B$ from the initial values.
- $T(n) = 2T(n-1) + g(n)$: divide by $2^n$; with $S(n) = T(n)/2^n$, $S(n) = S(n-1) + g(n)/2^n$, a plain sum.

### How to solve
1. Identify the form: divide-type (use Master/recursion tree), subtract-type (unroll), root-type (substitute $n = 2^m$).
2. Change of variables: for $T(\sqrt n)$ put $n = 2^m$, $S(m) = T(2^m)$; then $T(\sqrt n)$ becomes $S(m/2)$. Solve, then put $m = \log n$.
3. Recursion tree: work per level times number of levels; check whether level costs grow, shrink or stay constant.
4. Exact-value questions: compute small values and match options.

### Common traps
- Master theorem does not apply when $a$ or $b$ is not a constant, when $a < 1$, or in the gaps between cases (e.g. $f = n^{\log_b a}/\log n$ needs the extended rule).
- $n \log n$ vs $n^{1+\epsilon}$: $n \log n$ is **not** polynomially larger than $n$, so with $n^{\log_b a} = n$ it is extended case 2, not case 3.
- Forgetting the regularity condition in case 3.
- Base-case values matter for exact answers, not for $\Theta$.

### Quick example
$T(n) = 4T(n/2) + n^2$: $n^{\log_2 4} = n^2 = f(n)$, case 2, $\Theta(n^2 \log n)$. $T(n) = 2T(\sqrt n) + \log n$: with $n = 2^m$, $S(m) = 2S(m/2) + m = \Theta(m \log m)$, so $T(n) = \Theta(\log n \log\log n)$.

## Hashing

### Key ideas
- A hash function maps keys to slots $0..m-1$. **Load factor** $\alpha = n/m$ ($n$ keys, $m$ slots).
- **Chaining:** each slot holds a list; $\alpha$ may exceed 1. **Open addressing:** all keys in the table, probe sequence $h(k, i)$ for $i = 0, 1, \dots$; $\alpha \le 1$.

### Formulas and facts
- Linear probing: $h(k, i) = (h(k) + i) \bmod m$; suffers primary clustering.
- Quadratic probing: $h(k, i) = (h(k) + c_1 i + c_2 i^2) \bmod m$; secondary clustering; may not visit every slot.
- Double hashing: $h(k, i) = (h_1(k) + i\, h_2(k)) \bmod m$; $h_2(k)$ must be non-zero and coprime to $m$ (e.g. $m$ prime) to probe all slots.
- Simple uniform hashing, chaining: expected unsuccessful search $\Theta(1 + \alpha)$ (examines $\alpha$ elements); successful about $1 + \alpha/2$.
- Uniform hashing, open addressing: expected probes, unsuccessful $\le \frac{1}{1-\alpha}$; successful $\le \frac{1}{\alpha}\ln\frac{1}{1-\alpha}$.
- Probability a given slot is empty after $n$ uniform insertions: $(1 - 1/m)^n$. Expected colliding pairs: $\binom{n}{2}/m$.
- Worst case for any fixed hash function: all $n$ keys in one slot, $\Theta(n)$ search.
- Deletion in open addressing needs a "deleted" marker so later searches do not stop early.

### How to solve
1. Write the table with slot numbers; insert keys in order, recording every probe.
2. For chaining questions, count chain lengths (max, min, average).
3. For probability questions, multiply per-insertion probabilities (each insertion independent under uniform hashing).
4. For "which hash function is best", check which slot values the formula can actually produce over the given key range, and how evenly.

### Common traps
- In double hashing the step is $h_2(k)$ added repeatedly, not $h_2$ applied to the previous slot.
- Probes count the first slot too.
- Linear probing wraps from $m-1$ to 0.
- Load factor can be greater than 1 with chaining.

### Quick example
$m = 7$, $h(k) = k \bmod 7$, linear probing, insert 10, 17, 24, 3: 10 goes to 3; 17 probes 3, then 4; 24 probes 3, 4, then 5; 3 probes 3, 4, 5, then 6 (4 probes). With double hashing $h_2(k) = 1 + (k \bmod 5)$ instead, 17 would go to $(3 + 3) \bmod 7 = 6$ after its first collision.

## Graph Traversal

### Key ideas
- **BFS** (queue) visits vertices in order of distance (edges) from the source; gives shortest paths in unweighted graphs.
- **DFS** (stack/recursion) goes deep first; records discovery $d[v]$ and finish $f[v]$ times. Used for cycle detection, topological sort, connected/strongly connected components, articulation points and bridges.

### Formulas and facts
- Time: $O(V + E)$ with adjacency lists, $O(V^2)$ with an adjacency matrix (for both BFS and DFS).
- **Undirected DFS:** only tree and back edges. **Undirected BFS:** tree and cross edges; every non-tree edge joins vertices whose BFS levels differ by at most 1.
- **Directed DFS:** tree, back, forward and cross edges. A directed graph has a cycle iff DFS finds a back edge.
- **Parenthesis theorem:** for any $u, v$, intervals $[d[u], f[u]]$ and $[d[v], f[v]]$ are either disjoint or nested; $v$ is a descendant of $u$ iff $d[u] < d[v] < f[v] < f[u]$.
- For an edge $(u, v)$ in a DAG, $f[u] > f[v]$: sorting by decreasing finish time is a topological order.
- **Articulation points (DFS tree):** the root is one iff it has $\ge 2$ children; a non-root $u$ is one iff some child $c$ has no back edge from $c$'s subtree to a proper ancestor of $u$. Leaves of a DFS tree are never articulation points.
- BFS from the root of a tree lists vertices level by level (level-order traversal).
- SCCs: Kosaraju (two DFS passes, second on the transpose) or Tarjan, $O(V + E)$.

### How to solve
1. Simulate with the stated tie-breaking (usually alphabetical/numeric order of neighbours).
2. For "possible BFS order" questions, check that each vertex's neighbours appear in the order their parents were dequeued.
3. For "possible DFS order", check each new vertex is adjacent to the deepest vertex still on the stack.
4. Counting topological orders: repeatedly choose among current sources; multiply or enumerate branches.

### Common traps
- DFS trees depend on the start vertex and neighbour order; BFS distances (from a fixed source) do not depend on neighbour order.
- A vertex is marked visited when discovered (BFS: when enqueued), not when expanded.
- DFS on an adjacency matrix is $\Theta(V^2)$ even for sparse graphs.
- Height of a DFS tree can be $V - 1$ even if the graph has small diameter.

### Quick example
DAG with edges a->b, a->c, b->d, c->d. Sources: only a. After removing a, sources b and c (either first), then d. Topological orders: a b c d and a c b d, so 2.

## Shortest Path

### Key ideas
- Single-source: **BFS** (unweighted), **Dijkstra** (non-negative weights), **Bellman-Ford** (negative edges allowed, detects negative cycles), **DAG relaxation** (any weights, acyclic). All-pairs: **Floyd-Warshall**.
- Relaxation: if $d[u] + w(u,v) < d[v]$ then set $d[v] = d[u] + w(u,v)$ and $\pi[v] = u$.

### Formulas and facts
| Algorithm | Time | Weights |
|---|---|---|
| BFS | $O(V + E)$ | unweighted |
| Dijkstra (binary heap) | $O((V + E)\log V)$ | $\ge 0$ |
| Dijkstra (array) | $O(V^2)$ | $\ge 0$ |
| Dijkstra (Fibonacci heap) | $O(E + V\log V)$ | $\ge 0$ |
| Bellman-Ford | $O(VE)$ | any; reports negative cycles |
| DAG (topological order) | $O(V + E)$ | any, acyclic |
| Floyd-Warshall | $\Theta(V^3)$ | any, no negative cycles |

- Bellman-Ford does $V - 1$ rounds of relaxing all edges; a further improvement in round $V$ means a reachable negative cycle.
- Floyd-Warshall is dynamic programming: $d^{(k)}_{ij} = \min\big(d^{(k-1)}_{ij},\ d^{(k-1)}_{ik} + d^{(k-1)}_{kj}\big)$. A negative $d_{ii}$ signals a negative cycle.
- DAGs also give **longest** paths in $O(V + E)$ (negate weights or use max).
- Multiplying all weights by a positive constant preserves shortest paths. **Adding** a constant to all edges can change them (paths with more edges are penalised more).
- Reweighting $w'(u, v) = w(u, v) + f(u) - f(v)$ changes every $s$-$t$ path weight by the same $f(s) - f(t)$, so shortest paths stay the same (Johnson's algorithm idea).
- Subpaths of shortest paths are shortest paths. Shortest-path tree is not necessarily an MST.

### How to solve
1. Pick the algorithm the question's weights allow.
2. Run Dijkstra as a table: each row = vertex extracted, columns = current $d$ values.
3. For "which statements hold after adding/multiplying constants", build a 3-vertex counterexample.
4. For distance-property questions in unweighted graphs, use BFS levels and the triangle inequality $|d(s,u) - d(s,v)| \le 1$ for every edge $(u,v)$.

### Common traps
- Dijkstra can give wrong answers with a negative edge even without a negative cycle.
- Undirected graph with a negative edge already has a negative cycle (go back and forth).
- Bellman-Ford's $V - 1$ rounds bound counts edges in a path, not vertices.
- "Number of edges" (length) vs "total weight" in definitions.

### Quick example
Edges s->a (2), s->b (3), b->a (-2). Dijkstra extracts s, then a with $d = 2$ (final), then b with 3; relaxing b->a would give 1, but a is already finalised, so Dijkstra reports 2. The true distance to a is 1, which Bellman-Ford finds.

## Greedy Technique

### Key ideas
- Make the locally best choice at each step and never undo it. Correct only when the problem has the **greedy-choice property** and **optimal substructure**; prove with an exchange argument or a counterexample.
- Greedy algorithms in the syllabus: Huffman coding, fractional knapsack, activity selection, job sequencing with deadlines, optimal merge pattern, Kruskal, Prim, Dijkstra.

### Formulas and facts
- **Huffman:** repeatedly merge the two lowest-frequency nodes (min-heap), $O(n \log n)$. Code length of a symbol = its depth. Average length $= \sum p_i \ell_i$ = sum of all internal node weights (with probabilities). Huffman codes are prefix-free and optimal among prefix codes; ties can give different codes with the same average length.
- **Optimal merge pattern:** merge the two shortest sequences each time; total cost = sum of all intermediate merged sizes (when merging lengths $x$ and $y$ costs $x + y$). If cost is defined as comparisons $x + y - 1$, subtract 1 per merge.
- **Fractional knapsack:** sort by value/weight, take greedily, split the last item: optimal. **0/1 knapsack:** greedy by ratio is not optimal (use DP).
- **Activity selection:** pick the activity that finishes earliest, then the next compatible one: optimal.
- **Rod cutting / coin change with arbitrary denominations:** greedy can fail; DP needed.

### How to solve
1. Recognise the problem type and its proven greedy rule.
2. Execute carefully with a sorted list or a running heap.
3. To refute a greedy claim, find a 2- or 3-item counterexample.
4. For Huffman questions asking for average bits, sum the internal-node weights instead of building codes.

### Common traps
- Huffman needs the two **smallest** at every step, including newly merged nodes.
- Greedy-by-value or greedy-by-weight in 0/1 knapsack.
- Merge cost conventions ($x + y$ vs $x + y - 1$).
- A fixed-length code may tie with Huffman when frequencies are equal; Huffman is never worse.

### Quick example
Probabilities A 0.4, B 0.3, C 0.2, D 0.1. Merge D + C = 0.3; merge 0.3 + B = 0.6; merge 0.6 + A = 1.0. Lengths: A 1, B 2, C 3, D 3. Average $= 0.4 + 0.6 + 0.6 + 0.3 = 1.9$ bits, equal to the internal sums $0.3 + 0.6 + 1.0$.

## Sorting

### Key ideas
- **Stable:** equal keys keep their input order. **In-place:** $O(1)$ (or $O(\log n)$ stack) extra memory.
- Any comparison sort needs $\Omega(n \log n)$ comparisons in the worst case ($\lceil \log_2 n! \rceil$). Counting, radix and bucket sort beat this by not comparing.

### Formulas and facts
| Sort | Best | Average | Worst | Stable | In-place |
|---|---|---|---|---|---|
| Bubble (with swap flag) | $n$ | $n^2$ | $n^2$ | Yes | Yes |
| Selection | $n^2$ | $n^2$ | $n^2$ | No | Yes |
| Insertion | $n$ | $n^2$ | $n^2$ | Yes | Yes |
| Merge | $n\log n$ | $n\log n$ | $n\log n$ | Yes | No ($O(n)$ extra) |
| Quick | $n\log n$ | $n\log n$ | $n^2$ | No | Yes |
| Heap | $n\log n$ (distinct keys; $n$ if all equal) | $n\log n$ | $n\log n$ | No | Yes |
| Counting | $n + k$ | $n + k$ | $n + k$ | Yes | No |
| Radix ($d$ digits) | $d(n + k)$ | $d(n + k)$ | $d(n + k)$ | Yes | No |

- Selection sort: always $\frac{n(n-1)}{2}$ comparisons, at most $n - 1$ swaps.
- Insertion sort: swaps/shifts = number of **inversions**; time $\Theta(n + \text{inversions})$. Binary search for the position cuts comparisons to $O(n\log n)$ but shifts stay $O(n^2)$.
- Bubble sort: swaps = inversions; worst comparisons $\frac{n(n-1)}{2}$.
- Merging sorted lists of sizes $m$ and $n$: at most $m + n - 1$ comparisons, at least $\min(m, n)$.
- Quicksort worst case $T(n) = T(n-1) + \Theta(n)$ (pivot is min or max), e.g. already sorted input with first/last-element pivot gives $\frac{n(n-1)}{2}$ comparisons. Choosing the middle position as pivot still has an $O(n^2)$ worst case; using the true median (linear-time select) gives $O(n \log n)$ worst case. Random pivot: expected $O(n\log n)$.
- Merge sort time scales as $c\, n \log n$: use it to extrapolate sizes.

### How to solve
1. For "after k passes" questions, simulate the exact variant given (which end bubble sort fixes, which pivot rule).
2. For comparison counts, use the formulas above or count per pass.
3. For "already sorted / reverse sorted input" questions, run each algorithm mentally on 1 2 3 4.
4. For partition questions, apply the code's own partition scheme (Lomuto or Hoare), not a generic one.

### Common traps
- Quicksort on sorted input is worst case only for first/last pivot; insertion sort is best case there.
- Heap sort is not stable; merge sort is stable (with `<=` in merge).
- Selection sort's swap count is $O(n)$ even though time is $\Theta(n^2)$.
- Lomuto partition on an array of all-equal keys degrades quicksort to $\Theta(n^2)$.

### Quick example
Insertion sort on 3 1 2: inversions (3,1), (3,2), so 2 shifts. Quicksort with first-element pivot on 1 2 3 4: partitions cost 3 + 2 + 1 = 6 comparisons $= \frac{4 \cdot 3}{2}$.

## Dynamic Programming

### Key ideas
- Use when a problem has **optimal substructure** and **overlapping subproblems**. Define a table of subproblem answers, a recurrence, a base case and a fill order; memoisation (top-down) or tabulation (bottom-up).
- Running time = (number of subproblems) $\times$ (work per subproblem).

### Formulas and facts
- **LCS** of $X[1..m]$, $Y[1..n]$: $c[i][j] = c[i-1][j-1] + 1$ if $x_i = y_j$, else $\max(c[i-1][j], c[i][j-1])$; $\Theta(mn)$ time.
- **Matrix chain** $A_1 \cdots A_n$, $A_i$ of size $p_{i-1} \times p_i$: $m[i][j] = \min_{i \le k < j}\big(m[i][k] + m[k+1][j] + p_{i-1} p_k p_j\big)$, $m[i][i] = 0$; $O(n^3)$ time, $O(n^2)$ space. Multiplying $p \times q$ by $q \times r$ costs $pqr$. Number of parenthesisations of $n$ matrices $= C_{n-1}$ (Catalan).
- **0/1 knapsack:** $K[i][w] = \max(K[i-1][w],\ v_i + K[i-1][w - w_i])$; $O(nW)$ (pseudo-polynomial).
- **Rod cutting:** $R_n = \max_{1 \le i \le n}(p_i + R_{n-i})$, $R_0 = 0$; $O(n^2)$.
- **Subset sum:** $O(nS)$. **Edit distance:** $O(mn)$. **Floyd-Warshall** and **Bellman-Ford** are DP. **0/1 knapsack, LCS, matrix chain** are not greedy-solvable.
- Fibonacci by plain recursion is exponential; with DP it is $O(n)$.

### How to solve
1. Identify the subproblem (prefix, interval $[i, j]$, capacity, etc.).
2. Write the recurrence; check which table entries it reads to fix the fill order (row by row, by increasing interval length, etc.).
3. For numeric answers, fill the table by hand; for matrix chain, do lengths 2, 3, ... in order.
4. For "count the LCSs", track counts alongside lengths and avoid double counting identical strings.

### Common traps
- Subsequence (gaps allowed) vs substring (contiguous).
- Matrix chain: the cost of splitting at $k$ uses $p_{i-1} p_k p_j$, not $p_i p_k p_j$.
- Order of filling: an entry must not read an entry not yet computed.
- Pseudo-polynomial time is not polynomial in input size.

### Quick example
$A$ is $10 \times 20$, $B$ is $20 \times 5$, $C$ is $5 \times 30$. $(AB)C$: $10\cdot20\cdot5 + 10\cdot5\cdot30 = 1000 + 1500 = 2500$. $A(BC)$: $20\cdot5\cdot30 + 10\cdot20\cdot30 = 3000 + 6000 = 9000$. Minimum 2500. LCS of ABCB and BDCAB has length 3 (BCB).

## Divide and Conquer

### Key ideas
- Divide into smaller subproblems of the same type, solve recursively, combine. Running time from a recurrence $T(n) = aT(n/b) + D(n) + C(n)$.
- Classic examples: binary search, merge sort, quicksort, Strassen, Karatsuba, closest pair, maximum subarray, finding min/max, fast exponentiation.

### Formulas and facts
| Problem | Recurrence | Time |
|---|---|---|
| Binary search | $T(n/2) + 1$ | $\Theta(\log n)$ |
| Merge sort | $2T(n/2) + n$ | $\Theta(n\log n)$ |
| Max subarray (D and C) | $2T(n/2) + n$ | $\Theta(n\log n)$ |
| Karatsuba multiplication | $3T(n/2) + n$ | $\Theta(n^{\log_2 3}) \approx n^{1.585}$ |
| Strassen | $7T(n/2) + n^2$ | $\Theta(n^{\log_2 7}) \approx n^{2.81}$ |
| Power $x^n$ by squaring | $T(n/2) + 1$ | $\Theta(\log n)$ multiplications |
| Closest pair | $2T(n/2) + n$ | $\Theta(n\log n)$ |

- Minimum **and** maximum of $n$ elements: $\lceil 3n/2 \rceil - 2$ comparisons ($n \ge 2$), optimal.
- Second largest: $n + \lceil \log_2 n \rceil - 2$ comparisons (tournament).
- Maximum subarray sum is also solvable in $O(n)$ by Kadane's algorithm (DP).
- Paradigm matching: merge sort, quicksort, binary search, Strassen = divide and conquer; Huffman, Prim, Kruskal, Dijkstra = greedy; Floyd-Warshall, Bellman-Ford, LCS, matrix chain, 0/1 knapsack = DP; BFS/DFS = graph search; 8-queens/sum-of-subsets = backtracking.

### How to solve
1. Write the recurrence from the code: count recursive calls ($a$), size reduction ($b$), and non-recursive work.
2. Solve with the Master theorem or a recursion tree.
3. For exact comparison counts, use the known optimal formulas above or unroll the recurrence with the given base case.
4. For maximum subarray by hand, use Kadane: keep `best_ending_here = max(x, best_ending_here + x)`.

### Common traps
- Min-max by two separate scans costs $2n - 2$; pairing gives $\lceil 3n/2 \rceil - 2$.
- Base case cost matters for exact counts (e.g. $T(2) = 1$, $T(1) = 0$).
- Quicksort's divide step does the real work (partition); merge sort's combine step does.
- Binary search is sometimes classed as "decrease and conquer"; GATE matching questions accept divide and conquer.

### Quick example
Min and max of 6 numbers: compare 3 pairs (3 comparisons), find the max of the 3 winners (2) and the min of the 3 losers (2): $7 = \lceil 3 \cdot 6/2 \rceil - 2$. Kadane on 2, -5, 3, 4, -1, 2: running bests 2, -3, 3, 7, 6, 8, so the maximum subarray sum is 8.
