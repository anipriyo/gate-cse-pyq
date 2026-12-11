# Digital Logic

## Number System

### Key ideas
- A number $(d_{k}\dots d_1 d_0.d_{-1}\dots)_b = \sum d_i\, b^i$. Every digit must satisfy $0 \le d_i < b$.
- Signed integers (n bits): sign-magnitude, 1's complement, 2's complement (the GATE default).
- Floating point: IEEE 754 stores sign S, biased exponent E and fraction F; the leading 1 of a normalised number is implicit.
- Fixed point: binary point at a fixed position; $i$ integer bits and $f$ fraction bits.

### Formulas and facts
| Representation (n bits) | Range | Distinct values | Zeros |
|---|---|---|---|
| Unsigned | $0$ to $2^n-1$ | $2^n$ | one |
| Sign-magnitude | $-(2^{n-1}-1)$ to $2^{n-1}-1$ | $2^n-1$ | $+0,-0$ |
| 1's complement | $-(2^{n-1}-1)$ to $2^{n-1}-1$ | $2^n-1$ | $+0,-0$ |
| 2's complement | $-2^{n-1}$ to $2^{n-1}-1$ | $2^n$ | one |

- 2's complement value: $-b_{n-1}2^{n-1} + \sum_{i<n-1} b_i 2^i$. Negate = invert all bits and add 1.
- Sign extension (copying the MSB to the left) keeps the value, so $1010$, $11010$, $111010$ are all $-6$.
- **Overflow** (2's complement add): both operands have the same sign and the result's sign differs; equivalently $C_{in}$ into MSB $\oplus$ $C_{out}$ of MSB $=1$. Adding numbers of opposite signs never overflows.
- **IEEE 754 single**: 1 | 8 | 23 bits, bias 127. **Double**: 1 | 11 | 52, bias 1023.

| Exponent field E | F | Meaning (single) |
|---|---|---|
| 1 to 254 | any | $(-1)^S \times 1.F \times 2^{E-127}$ |
| 0 | 0 | $\pm 0$ |
| 0 | $\ne 0$ | denormal: $(-1)^S \times 0.F \times 2^{-126}$ |
| 255 | 0 | $\pm\infty$ |
| 255 | $\ne 0$ | NaN |

- Largest finite single: $(2-2^{-23})\times 2^{127}$. Smallest positive normal: $2^{-126}$. Smallest positive denormal: $2^{-149}$. For double, the exponent limits are $\pm 1022/1023$ and specials use E = 2047.
- Unsigned fixed point, $n=i+f$: range $0$ to $2^{i}-2^{-f}$ in steps of $2^{-f}$.
- Hex to octal: go through binary (4-bit groups to 3-bit groups, grouped from the binary point).
- Little endian: least significant byte at the lowest address; big endian: most significant byte first.
- Booth's algorithm: look at $(Q_0, Q_{-1})$: $10 \Rightarrow A \leftarrow A - M$, $01 \Rightarrow A \leftarrow A + M$, $00/11 \Rightarrow$ nothing; then arithmetic shift right $A,Q,Q_{-1}$. The number of add/subtract operations equals the number of $01$/$10$ transitions in the multiplier with a 0 appended on the right.

### How to solve
1. Base equations like $(ab)_x = (cd)_y$: expand both sides as polynomials, then enforce every digit $<$ its base; count integer solutions.
2. IEEE hex: write the 32 bits, split 1/8/23, check the special cases first, then $1.F \times 2^{E-127}$.
3. For floating-point arithmetic, decode each operand, compute in decimal or binary, then re-encode (normalise, add bias).
4. For overflow questions, check signs of operands and result, not the carry out alone.

### Common traps
- The carry out of the MSB is not overflow in 2's complement; it is overflow only for unsigned.
- Forgetting the implicit leading 1 (or wrongly adding it to a denormal).
- Using bias 127 for double, or forgetting that E = 0 means exponent $-126$ (not $-127$) for denormals.
- $-2^{n-1}$ has no positive counterpart: negating it overflows.
- A digit equal to or larger than the base makes the representation invalid.

### Quick example
$-13$ in 8-bit 2's complement: $13 = 00001101$, invert $11110010$, add 1: $11110011 = \text{0xF3}$. IEEE single 0x40A00000: S = 0, E = $10000001 = 129$, F = $01000\dots$, value $1.01_2 \times 2^{2} = 1.25\times 4 = 5.0$. And $-0.75 = -1.1_2\times 2^{-1}$ gives E = 126, so the bits are 0xBF400000.

## Boolean Algebra

### Key ideas
- A minterm is a product containing every variable once; $\Sigma m(\dots)$ lists the rows where $F=1$. A maxterm is a sum; $\Pi M(\dots)$ lists the rows where $F=0$.
- An **implicant** is a product term that implies $F$. A **prime implicant (PI)** cannot be enlarged (no literal can be dropped). An **essential PI (EPI)** is the only PI covering some minterm (don't cares do not count as minterms to cover).
- Minimal SOP = fewest terms, then fewest literals; it must include every EPI.

### Formulas and facts
- Absorption $x + xy = x$; $x + x'y = x + y$; consensus $xy + x'z + yz = xy + x'z$.
- De Morgan: $(x+y)' = x'y'$, $(xy)' = x' + y'$.
- XOR: $x\oplus 0 = x$, $x \oplus 1 = x'$, $x\oplus x = 0$, associative and commutative. $x \odot y = (x\oplus y)'$. For three variables $x\oplus y\oplus z = x\odot y \odot z$.
- XOR of several variables is 1 iff an odd number of them are 1.
- **Dual**: swap $+ \leftrightarrow \cdot$ and $0 \leftrightarrow 1$, do not complement variables. Self-dual: $F = F^D$, i.e. $F(x_1',\dots,x_n')= F(x_1,\dots,x_n)'$.
- Number of Boolean functions of $n$ variables: $2^{2^n}$; self-dual ones: $2^{2^{n-1}}$.
- **Functionally complete** sets: $\{\text{NAND}\}$, $\{\text{NOR}\}$, $\{\text{AND},\text{NOT}\}$, $\{\text{OR},\text{NOT}\}$, $\{\to, 0\}$, $\{\oplus, \text{AND}, 1\}$. Post's test: a set is complete iff, for each of the five classes (0-preserving, 1-preserving, monotone, linear, self-dual), it contains some function outside that class.
- K-map cell order is Gray code (00, 01, 11, 10); groups are powers of 2, rectangular, may wrap around edges.
- XOR needs 4 two-input NAND gates (also 4 NOR gates for XNOR, 5 NOR for XOR).

### How to solve
1. Convert the expression to a minterm list (or truth table) first; equivalence questions become set comparisons.
2. K-map: mark 1s and don't cares; find all PIs (largest groups); pick EPIs; cover the rest with the fewest extra PIs.
3. Quine-McCluskey (tabular): group minterms by number of 1s, merge pairs differing in one bit (mark used ones), repeat; unmarked terms are PIs; then a PI chart finds EPIs.
4. Counting PIs: list every maximal group, including non-essential ones; don't cares may help form PIs.
5. For a new operator $\#$, build its 4-row truth table and match it to a known gate.

### Common traps
- Counting only the PIs used in the minimal cover when the question asks for all PIs.
- Treating a don't care as a minterm that must be covered.
- Taking the complement instead of the dual (the dual does not complement literals).
- Missing wrap-around groups (corners of a 4-variable map are adjacent).
- Assuming the minimal SOP is unique; several minimal covers can exist.

### Quick example
$F(A,B,C) = \Sigma m(1,3,5,6,7)$. Cells 1, 3, 5, 7 all have $C=1$: group $C$. Cells 6, 7 give $AB$. Both are EPIs, so $F = C + AB$ and there are exactly 2 PIs.

## Combinational Circuit

### Key ideas
- Output depends only on current inputs (no memory). Building blocks: adders, multiplexers (MUX), decoders, encoders, comparators.
- A $2^n{:}1$ MUX has $n$ select lines; a decoder $n{:}2^n$ produces all minterms of its inputs.

### Formulas and facts
- Half adder: $S = a\oplus b$, $C = ab$. Full adder: $S = a\oplus b\oplus c$, $C_{out} = ab + c(a\oplus b) = ab+bc+ca$. Full adder = 2 half adders + 1 OR gate.
- Ripple-carry adder: carry passes through every stage, delay $\approx n \times$ (carry delay per stage). Carry lookahead: $G_i = a_i b_i$, $P_i = a_i\oplus b_i$, $C_{i+1} = G_i + P_i C_i$, carries computed in constant gate levels.
- Overflow in a 2's complement adder: $C_n \oplus C_{n-1}$.
- A $2^n{:}1$ MUX implements any function of $n$ variables directly, and any function of $n+1$ variables using the extra variable (or its complement, 0, 1) at the data inputs.
- MUX output: $Y = \sum_i m_i(S) \cdot I_i$ (select minterm AND data input).
- Building a $2^k{:}1$ MUX from 2:1 MUXes needs $2^k-1$ of them.
- Decoder + OR gate implements any SOP; to address $2^m$ locations a decoder needs $m$ inputs and $2^m$ outputs.
- Feeding a MUX output back to its own input makes a latch (memory); then it is no longer combinational.

### How to solve
1. For MUX circuits, write the output as a sum over select combinations; for cascaded MUXes substitute the inner output into the outer equation.
2. To implement $F$ on a MUX: fix the select variables, and for each select combination look at the remaining variable's column to decide $0$, $1$, $x$ or $x'$.
3. For delay questions, trace the longest path from inputs to the asked output (sum, or carry), counting each gate's delay.
4. For timing/glitch questions, draw signal values over time at each gate output.

### Common traps
- Mixing up which select line is the MSB.
- In ripple adders, the final sum bit waits for the carry into the last stage plus the XOR delay.
- The critical path of a full adder's carry and of its sum are different.
- Forgetting the extra variable can appear complemented at MUX inputs.

### Quick example
Implement $F(A,B,C) = \Sigma m(1,2,6,7)$ on a 4:1 MUX with $A,B$ as selects ($A$ = MSB). $AB=00$: minterms 0,1 have only 1, so $I_0 = C$. $AB=01$: only 2, so $I_1 = C'$. $AB=10$: none, $I_2 = 0$. $AB=11$: both, $I_3 = 1$.

## Sequential Circuit

### Key ideas
- Output depends on inputs and stored state. Flip-flops (edge triggered) store 1 bit; latches are level sensitive.
- Synchronous circuits clock all flip-flops together; ripple (asynchronous) counters clock each stage from the previous stage's output.

### Formulas and facts
| FF | Characteristic equation | Note |
|---|---|---|
| SR | $Q^+ = S + R'Q$ | $S=R=1$ not allowed |
| JK | $Q^+ = JQ' + K'Q$ | $J=K=1$ toggles |
| D | $Q^+ = D$ | |
| T | $Q^+ = T \oplus Q$ | |

- Excitation (needed input for $Q\to Q^+$): JK: $0\to0: 0x$, $0\to1: 1x$, $1\to0: x1$, $1\to1: x0$. T $= Q\oplus Q^+$. D $= Q^+$.
- Counter with $N$ distinct states needs at least $\lceil \log_2 N\rceil$ flip-flops. If the output sequence repeats a value, the repeated occurrences are different states, so count states, not distinct output values.
- Ring counter with $n$ FFs: $n$ states. Johnson (twisted ring) counter: $2n$ states.
- Each stage of a ripple counter halves the frequency: the last of $n$ stages runs at $f_{clk}/2^n$.
- Max clock frequency of a synchronous circuit: $f_{max} = 1/(t_{pd,FF} + t_{comb} + t_{setup})$. An $n$-bit ripple counter settles after $n\,t_{pd}$.

### How to solve
1. Write the input equation of each FF from the circuit (in terms of current $Q$s).
2. Build a state table: for each present state compute the FF inputs, then the next state using the characteristic equation.
3. Start from the given initial state and follow transitions until a state repeats; count distinct states on that cycle.
4. For design questions, list the states, assign codes, use excitation tables, minimise each FF input with a K-map.

### Common traps
- Using the next-state value of one FF while computing another FF in the same clock edge (all update simultaneously in synchronous circuits).
- In ripple counters, check whether each stage triggers on the rising or falling edge of the previous output (that decides up vs down counting).
- Unused states may lock out (never return to the main cycle).
- Frequency vs period: frequency in kHz is $1/(\text{period in ms})$.

### Quick example
3-bit Johnson counter (last FF's $Q'$ fed into the first, shifting right) from $000$: $000 \to 100 \to 110 \to 111 \to 011 \to 001 \to 000$, i.e. 6 states $= 2n$. A 3-stage ripple counter on a 16 kHz clock gives 2 kHz at its last output.

# Computer Organization and Architecture

## Cache Memory

### Key ideas
- Main memory is split into blocks; the cache holds lines (one block each). Address = **Tag | Index | Offset**.
- Direct mapped: block $j$ goes to line $j \bmod L$. $k$-way set associative: to set $j \bmod S$, any of $k$ ways. Fully associative: anywhere (no index).
- Misses: compulsory (first access), capacity (cache too small), conflict (too many blocks map to one set; none in fully associative).

### Formulas and facts
- Offset bits $= \log_2(\text{block size in addressable units})$.
- Lines $L = \text{cache size}/\text{block size}$; sets $S = L/k$; index bits $= \log_2 S$ (direct: $k=1$; fully associative: index $=0$).
- Tag bits $=$ address bits $-$ index $-$ offset. Doubling associativity (same size, block): tag $+1$, index $-1$, offset unchanged.
- Tag directory size $= L \times (\text{tag} + \text{valid} + \text{dirty} + \text{replacement bits})$; include only bits the question mentions.
- Effective access time, $h$ = hit ratio:
  - Hierarchical (look in cache first, then memory): $T = T_c + (1-h)T_m$.
  - Simultaneous (both started together): $T = hT_c + (1-h)T_m$.
- Two levels: $T = T_1 + m_1\,(T_2 + m_2 T_m)$ with $m_2$ the **local** L2 miss rate; global L2 miss rate $= m_1 m_2$.
- Memory stall cycles per instruction $= \sum (\text{accesses per instr}) \times \text{miss rate} \times \text{miss penalty}$; CPI $=$ base CPI $+$ stalls.
- Miss penalty for a block often $=$ (latency for first word) $+$ (words $-1$) $\times$ (time per extra word), as the question defines.
- Write-through: every write goes to memory (often no-write-allocate). Write-back: write memory only on eviction of a dirty line (needs a dirty bit; usually write-allocate).
- Replacement: LRU, FIFO, random, optimal. Inclusive hierarchy: every L1 block is also in L2.
- Larger block: better spatial locality and fewer compulsory misses, but a higher miss penalty and, at fixed capacity, fewer lines.

### How to solve
1. Fix the addressable unit (byte vs word) and convert all sizes to it.
2. Compute offset, then lines, sets, index, tag, in that order.
3. For an access trace, compute block number $=\lfloor \text{addr}/\text{block size}\rfloor$, set $=$ block mod $S$, then simulate with the replacement policy.
4. For array loops, count misses per block: sequential traversal costs one miss per block touched (if no conflicts); check whether arrays map to the same lines.
5. For timing, decide hierarchical vs simultaneous from the wording.

### Common traps
- Mixing KB of bytes and words, or word-addressable vs byte-addressable memory.
- Using global instead of local miss rate (or vice versa) for L2.
- In write-through, a write hit still costs a memory write time.
- Forgetting that the number of sets, not lines, gives the index.
- Assuming the hit time is added on a miss when the question says "simultaneous".

### Quick example
32-bit byte address, 64 KB, 4-way, 32 B blocks: offset 5, lines $2^{16}/2^5 = 2^{11}$, sets $2^9$, index 9, tag $32-9-5 = 18$. With $T_c = 2$ ns, $T_m = 50$ ns, $h = 0.9$: hierarchical $T = 2 + 0.1\times 50 = 7$ ns; simultaneous $T = 1.8 + 5 = 6.8$ ns.

## Pipeline Processor

### Key ideas
- A $k$-stage pipeline overlaps instructions; the clock period is set by the slowest stage plus latch/register delay.
- Hazards: **structural** (resource conflict), **data** (operand not ready), **control** (branch target unknown).
- Data dependences: RAW (true), WAR (anti), WAW (output). In a classic in-order 5-stage pipeline only RAW causes stalls; WAR/WAW matter with out-of-order or multi-cycle writes.

### Formulas and facts
- Cycle time $T_p = \max(\text{stage delays}) + \text{latch delay}$.
- Time for $n$ instructions: $(k + n - 1)\,T_p$ (no stalls). Non-pipelined: $n \times$ (sum of stage delays, or given time per instruction).
- Speedup $= T_{non\text{-}pipe}/T_{pipe}$; ideal (balanced, large $n$) $\to k$.
- CPI with stalls $= 1 + \text{stall cycles per instruction}$. Branch: $1 + (\text{branch fraction}) \times (\text{penalty})$.
- If a branch is resolved at the end of stage $s$, the penalty without prediction is $s-1$ cycles.
- Execution time $= IC \times CPI \times T_{clk}$. Throughput $\approx 1/T_p$ instructions per second at CPI 1.
- Forwarding (EX/MEM to EX) removes ALU-to-ALU stalls; a load followed by a dependent instruction still needs 1 stall in the classic 5-stage pipeline.
- Amdahl: speedup $= 1/\big((1-f) + f/s\big)$ for fraction $f$ sped up by $s$.
- Reservation table: MAL $\ge$ max number of marks in any single stage row.

### How to solve
1. Compute $T_p$, then use $(k+n-1)T_p$ or CPI-based formulas as the question demands.
2. For code sequences, draw the space-time chart (stages as columns, cycles as rows), mark when each operand is produced and when it is needed, insert stalls.
3. Respect the given forwarding paths and any multi-cycle stages (e.g. MUL taking 3 cycles in EX).
4. For splitting a stage, recompute the max stage delay; speedup may be limited by another stage.

### Common traps
- Forgetting the latch delay in the cycle time.
- Using $nk$ instead of $k+n-1$.
- Comparing a pipeline at a different clock frequency without converting cycles to time.
- Assuming register write and read can happen in the same cycle unless the question says so (split cycle).
- Counting stalls for WAR/WAW in an in-order pipeline.

### Quick example
4 stages of 60, 80, 70, 50 ps with 10 ps latches: $T_p = 90$ ps. 100 instructions: $(4+99)\times 90 = 9270$ ps; non-pipelined $100 \times 260 = 26000$ ps; speedup $\approx 2.80$. With 20% branches and a 2-cycle penalty, CPI $= 1.4$.

## Machine Instruction

### Key ideas
- An instruction = opcode + operand fields (registers, immediate, address, addressing-mode bits).
- ISA = what the programmer/compiler sees: instructions, formats, visible registers, addressing modes, data types, memory model. Cache size or pipeline depth are microarchitecture, not ISA.
- RISC: load-store, fixed length, few modes, many registers, hardwired control. CISC: variable length, many modes, memory operands, often microprogrammed.

### Formulas and facts
- Opcode bits $= \lceil \log_2(\#\text{instructions})\rceil$; register field $= \lceil\log_2(\#\text{registers})\rceil$.
- Remaining field (immediate/address) $=$ instruction length $-$ all other fields.
- **Expanding opcode**: with a $w$-bit instruction, if type A uses $a$ of the $2^{p}$ patterns of its opcode field, then the $2^p - a$ unused patterns each provide $2^{x}$ patterns for the next type, where $x$ = bits freed by dropping one operand field.
- Instructions fit in memory: program size $=$ number of instructions $\times$ instruction size.
- Performance: time $= IC \times CPI / f$; CPI $= \sum (\text{fraction}_i \times CPI_i)$; MIPS $= f/(CPI \times 10^6)$.
- Stack (grows downward convention): PUSH: SP $\leftarrow$ SP $-$ size, then store; POP: load, then SP $\leftarrow$ SP $+$ size. CALL pushes the return address (PC of the next instruction).

### How to solve
1. List every field and its width; whatever is left goes to the field asked about.
2. For expanding opcodes, work type by type from the longest operand list down, carrying the unused patterns.
3. For code-trace questions, track register and memory values step by step; count memory references (instruction fetch + operand accesses) if asked.
4. For performance comparisons, compute total time for each processor, then the ratio.

### Common traps
- Using $\log_2$ without the ceiling.
- Forgetting the addressing-mode field or a destination register.
- Word-sized vs byte-sized memory when computing program or stack addresses.
- "25% faster" (standard speedup convention) means performance $\times 1.25$, so time $\div 1.25 = \times 0.8$, not $\times 0.75$; "25% less time" means time $\times 0.75$.

### Quick example
16-bit instructions with 4-bit register fields. Type A: opcode + 3 registers, so 4 opcode bits, 16 patterns. If 14 are used, the 2 left each give $2^4$ patterns for type B (opcode + 2 registers): up to 32 type-B instructions. If 30 are used, $2\times 2^4 = 32$ patterns remain for one-register instructions.

## Interrupt

### Key ideas
- An interrupt is an asynchronous request from a device; the CPU normally checks for it at the end of the current instruction.
- Vectored: the device supplies the ISR address (or vector number) directly. Non-vectored: the CPU jumps to a fixed address and must poll devices to find the source, so it starts servicing later.
- Priority: daisy chaining (serial, priority by position), or a priority interrupt controller.

### Formulas and facts
- Typical sequence: device raises the request, CPU finishes the current instruction, acknowledges, saves PC and status (PSW) on the stack, loads the ISR address, runs the ISR, restores state on return (RETI/IRET).
- Polling overhead fraction $= (\text{polls per second}) \times (\text{time per poll})$, as a fraction of 1 second.
- Interrupt-driven overhead $= (\text{events per second}) \times (\text{time per interrupt service})$.
- Maskable interrupts can be disabled; non-maskable (NMI) cannot.
- A DMA request can be honoured between bus cycles (even mid-instruction); an interrupt is honoured between instructions.

### How to solve
1. For ordering questions, follow the sequence above: save context before jumping, restore after the ISR.
2. For overhead, put both rates in the same time unit and compute the fraction of CPU time.
3. For latency, add: time to finish the current instruction + save context + (polling, for non-vectored) + ISR start.

### Common traps
- Thinking the CPU stops mid-instruction for an ordinary interrupt.
- Mixing up which mechanism (vectored or non-vectored) needs polling.
- Polling cost is paid on every poll, even when no event occurred.
- Daisy chaining gives the highest priority to the device nearest the CPU.

### Quick example
A device polled every 1 ms with 2 µs per poll uses $2\,\mu s/1000\,\mu s = 0.2\%$ of CPU time, regardless of how rarely it has data.

## IO Interface

### Key ideas
- **Programmed I/O**: CPU busy-waits on a status flag for each word; simplest, wastes CPU.
- **Interrupt-driven I/O**: device interrupts the CPU per word/byte; no busy-waiting, but one interrupt per unit.
- **DMA**: a controller moves a whole block between device and memory; the CPU only sets it up (address, count) and gets one interrupt at the end. Best for bulk transfers.
- Memory-mapped I/O uses ordinary memory addresses for device registers; isolated (I/O-mapped) I/O uses separate IN/OUT instructions.

### Formulas and facts
- **Burst (block) mode**: DMA holds the bus for the whole block; CPU blocked from the bus meanwhile; highest throughput.
- **Cycle stealing**: DMA takes the bus for one cycle per unit transferred, interleaved with the CPU.
- **Transparent mode**: DMA uses only cycles when the CPU is not using the bus.
- Fraction of CPU time lost to cycle stealing $= \dfrac{\text{cycles stolen per second}}{\text{CPU clock rate}}$, where cycles stolen per second $=$ data rate $/$ bytes moved per stolen cycle.
- A $c$-bit DMA count register can transfer at most $2^c$ units per programming; a file of $B$ units needs $\lceil B/2^c\rceil$ DMA programmings.

### How to solve
1. Get the device data rate in bytes per second.
2. Divide by bytes per DMA cycle to get stolen cycles per second.
3. Divide by the CPU frequency for the fraction (multiply by 100 for %).
4. For count-register questions, convert the file size to the same unit (bytes vs words) before dividing.

### Common traps
- KB as $2^{10}$ vs $10^3$: use what the question states.
- Count register counts words or bytes depending on the question.
- Assuming DMA stops the CPU entirely in cycle-stealing mode (it only delays it).
- Forgetting the ceiling when the transfer count does not divide exactly.

### Quick example
An 8 MHz CPU, a device at 2 MB/s, DMA moving 4 bytes per stolen cycle: $0.5\times 10^6$ cycles stolen per second, i.e. $0.5/8 = 6.25\%$ of CPU cycles. A 12-bit count register (bytes) needs $2^{20}/2^{12} = 256$ setups for a 1 MB file.

## Secondary Storage

### Key ideas
- A disk has platters with surfaces; each surface has tracks; a track has sectors. The set of tracks at one arm position across all surfaces is a cylinder.
- Access time $=$ seek time $+$ rotational latency $+$ transfer time ($+$ controller overhead if given).

### Formulas and facts
- Capacity $=$ surfaces $\times$ tracks per surface $\times$ sectors per track $\times$ bytes per sector.
- Number of cylinders $=$ tracks per surface.
- Rotation time $= 60/\text{RPM}$ seconds. Average rotational latency $=$ half a rotation.
- Transfer rate $=$ bytes per track $\times$ rotations per second.
- Time to read one sector $=$ rotation time $/$ sectors per track.
- Average seek time is given, or taken as the time to cross about one third of the tracks, if the question says so.
- Block (sector) address bits $= \lceil \log_2(\text{number of blocks})\rceil$.

### How to solve
1. Convert RPM to rotation time first.
2. For a file in random sectors: each sector pays seek $+$ latency $+$ transfer.
3. For a file in consecutive sectors on one track: one seek $+$ one latency $+$ transfer of all sectors.
4. For whole-track reads, a full rotation transfers the track (latency may be skipped if reading can start anywhere, only if stated).

### Common traps
- Using a full rotation instead of half for average latency.
- Mixing $10^9$ and $2^{30}$ in GB.
- Forgetting that cylinders count tracks per surface, not total tracks.
- Track-to-track seek times add per track moved when the head moves sequentially.

### Quick example
7200 RPM: rotation $8.33$ ms, average latency $4.17$ ms. 400 sectors of 512 B per track: one sector takes $8.33/400 \approx 0.021$ ms. With a 5 ms seek, one random sector takes $\approx 5 + 4.17 + 0.02 = 9.19$ ms.

## Memory Chip Design

### Key ideas
- Build a $W \times b$ memory from $w \times c$ chips: arrange chips in rows (to get more words) and columns (to get wider words).
- High-order address bits select a chip row (via a decoder into chip select, CS); low-order bits go to every chip.

### Formulas and facts
- Chips needed $= \dfrac{W}{w} \times \dfrac{b}{c}$ (rows $\times$ columns).
- Address lines per chip $= \log_2 w$; total address lines $= \log_2 W$; decoder for $W/w$ rows has $\log_2(W/w)$ inputs.
- A chip is selected when its CS logic on the high bits is true; its address range is all addresses with those high bits, low bits from all 0s to all 1s.
- If some high address bits are unused in the decoding (partial decoding), each chip appears at several address ranges (aliases).
- DRAM refresh: every row must be refreshed once per refresh period; refresh overhead $= \dfrac{\text{rows} \times \text{time per row refresh}}{\text{refresh period}}$.
- Interleaving across $m$ modules lets consecutive accesses overlap; bus occupancy per access then limits throughput.

### How to solve
1. Convert everything to bits or words consistently.
2. Compute rows and columns of chips, then decoder size.
3. For a CS logic diagram, write which address bits must be 0/1 and list the resulting range in hex.
4. For refresh, compute total refresh time per period and the fraction.

### Common traps
- Forgetting width: a 32-bit word from 8-bit chips needs 4 chips per row.
- Using byte addresses when the memory is word addressable.
- Missing alias ranges caused by don't-care high bits.
- Refresh is per row, not per cell.

### Quick example
A $64\text{K}\times 8$ memory from $16\text{K}\times 4$ chips: $4$ rows $\times$ $2$ columns $= 8$ chips. 16 address lines: $A_{15}A_{14}$ go to a 2:4 decoder for chip select, $A_{13}$ to $A_0$ go to all chips. Row 1 covers 0x4000 to 0x7FFF.

## ALU Data Path and Control Unit

### Key ideas
- The data path is the registers, ALU, buses and muxes; the control unit generates control signals per clock step (micro-operation).
- **Hardwired** control: a fixed logic circuit (state machine); fast, hard to change; typical of RISC.
- **Microprogrammed** control: control signals stored as microinstructions in a control memory; flexible, slower; typical of CISC.
- **Horizontal** microinstructions: one bit per control signal; wide, highly parallel, no decoding. **Vertical**: signals encoded in fields, needs decoders; narrow, less parallel, slower.

### Formulas and facts
- Microinstruction $=$ control field $+$ condition (branch) select field $+$ next-address field.
- Next-address bits $= \lceil \log_2(\text{control memory words})\rceil$.
- Condition select bits $= \lceil\log_2(\#\text{conditions})\rceil$; some books add one option for "unconditional", giving $\lceil\log_2(\#\text{conditions}+1)\rceil$; follow the question.
- Horizontal control field width $=$ number of control signals. Vertical: for each group of $g$ mutually exclusive signals, $\lceil\log_2 g\rceil$ bits (or $\lceil\log_2(g+1)\rceil$ if a "no signal" code is needed).
- Control memory size $=$ number of microinstructions $\times$ microinstruction width.
- In a single-bus data path, only one transfer per bus per cycle, so a two-operand ALU operation needs a temporary register (e.g. Y) on one ALU input and one (e.g. Z) on the output.

### How to solve
1. Count control signals and their grouping; decide horizontal or vertical as asked.
2. Add the address and condition fields, then multiply by the number of words.
3. For data-path sequencing, list which bus each transfer uses per cycle; two transfers on the same bus cannot share a cycle.

### Common traps
- Swapping horizontal and vertical properties.
- Forgetting the next-address field in the width.
- Assuming multiple bus transfers in one cycle on a single-bus machine.
- Microprogrammed control is not inherently faster; hardwired is faster.

### Quick example
40 control signals, 8 status flags, 256-word control memory, horizontal: $40 + 3 + 8 = 51$ bits (or $40 + 4 + 8 = 52$ if "unconditional" is a separate option). Control memory $= 256\times 51$ bits.

## Addressing Modes

### Key ideas
- The addressing mode says how the effective address (EA) or operand is obtained.

| Mode | Operand / EA | Typical use |
|---|---|---|
| Immediate | operand in instruction | constants |
| Register | operand in register | local variables in registers |
| Direct (absolute) | EA $=$ address field | global/static variables |
| Indirect | EA $=$ M[address field] | pointers |
| Register indirect | EA $=$ R | pointer held in a register |
| Indexed | EA $=$ address field $+$ R(index) | array element $A[i]$ |
| Base (displacement) | EA $=$ R(base) $+$ offset | record/struct field, local variable via frame pointer |
| PC-relative | EA $=$ PC $+$ offset | branches, position-independent code |
| Auto-increment/decrement | EA $=$ R, then R $\pm$ size | stacks, sequential array scans |

### Formulas and facts
- Memory accesses to get the operand (after fetching the instruction): immediate/register 0, direct/register indirect/indexed/base 1, memory indirect 2.
- PC-relative: in most conventions PC already points to the next instruction when the EA is computed, so target $=$ (address of branch $+$ instruction size) $+$ offset. Offset may be in bytes or in instructions (words); check.
- A field accessed through a base address in a register is reached by base/displacement mode with offset $=$ field position in the struct (account for the sizes of earlier fields).
- Three-address formats can name memory operands or registers in each field; an implied accumulator is a feature of one-address formats.

### How to solve
1. Identify where the base value comes from (instruction, register, memory) and add the displacement.
2. For PC-relative, decide whether PC is current or next instruction (the question usually says), and whether the offset is scaled.
3. For struct fields, sum sizes of the preceding fields (with any given alignment) to get the offset.

### Common traps
- Using the address of the branch itself instead of PC $+$ instruction size.
- Offsets in words vs bytes.
- Confusing indexed (array, address in instruction) with base (pointer in register, small offset).
- Counting the instruction fetch as an operand access.

### Quick example
A 4-byte branch at address 2000 with PC-relative offset $-12$ bytes: target $= 2004 - 12 = 1992$. LOAD R1, 20(R2) with R2 $= 1000$ reads M[1020].
