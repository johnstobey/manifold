# GM-01-PRE-EXEC-01 — Resource economics

2026-12-04 | Partial research increment; not production acceptance, constitutional amendment or independent verification.

Budget physical footprint ≤ installed 8GB minus actual OS/tools/safety reserve. Wresident + K/V + activations + allocator scratch + staging + metadata must fit; shared pages counted once. KV bytes=2LT Hkv dh b. Example L=32,T=4096,Hkv=8,dh=128,b=2 gives 536870912 bytes (512MiB); exact values model-dependent. Example reserve 3GB OS/tools, 1GB runtime/KV leaves 4GB weights, not measured. Streaming all 16GB of 32B weights from SSD at hypothetical 2GB/s implies at least 8s/token for weight traffic alone if no reuse/sparsity, before compute. Target run: baseline 3B and 8B where safe; only attempt larger with bounded load and verified no pressure runaway. Determine headroom and speed/quality tradeoffs empirically. No guarantee of full engineering capability.
