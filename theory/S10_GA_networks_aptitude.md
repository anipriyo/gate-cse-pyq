# Computer Networks

## Network Layer Protocol

### Key ideas
IPv4 gives every interface a 32-bit address split as network prefix + host part (CIDR notation `a.b.c.d/n`, n = prefix bits). Routers forward hop by hop using **longest prefix match** on the destination address. Large datagrams are fragmented to fit each link's MTU and reassembled **only at the destination**. Routing tables are built by distance-vector (RIP, Bellman-Ford) or link-state (OSPF, Dijkstra) protocols.

### Formulas and facts
- Block of /n has $2^{32-n}$ addresses; usable hosts $= 2^{32-n} - 2$ (all-0 host = network address, all-1 host = directed broadcast). Mask `255.255.248.0` = /21, so $2^{11}-2 = 2046$ hosts.
- A CIDR block of size $2^k$ must start at an address divisible by $2^k$ (aligned). Supernetting merges $2^j$ contiguous aligned blocks into one shorter prefix.
- Two hosts are in the same subnet iff (IP AND mask) is equal for both.
- IPv4 header: 20 bytes min, 60 max; HLEN field counts 4-byte words (5 to 15). Total length (16 bits) counts header + data, so max datagram 65,535 bytes.
- Fragmentation: data per fragment (non-last) $= \lfloor (\text{MTU} - \text{header})/8 \rfloor \times 8$. Fragment offset (13 bits) is in **8-byte units** of data. MF = 1 on every fragment except the last; DF = 1 forbids fragmentation (router drops and sends ICMP). Every fragment carries its own copy of the IP header; the transport header is only in the first fragment's data.
- Fields a router always changes: **TTL** (decrement, drop at 0 with ICMP Time Exceeded) and **header checksum**. Fragmentation also changes total length, MF, offset. Source/destination IP stay the same (except through NAT).
- NAT (inside to outside): rewrites source IP, source port (NAPT), IP checksum and TCP/UDP checksum.
- Protocol field: ICMP 1, IGMP 2, TCP 6, UDP 17, OSPF 89. ICMP is carried inside IP.
- ARP: IP to MAC; request is broadcast, reply is unicast. DHCP runs over UDP (server 67, client 68), DISCOVER is broadcast.
- Distance vector: each node sends its vector to neighbours only; $D_x(y) = \min_v \{c(x,v) + D_v(y)\}$. Bad news travels slowly: **count-to-infinity**. Split horizon (don't advertise a route back to the neighbour you learnt it from) and poison reverse (advertise it as $\infty$) fix 2-node loops, not all loops. RIP: hop count, 16 = infinity, over UDP 520.
- Link state: each node floods its link costs to all; everyone runs Dijkstra on the full map. OSPF runs directly on IP, supports areas and equal-cost paths. BGP is path-vector, inter-domain, over TCP 179.

### How to solve
1. Subnet questions: convert the relevant octet to binary, AND with mask, compare.
2. Forwarding table: AND destination with each mask, keep all matches, pick the longest prefix; no match goes to default.
3. Fragmentation: compute per-fragment data (multiple of 8), list fragments, offsets = cumulative data / 8. Repeat at every smaller-MTU link (refragment fragments; offsets stay relative to the original datagram).
4. DV update: for each destination, take min over neighbours of (link cost + neighbour's advertised distance), using only the vectors received.

### Common traps
- Offset is in 8-byte units, not bytes; header length is in 4-byte words.
- Using MTU instead of MTU minus header for data; forgetting the 20-byte header on each fragment when counting total bytes.
- Routers never reassemble; a later larger MTU does not merge fragments.
- Subtracting 2 for hosts when the question asks for "addresses" in the block (or vice versa).
- An ISP can only give aligned power-of-2 blocks: round the host count up to the next $2^k$ and start on a multiple of it.

### Quick example
A 2420-byte datagram (20 header + 2400 data) meets MTU 1000. Data per fragment $= \lfloor 980/8 \rfloor \cdot 8 = 976$. Fragments: data 976, 976, 448; total lengths 996, 996, 468; offsets 0, 122, 244; MF = 1, 1, 0. CIDR: 172.16.4.0 to 172.16.7.255 is 1024 addresses starting at a multiple of 4 in the third octet, so `172.16.4.0/22`.

## Transport Layer Protocol

### Key ideas
TCP gives a reliable, connection-oriented, full-duplex **byte stream** between two ports; UDP gives connectionless best-effort datagrams. A TCP connection is identified by the 4-tuple (src IP, src port, dst IP, dst port), so one listening server port can serve many connections.

### Formulas and facts
- TCP header 20 to 60 bytes: 32-bit sequence number (numbers **bytes**), 32-bit ack number (next byte expected, cumulative), 4-bit header length (4-byte words), flags (SYN, ACK, FIN, RST, PSH, URG), 16-bit receive window (bytes; window-scale option shifts up to 14 bits), checksum, urgent pointer. UDP header 8 bytes (ports, length, checksum).
- 3-way handshake: SYN (seq = x) ; SYN+ACK (seq = y, ack = x+1) ; ACK (seq = x+1, ack = y+1). SYN and FIN each consume one sequence number; pure ACKs consume none. Initial sequence numbers are chosen randomly.
- Data byte $i$ of the stream after a SYN with ISN $x$ has sequence number $x + i$ (first data byte is $x+1$).
- Wrap-around time $= 2^{32} / (\text{bandwidth in bytes/s})$. To avoid reuse within lifetime $T$: need $2^{n} \ge \text{bandwidth (bytes/s)} \times T$ (sequence numbers count bytes).
- Sender window $= \min(\text{cwnd}, \text{rwnd})$; throughput $\le \text{window}/\text{RTT}$.
- Congestion control (per RTT view): **slow start** cwnd starts at 1 MSS and doubles each RTT (+1 MSS per ACK) until it reaches ssthresh; **congestion avoidance** then adds 1 MSS per RTT.
- **Timeout**: ssthresh = cwnd/2, cwnd = 1 MSS, back to slow start (Tahoe and Reno).
- **3 duplicate ACKs**: fast retransmit the missing segment. Reno: ssthresh = cwnd/2, cwnd = ssthresh (+3 in fast recovery), continue with congestion avoidance. Tahoe: treats it like timeout (cwnd = 1).
- Sockets: server `socket()` -> `bind()` -> `listen()` -> `accept()` (blocks, returns a **new** socket for each connection); client `socket()` -> `connect()` (bind optional). `close()` sends FIN. UDP uses `sendto/recvfrom`, no listen/accept.
- RST is sent when a segment arrives for a port with no listener or for a non-existent connection.

### How to solve
1. Congestion window tables: write RTT number vs cwnd, apply doubling until it hits ssthresh, then +1. State the convention the question uses (many GATE keys cap at exactly ssthresh, then grow linearly).
2. Handshake/seq questions: track every byte and remember SYN/FIN take one number each.
3. Wrap-around / sequence bits: convert bit rates to bytes, then divide or take $\lceil \log_2 \rceil$.

### Common traps
- Sequence numbers count bytes, not segments.
- After timeout the new ssthresh is half the cwnd at the time of loss, not half of the old ssthresh.
- Slow start is exponential per RTT, but its increment rule is +1 MSS per ACK.
- Mixing Mbps (bits) with bytes in window or wrap-around calculations.
- `accept()` does not create a new port; the new socket shares the server port.

### Quick example
cwnd = 16 MSS when a timeout occurs: ssthresh = 8, cwnd = 1. Next RTTs: 1, 2, 4, 8 (slow start ends), then 9, 10, 11. Wrap-around at 100 Mbps: $2^{32} / (1.25 \times 10^{7}) \approx 343.6$ s.

## Data Link Layer

### Key ideas
The data link layer frames bits, detects (or corrects) errors, controls flow over one hop, and in shared media decides who transmits (MAC). Ethernet switches learn MAC addresses and forward frames within a LAN; ARP maps IP to MAC on the same subnet.

### Formulas and facts
- Framing: byte stuffing (escape byte before flag/escape) or bit stuffing (HDLC flag `01111110`; insert a 0 after every five consecutive 1s in data).
- **Hamming distance** $d$ of a code: detect up to $d-1$ errors, correct up to $\lfloor (d-1)/2 \rfloor$. Detect $s$ needs $d \ge s+1$; correct $t$ needs $d \ge 2t+1$.
- Hamming code: $r$ check bits for $m$ data bits need $2^r \ge m + r + 1$. Check bits at positions 1, 2, 4, 8, ...; the syndrome gives the erroneous position.
- **CRC**: generator of degree $r$; append $r$ zeros, divide mod 2 (XOR, no carries), remainder ($r$ bits) is the CRC. Receiver divides the whole codeword; nonzero remainder = error. Detects all single-bit errors (generator with at least 2 terms), all odd-weight errors if $(x+1)$ divides the generator, all bursts of length $\le r$ (generator with a nonzero constant term).
- Let $T_t = L/B$, $T_p = d/v$, $a = T_p/T_t$.
- Stop-and-wait efficiency $= \dfrac{T_t}{T_t + 2T_p} = \dfrac{1}{1+2a}$ (add ACK transmission/processing times to the denominator if given).
- Sliding window with window $W$: efficiency $= \min\left(1, \dfrac{W}{1+2a}\right)$; window needed for full utilisation $= 1 + 2a$ frames.
- With $k$-bit sequence numbers: **Go-Back-N** sender window $\le 2^k - 1$ (receiver window 1); **Selective Repeat** window $\le 2^{k-1}$ (sender = receiver). Bits for window $W$: GBN $\lceil \log_2(W+1) \rceil$, SR $\lceil \log_2(2W) \rceil$.
- GBN on one loss resends the lost frame and everything after it; SR resends only the lost frame.
- **CSMA/CD**: need $T_t \ge 2T_p$, so $L_{\min} = 2 \cdot T_p \cdot B$. Classic Ethernet: min frame 64 bytes, max payload 1500, header + trailer 18 bytes (14 + 4 CRC). Binary exponential backoff: after the $n$-th collision wait $K \cdot$ slot, $K$ uniform in $\{0, \dots, 2^{\min(n,10)} - 1\}$.
- **ALOHA** ($G$ = offered frames per frame time): pure $S = G e^{-2G}$, max $1/(2e) \approx 0.184$ at $G = 0.5$ (vulnerable time $2T_t$); slotted $S = G e^{-G}$, max $1/e \approx 0.368$ at $G = 1$ (vulnerable time $T_t$).
- Connecting $s$ switches in a tree uses $s-1$ links, i.e. $2(s-1)$ ports.

### How to solve
1. Efficiency questions: compute $T_t$ and $T_p$ in the same unit, then $a$, then plug in.
2. Window or bit questions: find $W = 1 + 2a$ (round up), then the minimum $k$ for GBN or SR.
3. CRC: do the XOR division carefully, writing the running remainder at each step.
4. ALOHA: if $N$ stations each send with probability $p$ per slot, success probability $= Np(1-p)^{N-1}$.

### Common traps
- Using RTT $= T_p$ instead of $2T_p$.
- Frame size in bytes vs rate in bits/s.
- Forgetting that the CRC remainder has exactly $r$ bits (keep leading zeros).
- GBN limit is $2^k - 1$, not $2^k$; SR is $2^{k-1}$.
- Bit stuffing is applied to data only, never to the flag itself.

### Quick example
1000-bit frames at 1 Mbps ($T_t = 1$ ms), $T_p = 4$ ms, $a = 4$. Stop-and-wait efficiency $= 1/9 \approx 11.1\%$. Full utilisation needs $W = 9$: GBN needs $k = 4$ bits ($2^4 - 1 = 15 \ge 9$), SR needs $k = 5$ ($2^4 = 16 \ge 9$). CRC: data `10011`, generator `1101` ($x^3+x^2+1$): divide `10011000` to get remainder `011`, send `10011011`.

## Application Layer Protocols

### Key ideas
Application protocols define messages exchanged by processes. GATE focuses on DNS (name to IP), HTTP (web), e-mail protocols and which transport/port each uses.

### Formulas and facts
| Protocol | Transport, port | Notes |
|---|---|---|
| HTTP / HTTPS | TCP 80 / 443 | stateless, cookies add state |
| DNS | UDP 53 (TCP 53 for zone transfer / large replies) | hierarchical: root, TLD, authoritative |
| SMTP | TCP 25 | push mail client-to-server and server-to-server |
| POP3 / IMAP | TCP 110 / 143 | retrieve mail; IMAP keeps mail on server |
| FTP | TCP 21 control, 20 data | control is out-of-band, stateful |
| Telnet / SSH | TCP 23 / 22 | |
| DHCP | UDP 67 server, 68 client | uses broadcast |
| SNMP | UDP 161 | |

- DNS **recursive**: the server queried does the whole lookup for you. **Iterative**: the local server asks root, then TLD, then authoritative itself, each replying with a referral. With nothing cached, iterative resolution from the local server touches root, TLD (and any intermediate zones) and the authoritative server.
- HTTP RTT counting (ignore transmission unless given, RTT = $R$, base page + $n$ referenced objects):
  - Non-persistent, serial: $2R$ per object (TCP setup + request), total $2R(n+1)$.
  - Non-persistent, parallel (enough connections): $2R + 2R = 4R$.
  - Persistent, no pipelining (HTTP/1.1 default connection reuse): $2R + nR$.
  - Persistent with pipelining: $2R + R$.
  - Add DNS lookup time first if the address is not cached.
- HTTP/1.1 is persistent by default; HTTP/1.0 non-persistent. GET carries no body; POST carries data in the body.
- Mail flow: sender agent -> SMTP -> sender's server -> SMTP -> receiver's server -> POP3/IMAP (or HTTP for webmail) -> reader.

### How to solve
1. List each step on a timeline: DNS, TCP handshake (1 RTT), request/response (1 RTT), plus transmission times if given.
2. Count how many connections can run in parallel and whether a connection is reused.
3. For "which protocol" questions, match the role (send vs retrieve, broadcast or not, TCP vs UDP).

### Common traps
- SMTP is only for sending/pushing; retrieval is POP3/IMAP.
- Forgetting the TCP handshake RTT on every new non-persistent connection.
- DHCP and ARP broadcast; DNS and HTTP do not.
- A browser cache hit means no request at all; a DNS cache hit skips only the DNS part.

### Quick example
Base page + 4 images, RTT $R$, no DNS cost: non-persistent serial $10R$; non-persistent with 4 parallel connections $4R$; persistent without pipelining $6R$; persistent with pipelining $3R$.

## Network Security

Note: network security is **not in the GATE 2027 CSE syllabus**; older PYQs still use RSA arithmetic.

### Key ideas
Symmetric-key crypto uses one shared secret key (fast; DES, AES). Public-key crypto gives each user a public/private pair (RSA, Diffie-Hellman). Hashes give fixed-size digests for integrity; signatures give authentication and non-repudiation.

### Formulas and facts
- $n$ users, pairwise symmetric keys: $n(n-1)/2$; public-key: $2n$ keys ($n$ pairs).
- **RSA**: pick primes $p, q$; $n = pq$, $\phi(n) = (p-1)(q-1)$; choose $e$ with $\gcd(e, \phi) = 1$; $d = e^{-1} \bmod \phi$. Encrypt $C = M^e \bmod n$, decrypt $M = C^d \bmod n$ (need $M < n$).
- Given $n$ and $\phi$: $p + q = n - \phi + 1$, then solve $t^2 - (p+q)t + n = 0$.
- Confidentiality: encrypt with the **receiver's public** key. Digital signature: sign (hash) with the **sender's private** key, verify with the sender's public key.
- Hash: one-way, collision resistant (MD5 128-bit, SHA-1 160-bit, SHA-256 256-bit). MAC = keyed hash (integrity + authentication, no non-repudiation).
- Diffie-Hellman: shared key $g^{ab} \bmod p$; vulnerable to man-in-the-middle without authentication.

### How to solve
Find $\phi$, then $d$ by the extended Euclidean algorithm (or trial: $ed = 1 + k\phi$). Use repeated squaring for modular powers.

### Common traps
- $\phi(n) = (p-1)(q-1)$, not $pq - 1$.
- Signing uses the private key, not the public key.
- A hash alone does not give authentication.

### Quick example
$p = 5, q = 11$: $n = 55$, $\phi = 40$, $e = 3$, $d = 27$ (since $3 \cdot 27 = 81 = 2 \cdot 40 + 1$). $M = 2$: $C = 8$, and $8^{27} \bmod 55 = 2$.

## Layering (OSI / TCP-IP)

### Key ideas
OSI has 7 layers; the TCP/IP (Internet) model has 4 (application, transport, internet, link), often taught as 5 (splitting physical and data link). Each layer adds its header (encapsulation) and talks to its peer layer.

### Formulas and facts
| Layer | Main functions | PDU / devices |
|---|---|---|
| 7 Application | user services: HTTP, DNS, SMTP | message |
| 6 Presentation | translation, encryption, compression | |
| 5 Session | dialog control, synchronisation (checkpoints) | |
| 4 Transport | end-to-end delivery, ports, segmentation, flow and error control | segment |
| 3 Network | logical addressing, routing, fragmentation | packet; router |
| 2 Data link | framing, MAC addressing, hop-to-hop error and flow control, medium access | frame; switch, bridge |
| 1 Physical | bits, signalling, encoding | bits; hub, repeater |

- Flow and error control appear at both layer 2 (per hop) and layer 4 (end to end).
- In TCP/IP, presentation and session functions live inside the application.
- Routers process up to layer 3, switches up to 2, hubs only 1; hosts process all layers.

### Common traps
- Encryption/compression is presentation, not session; checkpointing is session.
- Routing is network layer; process-to-process (port) delivery is transport.
- ARP sits between layers 2 and 3; treat it as link-layer support in the TCP/IP model.

### Quick example
"Dialog control" maps to session; "end-to-end segmentation and reassembly" to transport; "bit synchronisation" to physical.

## Switching and Performance

### Key ideas
**Circuit switching** reserves a path (setup phase, then data at full rate, no per-hop store delay). **Packet switching (datagram)** sends independent packets, each routed separately, store-and-forward at every hop. **Virtual circuit** sets up a path first, then all packets follow it in order with a short VC identifier.

### Formulas and facts
- Transmission delay $T_t = L/B$; propagation delay $T_p = d/v$; plus queuing and processing delays per hop.
- Bandwidth-delay product $= B \times T_p$ (bits "in flight" on the link); one RTT holds $B \times 2T_p$.
- Store-and-forward, one packet over $n$ links (each $B$): $n \cdot L/B + \sum T_p$.
- Message split into $p$ equal packets of $L_p$ bits over $n$ identical links: $(p + n - 1) \cdot L_p/B + \sum T_p$ (pipelining).
- Unequal link rates: time $= \sum_i L_p/B_i + (p-1) \cdot \max_i (L_p/B_i) + \sum T_p$ (bottleneck dominates).
- Circuit switching: setup time $+ \; L/B + \sum T_p$ (no per-hop retransmission of the message).
- Throughput of a path $= \min_i B_i$.

### How to solve
1. Convert sizes to bits and units (1 Mbps $= 10^6$ bits/s; 1 KB is usually $1000$ or $1024$ bytes, check the question).
2. Draw the pipeline: first packet crosses all links, then one more packet leaves the bottleneck per bottleneck time.
3. Add headers to every packet if the question gives a per-packet header.

### Common traps
- Counting routers as links (n links = n-1 routers).
- Ignoring that smaller packets mean more headers.
- Adding propagation delay once per packet instead of once along the path.

### Quick example
8 Mb file over 3 links of 10 Mbps, no propagation: one piece takes $3 \times 0.8 = 2.4$ s. Split into 1000 packets of 8000 bits: $(1000 + 2) \times 0.8$ ms $= 801.6$ ms.

# General Aptitude

## Numerical Ability

### Key ideas
GA questions test fast, accurate arithmetic and reasoning: percentages, ratios, averages, rates, counting/probability, simple algebra, logs, geometry, charts, and logic/spatial puzzles. Pick the most direct route and check options early.

### Formulas and facts
- **Percent**: successive changes $a\%$ then $b\%$ give net $a + b + ab/100$ %. $x\%$ of $y$ = $y\%$ of $x$. Price up $r\%$ means spend unchanged needs consumption down $\frac{r}{100+r} \times 100\%$.
- **Ratio / mixture**: alligation, mean price $m$ from prices $c < m < d$ mixes in ratio $(d-m) : (m-c)$ (cheaper : dearer).
- **Averages**: corrected average $=$ old average $+ \frac{\text{correct} - \text{wrong}}{N}$. Average speed over equal distances $= \frac{2ab}{a+b}$.
- **Time-speed**: relative speed (same direction subtract, opposite add); km/h to m/s multiply by $5/18$.
- **Work**: rates add; $A$ in $a$ days, $B$ in $b$ days, together $\frac{ab}{a+b}$ days.
- **Numbers**: smallest number (greater than $r$ itself) leaving remainder $r$ on division by each of $a, b, c$: $\text{LCM}(a,b,c) + r$. $\text{HCF} \times \text{LCM}$ = product (two numbers). Divisibility rules for 3, 9, 11.
- **Series**: check differences, second differences, ratios, squares/cubes ±1, primes, Fibonacci-type $F_{n+1} = F_n + F_{n-1}$, alternate interleaved series, letter positions (A = 1).
- **Logs and exponents**: $\log(ab) = \log a + \log b$, $\log_a b = \frac{\log b}{\log a}$, $a^{\log_a x} = x$; $\log_a 1 = 0$, $\log_a a = 1$.
- **Counting**: ${}^nP_r = \frac{n!}{(n-r)!}$, ${}^nC_r = \frac{n!}{r!(n-r)!}$; circular arrangements $(n-1)!$; arrangements with repeats $\frac{n!}{p!q!\cdots}$; non-negative integer solutions of $x_1 + \dots + x_k = n$: $\binom{n+k-1}{k-1}$.
- **Probability**: $P(\text{at least one}) = 1 - P(\text{none})$; exactly $k$ successes in $n$ trials $\binom{n}{k}p^k(1-p)^{n-k}$; without replacement use counts.
- **Geometry**: circle area $\pi r^2$; square of side $s$ has diagonal $s\sqrt2$; triangle area $\frac12 bh$ or Heron; equilateral area $\frac{\sqrt3}{4}a^2$; similar figures scale area by $k^2$, volume by $k^3$; cylinder $\pi r^2 h$, sphere $\frac43\pi r^3$, cone $\frac13\pi r^2 h$. Angle between perpendicular lines' slopes: $m_1 m_2 = -1$. Clock angle $|30H - 5.5M|$ (if above $180^\circ$, the smaller angle is $360^\circ$ minus it).
- **Data interpretation**: read units and base year; percentage change $= \frac{\text{new} - \text{old}}{\text{old}}$; pie share $\times$ total.
- **Logic**: for "exactly one is lying" puzzles, assume each person in turn is the liar and check consistency. Venn: $|A \cup B| = |A| + |B| - |A \cap B|$.
- **Spatial**: paper folding with cuts, unfold step by step reflecting each cut across each fold line (in reverse order of folding). Rotation keeps handedness; a mirror image flips left-right. A cube net: opposite faces never share an edge in the net.

### How to solve
1. Translate words into one equation or a small table before computing.
2. Use options: plug in, check parity, units digit, or divisibility.
3. For charts, compute only what is asked; approximate first, then refine between close options.

### Common traps
- Percent of what base (cost vs selling price, previous year vs base year).
- "At least" vs "exactly"; with vs without replacement; ordered vs unordered.
- Average speed is not the mean of speeds.
- Coding puzzles: check whether letters shift forward, backward, or the word is reversed.
- Mirror vs rotation in figure questions.

### Quick example
Price rises 25%; to keep spend fixed, consumption must fall $25/125 = 20\%$. Probability of at least one 6 in two dice rolls $= 1 - (5/6)^2 = 11/36$. Smallest number leaving remainder 3 when divided by 4, 6 or 9: $36 + 3 = 39$.

## Verbal Ability

### Key ideas
Questions test standard written English grammar, word meaning in context, analogies, ordering sentences into a coherent paragraph, and inference from short passages or statements. Answer strictly from what is given.

### Formulas and facts
- **Subject-verb agreement**: verb agrees with the head noun, not nouns in a following phrase ("The list of items *is*"). *Each, every, either, neither, everyone* take singular verbs. With *either...or / neither...nor*, the verb agrees with the nearer subject. "One of the + plural noun + singular verb" ("One of the boys *is*").
- **Tenses**: *since* + point in time, *for* + duration, both with perfect tenses. Unreal conditionals: "If I *were*", "If he *had known*, he *would have* come". "No sooner ... *than*", "Hardly ... *when*". After *by the time* + past, main clause in past perfect.
- **Articles**: *a/an* by sound ("an hour", "an MBA", "a university", "a one-way street"); *the* for specific or unique things, superlatives, and ordinals.
- **Prepositions and fixed phrases**: "good *at*", "interested *in*", "comply *with*", "differ *from*", "as good as or better than", "prefer X *to* Y". Comparisons: "taller *than I* (am)".
- **Pronouns**: case in compounds ("between you and *me*"), possessive forms ("*their* books", "*they're* bringing", "*there*").
- **Connectives**: *therefore/so/hence* (result), *however/although/despite* (contrast), *moreover* (addition). "Despite" takes a noun or gerund, "although" a clause.
- **Logic of statements**: "If P then Q" makes its contrapositive "if not Q then not P" necessarily true; the converse and inverse are not. "Only if Q, P" means P implies Q. "All A are B" does not give "all B are A".
- **Analogies**: name the relation first (tool : worker, part : whole, cause : effect, synonym, degree), then test each option in the same order.

### How to solve
1. Fill in the blanks: identify the clause structure and the logical link (contrast, result), then check grammar of each option.
2. Sentence ordering: find the opener (introduces a subject without pronouns referring back), link pronouns and "this/that" to their antecedents, look for time markers.
3. Reading comprehension and inference: choose the option that must be true or is best supported by the text alone. Reject options that add outside knowledge, overgeneralise ("always", "all"), or reverse cause and effect.
4. Vocabulary: replace the blank with each option and check tone and collocation, not just dictionary meaning.

### Common traps
- Agreeing the verb with the nearest noun inside "of" phrases.
- Treating "if" as "if and only if".
- Picking an option that is true in reality but not supported by the passage.
- Confusing similar words: *affect/effect*, *principal/principle*, *complement/compliment*, *elicit/illicit*.
- Analogies where the order is reversed in the options.

### Quick example
"Neither the manager nor the clerks ___ present." Nearer subject is plural, so *were*. From "If it snows, the school closes", the necessarily true statement is "If the school is open, it did not snow" (contrapositive), not "If the school closes, it snowed".
