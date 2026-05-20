<script lang="ts">
  import type { PhoneData } from './types';
  import { fly, fade } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';

  let { data, phone }: { data: PhoneData; phone: string } = $props();

  const ca = $derived(data.callapp);
  const name = $derived(ca?.name || data.eyecon || 'Tidak Diketahui');
  const hasPhoto = $derived(!!ca?.photoUrl);

  const days: Record<string, string> = {
    monday: 'Senin', tuesday: 'Selasa', wednesday: 'Rabu',
    thursday: 'Kamis', friday: 'Jumat', saturday: 'Sabtu', sunday: 'Minggu'
  };

  function stars(rating: number) {
    return Array.from({ length: 5 }, (_, i) => i < Math.round(rating) ? '★' : '☆').join('');
  }

  function formatPhone(p: string) {
    const clean = p.replace(/\D/g, '');
    if (clean.startsWith('62')) return '+62 ' + clean.slice(2).replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3');
    return '+' + clean;
  }
</script>

<div class="result" in:fly={{ y: 20, duration: 400, easing: cubicOut }}>

  <!-- Identity Card -->
  <div class="identity-card">
    <div class="avatar-wrap">
      {#if hasPhoto}
        <img src={ca?.photoUrl} alt={name} class="avatar" onerror={(e) => { (e.target as HTMLImageElement).style.display='none'; }} />
      {:else}
        <div class="avatar-placeholder">
          {name.charAt(0).toUpperCase()}
        </div>
      {/if}
      <div class="status-dot"></div>
    </div>

    <div class="identity-info">
      <h1 class="caller-name">{name}</h1>
      <div class="phone-display">{formatPhone(phone)}</div>

      {#if ca?.avgRating}
        <div class="rating">
          <span class="stars">{stars(ca.avgRating)}</span>
          <span class="rating-num">{ca.avgRating.toFixed(1)}</span>
        </div>
      {/if}

      {#if ca?.categories?.length}
        <div class="categories">
          {#each ca.categories as cat}
            <span class="tag">{cat.name}</span>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <!-- Data Grid -->
  <div class="data-grid">

    {#if data.eyecon}
      <div class="data-block" in:fade={{ delay: 100 }}>
        <div class="block-label">Eyecon</div>
        <div class="block-value">{data.eyecon}</div>
      </div>
    {/if}

    {#if ca?.description}
      <div class="data-block full" in:fade={{ delay: 150 }}>
        <div class="block-label">Deskripsi</div>
        <div class="block-value small">{ca.description}</div>
      </div>
    {/if}

    {#if ca?.addresses?.length}
      <div class="data-block full" in:fade={{ delay: 200 }}>
        <div class="block-label">Alamat</div>
        {#each ca.addresses as addr}
          <div class="block-value small addr-item">
            <span class="addr-icon">📍</span> {addr.street}
          </div>
        {/each}
      </div>
    {/if}

    {#if ca?.websites?.length}
      <div class="data-block full" in:fade={{ delay: 250 }}>
        <div class="block-label">Website</div>
        <div class="website-list">
          {#each ca.websites.slice(0, 3) as site}
            <a href={site.websiteUrl} target="_blank" rel="noreferrer" class="website-link">
              <span class="link-icon">🔗</span>
              <span>{site.websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
            </a>
          {/each}
        </div>
      </div>
    {/if}

    {#if ca?.openingHours && Object.keys(ca.openingHours).length > 0}
      <div class="data-block full" in:fade={{ delay: 300 }}>
        <div class="block-label">Jam Operasional</div>
        <div class="hours-grid">
          {#each Object.entries(ca.openingHours) as [day, times]}
            <div class="hours-row">
              <span class="day-name">{days[day] || day}</span>
              <span class="day-time">{times.join(', ')}</span>
            </div>
          {/each}
        </div>
      </div>
    {/if}

  </div>

  <!-- Raw JSON toggle -->
  <details class="raw-json">
    <summary>Lihat Data Mentah (JSON)</summary>
    <pre>{JSON.stringify(data, null, 2)}</pre>
  </details>

</div>

<style>
  .result { display: flex; flex-direction: column; gap: 1.5rem; }

  /* Identity Card */
  .identity-card {
    display: flex;
    gap: 1.25rem;
    align-items: flex-start;
    background: rgba(0, 229, 200, 0.05);
    border: 1px solid rgba(0, 229, 200, 0.2);
    border-radius: 12px;
    padding: 1.25rem;
  }

  .avatar-wrap { position: relative; flex-shrink: 0; }
  .avatar {
    width: 72px; height: 72px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--accent);
  }
  .avatar-placeholder {
    width: 72px; height: 72px;
    border-radius: 50%;
    background: linear-gradient(135deg, rgba(0,229,200,0.3), rgba(99,102,241,0.3));
    border: 2px solid var(--accent);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Syne', sans-serif;
    font-size: 1.8rem; font-weight: 800;
    color: var(--accent);
  }
  .status-dot {
    position: absolute; bottom: 3px; right: 3px;
    width: 12px; height: 12px; border-radius: 50%;
    background: #22c55e;
    border: 2px solid #080b12;
    box-shadow: 0 0 8px #22c55e;
  }

  .identity-info { flex: 1; min-width: 0; }
  .caller-name {
    font-family: 'Syne', sans-serif;
    font-size: 1.4rem; font-weight: 800;
    color: #fff; line-height: 1.2;
    margin-bottom: 0.3rem;
    text-transform: capitalize;
  }
  .phone-display {
    font-family: 'DM Mono', monospace;
    font-size: 0.85rem;
    color: var(--accent);
    letter-spacing: 0.05em;
    margin-bottom: 0.5rem;
  }
  .rating {
    display: flex; align-items: center; gap: 0.5rem;
    margin-bottom: 0.5rem;
  }
  .stars { color: #fbbf24; font-size: 0.9rem; letter-spacing: 0.05em; }
  .rating-num { font-size: 0.75rem; color: #94a3b8; }

  .categories { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .tag {
    background: rgba(0,229,200,0.1);
    border: 1px solid rgba(0,229,200,0.25);
    border-radius: 20px;
    padding: 0.2rem 0.65rem;
    font-size: 0.68rem;
    color: var(--accent);
    letter-spacing: 0.04em;
  }

  /* Data Grid */
  .data-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
  }
  .data-block {
    background: rgba(0,0,0,0.25);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 0.9rem 1rem;
  }
  .data-block.full { grid-column: 1 / -1; }
  .block-label {
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 0.4rem;
  }
  .block-value {
    font-size: 0.88rem;
    color: #e2e8f0;
    word-break: break-word;
  }
  .block-value.small { font-size: 0.78rem; color: #94a3b8; line-height: 1.6; }

  .addr-item {
    display: flex; gap: 0.5rem; align-items: flex-start;
    padding: 0.3rem 0;
    border-bottom: 1px solid var(--border);
  }
  .addr-item:last-child { border-bottom: none; }
  .addr-icon { flex-shrink: 0; }

  .website-list { display: flex; flex-direction: column; gap: 0.4rem; }
  .website-link {
    display: flex; align-items: center; gap: 0.5rem;
    font-size: 0.78rem;
    color: var(--accent);
    text-decoration: none;
    padding: 0.3rem 0;
    transition: opacity 0.2s;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .website-link:hover { opacity: 0.7; }
  .link-icon { flex-shrink: 0; }

  /* Hours */
  .hours-grid { display: flex; flex-direction: column; gap: 0.3rem; }
  .hours-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: 0.3rem 0;
    border-bottom: 1px solid var(--border);
    font-size: 0.78rem;
  }
  .hours-row:last-child { border-bottom: none; }
  .day-name { color: #94a3b8; }
  .day-time { color: #e2e8f0; font-family: 'DM Mono', monospace; }

  /* Raw JSON */
  .raw-json {
    background: rgba(0,0,0,0.3);
    border: 1px solid var(--border);
    border-radius: 10px;
    overflow: hidden;
  }
  .raw-json summary {
    padding: 0.7rem 1rem;
    font-size: 0.72rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-muted);
    cursor: pointer;
    user-select: none;
    transition: color 0.2s;
  }
  .raw-json summary:hover { color: var(--accent); }
  .raw-json pre {
    padding: 1rem;
    font-size: 0.72rem;
    line-height: 1.6;
    color: #64748b;
    overflow-x: auto;
    border-top: 1px solid var(--border);
    white-space: pre-wrap;
    word-break: break-all;
  }
</style>
