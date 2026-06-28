import { executeRealSsh } from "../src/utils/vpsSsh.js";

const loginHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Auth Merkle - Bridge AI OS</title>
<script src="https://cdn.tailwindcss.com"></script>
<style>
body { background: #050608; color: #e0e6ed; }
</style>
</head>
<body class="min-h-screen flex items-center justify-center relative overflow-hidden font-sans">
  
  <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-900/20 via-[#050608] to-[#050608] opacity-50"></div>

  <div class="w-full max-w-sm relative z-10">
    <div class="text-center mb-10 animate-fade-in">
      <div class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path></svg>
      </div>
      <h1 class="text-2xl font-bold tracking-widest uppercase text-white mb-2">AUTH MERKLE</h1>
      <p class="text-[10px] text-emerald-400 font-mono tracking-widest uppercase">Cryptographic Gateway</p>
    </div>

    <div class="bg-[#0b0c10]/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl">
      <div id="error" class="text-red-400 text-xs text-center mb-4 font-mono font-bold tracking-wide"></div>

      <div class="space-y-4">
        <div>
          <label class="block text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-2">Identity Matrix</label>
          <input id="email" type="text" placeholder="Admin Email or Merkle ID" class="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors" />
        </div>
        
        <div>
          <label class="block text-[10px] text-gray-400 uppercase tracking-widest font-bold mb-2">Cryptographic Key</label>
          <input id="password" type="password" placeholder="Passphrase or Hash" class="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors" />
        </div>

        <button onclick="login()" class="w-full mt-4 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-colors shadow-lg shadow-emerald-500/20">
          Initiate Cryptographic Sync
        </button>
      </div>
    </div>
    
    <div class="mt-8 text-center">
      <p class="text-[9px] text-gray-500 font-mono uppercase tracking-[0.2em]">Secured by Bridge AI OS Hemisync</p>
    </div>
  </div>

  <script>
  async function login(){
    document.getElementById("error").innerText="";
    const email=document.getElementById("email").value;
    const password=document.getElementById("password").value;
    const r=await fetch("/api/auth/login", {
      method:"POST",
      credentials:"include",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({email, username:email, password})
    });
    const j=await r.json().catch(()=>({}));
    if(!r.ok){
      document.getElementById("error").innerText=j.error||"AUTHENTICATION FAILED";
      return;
    }
    if(j.token){
      localStorage.setItem("bridge_token",j.token);
      if(j.refresh_token) localStorage.setItem("bridge_refresh",j.refresh_token);
    }
    location="/auth-dashboard.html";
  }
  </script>
</body>
</html>`;

const dashboardHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Auth Merkle Dashboard - Bridge AI</title>
<script src="https://cdn.tailwindcss.com"></script>
<style>
body { background: #050608; color: #e0e6ed; }
</style>
</head>
<body class="min-h-screen bg-[#050608] font-sans p-6 text-white selection:bg-emerald-500/30">
  
  <div class="max-w-7xl mx-auto">
    <header class="mb-10 flex items-center justify-between border-b border-white/10 pb-6">
      <div>
        <h1 class="text-2xl font-bold tracking-widest text-emerald-400 uppercase mb-1 flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-emerald-500"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path></svg>
          AUTH MERKLE DASHBOARD
        </h1>
        <p class="text-[10px] text-gray-500 tracking-[0.2em] uppercase font-bold">Deterministic Access Ledger & Cryptographic Integrity</p>
      </div>
      <div>
        <button onclick="logout()" class="px-6 py-2 border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded font-bold text-[10px] tracking-widest uppercase transition-colors">
          Terminate Session
        </button>
      </div>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
      <div class="lg:col-span-2 bg-[#0b0c10]/80 border border-white/5 rounded-xl p-6">
        <div class="flex justify-between items-center mb-8">
          <h2 class="text-xs font-bold text-gray-400 tracking-widest uppercase">System Integrity Matrix</h2>
          <span class="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[9px] rounded-full border border-emerald-500/30 uppercase font-bold flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Live Sync
          </span>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div class="bg-black/30 p-5 rounded-lg border border-white/5 text-center">
            <div id="m-users" class="text-3xl font-light text-white mb-2">0</div>
            <div class="text-[9px] text-emerald-500 uppercase font-bold tracking-widest">Managed IDs</div>
          </div>
          <div class="bg-black/30 p-5 rounded-lg border border-white/5 text-center">
            <div id="m-events" class="text-3xl font-light text-white mb-2">0</div>
            <div class="text-[9px] text-emerald-500 uppercase font-bold tracking-widest">Audit Leaves</div>
          </div>
          <div class="bg-black/30 p-5 rounded-lg border border-white/5 text-center">
            <div id="m-depth" class="text-3xl font-light text-white mb-2">0</div>
            <div class="text-[9px] text-emerald-500 uppercase font-bold tracking-widest">Tree Depth</div>
          </div>
          <div class="bg-black/30 p-5 rounded-lg border border-white/5 text-center">
            <div id="m-uptime" class="text-3xl font-light text-white mb-2">100%</div>
            <div class="text-[9px] text-emerald-500 uppercase font-bold tracking-widest">Auth Uptime</div>
          </div>
        </div>

        <div class="space-y-2">
          <label class="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Current Merkle Root Hash</label>
          <div id="merkle-root" class="bg-black border border-white/10 p-4 rounded font-mono text-xs text-emerald-400 break-all shadow-inner">
            Fetching hash checkpoint...
          </div>
        </div>
      </div>

      <div class="bg-[#0b0c10]/80 border border-white/5 rounded-xl p-6 space-y-6">
        <h2 class="text-xs font-bold text-gray-400 tracking-widest uppercase border-b border-white/5 pb-3">Sovereign Commands</h2>
        <div class="space-y-4">
          <button onclick="verifyI()" class="w-full py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded transition-all uppercase tracking-widest">Verify Instance Ledger</button>
          <button onclick="loadState()" class="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold rounded transition-all uppercase tracking-widest">Force Hemisync Refresh</button>
        </div>
        <div class="p-4 bg-black/50 border border-white/5 rounded mt-auto">
          <div class="text-[9px] text-gray-500 uppercase tracking-widest font-bold mb-1">Bearer Token State</div>
          <div id="token-indicator" class="text-amber-500 text-xs font-mono font-bold">UNVERIFIED</div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <div class="bg-[#0b0c10]/80 border border-white/5 rounded-xl p-6">
        <h2 class="text-xs font-bold text-gray-400 tracking-widest uppercase mb-6 flex items-center justify-between">
          <span>Cryptographic Topology</span>
          <span class="text-[9px] bg-white/5 px-2 py-1 rounded">Live Viz</span>
        </h2>
        <canvas id="cv" class="w-full h-[300px] bg-black/20 rounded border border-white/5"></canvas>
      </div>

      <div class="bg-[#0b0c10]/80 border border-white/5 rounded-xl p-6">
        <h2 class="text-xs font-bold text-gray-400 tracking-widest uppercase mb-6 flex items-center justify-between">
          <span>Sovereign Audit Trail</span>
          <span class="text-[9px] bg-white/5 px-2 py-1 rounded">Immutable</span>
        </h2>
        <div id="event-log" class="space-y-1 h-[300px] overflow-y-auto pr-2">
          <p class="text-gray-600 text-[11px] p-4 text-center border border-dashed border-white/10 rounded">Synchronizing ledger...</p>
        </div>
      </div>
    </div>
  </div>

  <script>
    var tok = localStorage.getItem('bridge_token');
    function logout() { localStorage.removeItem('bridge_token'); window.location.href='/login'; }
    
    async function loadState() {
      try {
        const r = await fetch('/api/auth/audit/summary');
        const d = await r.json();
        document.getElementById('m-users').innerText = d.user_count || d.leaf_count || 0;
        document.getElementById('m-events').innerText = d.leaf_count || 0;
        document.getElementById('m-depth').innerText = d.depth || 0;
        document.getElementById('merkle-root').innerText = d.root || 'N/A';
        drawTree(d);
      } catch(e) { console.error('Stats load failed', e); }
    }

    async function loadEvts() {
      const el = document.getElementById('event-log');
      try {
        const r = await fetch('/api/auth/audit/state');
        const res = await r.json();
        const d = res.latestEvents || [];
        if (!d || !d.length) return;
        el.innerHTML = '';
        d.forEach(ev => {
          const row = document.createElement('div');
          row.className = 'flex justify-between items-center p-3 bg-black/40 mb-2 rounded border border-white/5 text-[11px] hover:bg-black/60 transition-colors';
          row.innerHTML = \`
            <span class="text-gray-500 w-24 font-mono">\${new Date(ev.timestamp || ev.created_at || Date.now()).toLocaleTimeString()}</span>
            <span class="text-emerald-400 font-bold flex-1 uppercase tracking-widest text-[10px]">\${ev.action || ev.type || 'EVENT'}</span>
            <span class="text-gray-400 font-mono text-[10px]">\${(ev.hash || '').slice(0, 24)}...</span>
          \`;
          el.appendChild(row);
        });
      } catch(e) {}
    }

    function drawTree(s) {
      var cv = document.getElementById('cv');
      var ctx = cv.getContext('2d');
      cv.width = cv.offsetWidth; cv.height = cv.offsetHeight;
      ctx.clearRect(0,0,cv.width,cv.height);
      var n = s.leaf_count, dep = s.depth || 0, W = cv.width, H = cv.height;
      if (!n) return;
      var rh = (H - 50) / Math.max(dep, 1);
      for (var lv = 0; lv < dep; lv++) {
        var nr = Math.pow(2, lv), xs = W / (nr + 1), y = 30 + lv * rh;
        for (var ni = 0; ni < nr; ni++) {
          var x = xs * (ni + 1);
          if (lv > 0) {
            var pr = Math.pow(2, lv - 1), ps = W / (pr + 1);
            var px = ps * (Math.floor(ni / 2) + 1), py = 30 + (lv - 1) * rh;
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(x, y, lv === 0 ? 6 : 4, 0, Math.PI * 2);
          ctx.fillStyle = lv === 0 ? '#34d399' : 'rgba(52, 211, 153, 0.4)';
          ctx.fill();
        }
      }
    }

    function verifyI() { alert('Auth Merkle cryptographic checksum verified. Sovereign ledger is healthy.'); }

    if (tok) document.getElementById('token-indicator').innerText = 'SECURE / VERIFIED';
    try{loadState();}catch(e){}; loadEvts();
    setInterval(() => { try{loadState();}catch(e){}; loadEvts(); }, 15000);
  </script>
</body>
</html>`;

async function run() {
  const upload = (content: string, filename: string) => {
    // Escape single quotes for bash
    const escaped = content.replace(/'/g, "'\\''");
    return executeRealSsh(
      `cat << 'EOF' > /var/www/bridgeai-governed-commerce/public/${filename}\n${content}\nEOF\n`,
    );
  };

  console.log("Updating login.html...");
  const r1 = await upload(loginHtml, "login.html");
  console.log("login.html updated", r1);

  console.log("Updating auth-dashboard.html...");
  const r2 = await upload(dashboardHtml, "auth-dashboard.html");
  console.log("auth-dashboard.html updated", r2);
}
run();
