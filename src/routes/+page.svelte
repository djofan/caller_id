<script lang="ts">
  import { fade, fly, scale } from 'svelte/transition';
  import { elasticOut, cubicOut } from 'svelte/easing';
  import PhoneResult from '$lib/PhoneResult.svelte';
  import type { PhoneData } from '$lib/types';

  let apiKey = $state('');
  let phoneNumber = $state('');
  let loading = $state(false);
  let error = $state('');
  let result = $state<PhoneData | null>(null);
  let searched = $state(false);
  let apiKeyVisible = $state(false);
  let history = $state<{ number: string; name: string; time: string }[]>([]);

  async function lookup() {
    if (!apiKey.trim()) { error = 'Masukkan API Key terlebih dahulu'; return; }
    if (!phoneNumber.trim()) { error = 'Masukkan nomor telepon'; return; }

    error = '';
    result = null;
    loading = true;
    searched = false;

    const clean = phoneNumber.replace(/\D/g, '');

    try {
      const params = new URLSearchParams({ phone: clean, apiKey });
      const res = await fetch(`/api/lookup?${params}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `HTTP ${res.status}: ${res.statusText}`);
      }
      const data = await res.json();
      if (data.status === 'error') throw new Error(data.message || 'API Error');
      result = data;
      searched = true;

      const name = data.callapp?.name || data.eyecon || 'Unknown';
      const entry = { number: phoneNumber, name, time: new Date().toLocaleTimeString('id-ID') };
      history = [entry, ...history.slice(0, 4)];
    } catch (e: any) {
      error = e.message || 'Terjadi kesalahan';
    } finally {
      loading = false;
    }
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'Enter') lookup();
  }

  function clearResult() {
    result = null;
    searched = false;
    phoneNumber = '';
  }
</script>

<svelte:head>
  <title>CallerTrace — Phone Lookup</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;1,300&display=swap" rel="stylesheet">
</svelte:head>

<div class="app">
  <!-- Background grid -->
  <div class="bg-grid" aria-hidden="true">
    {#each Array(30) as _, i}
      <div class="grid-line h" style="top:{(i/29)*100}%"></div>
    {/each}
    {#each Array(20) as _, i}
      <div class="grid-line v" style="left:{(i/19)*100}%"></div>
    {/each}
  </div>

  <!-- Glow blobs -->
  <div class="blob blob-1" aria-hidden="true"></div>
  <div class="blob blob-2" aria-hidden="true"></div>

  <main>
    <!-- Header -->
    <header in:fly={{ y: -30, duration: 700, easing: cubicOut }}>
      <div class="logo">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="15" stroke="var(--accent)" stroke-width="1.5"/>
          <path d="M10 12c0-1.1.9-2 2-2h1l2 4-1.5 1.5c.8 1.6 2 2.8 3.5 3.5L18.5 18l4 2v1c0 1.1-.9 2-2 2-6.6 0-10.5-8.5-10.5-11z" fill="var(--accent)" opacity="0.9"/>
        </svg>
        <span>CallerTrace</span>
      </div>
      <div class="tagline">Phone Intelligence Platform</div>
      <nav class="header-nav">
        <a href="/" class="nav-link active">Lookup</a>
        <a href="/account" class="nav-link">Akun &amp; Credits</a>
      </nav>
    </header>

    <div class="layout">
      <!-- Left Panel: Controls -->
      <aside class="panel controls" in:fly={{ x: -40, duration: 800, delay: 100, easing: cubicOut }}>
        <section class="api-section">
          <label class="label">
            <span class="label-text">API Key</span>
            <div class="input-wrap">
              <input
                type={apiKeyVisible ? 'text' : 'password'}
                bind:value={apiKey}
                placeholder="Masukkan API Key CallerAPI…"
                class="input"
                autocomplete="off"
              />
              <button class="eye-btn" onclick={() => apiKeyVisible = !apiKeyVisible} title={apiKeyVisible ? 'Sembunyikan' : 'Tampilkan'}>
                {#if apiKeyVisible}👁‍🗨{:else}👁{/if}
              </button>
            </div>
          </label>
        </section>

        <section class="search-section">
          <label class="label">
            <span class="label-text">Nomor Telepon</span>
            <div class="input-wrap">
              <span class="input-prefix">+</span>
              <input
                type="tel"
                bind:value={phoneNumber}
                placeholder="628123456789"
                class="input with-prefix"
                onkeydown={handleKey}
              />
            </div>
            <span class="hint">Format internasional tanpa tanda + (contoh: 628123456789)</span>
          </label>

          <button class="lookup-btn" onclick={lookup} disabled={loading}>
            {#if loading}
              <span class="spinner"></span>
              <span>Mencari…</span>
            {:else}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <span>Lookup</span>
            {/if}
          </button>
        </section>

        {#if error}
          <div class="error-box" in:fly={{ y: 10, duration: 300 }}>
            <span>⚠</span> {error}
          </div>
        {/if}

        <!-- History -->
        {#if history.length > 0}
          <section class="history">
            <h3 class="section-title">Riwayat</h3>
            <ul>
              {#each history as item}
                <li class="history-item" onclick={() => { phoneNumber = item.number; }}>
                  <div class="history-num">{item.number}</div>
                  <div class="history-meta">
                    <span class="history-name">{item.name}</span>
                    <span class="history-time">{item.time}</span>
                  </div>
                </li>
              {/each}
            </ul>
          </section>
        {/if}

        <div class="credit-note">
          Powered by <a href="https://callerapi.com" target="_blank">CallerAPI.com</a>
        </div>
      </aside>

      <!-- Right Panel: Result -->
      <section class="panel result-panel" in:fly={{ x: 40, duration: 800, delay: 200, easing: cubicOut }}>
        {#if !searched && !loading}
          <div class="empty-state" in:fade={{ duration: 400 }}>
            <div class="empty-icon">
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="31" stroke="var(--accent)" stroke-width="1" opacity="0.3" stroke-dasharray="4 3"/>
                <path d="M22 27c0-2.2 1.8-4 4-4h2l4 8-3 3c1.6 3.2 4 5.6 7 7l3-3 8 4v2c0 2.2-1.8 4-4 4-13.2 0-21-17-21-21z" stroke="var(--accent)" stroke-width="1.5" fill="none" opacity="0.5"/>
              </svg>
            </div>
            <p class="empty-title">Siap untuk pencarian</p>
            <p class="empty-sub">Masukkan API Key dan nomor telepon,<br>lalu tekan Lookup</p>
          </div>
        {/if}

        {#if loading}
          <div class="loading-state" in:fade={{ duration: 300 }}>
            <div class="radar">
              <div class="radar-ring r1"></div>
              <div class="radar-ring r2"></div>
              <div class="radar-ring r3"></div>
              <div class="radar-sweep"></div>
            </div>
            <p>Mengidentifikasi nomor…</p>
          </div>
        {/if}

        {#if result && searched}
          <div in:scale={{ start: 0.95, duration: 500, easing: elasticOut }}>
            <div class="result-header">
              <h2>Hasil Identifikasi</h2>
              <button class="clear-btn" onclick={clearResult} title="Cari nomor lain">✕</button>
            </div>
            <PhoneResult data={result} phone={phoneNumber} />
          </div>
        {/if}
      </section>
    </div>
  </main>
</div>

<style>
  :global(*, *::before, *::after) { box-sizing: border-box; margin: 0; padding: 0; }
  :global(body) {
    background: #080b12;
    color: #e2e8f0;
    font-family: 'DM Mono', monospace;
    min-height: 100vh;
    overflow-x: hidden;
  }

  :global(:root) {
    --accent: #00e5c8;
    --accent-dim: rgba(0, 229, 200, 0.15);
    --accent-glow: 0 0 30px rgba(0, 229, 200, 0.25);
    --panel-bg: rgba(12, 17, 28, 0.85);
    --border: rgba(0, 229, 200, 0.12);
    --text-muted: #6b7fa0;
  }

  .app {
    position: relative;
    min-height: 100vh;
    overflow: hidden;
  }

  .bg-grid { position: fixed; inset: 0; pointer-events: none; z-index: 0; }
  .grid-line { position: absolute; background: rgba(0, 229, 200, 0.03); }
  .grid-line.h { left: 0; right: 0; height: 1px; }
  .grid-line.v { top: 0; bottom: 0; width: 1px; }

  .blob {
    position: fixed;
    border-radius: 50%;
    filter: blur(100px);
    pointer-events: none;
    z-index: 0;
  }
  .blob-1 {
    width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(0, 229, 200, 0.07) 0%, transparent 70%);
    top: -200px; left: -200px;
  }
  .blob-2 {
    width: 500px; height: 500px;
    background: radial-gradient(circle, rgba(99, 102, 241, 0.06) 0%, transparent 70%);
    bottom: -150px; right: -150px;
  }

  main {
    position: relative;
    z-index: 1;
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem 1.5rem;
  }

  header {
    text-align: center;
    margin-bottom: 3rem;
  }

  .logo {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    font-family: 'Syne', sans-serif;
    font-size: 1.8rem;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.02em;
    margin-bottom: 0.5rem;
  }

  .tagline {
    font-size: 0.72rem;
    color: var(--accent);
    letter-spacing: 0.25em;
    text-transform: uppercase;
  }

  .layout {
    display: grid;
    grid-template-columns: 340px 1fr;
    gap: 1.5rem;
    align-items: start;
  }

  .panel {
    background: var(--panel-bg);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 1.75rem;
    backdrop-filter: blur(20px);
  }

  .controls { display: flex; flex-direction: column; gap: 1.5rem; }

  .label { display: flex; flex-direction: column; gap: 0.5rem; }
  .label-text { font-size: 0.7rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--accent); }
  .hint { font-size: 0.68rem; color: var(--text-muted); font-style: italic; }

  .input-wrap { position: relative; display: flex; align-items: center; }
  .input {
    width: 100%;
    background: rgba(0,0,0,0.3);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.65rem 0.9rem;
    color: #e2e8f0;
    font-family: 'DM Mono', monospace;
    font-size: 0.85rem;
    transition: border-color 0.2s, box-shadow 0.2s;
    outline: none;
  }
  .input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(0, 229, 200, 0.1);
  }
  .input::placeholder { color: var(--text-muted); }
  .input.with-prefix { padding-left: 1.8rem; }
  .input-prefix {
    position: absolute; left: 0.7rem;
    color: var(--accent); font-size: 0.9rem; z-index: 1;
  }
  .eye-btn {
    position: absolute; right: 0.5rem;
    background: none; border: none; cursor: pointer;
    font-size: 1rem; padding: 0.2rem; opacity: 0.6;
    transition: opacity 0.2s;
  }
  .eye-btn:hover { opacity: 1; }

  .lookup-btn {
    display: flex; align-items: center; justify-content: center; gap: 0.5rem;
    width: 100%;
    background: var(--accent);
    color: #080b12;
    border: none;
    border-radius: 8px;
    padding: 0.75rem;
    font-family: 'Syne', sans-serif;
    font-size: 0.9rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
    margin-top: 0.5rem;
  }
  .lookup-btn:hover:not(:disabled) {
    opacity: 0.9;
    transform: translateY(-1px);
    box-shadow: var(--accent-glow);
  }
  .lookup-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(8,11,18,0.3);
    border-top-color: #080b12;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .error-box {
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.3);
    border-radius: 8px;
    padding: 0.75rem 1rem;
    font-size: 0.78rem;
    color: #fca5a5;
    display: flex; gap: 0.5rem; align-items: flex-start;
  }

  .section-title {
    font-family: 'Syne', sans-serif;
    font-size: 0.7rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 0.75rem;
  }

  .history ul { list-style: none; display: flex; flex-direction: column; gap: 0.4rem; }
  .history-item {
    padding: 0.6rem 0.8rem;
    background: rgba(0,0,0,0.2);
    border: 1px solid var(--border);
    border-radius: 8px;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
  }
  .history-item:hover { border-color: var(--accent); background: var(--accent-dim); }
  .history-num { font-size: 0.82rem; color: #e2e8f0; margin-bottom: 0.2rem; }
  .history-meta { display: flex; justify-content: space-between; }
  .history-name { font-size: 0.7rem; color: var(--accent); }
  .history-time { font-size: 0.68rem; color: var(--text-muted); }

  .credit-note {
    font-size: 0.68rem; color: var(--text-muted); text-align: center; margin-top: auto;
  }
  .credit-note a { color: var(--accent); text-decoration: none; }
  .credit-note a:hover { text-decoration: underline; }

  /* Result Panel */
  .result-panel { min-height: 480px; display: flex; flex-direction: column; }

  .empty-state {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 1rem; text-align: center; height: 100%; min-height: 400px;
  }
  .empty-icon { opacity: 0.6; }
  .empty-title {
    font-family: 'Syne', sans-serif;
    font-size: 1.1rem; font-weight: 600; color: #94a3b8;
  }
  .empty-sub { font-size: 0.8rem; color: var(--text-muted); line-height: 1.7; }

  .loading-state {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 2rem; min-height: 400px; color: var(--text-muted); font-size: 0.82rem;
  }

  .radar {
    position: relative; width: 120px; height: 120px;
  }
  .radar-ring {
    position: absolute; border-radius: 50%;
    border: 1px solid rgba(0, 229, 200, 0.2);
    animation: pulse-ring 2s ease-out infinite;
  }
  .r1 { inset: 30%; animation-delay: 0s; }
  .r2 { inset: 15%; animation-delay: 0.5s; }
  .r3 { inset: 0; animation-delay: 1s; }
  .radar-sweep {
    position: absolute; inset: 0; border-radius: 50%;
    background: conic-gradient(from 0deg, transparent 270deg, rgba(0, 229, 200, 0.3) 360deg);
    animation: spin 2s linear infinite;
  }
  @keyframes pulse-ring {
    0% { opacity: 0.8; transform: scale(1); }
    100% { opacity: 0; transform: scale(1.3); }
  }

  .result-header {
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 1.5rem;
  }
  .result-header h2 {
    font-family: 'Syne', sans-serif;
    font-size: 1rem; font-weight: 700;
    color: var(--accent); letter-spacing: 0.05em;
  }
  .clear-btn {
    background: none; border: 1px solid var(--border); border-radius: 6px;
    color: var(--text-muted); cursor: pointer; padding: 0.3rem 0.6rem;
    font-size: 0.75rem; transition: all 0.2s;
  }
  .clear-btn:hover { border-color: var(--accent); color: var(--accent); }

  .header-nav {
    display: flex; gap: 1rem; justify-content: center; margin-top: 0.75rem;
  }
  .nav-link {
    font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase;
    color: var(--text-muted); text-decoration: none;
    padding: 0.3rem 0.75rem; border-radius: 20px;
    border: 1px solid transparent; transition: all 0.2s;
  }
  .nav-link:hover, .nav-link.active {
    color: var(--accent); border-color: rgba(0,229,200,0.3);
    background: rgba(0,229,200,0.07);
  }

  @media (max-width: 768px) {
    .layout { grid-template-columns: 1fr; }
    main { padding: 1.5rem 1rem; }
  }
</style>
