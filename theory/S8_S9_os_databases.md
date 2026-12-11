# Operating System

## Memory Management

### Key ideas
- **Paging** splits the logical address space into fixed-size pages and physical memory into frames of the same size. Logical address = (page number $p$, offset $d$). The page table maps $p$ to a frame number.
- **Segmentation** uses variable-size logical units. An address is (segment, offset), and it is legal only if offset < limit. Physical address = base + offset.
- **Virtual memory / demand paging** loads a page only when it is referenced. A miss is a **page fault**.
- **Fragmentation:** paging causes internal fragmentation (about half a page per process on average). Segmentation and variable partitioning cause external fragmentation.

### Formulas and facts
- With an $n$-bit logical address and page size $2^d$ bytes (byte-addressable), there are $2^{n-d}$ pages. Page-table size = $2^{n-d} \times$ PTE size.
- Frame-number bits = physical address bits $- d$. PTE size = frame bits + control bits (valid, dirty, reference, protection), rounded up if the question says so.
- **Multi-level paging:** if each table must fit in one page, entries per table = page size / PTE size, giving $k = \log_2(\text{page size}/\text{PTE size})$ index bits per level. Levels = $\lceil (n-d)/k \rceil$.
- **TLB effective access time** (hit ratio $h$, TLB time $t$, memory time $m$, single-level table, TLB searched first):
$$EAT = h(t+m) + (1-h)(t+2m)$$
  With $L$ levels, a miss costs $t + (L+1)m$. If the question says the TLB time is negligible or the lookup is done in parallel, drop $t$ from the miss term as told.
