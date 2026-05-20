<script lang="ts">
  import { fly, fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';

  let apiKey = $state('');
  let loading = $state(false);
  let error = $state('');
  let account = $state<{ status: string; email?: string; credits_spent?: number; credits_monthly?: number; credits_left?: number } | null>(null);

  async function checkAccount() {
    if (!apiKey.trim()) { error = 'Masukkan API Key'; return; }
    error = '';
    account = null;
    loading = true;

    try {
      const res = await fetch(`/api/me?apiKey=${encodeURIComponent(apiKey)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data.status !== 'success') throw new Error(data.message || 'Error dari API');
      account = data;
    } catch (e: any) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  function pct(left: number, total: number) {
    return Math.max(0, Math.min(100, (left / total) * 100));
  }
</script>

<svelte:head>
  <title>CallerTrace — Akun</title>
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;1,300&display=swap" rel="stylesheet">
</svelte:head>

<div class="app">
  <div class="bg-grid" aria-hidden="true">
    {#each Array(30) as _, i}<div class="grid-line h" style="top:{(i/29)*100}%"></div>{/each}
    {#each Array(20) as _, i}<div class="grid-line v" style="left:{(i/19)*100}%"></div>{/each}
  </div>
  <div class="blob blob-1" aria-hidden="true"></div>

  <main>
    <header in:fly={{ y: -30, duration: 700, easing: cubicOut }}>
      <div class="logo">
        <a href="/" class="back-link">←</a>
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="15" stroke="var(--accent)" stroke-width="1.5"/>
          <path d="M10 12c0-1.1.9-2 2-2h1l2 4-1.5 1.5c.8 1.6 2 2.8 3.5 3.5L18.5 18l4 2v1c0 1.1-.9 2-2 2-6.6 0-10.5-8.5-10.5-11z" fill="var(--accent)" opacity="0.9"/>
        </svg>
        <span>CallerTrace</span>
      </div>
      <h2 class="page-title">Info Akun &amp; Credits</h2>
    </header>

    <div class="card" in:fly={{ y: 30, duration: 600, delay: 150, easing: cubicOut }}>
      <label class="label">
        <span class="label-text">API Key</span>
        <div class="input-wrap">
          <input
            type="password"
            bind:value={apiKey}
            placeholder="Masukkan API Key CallerAPI…"
            class="input"
            onkeydown={(e) => e.key === 'Enter' && checkAccount()}
          />
        </div>
      </label>

      <button class="check-btn" onclick={checkAccount} disabled={loading}>
        {#if loading}
          <span class="spinner"></span> Memeriksa…
        {:else}
          Cek Akun
        {/if}
      </button>

      {#if error}
        <div class="error-box" in:fly={{ y: 8, duration: 300 }}>⚠ {error}</div>
      {/if}
    </div>

    {#if account}
      <div class="account-card" in:fly={{ y: 20, duration: 500, easing: cubicOut }}>
        <div class="account-header">
          <div class="account-avatar">
            {account.email?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div>
            <div class="account-email">{account.email}</div>
            <div class="account-status">● Akun Aktif</div>
          </div>
        </div>

        <div class="credits-section">
          <h3 class="section-title">Penggunaan Credits</h3>

          <div class="credits-grid">
            <div class="credit-block">
              <div class="credit-label">Tersisa</div>
              <div class="credit-val green">{(account.credits_left ?? 0).toLocaleString('id-ID')}</div>
            </div>
            <div class="credit-block">
              <div class="credit-label">Terpakai</div>
              <div class="credit-val orange">{(account.credits_spent ?? 0).toLocaleString('id-ID')}</div>
            </div>
            <div class="credit-block">
              <div class="credit-label">Bulanan</div>
              <div class="credit-val">{(account.credits_monthly ?? 0).toLocaleString('id-ID')}</div>
            </div>
          </div>

          {#if account.credits_monthly}
            <div class="progress-wrap">
              <div class="progress-label">
                <span>Sisa Credits</span>
                <span>{pct(account.credits_left ?? 0, account.credits_monthly).toFixed(1)}%</span>
              </div>
              <div class="progress-track">
                <div
                  class="progress-fill"
                  style="width: {pct(account.credits_left ?? 0, account.credits_monthly)}%"
                ></div>
              </div>
            </div>
          {/if}
        </div>

        <a href="/" class="lookup-link">→ Mulai Lookup Nomor</a>
      </div>
    {/if}
  </main>
</div>

<style>
  :global(*, *::before, *::after) { box-sizing: border-box; margin: 0; padding: 0; }
  :global(body) {
    background: #080b12;
    color: #e2e8f0;
    font-family: 'DM Mono', monospace;
    min-height: 100vh;
  }
  :global(:root) {
    --accent: #00e5c8;
    --accent-dim: rgba(0,229,200,0.12);
    --border: rgba(0,229,200,0.12);
    --text-muted: #6b7fa0;
    --panel-bg: rgba(12,17,28,0.85);
  }

  .app { position: relative; min-height: 100vh; overflow: hidden; }
  .bg-grid { position: fixed; inset: 0; pointer-events: none; z-index: 0; }
  .grid-line { position: absolute; background: rgba(0,229,200,0.03); }
  .grid-line.h { left:0; right:0; height:1px; }
  .grid-line.v { top:0; bottom:0; width:1px; }
  .blob-1 {
    position: fixed; border-radius: 50%; filter: blur(100px); pointer-events: none; z-index: 0;
    width: 500px; height: 500px;
    background: radial-gradient(circle, rgba(0,229,200,0.07) 0%, transparent 70%);
    top: -150px; right: -100px;
  }

  main { position: relative; z-index: 1; max-width: 600px; margin: 0 auto; padding: 2.5rem 1.5rem; }

  header { text-align: center; margin-bottom: 2.5rem; }
  .logo {
    display: inline-flex; align-items: center; gap: 0.6rem;
    font-family: 'Syne', sans-serif; font-size: 1.5rem; font-weight: 800; color: #fff;
    margin-bottom: 0.75rem;
  }
  .back-link {
    color: var(--accent); text-decoration: none; font-size: 1.2rem;
    margin-right: 0.25rem; transition: opacity 0.2s;
  }
  .back-link:hover { opacity: 0.7; }
  .page-title {
    font-family: 'Syne', sans-serif; font-size: 1rem; font-weight: 600;
    color: var(--text-muted); letter-spacing: 0.05em;
  }

  .card, .account-card {
    background: var(--panel-bg);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 1.75rem;
    backdrop-filter: blur(20px);
    margin-bottom: 1.25rem;
    display: flex; flex-direction: column; gap: 1rem;
  }

  .label { display: flex; flex-direction: column; gap: 0.5rem; }
  .label-text { font-size: 0.68rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--accent); }
  .input-wrap { display: flex; }
  .input {
    width: 100%; background: rgba(0,0,0,0.3); border: 1px solid var(--border);
    border-radius: 8px; padding: 0.65rem 0.9rem;
    color: #e2e8f0; font-family: 'DM Mono', monospace; font-size: 0.85rem;
    outline: none; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(0,229,200,0.1); }
  .input::placeholder { color: var(--text-muted); }

  .check-btn {
    display: flex; align-items: center; justify-content: center; gap: 0.5rem;
    background: var(--accent); color: #080b12;
    border: none; border-radius: 8px; padding: 0.75rem;
    font-family: 'Syne', sans-serif; font-size: 0.9rem; font-weight: 700;
    cursor: pointer; transition: opacity 0.2s, transform 0.15s;
  }
  .check-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
  .check-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(8,11,18,0.3); border-top-color: #080b12;
    border-radius: 50%; animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .error-box {
    background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3);
    border-radius: 8px; padding: 0.7rem 1rem;
    font-size: 0.78rem; color: #fca5a5;
  }

  /* Account Card */
  .account-header {
    display: flex; align-items: center; gap: 1rem;
    padding-bottom: 1.25rem;
    border-bottom: 1px solid var(--border);
  }
  .account-avatar {
    width: 52px; height: 52px; border-radius: 50%;
    background: linear-gradient(135deg, rgba(0,229,200,0.3), rgba(99,102,241,0.3));
    border: 2px solid var(--accent);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Syne', sans-serif; font-size: 1.4rem; font-weight: 800; color: var(--accent);
  }
  .account-email { font-size: 0.9rem; color: #e2e8f0; margin-bottom: 0.3rem; }
  .account-status { font-size: 0.72rem; color: #22c55e; letter-spacing: 0.05em; }

  .credits-section { display: flex; flex-direction: column; gap: 1rem; }
  .section-title {
    font-size: 0.68rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--accent);
  }
  .credits-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; }
  .credit-block {
    background: rgba(0,0,0,0.25); border: 1px solid var(--border);
    border-radius: 10px; padding: 0.85rem; text-align: center;
  }
  .credit-label { font-size: 0.65rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 0.4rem; }
  .credit-val { font-family: 'Syne', sans-serif; font-size: 1.1rem; font-weight: 700; color: #e2e8f0; }
  .credit-val.green { color: #22c55e; }
  .credit-val.orange { color: #f97316; }

  .progress-wrap { display: flex; flex-direction: column; gap: 0.4rem; }
  .progress-label {
    display: flex; justify-content: space-between;
    font-size: 0.72rem; color: var(--text-muted);
  }
  .progress-track {
    height: 6px; background: rgba(0,0,0,0.4);
    border-radius: 999px; overflow: hidden;
    border: 1px solid var(--border);
  }
  .progress-fill {
    height: 100%; background: linear-gradient(90deg, var(--accent), #22c55e);
    border-radius: 999px; transition: width 1s ease;
  }

  .lookup-link {
    display: block; text-align: center;
    color: var(--accent); text-decoration: none;
    font-size: 0.8rem; letter-spacing: 0.05em;
    padding: 0.5rem; border-top: 1px solid var(--border);
    transition: opacity 0.2s;
  }
  .lookup-link:hover { opacity: 0.7; }
</style>