- **Page faults:** $EAT = (1-p)\,m + p \cdot s$, where $s$ = fault service time. If dirty pages must be written back, $s$ grows by the write-back time for the dirty fraction.
- **TLB reach** = number of TLB entries × page size.
- **Inverted page table:** one entry per physical frame, shared by all processes. Its size depends on physical memory, not virtual. Lookup searches on (pid, page), usually through a hash.
- **Page replacement:**
  - FIFO evicts the oldest page loaded.
  - LRU evicts the page least recently used.
  - Optimal (Belady's MIN) evicts the page used farthest in the future. It is the minimum possible, but needs future knowledge.
  - **Belady's anomaly** (more frames, more faults) can occur with FIFO. LRU and Optimal are *stack algorithms* and never show it.
- **Thrashing:** if the total working set exceeds the available frames, processes spend most of their time paging and CPU utilisation collapses. Raising the degree of multiprogramming makes it worse.
- **Hole allocation:**
  - First-fit takes the first hole that is big enough.
  - Best-fit takes the smallest hole that is big enough, leaving tiny leftovers.
  - Worst-fit takes the largest hole.
  - Next-fit is first-fit resumed from the last position.
- The MMU translates virtual to physical addresses and raises page faults and protection faults. The OS, not the MMU, handles the fault and picks a victim page.

### How solving works
1. Write every size as a power of 2. Find the offset bits $d$, the page-number bits, and the frame bits.
2. For multi-level paging, find the index bits per level, then the size of each level's table. The outer level may be smaller than a full page.
3. For replacement questions, draw the frames column by column and mark each fault. Count the initial compulsory faults unless the question says frames start preloaded.
4. For EAT questions, write the formula with the exact number of memory accesses on a miss.

### Common traps
- Word-addressable memory: divide the byte size by the word size before taking $\log_2$.
- Counting faults: questions differ on whether the first loads into empty frames count. Read the question.
- LRU vs FIFO: a hit refreshes recency for LRU but does not change the order for FIFO.
- Hierarchical page tables save memory only because unused inner tables are never allocated.
- For row-major array loops, count how many distinct pages the access order touches, not how many elements are accessed.

### Quick example
Take a 32-bit VA, 4 KB pages and 4-byte PTEs. That gives $2^{20}$ entries × 4 B = 4 MB for a flat table. One page holds $4096/4 = 1024$ PTEs (10 bits), so the 20 page-number bits need 2 levels.

With TLB time = 20 ns, memory time = 100 ns and $h = 0.9$: $EAT = 0.9(120) + 0.1(220) = 130$ ns.

FIFO on 1 2 3 4 1 2 5 1 2 3 4 5 gives 9 faults with 3 frames and 10 faults with 4 frames. That is Belady's anomaly.

## CPU Scheduling

### Key ideas
- **Completion time (CT)** is when a process finishes. **Turnaround time (TAT)** = CT − arrival time (AT). **Waiting time (WT)** = TAT − burst time (BT). **Response time** = first time on the CPU − AT.
- **Preemptive** schedulers can take the CPU away from a running process. Non-preemptive ones wait until it blocks or finishes.

| Algorithm | Preemptive? | Starvation possible? |
|---|---|---|
| FCFS | no (by definition) | no |
| SJF | no | yes |
| SRTF | yes | yes |
| Round Robin | yes (time quantum) | no |
| Priority | either | yes (unless aging) |
| Multilevel queue / feedback | yes | yes |

### Formulas and facts
- Average WT = $\frac{1}{n}\sum (CT_i - AT_i - BT_i)$.
- **SJF is optimal** for average waiting and turnaround time among non-preemptive schedules when all jobs are available at the same time. **SRTF is optimal** among preemptive schedules, ignoring context-switch cost.
- **Round Robin** with quantum $q$ and $n$ ready processes: a process waits at most $(n-1)q$ before its next turn, plus context-switch overheads. As $q \to \infty$, RR becomes FCFS. A very small $q$ means overhead dominates.
- **Convoy effect:** under FCFS, short jobs wait behind one long job.
- **CPU utilisation with switch overhead $s$:** useful time / (useful time + total switch time).
- **Periodic real-time tasks:**
  - Utilisation is $U = \sum C_i/T_i$.
  - Rate-monotonic scheduling gives the shorter period the higher (static) priority. It is schedulable if $U \le n(2^{1/n}-1)$. That condition is sufficient, not necessary.
  - Earliest-deadline-first (EDF) is schedulable if and only if $U \le 1$, with deadlines equal to periods.
- **Overlapping I/O and CPU:** a process that does a CPU burst and then I/O can overlap its I/O with other processes' CPU bursts. Draw a timeline.

### How solving works
1. Draw a Gantt chart. At every arrival or completion (and at every quantum expiry for RR), re-decide who runs.
2. Apply the tie rule the question gives: lower process id first, or FCFS among equals.
3. For RR, a common GATE convention is that a process arriving at the same instant a quantum expires joins the ready queue *before* the preempted process. Use the question's rule if it states one.
4. Build a table of AT, BT, CT, TAT and WT, then average.

### Common traps
- Idle CPU gaps: if no process has arrived yet, the CPU idles. Don't start the next job early.
- WT is not "start time − AT" under preemption. Use TAT − BT.
- Context-switch time is usually 0 unless stated. If it is given, decide whether a switch is also counted at the start and end.
- In priority scheduling, check whether a smaller number means higher priority.
- SRTF preempts only when a *new arrival* has a remaining time strictly less than the running process's remaining time. With equal values, the running process usually continues.

### Quick example
Processes: P1 (AT 0, BT 5), P2 (AT 1, BT 3), P3 (AT 2, BT 1), scheduled with SRTF.

| Time | Runs | Why |
|---|---|---|
| 0–1 | P1 | only process |
| 1–2 | P2 | P2 needs 3, P1 has 4 left |
| 2–3 | P3 | P3 needs 1, P2 has 2 left |
| 3–5 | P2 | 2 left, less than P1's 4 |
| 5–9 | P1 | last one left |

CT = 9, 5, 3. TAT = 9, 4, 1. WT = 4, 1, 0, so the average WT is $5/3$.

## Process Synchronization

### Key ideas
- A **critical section (CS)** is code that touches shared data. A **race condition** happens when the result depends on how the processes interleave.
- A correct CS solution must give:
  1. **Mutual exclusion:** at most one process is in the CS.
  2. **Progress:** if the CS is free, only processes trying to enter take part in the decision, and the decision can't be postponed forever.
  3. **Bounded waiting:** there is a limit on how many times others can enter before a waiting process gets in.
- **Busy waiting** (spinning) wastes CPU but is acceptable for short sections on multiprocessors.

### Formulas and facts
- **Peterson's algorithm** (2 processes) satisfies all three requirements:
```c
flag[i] = true; turn = j;
while (flag[j] && turn == j) ;   // spin
/* critical section */
flag[i] = false;
```
- **Strict alternation** (only `turn`) gives mutual exclusion but violates progress.
- **Flags only:** setting your own flag and waiting on the other's can deadlock (both set their flags). Checking first and then setting the flag breaks mutual exclusion.
- **Test-and-set / swap lock:** `while (TestAndSet(&lock));` gives mutual exclusion and progress, but *not* bounded waiting unless a waiting array is added.
- **Semaphore:**
  - `wait`/`P` decrements the value. If the result is negative, the process blocks (blocking implementation), or it spins while the value ≤ 0.
  - `signal`/`V` increments the value and wakes one waiter.
  - If no process is left blocked: final value = initial − #P + #V.
  - In the signed-counter implementation, a negative value $-k$ means $k$ processes are blocked.
- A binary semaphore or mutex initialised to 1 gives mutual exclusion. A semaphore initialised to 0 enforces ordering ("A before B": B does `P(s)`, A does `V(s)` when done).
- **Bounded buffer** (size $N$): `empty = N, full = 0, mutex = 1`.
  - Producer: `P(empty); P(mutex); add; V(mutex); V(full)`.
  - Consumer: `P(full); P(mutex); remove; V(mutex); V(empty)`.
  - Swapping `P(mutex)` before `P(empty)` or `P(full)` can deadlock.
- **Readers–writers:** the first reader locks the writer semaphore and the last reader releases it. Writers may starve.
- **Dining philosophers:** if all philosophers pick up their left fork first, they can deadlock. Fixes:
  - one philosopher picks up the right fork first;
  - at most $n-1$ philosophers sit at once;
  - pick up both forks atomically.

### How solving works
1. To check a proposed CS solution, look for an interleaving that breaks each requirement in turn. Try "both arrive at once" and "one process never wants to enter".
2. For shared-variable outcomes, split each `x = x + 1` into load, add and store. Find the interleavings that give the minimum and maximum final values.
3. For semaphore traces, track the value and the blocked queue step by step.

### Common traps
- Deadlock-free is not the same as starvation-free.
- `x++` is not atomic unless the question says so.
- A `V` on a binary semaphore that is already 1 stays 1 in most definitions. Check the question.
- `wait` on a counting semaphore initialised to $k$ admits $k$ processes, not 1.

### Quick example
A counting semaphore starts at 3. Then 7 `P` and 5 `V` operations complete in some order, and none remain blocked. The final value is $3 - 7 + 5 = 1$.

## Deadlock

### Key ideas
- A deadlock is a set of processes in which each one waits for a resource held by another process in the set.
- Four necessary conditions (all must hold): **mutual exclusion, hold and wait, no preemption, circular wait**.
- Strategies:
  - **Prevention** breaks one of the four conditions.
  - **Avoidance** keeps the system in a safe state (Banker's algorithm).
  - **Detection and recovery** lets deadlock happen, then finds and resolves it.
  - **Ignoring** it is the ostrich approach.

### Formulas and facts
- **Resource-allocation graph (RAG):** with a single instance of every resource type, a cycle means deadlock. With multiple instances, a cycle is necessary but not sufficient.
- **Minimum resources for guaranteed freedom from deadlock:** with $n$ processes, process $i$ needing at most $m_i$ instances of one resource type, and $R$ instances in total, deadlock is impossible if
$$R \ge \sum_{i=1}^{n}(m_i - 1) + 1$$
  When every $m_i = k$, this is $R \ge n(k-1)+1$. Equivalently, the maximum $R$ at which deadlock is still possible is $\sum(m_i-1)$.
- **Banker's algorithm:**
  - Need = Max − Allocation.
  - Safety check: let Work = Available. Repeatedly find an unfinished process with Need ≤ Work, then set Work += its Allocation and mark it finished.
  - The state is safe if every process can finish. The order found is a safe sequence.
  - Grant a request only if Request ≤ Need, Request ≤ Available, and the resulting state is safe.
- An **unsafe state is not necessarily deadlocked**. It only means deadlock *may* happen.
- **Prevention techniques:**
  - Request all resources at once breaks hold-and-wait, but lowers utilisation and risks starvation.
  - Release what you hold before requesting more also breaks hold-and-wait.
  - Preempting resources breaks no-preemption.
  - A **global ordering** (always request in increasing order) breaks circular wait.
- Detection with single instances uses a **wait-for graph** (cycle detection). With multiple instances, use a Banker-like detection algorithm that uses current requests instead of Need.

### How solving works
1. For "minimum resources" questions, give every process one less than its maximum, then add 1.
2. For Banker's questions, tabulate Need, run the safety loop, and remember that several safe sequences can exist.
3. For "which policy prevents deadlock?" questions, map each policy to the condition it breaks.

### Common traps
- A cycle in a multi-instance RAG does not prove deadlock.
- With lock-ordering questions, deadlock is impossible if every thread acquires locks in the same global order.
- Processes that are allocated nothing but have Need = 0 can always finish.
- "Deadlock possible" and "deadlock guaranteed" are different questions.

### Quick example
3 processes each need up to 4 tape drives. Deadlock-free needs $R \ge 3 \cdot 3 + 1 = 10$. With 9 drives, each process can hold 3 and wait forever.

## System Call

### Key ideas
- A **system call** is the controlled entry from **user mode** into **kernel mode**, made through a trap or software-interrupt instruction. Privileged instructions (I/O, changing page tables, disabling interrupts, setting the timer) run only in kernel mode.
- Events that switch the CPU to kernel mode:
  - a system call (trap);
  - a hardware interrupt (timer, I/O completion);
  - an exception (page fault, divide by zero, illegal instruction).
  An ordinary function call or a user-level library routine that needs no kernel service does not.

### Formulas and facts
- `fork()` returns 0 in the child, the child's PID (> 0) in the parent, and −1 on failure. The child gets a copy of the address space (copy-on-write) and continues from the instruction after `fork()`.
- **Sequential forks:** $n$ `fork()` calls executed one after another by every process (for example `for(i=0;i<n;i++) fork();`) give $2^n$ processes in total, so $2^n - 1$ new ones.
- A statement after the loop runs $2^n$ times. A `printf` inside the loop at iteration $i$ runs $2^{i+1}$ times if it comes after the fork, or $2^{i}$ times if it comes before (counting iterations from $i = 0$).
- **Short-circuit forks:** `fork() && fork()` and `fork() || fork()` each give 3 processes in total. The second `fork` runs only in the parent or only in the child, respectively.
- `wait()` blocks the parent until a child terminates. Two related states:
  - **Zombie:** the child has exited but the parent has not yet called wait.
  - **Orphan:** the parent has exited and the child is re-parented to init.
- `exec*()` replaces the process image. Code after a successful `exec` never runs.
- C library functions call into the kernel only when they need it. Buffered I/O (`printf` to a buffer) and heap allocation (`malloc` from an existing arena) may finish entirely in user space. Functions that must reach the kernel (process creation, termination, real I/O, sleeping) do trap.
- **Socket calls (server side):**
  - `socket` creates an endpoint.
  - `bind` attaches an address.
  - `listen` marks the socket passive.
  - `accept` waits for and returns a connected socket.
  - `recv`/`send` transfer data on that connected socket.
  - The client side uses `socket` and then `connect`.

### How solving works
1. To count forks, draw the process tree level by level, or use $2^{(\text{forks executed on each path})}$.
2. With conditions on the return value, track which branch the parent takes (value > 0) and which the child takes (value 0).
3. To count printed values, follow each process's copy of the variables separately. Variables are not shared after `fork`.

### Common traps
- Without `\n`, or with output redirected to a file, unflushed `printf` buffers are duplicated by `fork`, so output appears more times.
- A child changing a variable does not change the parent's copy.
- A `fork` inside an `if` executes only on that path, so the count is not simply $2^n$.

### Quick example
`for(i=0;i<3;i++) fork(); printf("x\n");` prints "x" $2^3 = 8$ times and creates 7 child processes.

## File System

### Key ideas
- A file is stored in disk blocks. The **allocation method** decides how blocks are found.
- A Unix **inode** holds file metadata (size, owner, permissions, timestamps) and block pointers: direct pointers, then single-, double- and triple-indirect pointers. The file **name** lives in the directory entry, not in the inode.

### Formulas and facts
- With block size $B$ and disk-pointer size $p$, one index block holds $P = B/p$ pointers.
- **Maximum file size** with $D$ direct pointers and one each of single, double and triple indirect:
$$(D + P + P^2 + P^3)\times B$$
  Drop the terms for indirect levels that don't exist.
- The pointer size also limits the disk: a $p$-byte pointer can address $2^{8p}$ blocks, so the maximum disk size is $2^{8p}\times B$. The usable file size is the smaller of the two limits.

| Method | External fragmentation | Random access | Notes |
|---|---|---|---|
| Contiguous | yes | fast ($O(1)$) | the file is hard to grow |
| Linked | no | slow (follow the chain) | a pointer in each block; one bad pointer loses the rest |
| FAT | no | chain lives in an in-memory table | FAT size = #blocks × entry size |
| Indexed (inode) | no | fast | index-block overhead |

- **Free-space management:** a bitmap needs one bit per block. A free list chains the free blocks.
- **Directory as a linear list:** lookup is $O(n)$, and create must check names first. A hash table is faster.
- Reading block $k$ of a linked file takes $k$ disk reads to reach it. Inserting in the middle means reading up to the predecessor and then writing 2 pointers' worth of blocks.

### How solving works
1. Convert $B$ and $p$ to powers of 2 and compute $P$.
2. Add up the direct and indirect capacities, then compare with the limit imposed by the pointer width if one is asked.
3. For operation-count questions on linked or contiguous allocation, count the block reads and writes explicitly, including the moves needed to make room.

### Common traps
- The indirect block itself stores pointers, not data, so it adds no data capacity.
- Units: KB vs kB vs KiB are usually treated as $2^{10}$ in GATE.
- Contiguous allocation has no internal *index* overhead, but it does suffer external fragmentation.

### Quick example
10 direct pointers, 1 single-indirect and 1 double-indirect, with $B$ = 1 KB and 4-byte pointers. Then $P = 256$, and the maximum size is $(10 + 256 + 65536)$ KB = 65,802 KB ≈ 64.26 MB.

## Process

### Key ideas
- A **process** is a program in execution. It has its own address space (code, data, heap, stack) and a **Process Control Block (PCB)**. The PCB holds the PID, state, program counter, registers, scheduling information, memory-management information, the open-file table and accounting data.
- States: **new → ready → running → (waiting/blocked) → ready … → terminated**.

### Formulas and facts
- Valid transitions:
  - ready → running (dispatch)
  - running → ready (preemption or timer interrupt, only in a preemptive system)
  - running → waiting (I/O or event wait)
  - waiting → ready (I/O completes)
  - running → terminated
- Invalid in the standard model: waiting → running directly, and ready → waiting.
- With $n$ CPUs, at most $n$ processes are *running*. The number in *ready* or *waiting* is not bounded by $n$.
- **Context switch:** save the outgoing process's state into its PCB and load the next one's. This is pure overhead. A process switch also changes the address space (page-table base register, possibly a TLB flush).
- A switch is forced when the running process blocks, exits, or is preempted (timer, or a higher-priority arrival under preemptive scheduling). An interrupt does not always cause a switch: the handler may return to the same process.
- Schedulers:
  - **Long-term** (admission) controls the degree of multiprogramming.
  - **Short-term** (CPU) dispatches a ready process.
  - **Medium-term** swaps processes out and in.
- I/O-bound processes have short CPU bursts. CPU-bound processes have long ones.

### How solving works
1. For transition questions, check each arrow against the state diagram above, and ask whether the scheduler is preemptive.
2. For "how many times does a process enter a queue" questions, trace each I/O call and each preemption.

### Common traps
- Without preemption, running → ready does not happen, apart from a voluntary yield if the question allows it.
- A process that finishes I/O goes to *ready*, not straight to running.
- Mode switch (user to kernel) ≠ context switch.

### Quick example
A process makes 2 I/O requests during its run under a non-preemptive scheduler. It enters the waiting state twice and the ready queue 3 times (on admission plus after each I/O).

## Thread

### Key ideas
- A **thread** is a unit of CPU execution inside a process. Threads of one process share the address space but each has its own execution context.

| Shared by all threads of a process | Private to each thread |
|---|---|
| code (text), global/static data, heap | program counter |
| open files, signals/handlers, address space | registers (including SP) |
| PID, page table | stack, thread ID, state |

### Formulas and facts
- A thread switch within the same process saves and restores the PC, registers and stack pointer. There is **no address-space switch**, so no page-table or TLB flush, which makes it cheaper than a process switch.
- **User-level threads (ULT):**
  - They are managed by a library and the kernel does not see them, so creation and switching are fast.
  - A blocking system call blocks the whole process (many-to-one model).
  - They cannot run in parallel on multiple CPUs.
- **Kernel-level threads (KLT):**
  - The kernel schedules them, so one thread can block while others run, and they can use multiple CPUs.
  - Creation and switching are slower because they need kernel involvement.
- **Threading models:**
  - many-to-one: ULTs on a single KLT;
  - one-to-one: Linux and Windows;
  - many-to-many.
- `fork()` in a multithreaded process (POSIX) copies only the calling thread.
- Threads share globals, so races need locks. A local (stack) variable is per thread.

### How solving works
1. For "what is shared?" questions, use the table above.
2. For counting threads and processes created by mixed `fork`/`pthread_create` code, count the processes first, then the threads created in each process.

### Common traps
- Threads do *not* share stacks or registers. The stack *memory* lies in the shared address space, but each thread has its own stack.
- Context-switching user-level threads needs no kernel mode switch.
- Heap memory is shared, even if the pointer to it is a local variable.

### Quick example
A process with 4 threads has 1 address space, 1 heap and 4 stacks. A global counter that each thread increments 100 times without a lock can end anywhere from small values up to 400. Only 400 is guaranteed with a lock.

## Disk Scheduling

### Key ideas
- Disk access time = seek time + rotational latency + transfer time. Scheduling reduces total head movement (seek).
- Algorithms:
  - **FCFS** serves requests in arrival order.
  - **SSTF** serves the nearest request next. It can starve far requests.
  - **SCAN** (elevator) sweeps to the disk end, then reverses.
  - **LOOK** reverses at the last request instead of the disk end.
  - **C-SCAN** sweeps to the end, jumps to the other end, and sweeps in the same direction again.
  - **C-LOOK** jumps from the last request to the farthest request at the other side.

### Formulas and facts
- Average rotational latency = half a rotation $= \frac{1}{2}\cdot\frac{60}{\text{RPM}}$ s.
- Transfer time per sector = rotation time / sectors per track.
- Capacity = surfaces × tracks per surface × sectors per track × bytes per sector.
- **Linear sector number** for (cylinder $c$, surface $h$, sector $s$), numbering inside each cylinder first:
$$\text{LBA} = (c \cdot H + h)\cdot S + s$$
  Here $H$ is the number of surfaces and $S$ the number of sectors per track (0-indexed).
- Total seek distance = $\sum |c_{k+1}-c_k|$.

### How solving works
1. Sort the requests and mark the head position and direction.
2. For SCAN and C-SCAN, include travel to the physical end (cylinder 0 or max). For LOOK and C-LOOK, stop at the extreme request.
3. For the circular variants, decide whether the return jump counts as head movement. GATE questions usually say so. If not, state your assumption.
4. For SSTF, at each step pick the closest request. Break ties as the question specifies.

### Common traps
- Cylinders are numbered from 0, so the last cylinder is $N-1$.
- The direction of the first move matters for SCAN and LOOK.
- When the question gives a seek time per cylinder, multiply the total distance by it. Add rotational time only if asked.

### Quick example
Head at 50, moving up, cylinders 0–199. Requests: 82, 170, 43, 140, 24, 16, 190.
- SSTF goes 43, 24, 16, 82, 140, 170, 190: $7+19+8+66+58+30+20 = 208$.
- LOOK goes up to 190 and then down to 16: $140 + 174 = 314$.

# Databases

## Transaction

### Key ideas
- **ACID:**
  - **Atomicity:** all or nothing (undo).
  - **Consistency:** integrity constraints are preserved.
  - **Isolation:** the result is as if transactions ran serially.
  - **Durability:** committed effects survive crashes (redo).
- A **schedule** interleaves the operations of transactions. A serial schedule has no interleaving.
- Two operations **conflict** if they belong to different transactions, access the same item, and at least one is a write.

### Formulas and facts
- **Conflict serialisable (CS)** means the precedence graph is acyclic. The graph has an edge $T_i \to T_j$ when an operation of $T_i$ conflicts with and comes before one of $T_j$. Equivalent serial orders = topological orders of that graph.
- **View serialisable (VS)** means there is a serial schedule with the same initial reads, the same reads-from pairs and the same final writes.
  - CS ⊂ VS.
  - A schedule that is VS but not CS must contain a **blind write** (a write with no prior read).
  - Testing VS is NP-complete.
- **Recoverability classes:**
  - **Recoverable:** if $T_j$ reads a value written by $T_i$, then $T_i$ commits before $T_j$ commits.
  - **Cascadeless (ACA):** transactions read only committed data.
  - **Strict:** no read or write of an item until its last writer has committed or aborted.
  - Strict ⊂ Cascadeless ⊂ Recoverable. Serialisability and recoverability are independent properties.
- **Two-phase locking (2PL):** a growing phase, then a shrinking phase (no lock after the first unlock).
  - **Basic 2PL** guarantees CS. It does *not* prevent deadlock or cascading aborts.
  - **Strict 2PL** holds exclusive (X) locks until commit, giving strict schedules.
  - **Rigorous 2PL** holds all locks until commit. The serial order is the commit order.
  - **Conservative 2PL** locks everything at the start. It is deadlock-free.
- **Basic timestamp ordering:** each item keeps $R\text{-}TS(X)$ and $W\text{-}TS(X)$.
  - When $T$ reads $X$: if $TS(T) < W\text{-}TS(X)$, abort $T$.
  - When $T$ writes $X$: if $TS(T) < R\text{-}TS(X)$ or $TS(T) < W\text{-}TS(X)$, abort $T$.
  - It gives CS, is deadlock-free, and allows starvation. It is not necessarily recoverable.
  - **Thomas' write rule** ignores an obsolete write ($TS(T) < W\text{-}TS(X)$) instead of aborting. The result is VS but not always CS.
- **Deadlock prevention with timestamps:**
  - **Wait-die:** an older transaction waits; a younger one requesting from an older one aborts.
  - **Wound-wait:** an older transaction aborts (wounds) the younger holder; a younger one waits.
- **Log-based recovery:** after a crash, redo transactions that committed after the last checkpoint and undo those with no commit record. Undo and redo must be **idempotent**, because recovery can itself crash and be repeated.
- **Anomalies:** dirty read (reads uncommitted data), lost update, unrepeatable read, phantom.

### How solving works
1. For CS: list the conflicting pairs, draw the edges, check for a cycle, and count the topological orders if asked.
2. For VS when not CS: look for blind writes and test candidate serial orders using the reads-from and final-write rules.
3. For recoverability: find every reads-from pair and compare the commit order. Then check whether any read is of uncommitted data (ACA), then writes too (strict).
4. For 2PL questions, try to place a lock point for each transaction. Every lock must come before the first unlock.

### Common traps
- Read–read pairs never conflict.
- A schedule with an abort: the aborted transaction's operations count for recoverability but drop out of serialisability.
- 2PL is sufficient for CS, not necessary. Some CS schedules cannot be produced by 2PL.
- Strict 2PL can still deadlock.

### Quick example
$S$: $r_1(X)\; w_2(X)\; w_1(X)\; w_3(X)$.
- Conflicts give $T_1\to T_2$ (from $r_1, w_2$) and $T_2\to T_1$ (from $w_2, w_1$). That is a cycle, so $S$ is not CS.
- It is view-equivalent to $T_1 T_2 T_3$: $T_1$ reads the initial $X$ in both, and $T_3$ writes last in both. So $S$ is VS, using blind writes.

## Normal Form

### Key ideas
- **1NF:** all attribute values are atomic (no repeating groups or multivalued attributes).
- **2NF:** 1NF, and no non-prime attribute is **partially** dependent on a candidate key (that is, on a proper subset of one).
- **3NF:** for every non-trivial $X \to A$, either $X$ is a superkey or $A$ is prime. Equivalently, there is no transitive dependency of a non-prime attribute on a key.
- **BCNF:** for every non-trivial $X \to A$, $X$ is a superkey.
- **4NF:** BCNF, and for every non-trivial multivalued dependency $X \twoheadrightarrow Y$, $X$ is a superkey.

### Formulas and facts
- BCNF ⇒ 3NF ⇒ 2NF ⇒ 1NF.
- Shortcuts:
  - Every relation with 2 attributes is in BCNF.
  - If all candidate keys are single attributes, the relation is automatically in 2NF.
  - If every attribute is prime, the relation is automatically in 3NF.
- A relation in 3NF but not in BCNF has some FD $X \to A$ with $X$ not a superkey and $A$ prime. Such a relation must have at least two overlapping composite candidate keys.
- **3NF synthesis** (from a minimal cover: one relation per FD group, plus a key relation if no relation contains a key) is always **lossless and dependency preserving**.
- **BCNF decomposition** (split on a violating $X\to Y$ into $XY$ and $R - (Y - X)$) is always lossless, but **not always dependency preserving**.
- BCNF removes all FD-based redundancy. 3NF may keep some.

### How solving works
1. Find all candidate keys, then mark the prime attributes.
2. For each FD (the given FDs or a minimal cover are enough for BCNF and 3NF), test BCNF, then 3NF, then 2NF in that order, and record the first one it fails. For 2NF, also compute the closure of every proper subset of each candidate key, because a partial dependency can be implied without appearing in the cover.
3. The relation's normal form is the highest one that **every** FD satisfies.
4. When decomposing, check lossless join and dependency preservation separately.

### Common traps
- 2NF partial dependency concerns **non-prime** attributes only. A prime attribute depending on part of a key does not violate 2NF.
- Test against *all* candidate keys, not just the primary key.
- A trivial FD ($Y \subseteq X$) never violates anything.
- 1NF is about atomicity. A table with a composite key is still in 1NF.

### Quick example
$R(A,B,C,D)$ with key $AB$ and $F=\{AB\to C,\ B\to D\}$.
- $B \to D$ is a partial dependency of the non-prime $D$, so $R$ is in 1NF but not 2NF.
- Decompose into $(A,B,C)$ and $(B,D)$. The common attribute $B$ is a key of $(B,D)$, so the split is lossless. Both parts are in BCNF.

## Relational Schema

### Key ideas
- A **functional dependency (FD)** $X \to Y$ means that two tuples agreeing on $X$ also agree on $Y$.
- Key terms:
  - A **superkey** determines all attributes.
  - A **candidate key** is a minimal superkey.
  - A **primary key** is the chosen candidate key (not NULL).
  - A **prime attribute** is one that belongs to *some* candidate key.
  - A **foreign key** references a key of another relation, or of the same one.

### Formulas and facts
- **Armstrong's axioms:** reflexivity, augmentation and transitivity are sound and complete. Derived rules: union, decomposition, pseudotransitivity.
- **Attribute closure $X^+$:** start with $X$, and repeatedly add the RHS of any FD whose LHS is already inside. $X$ is a superkey if and only if $X^+$ = all attributes.
- **Finding candidate keys:**
  - Attributes that appear on no RHS must be in every key.
  - Attributes that appear only on the RHS are in no key.
  - Grow from the must-have core.
- **Superkey count** with $n$ attributes:
  - one candidate key of size $k$ gives $2^{n-k}$ superkeys;
  - two keys $K_1, K_2$ give $2^{n-|K_1|}+2^{n-|K_2|}-2^{n-|K_1\cup K_2|}$ (inclusion–exclusion).
- **Minimal (canonical) cover:**
  1. Split RHSs into single attributes.
  2. Remove extraneous LHS attributes: $A$ is extraneous in $XA\to B$ if $B \in X^+$.
  3. Remove redundant FDs: $X \to B$ is redundant if $B \in X^+$ computed without it.
  A minimal cover need not be unique.
- **Equivalence:** $F \equiv G$ if each FD of one follows from the other, checked by closures.
- **Lossless-join** decomposition of $R$ into $R_1, R_2$ holds if and only if $(R_1\cap R_2) \to R_1$ or $(R_1 \cap R_2)\to R_2$ is in $F^+$. For more than 2 parts, use the chase/tableau, or decompose step by step.
- **Dependency preserving:** $(F_1 \cup F_2 \cup \dots)^+ = F^+$, where $F_i$ is the projection of $F^+$ onto $R_i$.
- **Degree (arity)** = number of attributes. **Cardinality** = number of tuples.
- A relation can have several foreign keys. A foreign key can be NULL and can reference its own relation.

### How solving works
1. Compute closures of the candidate subsets, smallest first, starting from the must-have core.
2. For a lossless check, compute the closure of the common attributes.
3. For dependency preservation, check each original FD. If it isn't inside a single $R_i$, run the restricted-closure algorithm: repeat $Z := Z \cup ((Z\cap R_i)^+ \cap R_i)$ over all $i$.

### Common traps
- A candidate key must be minimal. Check that no proper subset is a superkey.
- A superkey with $n$ attributes and key $K$ includes $K$ itself.
- Attributes that appear on both sides of FDs may or may not be in a key. Only the "no RHS" and "only RHS" rules are certain.
- $AB \to C$ does not imply $A \to C$ or $B \to C$.

### Quick example
$R(A,B,C,D,E)$ with $F=\{A\to B,\ BC\to D,\ D\to A\}$.
- $C$ and $E$ appear on no RHS, and $(CE)^+ = CE$.
- Adding one more attribute gives keys $ACE$, $BCE$ and $CDE$. For example, $ACE \to B \to D$ gives all attributes.
- So every attribute is prime.

## SQL

### Key ideas
- SQL works on **multisets (bags)**. `SELECT` keeps duplicates unless you write `DISTINCT`.
- Logical evaluation order: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY`.
- `SELECT` corresponds to projection ($\pi$, but without duplicate removal). `WHERE` corresponds to selection ($\sigma$).

### Formulas and facts
- **NULL and three-valued logic:**
  - Any comparison with NULL gives UNKNOWN. `WHERE` and `HAVING` keep only TRUE rows.
  - `x = NULL` is never TRUE. Use `IS NULL`.
  - `TRUE OR UNKNOWN` = TRUE, `FALSE AND UNKNOWN` = FALSE, `NOT UNKNOWN` = UNKNOWN.
- **Aggregates:**
  - `COUNT(*)` counts rows. `COUNT(col)`, `SUM`, `AVG`, `MAX` and `MIN` ignore NULLs.
  - On an empty set, `COUNT` gives 0 and the others give NULL.
  - `AVG(col)` may differ from `SUM(col)/COUNT(*)`.
- `GROUP BY`: NULLs form one group. Every non-aggregated `SELECT` column must be in `GROUP BY`. `HAVING` filters groups. `WHERE` cannot use aggregates.
- **Set operations:** `UNION`, `INTERSECT` and `EXCEPT` remove duplicates. The `ALL` versions keep them, counted with multiplicity: for a row appearing $m$ and $n$ times, `UNION ALL` gives $m+n$, `INTERSECT ALL` gives $\min(m,n)$, `EXCEPT ALL` gives $\max(m-n,0)$.
- **Subqueries:**
  - `IN` / `NOT IN`: `x NOT IN (…, NULL)` is never TRUE, so it returns no rows.
  - `> ALL (S)`: TRUE when $S$ is empty. Otherwise it means greater than the maximum.
  - `> ANY (S)` (also written `SOME`): FALSE when $S$ is empty. Otherwise it means greater than the minimum.
  - `EXISTS (S)` is TRUE if and only if $S$ has at least one row (NULL-valued rows included).
  - A **correlated** subquery refers to the outer row and is evaluated once per outer row.
- **Joins:**
  - An inner join keeps only matching rows.
  - `LEFT`/`RIGHT`/`FULL OUTER` joins pad the unmatched side with NULLs.
  - A `NATURAL JOIN` matches on all columns with the same name.
  - Join row count = number of matching pairs. Duplicates multiply.
- **"For all" queries** (division): `NOT EXISTS (required EXCEPT has)`, or a double `NOT EXISTS`.
- **Constraints:** `PRIMARY KEY` (unique, not null), `UNIQUE` (several NULLs allowed in most DBMSs), `FOREIGN KEY ... ON DELETE CASCADE / SET NULL`, `CHECK`.

### How solving works
1. Evaluate in logical order on the given instance. Write out the intermediate tables.
2. For each NULL, apply three-valued logic carefully.
3. For correlated subqueries, loop over the outer rows one by one.
4. Count duplicates when there is no `DISTINCT`.

### Common traps
- `WHERE x <> 5` drops rows where x is NULL.
- `COUNT(DISTINCT col)` ignores NULLs.
- `ALL` and `ANY` on an empty subquery.
- `MAX` in `WHERE` is illegal. Use a subquery or `HAVING`.
- A `NATURAL JOIN` on an unintended common column.

### Quick example
`T(x)` = {1, 2, NULL}.
- `COUNT(*)` = 3, `COUNT(x)` = 2, `SUM(x)` = 3, `AVG(x)` = 1.5.
- `SELECT * FROM T WHERE x NOT IN (SELECT x FROM T WHERE x IS NULL OR x = 1)` returns nothing.

## File Organization and Indexing

### Key ideas
- **Heap file:** unordered. Insertion is fast and search is a linear scan.
- **Sorted (sequential) file:** ordered on a field, so binary search on that field is possible.
- **Hashed file:** direct access on the hash key. Range queries are poor, and overflow or partly empty buckets make scans less efficient.
- An **index** is a file of (key, pointer) entries.
  - **Dense:** an entry for every search-key value or record.
  - **Sparse:** entries for only some values, typically one per data block.

### Formulas and facts
- **Blocking factor** (unspanned) $bfr = \lfloor B/R \rfloor$. Data blocks $b = \lceil r / bfr \rceil$.
- **Index blocking factor** $bfr_i = \lfloor B/(K + P)\rfloor$, where $K$ is the key size and $P$ the block-pointer size.
- **Primary index:** on the ordering **key** field of a sorted file. It is sparse, with one entry per data block, so #entries = $b$.
- **Clustering index:** on an ordering **non-key** field. One entry per distinct value, pointing to the first block holding it.
- **Secondary index:** on a non-ordering field. It is dense, with one entry per record (key field), or per value with a block of pointers (non-key field).
- A file has at most **one** primary or clustering index, because it has only one physical order. It can have many secondary indexes.
- **Single-level index search:** $\lceil \log_2 b_i \rceil + 1$ block accesses (binary search on the index blocks, plus one data block).
- **Multilevel index:** fan-out $fo = bfr_i$. Level $j$ has $\lceil (\text{entries at level } j-1)/fo\rceil$ blocks. Stop at 1 block. Accesses = number of levels + 1.
- **Without an index:** a linear search on a non-ordering key field takes $b/2$ blocks on average (record present) and $b$ in the worst case. Binary search on an ordered file takes $\lceil \log_2 b \rceil$.

### How solving works
1. Compute $bfr$ and $b$ for the data file.
2. Decide the number of index entries: blocks (sparse primary), distinct values (clustering) or records (dense secondary).
3. Compute index blocks $= \lceil \text{entries}/bfr_i\rceil$, then the levels, then the accesses.

### Common traps
- Use floor for blocking factors and ceiling for block counts.
- "Record pointer" and "block pointer" may have different sizes. Use the right one.
- Sparse indexes require the file to be sorted on that key.
- Remember the final data-block access.

### Quick example
30,000 records of 100 B each, $B$ = 1024 B. Then $bfr = 10$ and $b = 3000$.
- Primary index entry = 9 B key + 6 B pointer = 15 B, so $bfr_i = 68$. There are 3000 entries, which take 45 index blocks.
- Binary search on the index: $\lceil\log_2 45\rceil + 1 = 7$ accesses.
- A second index level takes 1 block, so a two-level index needs $2 + 1 = 3$ accesses.

## Relational Algebra

### Key ideas
- These are procedural operators on **sets** (no duplicates):
  - selection $\sigma$, projection $\pi$, union $\cup$, set difference $-$, Cartesian product $\times$ and rename $\rho$ are the basic ones;
  - intersection $\cap$, the joins ($\bowtie$, $\bowtie_\theta$, outer joins) and division $\div$ are derived.
- Union, intersection and difference need union-compatible schemas.

### Formulas and facts
- **Sizes:**
  - $|r \times s| = |r|\cdot|s|$, and the degrees add.
  - $|r \bowtie s|$ lies between 0 and $|r|\cdot|s|$.
  - If the join is on a foreign key of $r$ (not null) referencing the key of $s$: $|r \bowtie s| = |r|$.
  - $|\pi(r)| \le |r|$, because duplicates are removed.
- **Equivalences:**
  - $\sigma_{c_1}(\sigma_{c_2}(r)) = \sigma_{c_1\wedge c_2}(r)$, and selection is commutative.
  - $\pi_{A_1}(\pi_{A_2}(r)) = \pi_{A_1}(r)$ when $A_1 \subseteq A_2$.
  - Push selections and projections below joins when the attributes allow.
- **Division:** $r(A,B) \div s(B)$ gives the $A$-values paired with *every* $B$ in $s$:
$$\pi_A(r) - \pi_A\big((\pi_A(r)\times s) - r\big)$$
- **Outer joins:** left, right and full keep unmatched tuples padded with NULL. A full outer join has size $\ge \max(|r|,|s|)$.
- **Selectivity estimate** under a uniform distribution: $|\sigma_{A=v}(r)| \approx n_r / V(A,r)$, where $V$ is the number of distinct values. A range $A \le v$ gives $n_r\cdot\frac{v - \min}{\max - \min}$.
- **Join cost** in block transfers ($b_r$, $b_s$ = number of blocks; $n_r$ = number of tuples):
  - Tuple nested loop, worst case: $n_r\cdot b_s + b_r$.
  - Block nested loop, with $M$ buffers: $\lceil b_r/(M-2)\rceil\cdot b_s + b_r$. That is $b_r\cdot b_s + b_r$ with the minimum 3 buffers.
  - Put the **smaller** relation in the outer loop.
- Basic RA is **relationally complete**, with the same power as safe TRC and DRC. It cannot express transitive closure or aggregates.

### How solving works
1. Evaluate the expression inside out on the instance, writing down each intermediate relation.
2. For "what does this query return?" questions, translate it into English: a set difference usually means "not", and division means "all".
3. For max/min tuple counts, reason about keys and foreign keys.

### Common traps
- RA removes duplicates. SQL doesn't.
- A natural join with **no** common attributes is a Cartesian product.
- In a self-join, rename one copy with $\rho$, or the attribute names clash.
- Set difference is not commutative.

### Quick example
$r(A,B)$ has 1000 tuples and $s(B,C)$ has 200, with $r.B$ a non-null foreign key referencing the key $s.B$. Then $|r\bowtie s| = 1000$.

For a block nested loop with $b_r = 100$, $b_s = 20$ and 3 buffers: $s$ as the outer relation costs $20 + 20\cdot100 = 2020$, while $r$ as the outer costs 2100.

## ER Model

### Key ideas
- Main constructs:
  - **Entity set:** a rectangle.
  - **Relationship set:** a diamond.
  - **Attributes:** ovals. A key attribute is underlined, a multivalued one has a double oval, a derived one a dashed oval, and a composite one has sub-ovals.
- **Cardinality ratio:** 1:1, 1:N, M:N.
- **Participation:** total (double line, every entity takes part) or partial.
- **Weak entity set:** has no key of its own (double rectangle). It is identified through an **identifying relationship** (double diamond) with an owner entity set, plus its **partial key** (dashed underline). A weak entity has total participation in the identifying relationship, which is many-to-one from the weak entity to the owner.

### Formulas and facts
**Mapping to tables, using the minimum number of tables:**
- Each strong entity set becomes one table.
- An M:N relationship becomes its own table. Its key is the union of the participants' keys plus any relationship attributes it needs.
- A 1:N relationship merges into the N-side table as a foreign key, with its attributes moving too. No extra table.
- A 1:1 relationship merges into either side, preferably the side with total participation. With total participation on **both** sides, both entities can merge into one table.
- A multivalued attribute gets its own table: (owner key, value).
- A weak entity set becomes a table whose key is (owner key, partial key).
- An $n$-ary relationship becomes its own table.
- **Keys of a relationship set** (binary, between $E_1$ and $E_2$):
  - M:N: $key(E_1)\cup key(E_2)$.
  - 1:N: the key of the N-side.
  - 1:1: either key.

### How solving works
1. Draw a box for each entity and label each relationship with its cardinality and participation.
2. Merge every 1:N and 1:1 relationship into an entity table. Count a separate table only for M:N, multivalued attributes and higher-degree relationships.
3. For constraint questions, check whether total participation lets you forbid NULL in the foreign key.

### Common traps
- A weak entity set's table includes the owner's key. It is not the partial key alone.
- Many-to-one *from* $E_1$ *to* $E_2$ means each $E_1$ entity relates to at most one $E_2$ entity, so the foreign key goes in $E_1$.
- A relationship with its own attributes still merges for 1:N. The attributes move to the N-side.
- A double line means total participation, not cardinality.

### Quick example
- Dept 1:N Student, with total participation of Student.
- Student M:N Course through Enrols, which has a grade attribute.
- Student has a multivalued attribute phone.

Tables: Dept, Student (with dept FK, NOT NULL), Course, Enrols(sid, cid, grade), StudentPhone(sid, phone). That is 5.

## Tuple Calculus

### Key ideas
- **Tuple relational calculus (TRC)** is declarative: $\{\, t \mid P(t) \,\}$ is the set of tuples $t$ for which the formula $P$ is true.
- Atoms are $t \in R$ and $t[A]\ \theta\ s[B]$ or $t[A]\ \theta\ c$. They are combined with $\wedge, \vee, \neg, \Rightarrow$ and the quantifiers $\exists s \in R$, $\forall s \in R$.
- **Domain relational calculus (DRC)** uses domain variables instead: $\{\langle a, b\rangle \mid \dots\}$.

### Formulas and facts
- $\forall x\, P \equiv \neg \exists x\, \neg P$. Also $P \Rightarrow Q \equiv \neg P \vee Q$.
- **Safe expression:** the result is finite and drawn from values in the database (its domain). For example, $\{t \mid \neg (t\in R)\}$ is **unsafe**.
- Safe TRC = safe DRC = basic relational algebra in expressive power.
- **Division ("for all") in TRC:**
$$\{t \mid \exists r\in R\,(t[A]=r[A]) \wedge \forall s \in S\ \exists u \in R\,(u[A]=t[A] \wedge u[B]=s[B])\}$$
- $\forall s \in S\,(\dots)$ is **vacuously true** when $S$ is empty.
- A free variable is the result variable. Every other variable must be bound by a quantifier.

### How solving works
1. Read the formula from the outside in, and translate each quantifier into English ("there is a …", "for every …").
2. Match it to the corresponding RA or SQL: $\exists$ means join/semi-join or `EXISTS`, $\neg\exists$ means `NOT EXISTS` or difference, and $\forall$ means division.
3. Test it on a small instance, including the empty-relation edge cases.

### Common traps
- $\neg \exists$ vs $\exists \neg$: "no s satisfies" is not "some s fails".
- With $\forall$ over an empty relation, every candidate qualifies.
- Check which attributes the result tuple $t$ actually has, because that fixes the output schema.

### Quick example
Students who are enrolled in every course:
$$\{t \mid \exists s \in Student\,(t[sid]=s[sid]) \wedge \forall c \in Course\ \exists e \in Enrol\,(e[sid]=t[sid] \wedge e[cid]=c[cid])\}$$
If Course is empty, this returns all students.

## B / B+ Tree Indexing

### Key ideas
- B and B+ trees are balanced multiway search trees. All leaves are at the same depth, and every node except the root is at least half full.
- **B-tree:** keys and record (data) pointers can sit in any node.
- **B+ tree:** internal nodes hold only keys and child pointers. **All record pointers are in the leaves**, and the leaves are linked for range scans. Each search key appears in a leaf, and internal keys are copies used as separators.

### Formulas and facts
**Convention: order $p$ = maximum number of child pointers in an internal node** (Knuth/Navathe).

| Node | Max | Min (non-root) |
|---|---|---|
| internal | $p$ children, $p-1$ keys | $\lceil p/2\rceil$ children |
| root (internal) | $p$ children | 2 children |
| B+ leaf (Navathe) | $p_{leaf}$ (key, record pointer) pairs + 1 next-leaf pointer | $\lceil p_{leaf}/2 \rceil$ pairs |

- Some books instead define the order as $d$ = the **minimum** number of keys, so a node holds $d$ to $2d$ keys (Bayer–McCreight). Older GATE questions sometimes use this. If a question gives "at most $k$ keys per node", just use $k$.
- **Node-size equations** ($B$ = block size, $K$ = key size, $P_b$ = block pointer, $P_r$ = record pointer):
  - B-tree node: $p\,P_b + (p-1)(K + P_r) \le B$.
  - B+ internal node: $p\,P_b + (p-1)K \le B$.
  - B+ leaf: $p_{leaf}(K+P_r) + P_b \le B$.
  - Take the largest integer that satisfies each.
- **B-tree height bounds**, counting levels $L$ with the root at level 1 and $d = \lceil p/2 \rceil$:
  - Maximum keys: $p^{L}-1$.
  - Minimum keys: $2d^{L-1}-1$.
- **B+ tree with $n$ keys:** at least $\lceil n/p_{leaf}\rceil$ leaves are needed. The minimum number of levels is $1 + \lceil \log_{p}(\text{leaves})\rceil$. For the maximum height, use the minimum fill: half-full leaves, fan-out $\lceil p/2\rceil$ for internal nodes, and 2 children at the root.
- **Insertion:** insert into the leaf. On overflow, split it.
  - **Leaf split:** the first key of the new right leaf is **copied** up into the parent.
  - **Internal split:** the middle key is **moved** up and is not kept in either half.
  - A root split increases the height by 1, which is the only way the height grows.
  - Whether the left or right half gets the extra key depends on convention. Follow the question.
- **Deletion:** on underflow, borrow from a sibling or merge. The root is exempt from the half-full rule, so it may hold just 1 key or have 2 children.
- **Search cost** = height (number of node fetches to reach a leaf), plus extra leaf blocks for a range scan, plus data-block accesses.

### How solving works
1. Identify the convention: max keys, max pointers, or min keys.
2. For the order from the block size, write the inequality for the right node type and solve it, taking the floor.
3. For height and capacity: the maximum fill per level is $p$ children, and the minimum is $\lceil p/2\rceil$ (root 2).
4. For insertion traces, follow the leaf split, then propagate up until there is no overflow.

### Common traps
- B+ internal nodes have no record pointers. Don't include $P_r$ in their size.
- "Order" means different things in different books. Read the question's definition.
- A range query on a B+ tree descends once, then follows the leaf links.
- Minimum occupancy does not apply to the root.

### Quick example
$B$ = 512, $K$ = 10, $P_b$ = 6, $P_r$ = 8.
- Internal: $6p + 10(p-1) \le 512$ gives $16p \le 522$, so $p = 32$.
- Leaf: $18\,p_{leaf} + 6 \le 512$, so $p_{leaf} = 28$.
